/**
 * Brand Validator
 * Implements VALIDATION.md - Stage 3: Brand Validation
 */

import type { DesignDocument, TextElement, LogoElement } from '../design-schema/schema.js';
import type { ValidationResult, ValidationError, ValidationWarning } from './schema-validator.js';

/**
 * Validate brand compliance
 */
export function validateBrand(document: DesignDocument): ValidationResult {
  const errors: ValidationError[] = [];
  const warnings: ValidationWarning[] = [];

  const { brandSnapshot, elements } = document;

  // Create lookup maps for brand assets
  const approvedFontFamilies = new Set(
    brandSnapshot.fonts.flatMap((f) => f.variants)
  );
  const approvedColors = new Set(brandSnapshot.colors.map((c) => c.value.toLowerCase()));
  const approvedLogoAssetIds = new Set(brandSnapshot.logos.map((l) => l.assetId));

  // Validate text elements
  for (const element of elements) {
    if (element.type === 'text') {
      const textElement = element as TextElement;

      // Font validation
      if (!approvedFontFamilies.has(textElement.fontFamily)) {
        errors.push({
          code: 'UNAPPROVED_FONT',
          message: `Font "${textElement.fontFamily}" is not in the brand snapshot`,
          path: ['elements', element.id, 'fontFamily'],
          severity: 'error',
        });
      }

      // Color validation - check if text color matches brand colors
      const normalizedColor = textElement.color.toLowerCase();
      if (!normalizedColor.startsWith('#')) {
        warnings.push({
          code: 'NON_HEX_COLOR',
          message: `Text element ${element.id} uses non-hex color format`,
          suggestion: 'Use hex color format for consistency',
        });
      }

      // Check against brand colors (optional, depending on strictness)
      // For now, we allow any color but warn if it's not in brand palette
      if (!approvedColors.has(normalizedColor)) {
        warnings.push({
          code: 'OFF_BRAND_COLOR',
          message: `Text element ${element.id} uses a color not in the brand palette`,
          suggestion: 'Consider using a brand-approved color',
        });
      }
    }

    // Validate logo elements
    if (element.type === 'logo') {
      const logoElement = element as LogoElement;

      // Check if logo asset exists in brand snapshot
      if (!approvedLogoAssetIds.has(logoElement.assetId)) {
        errors.push({
          code: 'UNAPPROVED_LOGO',
          message: `Logo asset ${logoElement.assetId} is not in the brand snapshot`,
          path: ['elements', element.id, 'assetId'],
          severity: 'error',
        });
      }

      // Validate clear space
      const logoDef = brandSnapshot.logos.find((l) => l.assetId === logoElement.assetId);
      if (logoDef && logoElement.clearSpace < logoDef.clearSpace) {
        errors.push({
          code: 'INSUFFICIENT_LOGO_CLEAR_SPACE',
          message: `Logo ${element.id} has clear space ${logoElement.clearSpace}px, minimum required is ${logoDef.clearSpace}px`,
          path: ['elements', element.id, 'clearSpace'],
          severity: 'error',
        });
      }

      // Validate logo variant
      if (!['light', 'dark', 'monochrome'].includes(logoElement.variant)) {
        errors.push({
          code: 'INVALID_LOGO_VARIANT',
          message: `Logo ${element.id} has invalid variant "${logoElement.variant}"`,
          path: ['elements', element.id, 'variant'],
          severity: 'error',
        });
      }
    }

    // Validate shape colors
    if (element.type === 'shape') {
      const normalizedFill = element.fill.toLowerCase();
      if (
        normalizedFill.startsWith('#') &&
        !approvedColors.has(normalizedFill)
      ) {
        warnings.push({
          code: 'OFF_BRAND_COLOR',
          message: `Shape ${element.id} uses a fill color not in the brand palette`,
          suggestion: 'Consider using a brand-approved color',
        });
      }
    }
  }

  // Validate that at least one logo is present (if brand has logos)
  if (brandSnapshot.logos.length > 0) {
    const hasLogo = elements.some((e) => e.type === 'logo');
    if (!hasLogo) {
      warnings.push({
        code: 'MISSING_LOGO',
        message: 'Design does not include any logo elements',
        suggestion: 'Consider adding a logo from the brand snapshot',
      });
    }
  }

  // Validate logo placement (should be in safe areas typically)
  const logoElements = elements.filter((e) => e.type === 'logo');
  for (const logo of logoElements) {
    const logoBox = {
      x: logo.x,
      y: logo.y,
      width: logo.width,
      height: logo.height,
    };

    // Check if logo is completely outside all safe areas
    const isInAnySafeArea = document.canvas.safeAreas.some((safeArea) => {
      return (
        logoBox.x >= safeArea.x &&
        logoBox.y >= safeArea.y &&
        logoBox.x + logoBox.width <= safeArea.x + safeArea.width &&
        logoBox.y + logoBox.height <= safeArea.y + safeArea.height
      );
    });

    if (!isInAnySafeArea && document.canvas.safeAreas.length > 0) {
      warnings.push({
        code: 'LOGO_OUTSIDE_SAFE_AREA',
        message: `Logo ${logo.id} is positioned outside all safe areas`,
        suggestion: 'Move logo to a safe area to ensure visibility',
      });
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
  };
}

/**
 * Quick brand validation check
 */
export function isBrandCompliant(document: DesignDocument): boolean {
  return validateBrand(document).valid;
}
