/**
 * Schema Validator
 * Implements VALIDATION.md - Stage 1: Schema Validation
 */

import { DesignDocumentSchema, type DesignDocument } from '../design-schema/schema.js';
import { z } from 'zod';

export interface ValidationResult {
  valid: boolean;
  errors: ValidationError[];
  warnings: ValidationWarning[];
}

export interface ValidationError {
  code: string;
  message: string;
  path: string[];
  severity: 'error' | 'warning' | 'info';
}

export interface ValidationWarning {
  code: string;
  message: string;
  suggestion?: string;
}

/**
 * Validate a design document against the canonical schema
 */
export function validateSchema(document: unknown): ValidationResult {
  const errors: ValidationError[] = [];
  const warnings: ValidationWarning[] = [];

  try {
    const result = DesignDocumentSchema.safeParse(document);

    if (!result.success) {
      for (const issue of result.error.issues) {
        errors.push({
          code: `SCHEMA_${issue.code.toUpperCase()}`,
          message: issue.message,
          path: issue.path.map(String),
          severity: 'error',
        });
      }

      return {
        valid: false,
        errors,
        warnings,
      };
    }

    // Additional cross-field validations
    const doc = result.data;
    const crossValidation = validateCrossFieldConstraints(doc);
    errors.push(...crossValidation.errors);
    warnings.push(...crossValidation.warnings);

    // Validate element IDs match layer references
    const idValidation = validateElementLayerReferences(doc);
    errors.push(...idValidation.errors);
    warnings.push(...idValidation.warnings);

    // Validate unique IDs
    const uniqueValidation = validateUniqueIds(doc);
    errors.push(...uniqueValidation.errors);
    warnings.push(...uniqueValidation.warnings);

    return {
      valid: errors.length === 0,
      errors,
      warnings,
    };
  } catch (error) {
    const unexpectedError: ValidationError = {
      code: 'UNEXPECTED_ERROR',
      message: error instanceof Error ? error.message : 'Unknown validation error',
      path: [],
      severity: 'error',
    };

    return {
      valid: false,
      errors: [unexpectedError],
      warnings,
    };
  }
}

/**
 * Cross-field constraint validation
 */
function validateCrossFieldConstraints(doc: DesignDocument): ValidationResult {
  const errors: ValidationError[] = [];
  const warnings: ValidationWarning[] = [];

  // Validate all elements are within canvas bounds (considering rotation)
  for (const element of doc.elements) {
    if (element.x < 0 || element.y < 0) {
      errors.push({
        code: 'ELEMENT_OUT_OF_BOUNDS',
        message: `Element ${element.id} has negative coordinates`,
        path: ['elements', element.id],
        severity: 'error',
      });
    }

    // Check if element extends beyond canvas
    const rightEdge = element.x + element.width;
    const bottomEdge = element.y + element.height;

    if (rightEdge > doc.canvas.width || bottomEdge > doc.canvas.height) {
      warnings.push({
        code: 'ELEMENT_PARTIALLY_OUTSIDE',
        message: `Element ${element.id} extends beyond canvas boundaries`,
        suggestion: 'Consider resizing or repositioning the element',
      });
    }
  }

  // Validate brand fonts are used
  const approvedFontFamilies = new Set(
    doc.brandSnapshot.fonts.map((f) => f.family)
  );

  for (const element of doc.elements) {
    if (element.type === 'text') {
      if (!approvedFontFamilies.has(element.fontFamily)) {
        errors.push({
          code: 'UNAPPROVED_FONT',
          message: `Font "${element.fontFamily}" is not in brand snapshot`,
          path: ['elements', element.id, 'fontFamily'],
          severity: 'error',
        });
      }
    }
  }

  // Validate logo clear space
  for (const element of doc.elements) {
    if (element.type === 'logo') {
      const logoDef = doc.brandSnapshot.logos.find((l) => l.assetId === element.assetId);
      if (logoDef && element.clearSpace < logoDef.clearSpace) {
        errors.push({
          code: 'INSUFFICIENT_LOGO_CLEAR_SPACE',
          message: `Logo ${element.id} has insufficient clear space`,
          path: ['elements', element.id, 'clearSpace'],
          severity: 'error',
        });
      }
    }
  }

  return { valid: errors.length === 0, errors, warnings };
}

/**
 * Validate that all element IDs are referenced in layers
 */
function validateElementLayerReferences(doc: DesignDocument): ValidationResult {
  const errors: ValidationError[] = [];
  const warnings: ValidationWarning[] = [];

  const allElementIds = new Set(doc.elements.map((e) => e.id));
  const referencedElementIds = new Set(
    doc.layers.flatMap((layer) => layer.elementIds)
  );

  // Check for orphaned elements (not in any layer)
  for (const elementId of allElementIds) {
    if (!referencedElementIds.has(elementId)) {
      warnings.push({
        code: 'ORPHANED_ELEMENT',
        message: `Element ${elementId} is not referenced in any layer`,
        suggestion: 'Add the element to a layer or remove it',
      });
    }
  }

  // Check for dangling layer references
  for (const layer of doc.layers) {
    for (const elementId of layer.elementIds) {
      if (!allElementIds.has(elementId)) {
        errors.push({
          code: 'DANGLING_LAYER_REFERENCE',
          message: `Layer ${layer.name} references non-existent element ${elementId}`,
          path: ['layers', layer.id, 'elementIds'],
          severity: 'error',
        });
      }
    }
  }

  return { valid: errors.length === 0, errors, warnings };
}

/**
 * Validate uniqueness of IDs across the document
 */
function validateUniqueIds(doc: DesignDocument): ValidationResult {
  const errors: ValidationError[] = [];
  const warnings: ValidationWarning[] = [];

  const elementIds = new Set<string>();
  const layerIds = new Set<string>();

  // Check element ID uniqueness
  for (const element of doc.elements) {
    if (elementIds.has(element.id)) {
      errors.push({
        code: 'DUPLICATE_ELEMENT_ID',
        message: `Duplicate element ID: ${element.id}`,
        path: ['elements'],
        severity: 'error',
      });
    }
    elementIds.add(element.id);
  }

  // Check layer ID uniqueness
  for (const layer of doc.layers) {
    if (layerIds.has(layer.id)) {
      errors.push({
        code: 'DUPLICATE_LAYER_ID',
        message: `Duplicate layer ID: ${layer.id}`,
        path: ['layers'],
        severity: 'error',
      });
    }
    layerIds.add(layer.id);
  }

  return { valid: errors.length === 0, errors, warnings };
}

/**
 * Quick validation check (returns boolean only)
 */
export function isValidSchema(document: unknown): boolean {
  return validateSchema(document).valid;
}

/**
 * Alias for validateSchema - used by AI planner
 */
export const validateDesignDocument = validateSchema;
