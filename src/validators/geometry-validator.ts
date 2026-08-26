/**
 * Geometry Validator
 * Implements VALIDATION.md - Stage 4: Geometry Validation
 */

import type { DesignDocument, DesignElement } from '../design-schema/schema.js';
import type { ValidationResult, ValidationError, ValidationWarning } from './schema-validator.js';

export interface BoundingBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

/**
 * Get bounding box for an element (without rotation)
 */
export function getBoundingBox(element: DesignElement): BoundingBox {
  return {
    x: element.x,
    y: element.y,
    width: element.width,
    height: element.height,
  };
}

/**
 * Get bounding box for a rotated element
 */
export function getRotatedBoundingBox(element: DesignElement): BoundingBox {
  if (element.rotation === 0) {
    return getBoundingBox(element);
  }

  const radians = (element.rotation * Math.PI) / 180;
  const cos = Math.abs(Math.cos(radians));
  const sin = Math.abs(Math.sin(radians));

  // Calculate the bounding box of a rotated rectangle
  const newWidth = element.width * cos + element.height * sin;
  const newHeight = element.width * sin + element.height * cos;

  // Center point
  const centerX = element.x + element.width / 2;
  const centerY = element.y + element.height / 2;

  return {
    x: centerX - newWidth / 2,
    y: centerY - newHeight / 2,
    width: newWidth,
    height: newHeight,
  };
}

/**
 * Check if two bounding boxes overlap
 */
export function boxesOverlap(box1: BoundingBox, box2: BoundingBox): boolean {
  return !(
    box1.x + box1.width < box2.x ||
    box2.x + box2.width < box1.x ||
    box1.y + box1.height < box2.y ||
    box2.y + box2.height < box1.y
  );
}

/**
 * Check if a point is inside a bounding box
 */
export function pointInBox(x: number, y: number, box: BoundingBox): boolean {
  return x >= box.x && x <= box.x + box.width && y >= box.y && y <= box.y + box.height;
}

/**
 * Validate geometry constraints
 */
export function validateGeometry(document: DesignDocument): ValidationResult {
  const errors: ValidationError[] = [];
  const warnings: ValidationWarning[] = [];

  const { canvas, elements, brandSnapshot } = document;

  // Validate safe area violations
  for (const element of elements) {
    const elementBox = getRotatedBoundingBox(element);

    for (const safeArea of canvas.safeAreas) {
      // Check if element violates safe area (elements should typically be INSIDE safe areas)
      const isInsideSafeArea =
        elementBox.x >= safeArea.x &&
        elementBox.y >= safeArea.y &&
        elementBox.x + elementBox.width <= safeArea.x + safeArea.width &&
        elementBox.y + elementBox.height <= safeArea.y + safeArea.height;

      if (!isInsideSafeArea && safeArea.label === 'content') {
        warnings.push({
          code: 'OUTSIDE_SAFE_AREA',
          message: `Element ${element.id} extends outside the content safe area`,
          suggestion: 'Move the element inside the safe area to avoid cropping',
        });
      }
    }
  }

  // Validate minimum dimensions
  for (const element of elements) {
    if (element.width < 1 || element.height < 1) {
      errors.push({
        code: 'INVALID_DIMENSIONS',
        message: `Element ${element.id} has invalid dimensions`,
        path: ['elements', element.id],
        severity: 'error',
      });
    }

    // Text minimum readable size
    if (element.type === 'text' && element.fontSize < 8) {
      errors.push({
        code: 'FONT_TOO_SMALL',
        message: `Text element ${element.id} has font size below minimum (8px)`,
        path: ['elements', element.id, 'fontSize'],
        severity: 'error',
      });
    }
  }

  // Detect collisions between elements
  const collisionPairs: Array<[DesignElement, DesignElement]> = [];
  for (let i = 0; i < elements.length; i++) {
    for (let j = i + 1; j < elements.length; j++) {
      const elem1 = elements[i];
      const elem2 = elements[j];

      // Skip if either element is locked or invisible
      if (elem1.locked || elem2.locked || !elem1.visible || !elem2.visible) {
        continue;
      }

      // Skip logo clear space checks (handled separately)
      if (elem1.type === 'logo' || elem2.type === 'logo') {
        continue;
      }

      const box1 = getRotatedBoundingBox(elem1);
      const box2 = getRotatedBoundingBox(elem2);

      if (boxesOverlap(box1, box2)) {
        collisionPairs.push([elem1, elem2]);
      }
    }
  }

  // Report collisions as warnings (can be auto-repaired)
  for (const [elem1, elem2] of collisionPairs) {
    warnings.push({
      code: 'ELEMENT_COLLISION',
      message: `Elements ${elem1.id} and ${elem2.id} overlap`,
      suggestion: `Move ${elem2.id} or adjust positioning`,
    });
  }

  // Validate canvas bounds
  for (const element of elements) {
    const box = getRotatedBoundingBox(element);

    // Check if completely outside canvas
    if (
      box.x + box.width < 0 ||
      box.x > canvas.width ||
      box.y + box.height < 0 ||
      box.y > canvas.height
    ) {
      errors.push({
        code: 'ELEMENT_OUTSIDE_CANVAS',
        message: `Element ${element.id} is completely outside the canvas`,
        path: ['elements', element.id],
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
 * Calculate distance between two elements
 */
export function distanceBetweenElements(
  elem1: DesignElement,
  elem2: DesignElement
): number {
  const box1 = getBoundingBox(elem1);
  const box2 = getBoundingBox(elem2);

  // Find closest points
  const closestX = Math.max(box1.x, Math.min(box2.x, box1.x + box1.width));
  const closestY = Math.max(box1.y, Math.min(box2.y, box1.y + box1.height));

  const dx = closestX - Math.max(box2.x, Math.min(closestX, box2.x + box2.width));
  const dy = closestY - Math.max(box2.y, Math.min(closestY, box2.y + box2.height));

  return Math.sqrt(dx * dx + dy * dy);
}

/**
 * Snap a value to a grid
 */
export function snapToGrid(value: number, gridSize: number): number {
  return Math.round(value / gridSize) * gridSize;
}

/**
 * Move element to avoid collision with another element
 */
export function repairCollision(
  element: DesignElement,
  obstacle: DesignElement,
  direction: 'up' | 'down' | 'left' | 'right'
): DesignElement {
  const elementBox = getBoundingBox(element);
  const obstacleBox = getBoundingBox(obstacle);

  let newX = element.x;
  let newY = element.y;

  switch (direction) {
    case 'down':
      newY = obstacleBox.y + obstacleBox.height + 8; // 8px gap
      break;
    case 'up':
      newY = obstacleBox.y - elementBox.height - 8;
      break;
    case 'right':
      newX = obstacleBox.x + obstacleBox.width + 8;
      break;
    case 'left':
      newX = obstacleBox.x - elementBox.width - 8;
      break;
  }

  return {
    ...element,
    x: newX,
    y: newY,
  };
}
