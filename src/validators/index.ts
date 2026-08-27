/**
 * Validators Index
 */

export {
  validateSchema,
  isValidSchema,
  validateDesignDocument,
  type ValidationResult,
  type ValidationError,
  type ValidationWarning,
} from './schema-validator.js';

export {
  validateGeometry,
  getBoundingBox,
  getRotatedBoundingBox,
  boxesOverlap,
  pointInBox,
  distanceBetweenElements,
  snapToGrid,
  repairCollision,
  type BoundingBox,
} from './geometry-validator.js';

export {
  validateBrand,
  isBrandCompliant,
} from './brand-validator.js';

export {
  validateTypography,
  isTypographyValid,
  estimateTextWidth,
  estimateTextHeight,
  calculateLineCount,
  repairTextOverflow,
} from './typography-validator.js';

/**
 * Combined validation runner
 */
import type { DesignDocument } from '../design-schema/schema.js';
import { validateSchema } from './schema-validator.js';
import { validateGeometry } from './geometry-validator.js';
import { validateBrand } from './brand-validator.js';
import { validateTypography } from './typography-validator.js';

export interface ComprehensiveValidationResult {
  valid: boolean;
  schemaValid: boolean;
  geometryValid: boolean;
  brandValid: boolean;
  typographyValid: boolean;
  errors: Array<{ stage: string; code: string; message: string }>;
  warnings: Array<{ stage: string; code: string; message: string }>;
}

/**
 * Run all validation stages
 */
export function validateDesign(document: unknown): ComprehensiveValidationResult {
  const errors: Array<{ stage: string; code: string; message: string }> = [];
  const warnings: Array<{ stage: string; code: string; message: string }> = [];

  // Stage 1: Schema validation
  const schemaResult = validateSchema(document);
  if (!schemaResult.valid) {
    for (const error of schemaResult.errors) {
      errors.push({
        stage: 'schema',
        code: error.code,
        message: error.message,
      });
    }
  }
  for (const warning of schemaResult.warnings) {
    warnings.push({
      stage: 'schema',
      code: warning.code,
      message: warning.message,
    });
  }

  // If schema is invalid, we can't reliably run other validations
  if (!schemaResult.valid) {
    return {
      valid: false,
      schemaValid: false,
      geometryValid: false,
      brandValid: false,
      typographyValid: false,
      errors,
      warnings,
    };
  }

  const doc = document as DesignDocument;

  // Stage 2: Asset validation (TODO - requires asset service)

  // Stage 3: Brand validation
  const brandResult = validateBrand(doc);
  if (!brandResult.valid) {
    for (const error of brandResult.errors) {
      errors.push({
        stage: 'brand',
        code: error.code,
        message: error.message,
      });
    }
  }
  for (const warning of brandResult.warnings) {
    warnings.push({
      stage: 'brand',
      code: warning.code,
      message: warning.message,
    });
  }

  // Stage 4: Geometry validation
  const geometryResult = validateGeometry(doc);
  if (!geometryResult.valid) {
    for (const error of geometryResult.errors) {
      errors.push({
        stage: 'geometry',
        code: error.code,
        message: error.message,
      });
    }
  }
  for (const warning of geometryResult.warnings) {
    warnings.push({
      stage: 'geometry',
      code: warning.code,
      message: warning.message,
    });
  }

  // Stage 5: Typography validation
  const typographyResult = validateTypography(doc);
  if (!typographyResult.valid) {
    for (const error of typographyResult.errors) {
      errors.push({
        stage: 'typography',
        code: error.code,
        message: error.message,
      });
    }
  }
  for (const warning of typographyResult.warnings) {
    warnings.push({
      stage: 'typography',
      code: warning.code,
      message: warning.message,
    });
  }

  // Stage 6: Render validation (TODO - requires render service)

  const isValid = errors.length === 0;

  return {
    valid: isValid,
    schemaValid: schemaResult.valid,
    geometryValid: geometryResult.valid,
    brandValid: brandResult.valid,
    typographyValid: typographyResult.valid,
    errors,
    warnings,
  };
}

/**
 * Quick validation check
 */
export function isValidDesign(document: unknown): boolean {
  return validateDesign(document).valid;
}
