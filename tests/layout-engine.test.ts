/**
 * Layout Engine Tests
 */

import { describe, it, expect } from 'vitest';
import {
  validateLayout,
  autoLayout,
  isWithinCanvas,
  isInsideSafeArea,
  detectCollisions,
  checkTextFit,
  snapElementToGrid,
  DEFAULT_LAYOUT_CONFIG,
} from '../src/layout-engine/index.js';
import type { DesignDocument } from '../src/types/design-types.js';

const createValidDocument = (overrides?: Partial<DesignDocument>): DesignDocument => ({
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
    colors: [],
    logos: [],
  },
  layers: [],
  elements: [],
  metadata: {
    name: 'Test Design',
    workspaceId: '6ba7b815-9dad-11d1-80b4-00c04fd430c8',
    brandId: '6ba7b816-9dad-11d1-80b4-00c04fd430c8',
    createdBy: '6ba7b817-9dad-11d1-80b4-00c04fd430c8',
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
  },
  ...overrides,
});

describe('Layout Engine - Canvas Bounds', () => {
  it('should validate element within canvas', () => {
    const doc = createValidDocument({
      elements: [
        {
          id: 'elem-1',
          type: 'text',
          layer: 'layer-1',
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
          alignment: 'left',
          verticalAlignment: 'top',
        },
      ],
    });

    const result = validateLayout(doc);
    expect(result.canvasViolations).toHaveLength(0);
  });

  it('should detect element outside canvas', () => {
    const doc = createValidDocument({
      elements: [
        {
          id: 'elem-outside',
          type: 'text',
          layer: 'layer-1',
          x: 2000, // Outside 1080 width
          y: 100,
          width: 200,
          height: 50,
          rotation: 0,
          opacity: 1,
          zIndex: 1,
          visible: true,
          locked: false,
          content: 'Outside',
          fontFamily: 'Arial',
          fontWeight: 'Regular',
          fontSize: 24,
          lineHeight: 1.2,
          letterSpacing: 0,
          color: '#000000',
          alignment: 'left',
          verticalAlignment: 'top',
        },
      ],
    });

    const result = validateLayout(doc);
    expect(result.canvasViolations).toContain('elem-outside');
    expect(result.repairActions.some(r => r.action === 'move')).toBe(true);
  });
});

describe('Layout Engine - Safe Areas', () => {
  it('should validate text inside safe area', () => {
    const doc = createValidDocument({
      elements: [
        {
          id: 'elem-safe',
          type: 'text',
          layer: 'layer-1',
          x: 100,
          y: 100,
          width: 200,
          height: 50,
          rotation: 0,
          opacity: 1,
          zIndex: 1,
          visible: true,
          locked: false,
          content: 'Inside safe area',
          fontFamily: 'Arial',
          fontWeight: 'Regular',
          fontSize: 24,
          lineHeight: 1.2,
          letterSpacing: 0,
          color: '#000000',
          alignment: 'left',
          verticalAlignment: 'top',
        },
      ],
    });

    const result = validateLayout(doc);
    expect(result.safeAreaViolations).toHaveLength(0);
  });

  it('should detect text outside safe area', () => {
    const doc = createValidDocument({
      elements: [
        {
          id: 'elem-unsafe',
          type: 'text',
          layer: 'layer-1',
          x: 10, // Outside safe area (starts at x=50)
          y: 10,
          width: 30,
          height: 30,
          rotation: 0,
          opacity: 1,
          zIndex: 1,
          visible: true,
          locked: false,
          content: 'X',
          fontFamily: 'Arial',
          fontWeight: 'Regular',
          fontSize: 24,
          lineHeight: 1.2,
          letterSpacing: 0,
          color: '#000000',
          alignment: 'left',
          verticalAlignment: 'top',
        },
      ],
    });

    const result = validateLayout(doc);
    expect(result.safeAreaViolations).toContain('elem-unsafe');
  });
});

