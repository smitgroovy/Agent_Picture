import { describe, it, expect } from 'vitest';
import { DesignDocumentSchema } from '../src/design-schema/schema.js';
import { validateSchema } from '../src/validators/schema-validator.js';
import { validateGeometry, boxesOverlap } from '../src/validators/geometry-validator.js';
import { validateBrand } from '../src/validators/brand-validator.js';
import { validateTypography } from '../src/validators/typography-validator.js';
import { validateDesign } from '../src/validators/index.js';

describe('Design Schema', () => {
  it('should create valid schema types', () => {
    expect(DesignDocumentSchema).toBeDefined();
  });
});

describe('Schema Validator', () => {
  const validDocument = {
    schemaVersion: '1.0.0',
    id: '550e8400-e29b-41d4-a716-446655440000',
    canvas: {
      width: 1080,
      height: 1080,
      background: '#ffffff',
      platform: 'instagram',
      safeAreas: [
        {
          x: 50,
          y: 50,
          width: 980,
          height: 980,
          label: 'content',
        },
      ],
    },
    brandSnapshot: {
      fonts: [
        {
          id: '6ba7b810-9dad-11d1-80b4-00c04fd430c8',
          family: 'Arial',
          variants: ['Regular', 'Bold'],
        },
      ],
      colors: [
        {
          id: '6ba7b811-9dad-11d1-80b4-00c04fd430c8',
          name: 'Primary',
          value: '#0066cc',
          usage: ['text', 'accent'],
        },
      ],
      logos: [
        {
          id: '6ba7b812-9dad-11d1-80b4-00c04fd430c8',
          assetId: '6ba7b813-9dad-11d1-80b4-00c04fd430c8',
          variant: 'light' as const,
          clearSpace: 20,
        },
      ],
    },
    layers: [
      {
        id: '6ba7b814-9dad-11d1-80b4-00c04fd430c8',
        name: 'Background',
        visible: true,
        locked: false,
        elementIds: [],
      },
    ],
    elements: [],
    metadata: {
      name: 'Test Design',
      workspaceId: '6ba7b815-9dad-11d1-80b4-00c04fd430c8',
      brandId: '6ba7b816-9dad-11d1-80b4-00c04fd430c8',
      createdBy: '6ba7b817-9dad-11d1-80b4-00c04fd430c8',
      createdAt: '2024-01-01T00:00:00Z',
      updatedAt: '2024-01-01T00:00:00Z',
    },
  };

  it('should validate a minimal document', () => {
    const result = validateSchema(validDocument);
    expect(result.valid).toBe(true);
    expect(result.errors).toHaveLength(0);
  });

  it('should reject invalid schema version', () => {
    const invalidDoc = { ...validDocument, schemaVersion: 'invalid' };
    const result = validateSchema(invalidDoc);
    expect(result.valid).toBe(false);
    expect(result.errors.some(e => e.code.includes('INVALID'))).toBe(true);
  });

  it('should reject negative canvas dimensions', () => {
    const invalidDoc = {
      ...validDocument,
      canvas: { ...validDocument.canvas, width: -100 },
    };
    const result = validateSchema(invalidDoc);
    expect(result.valid).toBe(false);
  });

  it('should detect duplicate element IDs', () => {
    const element = {
      id: '6ba7b818-9dad-11d1-80b4-00c04fd430c8',
      type: 'text' as const,
      layer: '6ba7b814-9dad-11d1-80b4-00c04fd430c8',
      x: 100,
      y: 100,
      width: 200,
      height: 50,
      rotation: 0,
      opacity: 1,
      zIndex: 1,
      visible: true,
      locked: false,
      content: 'Hello',
      fontFamily: 'Arial',
      fontWeight: 'Regular',
      fontSize: 24,
      lineHeight: 1.2,
      letterSpacing: 0,
      color: '#000000',
      alignment: 'left' as const,
      verticalAlignment: 'top' as const,
    };

    const docWithDuplicates = {
      ...validDocument,
      elements: [element, { ...element, id: '6ba7b818-9dad-11d1-80b4-00c04fd430c8' }],
    };

    const result = validateSchema(docWithDuplicates);
    expect(result.valid).toBe(false);
    expect(result.errors.some(e => e.code === 'DUPLICATE_ELEMENT_ID')).toBe(true);
  });
});

describe('Geometry Validator', () => {
  it('should detect overlapping boxes', () => {
    const box1 = { x: 0, y: 0, width: 100, height: 100 };
    const box2 = { x: 50, y: 50, width: 100, height: 100 };
    expect(boxesOverlap(box1, box2)).toBe(true);
  });

  it('should detect non-overlapping boxes', () => {
    const box1 = { x: 0, y: 0, width: 100, height: 100 };
    const box2 = { x: 150, y: 150, width: 100, height: 100 };
    expect(boxesOverlap(box1, box2)).toBe(false);
  });
});

describe('Comprehensive Validation', () => {
  it('should run all validation stages', () => {
    const validDocument = {
      schemaVersion: '1.0.0',
      id: '550e8400-e29b-41d4-a716-446655440000',
      canvas: {
        width: 1080,
        height: 1080,
        background: '#ffffff',
        platform: 'instagram',
        safeAreas: [],
      },
      brandSnapshot: {
        fonts: [],
        colors: [],
        logos: [],
      },
      layers: [],
      elements: [],
      metadata: {
        name: 'Test',
        workspaceId: '6ba7b815-9dad-11d1-80b4-00c04fd430c8',
        brandId: '6ba7b816-9dad-11d1-80b4-00c04fd430c8',
        createdBy: '6ba7b817-9dad-11d1-80b4-00c04fd430c8',
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-01-01T00:00:00Z',
      },
    };

    const result = validateDesign(validDocument);
    expect(result.schemaValid).toBe(true);
  });
});
