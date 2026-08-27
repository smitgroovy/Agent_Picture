/**
 * Layout Engine
 * Based on LAYOUT_ENGINE.md
 * 
 * Provides deterministic layout operations:
 * - Bounding box calculations
 * - Safe area enforcement
 * - Collision detection
 * - Text fitting
 * - Snapping
 * - Auto-repair
 */

import type { DesignDocument, DesignElement, CanvasConfig, SafeArea, TextElement } from '../types/design-types.js';
import {
  getBoundingBox,
  getRotatedBoundingBox,
  boxesOverlap,
  pointInBox,
  snapToGrid,
} from '../validators/geometry-validator.js';

export interface LayoutConfig {
  gridSize: number;
  snapThreshold: number;
  minElementSize: number;
  maxTextScale: number;
  minTextScale: number;
}

export const DEFAULT_LAYOUT_CONFIG: LayoutConfig = {
  gridSize: 10,
  snapThreshold: 5,
  minElementSize: 20,
  maxTextScale: 1.5,
  minTextScale: 0.5,
};

export interface CollisionInfo {
  elementId: string;
  collidesWith: string[];
  overlapsSafeArea: boolean;
  outsideCanvas: boolean;
}

export interface TextFitResult {
  fits: boolean;
  scaledFontSize?: number;
  lineCount?: number;
  overflowWidth?: number;
  overflowHeight?: number;
}

export interface RepairAction {
  elementId: string;
  action: 'move' | 'resize' | 'scale_text' | 'hide';
  originalValue: Record<string, unknown>;
  newValue: Record<string, unknown>;
  reason: string;
}

export interface LayoutValidationResult {
  valid: boolean;
  collisions: CollisionInfo[];
  safeAreaViolations: string[];
  canvasViolations: string[];
  textOverflow: string[];
  repairActions: RepairAction[];
}

/**
 * Check if element is within canvas bounds
 */
export function isWithinCanvas(element: DesignElement, canvas: CanvasConfig): boolean {
  const bbox = getRotatedBoundingBox(element);
  
  return (
    bbox.x >= 0 &&
    bbox.y >= 0 &&
    bbox.x + bbox.width <= canvas.width &&
    bbox.y + bbox.height <= canvas.height
  );
}

/**
 * Check if element overlaps with any safe area
 */
export function overlapsSafeArea(element: DesignElement, safeAreas: SafeArea[]): boolean {
  const elementBbox = getBoundingBox(element);
  
  for (const safeArea of safeAreas) {
    if (boxesOverlap(elementBbox, safeArea)) {
      return true;
    }
  }
  
  return false;
}

/**
 * Check if element is completely inside a safe area
 */
export function isInsideSafeArea(element: DesignElement, safeAreas: SafeArea[]): boolean {
  const elementBbox = getBoundingBox(element);
  
  for (const safeArea of safeAreas) {
    const topLeftIn = pointInBox(elementBbox.x, elementBbox.y, safeArea);
    const bottomRightIn = pointInBox(
      elementBbox.x + elementBbox.width,
      elementBbox.y + elementBbox.height,
      safeArea
    );
    
    if (topLeftIn && bottomRightIn) {
      return true;
    }
  }
  
  return false;
}

/**
 * Detect all collisions between elements
 */
export function detectCollisions(elements: DesignElement[]): CollisionInfo[] {
  const collisions: CollisionInfo[] = [];
  
  for (let i = 0; i < elements.length; i++) {
    const element = elements[i];
    const collidesWith: string[] = [];
    const bbox1 = getRotatedBoundingBox(element);
    
    for (let j = i + 1; j < elements.length; j++) {
      const other = elements[j];
      const bbox2 = getRotatedBoundingBox(other);
      
      if (boxesOverlap(bbox1, bbox2)) {
        collidesWith.push(other.id);
      }
    }
    
    if (collidesWith.length > 0) {
      collisions.push({
        elementId: element.id,
        collidesWith,
        overlapsSafeArea: false,
        outsideCanvas: false,
      });
    }
  }
  
  return collisions;
}

/**
 * Validate complete layout
 */
