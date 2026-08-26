/**
 * Zod Schema for Design Document Validation
 * Based on DESIGN_SCHEMA.md and VALIDATION.md
 */

import { z } from 'zod';

// Element type enum
const ElementTypeSchema = z.enum(['text', 'image', 'shape', 'icon', 'logo']);

// Safe area definition
const SafeAreaSchema = z.object({
  x: z.number().finite(),
  y: z.number().finite(),
  width: z.number().positive(),
  height: z.number().positive(),
  label: z.string().optional(),
});

// Canvas configuration
const CanvasConfigSchema = z.object({
  width: z.number().positive(),
  height: z.number().positive(),
  background: z.string(),
  platform: z.string(),
  safeAreas: z.array(SafeAreaSchema),
});

// Brand definitions
const FontDefinitionSchema = z.object({
  id: z.string().uuid(),
  family: z.string().min(1),
  variants: z.array(z.string()),
  url: z.string().url().optional(),
});

const ColorDefinitionSchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(1),
  value: z.string().regex(/^#?[0-9A-Fa-f]{6}([0-9A-Fa-f]{2})?$/),
  usage: z.array(z.string()),
});

const LogoDefinitionSchema = z.object({
  id: z.string().uuid(),
  assetId: z.string().uuid(),
  variant: z.enum(['light', 'dark', 'monochrome']),
  clearSpace: z.number().nonnegative(),
});

const BrandSnapshotSchema = z.object({
  fonts: z.array(FontDefinitionSchema),
  colors: z.array(ColorDefinitionSchema),
  logos: z.array(LogoDefinitionSchema),
});

// Base element schema
const BaseElementSchema = z.object({
  id: z.string().uuid(),
  type: ElementTypeSchema,
  layer: z.string().uuid(),
  x: z.number().finite(),
  y: z.number().finite(),
  width: z.number().positive(),
  height: z.number().positive(),
  rotation: z.number().finite(),
  opacity: z.number().min(0).max(1),
  zIndex: z.number().int(),
  visible: z.boolean(),
  locked: z.boolean(),
});

// Text element
const TextElementSchema = BaseElementSchema.extend({
  type: z.literal('text'),
  content: z.string(),
  fontFamily: z.string().min(1),
  fontWeight: z.string(),
  fontSize: z.number().positive(),
  lineHeight: z.number().positive(),
  letterSpacing: z.number(),
  color: z.string().regex(/^#?[0-9A-Fa-f]{6}([0-9A-Fa-f]{2})?$/),
  alignment: z.enum(['left', 'center', 'right', 'justify']),
  verticalAlignment: z.enum(['top', 'middle', 'bottom']),
  maxLines: z.number().int().positive().optional(),
});

// Image filter
const ImageFilterSchema = z.object({
  type: z.enum(['brightness', 'contrast', 'saturation', 'grayscale', 'blur']),
  value: z.number(),
});

// Image element
const ImageElementSchema = BaseElementSchema.extend({
  type: z.literal('image'),
  assetId: z.string().uuid(),
  fit: z.enum(['contain', 'cover', 'fill', 'none']),
  crop: z
    .object({
      x: z.number(),
      y: z.number(),
      width: z.number().positive(),
      height: z.number().positive(),
    })
    .optional(),
  focalPoint: z
    .object({
      x: z.number(),
      y: z.number(),
    })
    .optional(),
  borderRadius: z.number().nonnegative().optional(),
  filters: z.array(ImageFilterSchema).optional(),
});

// Shape element
const ShapeElementSchema = BaseElementSchema.extend({
  type: z.literal('shape'),
  shapeType: z.enum(['rectangle', 'circle', 'triangle', 'polygon']),
  fill: z.string(),
  stroke: z.string(),
  strokeWidth: z.number().nonnegative(),
  radius: z.number().nonnegative().optional(),
  points: z.array(z.number()).optional(),
});

// Icon element
const IconElementSchema = BaseElementSchema.extend({
  type: z.literal('icon'),
  assetId: z.string().uuid(),
  fill: z.string(),
});

// Logo element
const LogoElementSchema = BaseElementSchema.extend({
  type: z.literal('logo'),
  assetId: z.string().uuid(),
  variant: z.enum(['light', 'dark', 'monochrome']),
  clearSpace: z.number().nonnegative(),
});

// Discriminated union for all element types
const DesignElementSchema = z.discriminatedUnion('type', [
  TextElementSchema,
  ImageElementSchema,
  ShapeElementSchema,
  IconElementSchema,
  LogoElementSchema,
]);

// Layer definition
const LayerDefinitionSchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(1),
  visible: z.boolean(),
  locked: z.boolean(),
  elementIds: z.array(z.string().uuid()),
});

// Design metadata
const DesignMetadataSchema = z.object({
  name: z.string().min(1),
  description: z.string().optional(),
  tags: z.array(z.string()).optional(),
  workspaceId: z.string().uuid(),
  campaignId: z.string().uuid().optional(),
  contentId: z.string().uuid().optional(),
  brandId: z.string().uuid(),
  createdBy: z.string().uuid(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});

// Generation info
const GenerationInfoSchema = z.object({
  jobId: z.string().uuid().optional(),
  model: z.string().optional(),
  promptVersion: z.string().optional(),
  generatedAt: z.string().datetime().optional(),
  inputMetadata: z.record(z.string(), z.unknown()).optional(),
  outputMetadata: z.record(z.string(), z.unknown()).optional(),
});

// Complete design document
export const DesignDocumentSchema = z.object({
  schemaVersion: z.string().regex(/^\d+\.\d+\.\d+$/),
  id: z.string().uuid(),
  canvas: CanvasConfigSchema,
  brandSnapshot: BrandSnapshotSchema,
  layers: z.array(LayerDefinitionSchema),
  elements: z.array(DesignElementSchema),
  metadata: DesignMetadataSchema,
  generation: GenerationInfoSchema.optional(),
});

// Export individual schemas for reuse
export {
  ElementTypeSchema,
  SafeAreaSchema,
  CanvasConfigSchema,
  FontDefinitionSchema,
  ColorDefinitionSchema,
  LogoDefinitionSchema,
  BrandSnapshotSchema,
  BaseElementSchema,
  TextElementSchema,
  ImageElementSchema,
  ShapeElementSchema,
  IconElementSchema,
  LogoElementSchema,
  DesignElementSchema,
  LayerDefinitionSchema,
  DesignMetadataSchema,
  GenerationInfoSchema,
};

// Type inference
export type DesignDocument = z.infer<typeof DesignDocumentSchema>;
export type DesignElement = z.infer<typeof DesignElementSchema>;
export type TextElement = z.infer<typeof TextElementSchema>;
export type ImageElement = z.infer<typeof ImageElementSchema>;
export type ShapeElement = z.infer<typeof ShapeElementSchema>;
export type IconElement = z.infer<typeof IconElementSchema>;
export type LogoElement = z.infer<typeof LogoElementSchema>;
