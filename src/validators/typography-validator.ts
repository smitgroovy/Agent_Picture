/**
 * Typography Validator
 * Implements VALIDATION.md - Stage 5: Typography Validation
 */

import type { DesignDocument, TextElement } from '../design-schema/schema.js';
import type { ValidationResult, ValidationError, ValidationWarning } from './schema-validator.js';

// Approximate character widths for common fonts (in pixels at 16px)
const APPROX_CHAR_WIDTHS: Record<string, number> = {
  'Arial': 0.6,
  'Helvetica': 0.6,
  'Times New Roman': 0.65,
  'Georgia': 0.65,
  'Verdana': 0.65,
  'default': 0.6,
};

/**
 * Estimate text width based on content and font properties
 */
export function estimateTextWidth(
  text: string,
  fontSize: number,
  fontFamily: string,
  fontWeight: string = 'normal'
): number {
  const charWidth = APPROX_CHAR_WIDTHS[fontFamily] || APPROX_CHAR_WIDTHS['default'];
  const weightMultiplier = fontWeight === 'bold' ? 1.2 : 1.0;
  
  return text.length * fontSize * charWidth * weightMultiplier;
}

/**
 * Estimate text height based on line count and line height
 */
export function estimateTextHeight(
  lines: number,
  fontSize: number,
  lineHeight: number
): number {
  return lines * fontSize * lineHeight;
}

/**
 * Calculate number of lines needed for text given a max width
 */
export function calculateLineCount(
  text: string,
  maxWidth: number,
  fontSize: number,
  fontFamily: string,
  fontWeight: string = 'normal'
): number {
  const charWidth = APPROX_CHAR_WIDTHS[fontFamily] || APPROX_CHAR_WIDTHS['default'];
  const weightMultiplier = fontWeight === 'bold' ? 1.2 : 1.0;
  const effectiveCharWidth = fontSize * charWidth * weightMultiplier;
  
  const charsPerLine = Math.floor(maxWidth / effectiveCharWidth);
  if (charsPerLine <= 0) return text.length; // Each character on its own line
  
  const words = text.split(/\s+/);
  let lines = 1;
  let currentLineLength = 0;
  
  for (const word of words) {
    if (currentLineLength + word.length > charsPerLine) {
      lines++;
      currentLineLength = word.length;
    } else {
      currentLineLength += word.length + 1; // +1 for space
    }
  }
  
  return lines;
}

/**
 * Validate typography constraints
 */
export function validateTypography(document: DesignDocument): ValidationResult {
  const errors: ValidationError[] = [];
  const warnings: ValidationWarning[] = [];

  const { elements } = document;

  for (const element of elements) {
    if (element.type !== 'text') continue;

    const textElement = element as TextElement;

    // Check minimum font size
    if (textElement.fontSize < 8) {
      errors.push({
        code: 'FONT_TOO_SMALL',
        message: `Text element ${element.id} has font size ${textElement.fontSize}px, minimum is 8px`,
        path: ['elements', element.id, 'fontSize'],
        severity: 'error',
      });
    }

    // Check maximum font size (practical limit)
    if (textElement.fontSize > 500) {
      warnings.push({
        code: 'FONT_TOO_LARGE',
        message: `Text element ${element.id} has very large font size ${textElement.fontSize}px`,
        suggestion: 'Consider if this font size is intentional',
      });
    }

    // Check line height ratio
    if (textElement.lineHeight < 0.8 || textElement.lineHeight > 3.0) {
      warnings.push({
        code: 'INVALID_LINE_HEIGHT',
        message: `Text element ${element.id} has line height ${textElement.lineHeight}, recommended range is 0.8-3.0`,
        suggestion: 'Adjust line height for better readability',
      });
    }

    // Check letter spacing
    if (textElement.letterSpacing < -10 || textElement.letterSpacing > 50) {
      warnings.push({
        code: 'EXTREME_LETTER_SPACING',
        message: `Text element ${element.id} has extreme letter spacing ${textElement.letterSpacing}px`,
        suggestion: 'Verify letter spacing is intentional',
      });
    }

    // Check text overflow (estimated)
    const estimatedLines = calculateLineCount(
      textElement.content,
      element.width,
      textElement.fontSize,
      textElement.fontFamily,
      textElement.fontWeight
    );

    const estimatedHeight = estimateTextHeight(
      estimatedLines,
      textElement.fontSize,
      textElement.lineHeight
    );

    if (estimatedHeight > element.height) {
      errors.push({
        code: 'TEXT_OVERFLOW',
        message: `Text element ${element.id} will overflow its container (${Math.round(estimatedHeight)}px > ${element.height}px)`,
        path: ['elements', element.id],
        severity: 'error',
      });
    }

    // Check maxLines constraint
    if (textElement.maxLines && estimatedLines > textElement.maxLines) {
      warnings.push({
        code: 'EXCEEDS_MAX_LINES',
        message: `Text element ${element.id} exceeds maxLines constraint (${estimatedLines} > ${textElement.maxLines})`,
        suggestion: 'Reduce text content or increase container height',
      });
    }

    // Check contrast (basic check - should be enhanced with actual color analysis)
    // This is a simplified check; proper contrast validation requires WCAG algorithms
    if (textElement.color.toLowerCase() === '#ffffff' || textElement.color.toLowerCase() === '#fff') {
      warnings.push({
        code: 'WHITE_TEXT_CONTRAST',
        message: `Text element ${element.id} uses white text - verify sufficient contrast with background`,
        suggestion: 'Ensure background provides adequate contrast for accessibility',
      });
    }

    // Check for empty content
    if (!textElement.content.trim()) {
      warnings.push({
        code: 'EMPTY_TEXT',
        message: `Text element ${element.id} has empty or whitespace-only content`,
        suggestion: 'Add content or remove the element',
      });
    }

    // Check text alignment validity
    if (!['left', 'center', 'right', 'justify'].includes(textElement.alignment)) {
      errors.push({
        code: 'INVALID_ALIGNMENT',
        message: `Text element ${element.id} has invalid alignment "${textElement.alignment}"`,
        path: ['elements', element.id, 'alignment'],
        severity: 'error',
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
 * Attempt to repair text overflow by reducing font size
 */
export function repairTextOverflow(
  element: TextElement,
  targetHeight: number
): TextElement {
  let newFontSize = element.fontSize;
  const minFontSize = 8;

  while (newFontSize > minFontSize) {
    const estimatedLines = calculateLineCount(
      element.content,
      element.width,
      newFontSize,
      element.fontFamily,
      element.fontWeight
    );

    const estimatedHeight = estimateTextHeight(
      estimatedLines,
      newFontSize,
      element.lineHeight
    );

    if (estimatedHeight <= targetHeight) {
      return {
        ...element,
        fontSize: newFontSize,
      };
    }

    newFontSize -= 1;
  }

  // Return with minimum font size if repair not fully possible
  return {
    ...element,
    fontSize: minFontSize,
  };
}

/**
 * Quick typography validation check
 */
export function isTypographyValid(document: DesignDocument): boolean {
  return validateTypography(document).valid;
}