describe('Layout Engine - Collisions', () => {
  it('should detect overlapping elements', () => {
    const doc = createValidDocument({
      elements: [
        {
          id: 'elem-1',
          type: 'text',
          layer: 'layer-1',
          x: 100,
          y: 100,
          width: 200,
          height: 50,
          rotation: 0,
          opacity: 1,
          zIndex: 1,
          visible: true,
          locked: false,
          content: 'First',
          fontFamily: 'Arial',
          fontWeight: 'Regular',
          fontSize: 24,
          lineHeight: 1.2,
          letterSpacing: 0,
          color: '#000000',
          alignment: 'left',
          verticalAlignment: 'top',
        },
        {
          id: 'elem-2',
          type: 'text',
          layer: 'layer-1',
          x: 150, // Overlaps with elem-1
          y: 120,
          width: 200,
          height: 50,
          rotation: 0,
          opacity: 1,
          zIndex: 2,
          visible: true,
          locked: false,
          content: 'Second',
          fontFamily: 'Arial',
          fontWeight: 'Regular',
          fontSize: 24,
          lineHeight: 1.2,
          letterSpacing: 0,
          color: '#000000',
          alignment: 'left',
          verticalAlignment: 'top',
        },
      ],
    });

    const result = validateLayout(doc);
    expect(result.collisions.length).toBeGreaterThan(0);
  });

  it('should not detect non-overlapping elements', () => {
    const doc = createValidDocument({
      elements: [
        {
          id: 'elem-1',
          type: 'text',
          layer: 'layer-1',
          x: 100,
          y: 100,
          width: 100,
          height: 50,
          rotation: 0,
          opacity: 1,
          zIndex: 1,
          visible: true,
          locked: false,
          content: 'First',
          fontFamily: 'Arial',
          fontWeight: 'Regular',
          fontSize: 24,
          lineHeight: 1.2,
          letterSpacing: 0,
          color: '#000000',
          alignment: 'left',
          verticalAlignment: 'top',
        },
        {
          id: 'elem-2',
          type: 'text',
          layer: 'layer-1',
          x: 300, // No overlap
          y: 300,
          width: 100,
          height: 50,
          rotation: 0,
          opacity: 1,
          zIndex: 2,
          visible: true,
          locked: false,
          content: 'Second',
          fontFamily: 'Arial',
          fontWeight: 'Regular',
          fontSize: 24,
          lineHeight: 1.2,
          letterSpacing: 0,
          color: '#000000',
          alignment: 'left',
          verticalAlignment: 'top',
        },
      ],
    });

    const result = validateLayout(doc);
    expect(result.collisions).toHaveLength(0);
  });
});

describe('Layout Engine - Text Fit', () => {
  it('should validate text that fits', () => {
    const element = {
      id: 'text-1',
      type: 'text' as const,
      layer: 'layer-1',
      x: 100,
      y: 100,
      width: 500,
      height: 100,
      rotation: 0,
      opacity: 1,
      zIndex: 1,
      visible: true,
      locked: false,
      content: 'Short text',
      fontFamily: 'Arial',
      fontWeight: 'Regular',
      fontSize: 24,
      lineHeight: 1.2,
      letterSpacing: 0,
      color: '#000000',
      alignment: 'left' as const,
      verticalAlignment: 'top' as const,
    };

    const result = checkTextFit(element, { fonts: [] });
    expect(result.fits).toBe(true);
  });

  it('should detect text overflow', () => {
    const element = {
      id: 'text-overflow',
      type: 'text' as const,
      layer: 'layer-1',
      x: 100,
      y: 100,
      width: 50, // Too narrow
      height: 30,
      rotation: 0,
      opacity: 1,
      zIndex: 1,
      visible: true,
      locked: false,
      content: 'This is a very long text that will definitely overflow the small bounding box',
      fontFamily: 'Arial',
      fontWeight: 'Regular',
      fontSize: 24,
      lineHeight: 1.2,
      letterSpacing: 0,
      color: '#000000',
      alignment: 'left' as const,
      verticalAlignment: 'top' as const,
    };

    const result = checkTextFit(element, { fonts: [] });
    expect(result.fits).toBe(false);
    expect(result.scaledFontSize).toBeDefined();
  });
});

describe('Layout Engine - Snapping', () => {
  it('should snap element to grid', () => {
    const element = {
      id: 'elem-snap',
      type: 'text' as const,
      layer: 'layer-1',
      x: 103, // Not on grid
      y: 107,
      width: 200,
      height: 50,
      rotation: 0,
      opacity: 1,
      zIndex: 1,
      visible: true,
      locked: false,
      content: 'Snap me',
      fontFamily: 'Arial',
      fontWeight: 'Regular',
      fontSize: 24,
      lineHeight: 1.2,
      letterSpacing: 0,
      color: '#000000',
      alignment: 'left' as const,
      verticalAlignment: 'top' as const,
    };

    const snapped = snapElementToGrid(element, 10);
    expect(snapped.x).toBe(100);
    expect(snapped.y).toBe(110);
  });
});

describe('Layout Engine - Auto Repair', () => {
  it('should auto-repair layout violations', () => {
    const doc = createValidDocument({
      elements: [
        {
          id: 'elem-repair',
          type: 'text',
          layer: 'layer-1',
          x: 2000, // Outside canvas
          y: 100,
          width: 200,
          height: 50,
          rotation: 0,
          opacity: 1,
          zIndex: 1,
          visible: true,
          locked: false,
          content: 'Repair me',
          fontFamily: 'Arial',
          fontWeight: 'Regular',
          fontSize: 24,
          lineHeight: 1.2,
          letterSpacing: 0,
          color: '#000000',
          alignment: 'left',
          verticalAlignment: 'top',
        },
      ],
    });

    const { document: repaired, validation } = autoLayout(doc);
    // After repair, element should be moved inside canvas (x <= 880 since width is 200 and canvas is 1080)
    expect(repaired.elements[0].x).toBe(880);
  });
});