export function validateLayout(document: DesignDocument, config: LayoutConfig = DEFAULT_LAYOUT_CONFIG): LayoutValidationResult {
  const collisions: CollisionInfo[] = [];
  const safeAreaViolations: string[] = [];
  const canvasViolations: string[] = [];
  const textOverflow: string[] = [];
  const repairActions: RepairAction[] = [];
  
  const { elements, canvas, brandSnapshot } = document;
  
  // Check each element
  for (const element of elements) {
    const collisionInfo: CollisionInfo = {
      elementId: element.id,
      collidesWith: [],
      overlapsSafeArea: false,
      outsideCanvas: false,
    };
    
    // Check canvas bounds
    if (!isWithinCanvas(element, canvas)) {
      canvasViolations.push(element.id);
      collisionInfo.outsideCanvas = true;
      
      // Auto-repair: move inside canvas
      repairActions.push({
        elementId: element.id,
        action: 'move',
        originalValue: { x: element.x, y: element.y },
        newValue: {
          x: Math.max(0, Math.min(element.x, canvas.width - element.width)),
          y: Math.max(0, Math.min(element.y, canvas.height - element.height)),
        },
        reason: 'Element outside canvas bounds',
      });
    }
    
    // Check safe area compliance (for elements that should be inside safe areas)
    if (canvas.safeAreas.length > 0 && !isInsideSafeArea(element, canvas.safeAreas)) {
      // Only flag as violation if element type should be in safe area
      if (element.type === 'text' || element.type === 'logo') {
        safeAreaViolations.push(element.id);
        collisionInfo.overlapsSafeArea = true;
      }
    }
    
    // Check collisions with other elements
    const bbox1 = getRotatedBoundingBox(element);
    for (const other of elements) {
      if (other.id === element.id) continue;
      
      const bbox2 = getRotatedBoundingBox(other);
      if (boxesOverlap(bbox1, bbox2)) {
        collisionInfo.collidesWith.push(other.id);
      }
    }
    
    if (collisionInfo.collidesWith.length > 0 || collisionInfo.outsideCanvas || collisionInfo.overlapsSafeArea) {
      collisions.push(collisionInfo);
    }
    
    // Check text overflow
    if (element.type === 'text') {
      const fitResult = checkTextFit(element, brandSnapshot);
      if (!fitResult.fits) {
        textOverflow.push(element.id);
        
        // Auto-repair: scale text
        if (fitResult.scaledFontSize !== undefined) {
          repairActions.push({
            elementId: element.id,
            action: 'scale_text',
            originalValue: { fontSize: element.fontSize },
            newValue: { fontSize: fitResult.scaledFontSize },
            reason: 'Text overflow detected',
          });
        }
      }
    }
  }
  
  // Add collision repair actions
  for (const collision of collisions) {
    if (collision.collidesWith.length > 0 && !collision.outsideCanvas) {
      const element = elements.find(e => e.id === collision.elementId);
      if (element) {
        repairActions.push({
          elementId: element.id,
          action: 'move',
          originalValue: { x: element.x, y: element.y },
          newValue: { x: element.x, y: element.y + element.height + 10 },
          reason: `Collision with ${collision.collidesWith.join(', ')}`,
        });
      }
    }
  }
  
  return {
    valid: collisions.length === 0 && canvasViolations.length === 0 && safeAreaViolations.length === 0 && textOverflow.length === 0,
    collisions,
    safeAreaViolations,
    canvasViolations,
    textOverflow,
    repairActions,
  };
}

/**
 * Check if text fits within its bounding box
 */
export function checkTextFit(element: DesignElement, brandSnapshot: { fonts: Array<{ id: string; family: string; variants: string[] }> }): TextFitResult {
  if (element.type !== 'text') {
    return { fits: true };
  }
  
  // Estimate text dimensions (simplified - would need actual font metrics in production)
  const estimatedWidth = element.content.length * element.fontSize * 0.6;
  const estimatedHeight = element.fontSize * 1.2;
  
  if (estimatedWidth <= element.width && estimatedHeight <= element.height) {
    return { fits: true };
  }
  
  // Calculate scale needed to fit
  const widthScale = element.width / estimatedWidth;
  const heightScale = element.height / estimatedHeight;
  const scale = Math.min(widthScale, heightScale);
  
  const scaledFontSize = element.fontSize * scale;
  
  // Check if scale is within acceptable range
  if (scaledFontSize < element.fontSize * DEFAULT_LAYOUT_CONFIG.minTextScale) {
    return {
      fits: false,
      scaledFontSize,
      overflowWidth: estimatedWidth - element.width,
      overflowHeight: estimatedHeight - element.height,
    };
  }
  
  return {
    fits: false,
    scaledFontSize,
    overflowWidth: estimatedWidth - element.width,
    overflowHeight: estimatedHeight - element.height,
  };
}

/**
 * Snap element position to grid
 */
export function snapElementToGrid(element: DesignElement, gridSize: number = DEFAULT_LAYOUT_CONFIG.gridSize): DesignElement {
  return {
    ...element,
    x: snapToGrid(element.x, gridSize),
    y: snapToGrid(element.y, gridSize),
  };
}

/**
 * Apply repair actions to document
 */
export function applyRepairs(document: DesignDocument, repairs: RepairAction[]): DesignDocument {
  const repairedElements = document.elements.map(element => {
    const elementRepairs = repairs.filter(r => r.elementId === element.id);
    
    let repairedElement: DesignElement = { ...element };
    
    for (const repair of elementRepairs) {
      if (repair.action === 'move' && repair.newValue.x !== undefined && repair.newValue.y !== undefined) {
        repairedElement = { ...repairedElement, x: repair.newValue.x as number, y: repair.newValue.y as number };
      } else if (repair.action === 'resize' && repair.newValue.width !== undefined && repair.newValue.height !== undefined) {
        repairedElement = { ...repairedElement, width: repair.newValue.width as number, height: repair.newValue.height as number };
      } else if (repair.action === 'scale_text' && repair.newValue.fontSize !== undefined && element.type === 'text') {
        repairedElement = { ...repairedElement, fontSize: repair.newValue.fontSize as number } as TextElement & { type: 'text' };
      }
    }
    
    return repairedElement;
  });
  
  return {
    ...document,
    elements: repairedElements,
  };
}

/**
 * Auto-layout: validate and repair in one step
 */
export function autoLayout(document: DesignDocument, config: LayoutConfig = DEFAULT_LAYOUT_CONFIG): { document: DesignDocument; validation: LayoutValidationResult } {
  const validation = validateLayout(document, config);
  
  if (validation.valid) {
    return { document, validation };
  }
  
  const repairedDocument = applyRepairs(document, validation.repairActions);
  const revalidation = validateLayout(repairedDocument, config);
  
  return { document: repairedDocument, validation: revalidation };
}
