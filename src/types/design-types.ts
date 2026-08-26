/**
 * Canonical Design Schema Types
 * Based on DESIGN_SCHEMA.md
 */

export type ElementType = 'text' | 'image' | 'shape' | 'icon' | 'logo';

export interface CanvasConfig {
  width: number;
  height: number;
  background: string;
  platform: string;
  safeAreas: SafeArea[];
}

export interface SafeArea {
  x: number;
  y: number;
  width: number;
  height: number;
  label?: string;
}

export interface BrandSnapshot {
  fonts: FontDefinition[];
  colors: ColorDefinition[];
  logos: LogoDefinition[];
}

export interface FontDefinition {
  id: string;
  family: string;
  variants: string[];
  url?: string;
}

export interface ColorDefinition {
  id: string;
  name: string;
  value: string;
  usage: string[];
}

export interface LogoDefinition {
  id: string;
  assetId: string;
  variant: 'light' | 'dark' | 'monochrome';
  clearSpace: number;
}

export interface BaseElement {
  id: string;
  type: ElementType;
  layer: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  opacity: number;
  zIndex: number;
  visible: boolean;
  locked: boolean;
}

export interface TextElement extends BaseElement {
  type: 'text';
  content: string;
  fontFamily: string;
  fontWeight: string;
  fontSize: number;
  lineHeight: number;
  letterSpacing: number;
  color: string;
  alignment: 'left' | 'center' | 'right' | 'justify';
  verticalAlignment: 'top' | 'middle' | 'bottom';
  maxLines?: number;
}

export interface ImageElement extends BaseElement {
  type: 'image';
  assetId: string;
  fit: 'contain' | 'cover' | 'fill' | 'none';
  crop?: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
  focalPoint?: {
    x: number;
    y: number;
  };
  borderRadius?: number;
  filters?: ImageFilter[];
}

export interface ShapeElement extends BaseElement {
  type: 'shape';
  shapeType: 'rectangle' | 'circle' | 'triangle' | 'polygon';
  fill: string;
  stroke: string;
  strokeWidth: number;
  radius?: number;
  points?: number[];
}

export interface IconElement extends BaseElement {
  type: 'icon';
  assetId: string;
  fill: string;
}

export interface LogoElement extends BaseElement {
  type: 'logo';
  assetId: string;
  variant: 'light' | 'dark' | 'monochrome';
  clearSpace: number;
}

export type DesignElement = TextElement | ImageElement | ShapeElement | IconElement | LogoElement;

export interface LayerDefinition {
  id: string;
  name: string;
  visible: boolean;
  locked: boolean;
  elementIds: string[];
}

export interface DesignMetadata {
  name: string;
  description?: string;
  tags?: string[];
  workspaceId: string;
  campaignId?: string;
  contentId?: string;
  brandId: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface GenerationInfo {
  jobId?: string;
  model?: string;
  promptVersion?: string;
  generatedAt?: string;
  inputMetadata?: Record<string, unknown>;
  outputMetadata?: Record<string, unknown>;
}

export interface DesignDocument {
  schemaVersion: string;
  id: string;
  canvas: CanvasConfig;
  brandSnapshot: BrandSnapshot;
  layers: LayerDefinition[];
  elements: DesignElement[];
  metadata: DesignMetadata;
  generation?: GenerationInfo;
}

export interface ImageFilter {
  type: 'brightness' | 'contrast' | 'saturation' | 'grayscale' | 'blur';
  value: number;
}
