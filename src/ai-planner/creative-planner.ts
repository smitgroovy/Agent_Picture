/**
 * AI Creative Planner
 * Generates structured design plans from campaign briefs and brand guidelines
 */

import { DesignDocument, DesignElement, CanvasConfig } from '../types/design-types';
import { validateDesignDocument } from '../validators/schema-validator';

export interface CampaignBrief {
  id: string;
  title: string;
  objective: string;
  targetAudience: string;
  keyMessage: string;
  callToAction: string;
  platform: 'linkedin' | 'instagram_post' | 'instagram_story';
  tone: string;
}

export interface BrandGuidelines {
  primaryColors: string[];
  secondaryColors: string[];
  fonts: {
    heading: string;
    body: string;
    accent?: string;
  };
  logoUrl: string;
  brandVoice: string;
}

export interface CreativeDirection {
  concept: string;
  visualStyle: string;
  composition: string;
  moodKeywords: string[];
  colorPalette: string[];
  imageryStyle: string;
}

export interface DesignPlan {
  creativeDirection: CreativeDirection;
  canvas: CanvasConfig;
  elements: Omit<DesignElement, 'id'>[];
  imagePrompts: ImagePromptSpec[];
  metadata: {
    version: string;
    modelVersion: string;
    generatedAt: string;
  };
}

export interface ImagePromptSpec {
  elementId: string;
  prompt: string;
  negativePrompt?: string;
  style: string;
  aspectRatio: string;
  parameters: {
    width: number;
    height: number;
    quality?: 'standard' | 'hd';
  };
}

export interface PlannerConfig {
  modelProvider: string;
  modelVersion: string;
  temperature: number;
  maxTokens: number;
}

/**
 * Creative Planner - AI-driven creative direction and composition planning
 */
export class CreativePlanner {
  private config: PlannerConfig;

  constructor(config: PlannerConfig = {
    modelProvider: 'openai',
    modelVersion: 'gpt-4o',
    temperature: 0.7,
    maxTokens: 2048,
  }) {
    this.config = config;
  }

  /**
   * Generate creative direction from campaign brief and brand guidelines
   */
  async generateCreativeDirection(
    brief: CampaignBrief,
    brandGuidelines: BrandGuidelines
  ): Promise<CreativeDirection> {
    // In production, this would call an LLM
    // For now, we'll generate a deterministic creative direction
    
    const concept = this.deriveConcept(brief, brandGuidelines);
    const visualStyle = this.deriveVisualStyle(brief, brandGuidelines);
    const composition = this.deriveComposition(brief.platform);
    const moodKeywords = this.extractMoodKeywords(brief.tone);
    const colorPalette = this.selectColorPalette(brandGuidelines, brief.tone);
    const imageryStyle = this.deriveImageryStyle(brief.objective);

    return {
      concept,
      visualStyle,
      composition,
      moodKeywords,
      colorPalette,
      imageryStyle,
    };
  }

  /**
   * Generate complete design plan for a campaign
   */
  async generateDesignPlan(
    brief: CampaignBrief,
    brandGuidelines: BrandGuidelines,
    creativeDirection?: CreativeDirection
  ): Promise<DesignPlan> {
    const direction = creativeDirection || await this.generateCreativeDirection(brief, brandGuidelines);
    
    const canvas = this.createCanvasConfig(brief.platform);
    const elements = this.planElements(brief, direction, canvas, brandGuidelines);
    const imagePrompts = this.generateImagePrompts(elements, direction);

    return {
      creativeDirection: direction,
      canvas,
      elements,
      imagePrompts,
      metadata: {
        version: '1.0.0',
        modelVersion: this.config.modelVersion,
        generatedAt: new Date().toISOString(),
      },
    };
  }

  /**
   * Generate a UUID v4
   */
  private generateUUID(): string {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
      const r = Math.random() * 16 | 0;
      const v = c === 'x' ? r : (r & 0x3 | 0x8);
      return v.toString(16);
    });
  }

  /**
   * Convert design plan to canonical DesignDocument
   */
  compileToDesignDocument(plan: DesignPlan, brandGuidelines?: BrandGuidelines): DesignDocument {
    const timestamp = Date.now();
    
    // Generate UUIDs for metadata
    const workspaceId = this.generateUUID();
    const brandId = this.generateUUID();
    const createdById = this.generateUUID();
    const docId = this.generateUUID();
    
    // Use provided brand guidelines or extract from plan
    const brand = brandGuidelines || {
      primaryColors: ['#000000'],
      secondaryColors: ['#FFFFFF'],
      fonts: {
        heading: 'Arial',
        body: 'Arial',
      },
      logoUrl: '',
      brandVoice: '',
    };
    
    // Create brand snapshot with proper structure
    const headingFontId = this.generateUUID();
    const bodyFontId = this.generateUUID();
    
    const brandSnapshot = {
      fonts: [
        {
          id: headingFontId,
          family: brand.fonts.heading || 'Arial',
          variants: ['bold', 'regular'],
        },
        {
          id: bodyFontId,
          family: brand.fonts.body || 'Arial',
          variants: ['regular'],
        },
      ],
      colors: brand.primaryColors.map((color, idx) => ({
        id: this.generateUUID(),
        name: `Primary ${idx + 1}`,
        value: color,
        usage: ['primary'],
      })),
      logos: [],
    };

    // Create elements with proper structure
    const elementsWithIds: DesignElement[] = plan.elements.map((elem, index) => {
      const elemId = this.generateUUID();
      const layerId = this.generateUUID();
      
      // Base required fields for all elements
      const baseElement = {
        id: elemId,
        type: elem.type,
        layer: layerId,
        x: elem.x,
        y: elem.y,
        width: elem.width,
        height: elem.height,
        rotation: elem.rotation || 0,
        opacity: elem.opacity ?? 1,
        zIndex: index,
        visible: true,
        locked: false,
      };

      // Type-specific fields
      if (elem.type === 'image') {
        return {
          ...baseElement,
          type: 'image' as const,
          assetId: this.generateUUID(),
          fit: (elem as any).properties?.fit || 'cover',
        } as DesignElement;
      }
      
      if (elem.type === 'text') {
        const props = (elem as any).properties || {};
        // Use brand fonts - map font families to brand snapshot fonts
        const fontFamily = props.fontFamily || brand.fonts.body || 'Arial';
        const fontId = brandSnapshot.fonts.find(f => f.family === fontFamily);
        
        return {
          ...baseElement,
          type: 'text' as const,
          content: props.content || '',
          fontFamily: fontId ? fontId.family : brandSnapshot.fonts[0].family,
          fontWeight: props.fontWeight || 'normal',
          fontSize: props.fontSize || 16,
          lineHeight: props.lineHeight || 1.2,
          letterSpacing: 0,
          color: props.color || '#000000',
          alignment: (props.textAlign as any) || 'left',
          verticalAlignment: 'middle' as const,
        } as DesignElement;
      }
      
      if (elem.type === 'shape') {
        const props = (elem as any).properties || {};
        const fillColor = typeof props.fill === 'object' 
          ? (props.fill as any).color || '#000000'
          : props.fill || '#000000';
        
        return {
          ...baseElement,
          type: 'shape' as const,
          shapeType: 'rectangle' as const,
          fill: fillColor,
          stroke: '#000000',
          strokeWidth: 0,
        } as DesignElement;
      }
      
      if (elem.type === 'logo') {
        return {
          ...baseElement,
          type: 'logo' as const,
          assetId: this.generateUUID(),
          variant: 'light' as const,
          clearSpace: 10,
        } as DesignElement;
      }
      
      // Default fallback for icon or unknown types
      return {
        ...baseElement,
        type: 'shape' as const,
        shapeType: 'rectangle' as const,
        fill: '#000000',
        stroke: '#000000',
        strokeWidth: 0,
      } as DesignElement;
    });

    // Create layers - each element gets its own layer
    const layers = elementsWithIds.map((elem, index) => {
      let layerName = elem.type;
      if ((elem as any).metadata?.role) {
        layerName = (elem as any).metadata.role;
      }
      
      return {
        id: elem.layer,
        name: layerName,
        visible: true,
        locked: elem.type === 'image' && (elem as any).metadata?.role === 'background',
        elementIds: [elem.id],
      };
    });

    const designDoc: DesignDocument = {
      schemaVersion: '1.0.0',
      id: docId,
      canvas: {
        width: plan.canvas.width,
        height: plan.canvas.height,
        background: '#FFFFFF',
        platform: plan.canvas.platform,
        safeAreas: plan.canvas.safeAreas,
      },
      brandSnapshot,
      layers,
      elements: elementsWithIds,
      metadata: {
        name: `Design ${timestamp}`,
        description: 'AI-generated design',
        tags: ['ai-generated'],
        workspaceId,
        brandId,
        createdBy: createdById,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      generation: {
        model: this.config.modelVersion,
        generatedAt: plan.metadata.generatedAt,
        promptVersion: '1.0.0',
      },
    };

    // Validate the generated document
    const validation = validateDesignDocument(designDoc);
    if (!validation.valid) {
      // Log detailed errors for debugging
      console.error('Validation errors:', JSON.stringify(validation.errors, null, 2));
      throw new Error(`Generated design document is invalid: ${validation.errors.map(e => e.message).join(', ')}`);
    }

    return designDoc;
  }

  // Private helper methods

  private deriveConcept(brief: CampaignBrief, brand: BrandGuidelines): string {
    const concepts: Record<string, string> = {
      'brand-awareness': 'Bold visual storytelling that captures attention and communicates brand essence',
      'engagement': 'Interactive and relatable content that encourages audience participation',
      'conversion': 'Clear value proposition with compelling call-to-action',
      'education': 'Informative layout with digestible information hierarchy',
    };
    
    const key = Object.keys(concepts).find(k => 
      brief.objective.toLowerCase().includes(k)
    ) || 'engagement';
    
    return concepts[key];
  }

  private deriveVisualStyle(brief: CampaignBrief, brand: BrandGuidelines): string {
    const styles: Record<string, string> = {
      'professional': 'Clean, minimalist design with strong typography',
      'creative': 'Dynamic composition with bold colors and unique layouts',
      'friendly': 'Warm, approachable design with organic shapes',
      'luxury': 'Elegant, sophisticated aesthetic with refined details',
    };
    
    const key = Object.keys(styles).find(k => 
      brief.tone.toLowerCase().includes(k)
    ) || 'professional';
    
    return styles[key];
  }

  private deriveComposition(platform: string): string {
    const compositions: Record<string, string> = {
      'linkedin': 'Rule of thirds with text overlay in safe zone',
      'instagram_post': 'Centered composition with balanced visual weight',
      'instagram_story': 'Vertical flow with top-heavy content placement',
    };
    
    return compositions[platform] || compositions['linkedin'];
  }

  private extractMoodKeywords(tone: string): string[] {
    const keywordMap: Record<string, string[]> = {
      'professional': ['confident', 'trustworthy', 'authoritative'],
      'creative': ['innovative', 'bold', 'expressive'],
      'friendly': ['warm', 'approachable', 'welcoming'],
      'luxury': ['elegant', 'refined', 'sophisticated'],
      'energetic': ['dynamic', 'vibrant', 'exciting'],
    };
    
    const key = Object.keys(keywordMap).find(k => 
      tone.toLowerCase().includes(k)
    ) || 'professional';
    
    return keywordMap[key];
  }

  private selectColorPalette(brand: BrandGuidelines, tone: string): string[] {
    // Select primary color plus complementary colors based on tone
    const colors = [brand.primaryColors[0]];
    
    if (tone.toLowerCase().includes('energetic') || tone.toLowerCase().includes('creative')) {
      colors.push(...brand.secondaryColors.slice(0, 2));
    } else {
      colors.push(brand.primaryColors[1] || '#FFFFFF');
    }
    
    return colors;
  }

  private deriveImageryStyle(objective: string): string {
    const styles: Record<string, string> = {
      'brand-awareness': 'Lifestyle photography with authentic moments',
      'engagement': 'Relatable scenarios with emotional connection',
      'conversion': 'Product-focused with clear benefits visualization',
      'education': 'Clean illustrations with clear visual metaphors',
    };
    
    const key = Object.keys(styles).find(k => 
      objective.toLowerCase().includes(k)
    ) || 'engagement';
    
    return styles[key];
  }

  private createCanvasConfig(platform: string): CanvasConfig {
    const configs: Record<string, CanvasConfig> = {
      'linkedin': {
        width: 1200,
        height: 627,
        background: '#FFFFFF',
        platform: 'linkedin',
        safeAreas: [
          { x: 60, y: 60, width: 1080, height: 507, label: 'content-safe' },
        ],
      },
      'instagram_post': {
        width: 1080,
        height: 1080,
        background: '#FFFFFF',
        platform: 'instagram_post',
        safeAreas: [
          { x: 80, y: 80, width: 920, height: 920, label: 'content-safe' },
        ],
      },
      'instagram_story': {
        width: 1080,
        height: 1920,
        background: '#FFFFFF',
        platform: 'instagram_story',
        safeAreas: [
          { x: 80, y: 200, width: 920, height: 1400, label: 'content-safe' },
        ],
      },
    };
    
    return configs[platform] || configs['linkedin'];
  }

  private planElements(
    brief: CampaignBrief,
    direction: CreativeDirection,
    canvas: CanvasConfig,
    brand: BrandGuidelines
  ): Omit<DesignElement, 'id'>[] {
    const elements: Omit<DesignElement, 'id'>[] = [];

    // Background layer
    elements.push({
      type: 'image',
      x: 0,
      y: 0,
      width: canvas.width,
      height: canvas.height,
      rotation: 0,
      opacity: 1,
      properties: {
        src: '{{background-image}}',
        fit: 'cover',
      },
      metadata: { role: 'background', aiGenerated: true },
    });

    // Overlay gradient for text readability
    elements.push({
      type: 'shape',
      x: 0,
      y: canvas.height * 0.4,
      width: canvas.width,
      height: canvas.height * 0.6,
      rotation: 0,
      opacity: 0.7,
      properties: {
        fill: { type: 'gradient', colors: ['rgba(0,0,0,0)', 'rgba(0,0,0,0.6)'] },
      },
      metadata: { role: 'overlay' },
    });

    // Headline text
    elements.push({
      type: 'text',
      x: canvas.safeAreas[0].x,
      y: canvas.safeAreas[0].y + 100,
      width: canvas.safeAreas[0].width - 40,
      height: 120,
      rotation: 0,
      opacity: 1,
      properties: {
        content: brief.keyMessage.substring(0, 60),
        fontFamily: brand.fonts.heading,
        fontSize: 48,
        fontWeight: 'bold',
        color: '#FFFFFF',
        textAlign: 'left',
        lineHeight: 1.2,
      },
      metadata: { role: 'headline' },
    });

    // Subtitle/description
    elements.push({
      type: 'text',
      x: canvas.safeAreas[0].x,
      y: canvas.safeAreas[0].y + 240,
      width: canvas.safeAreas[0].width - 40,
      height: 80,
      rotation: 0,
      opacity: 1,
      properties: {
        content: brief.objective,
        fontFamily: brand.fonts.body,
        fontSize: 24,
        fontWeight: 'normal',
        color: '#F0F0F0',
        textAlign: 'left',
        lineHeight: 1.4,
      },
      metadata: { role: 'description' },
    });

    // Call-to-action button
    elements.push({
      type: 'shape',
      x: canvas.safeAreas[0].x,
      y: canvas.safeAreas[0].y + 340,
      width: 200,
      height: 60,
      rotation: 0,
      opacity: 1,
      properties: {
        fill: { type: 'solid', color: brand.primaryColors[0] },
        borderRadius: 8,
      },
      metadata: { role: 'cta-background' },
    });

    // CTA Text
    elements.push({
      type: 'text',
      x: canvas.safeAreas[0].x + 20,
      y: canvas.safeAreas[0].y + 355,
      width: 160,
      height: 30,
      rotation: 0,
      opacity: 1,
      properties: {
        content: brief.callToAction,
        fontFamily: brand.fonts.body,
        fontSize: 18,
        fontWeight: 'bold',
        color: '#FFFFFF',
        textAlign: 'center',
      },
      metadata: { role: 'cta-text' },
    });

    // Logo placeholder
    elements.push({
      type: 'logo',
      x: canvas.safeAreas[0].x,
      y: canvas.safeAreas[0].y,
      width: 120,
      height: 40,
      rotation: 0,
      opacity: 1,
      properties: {
        src: brand.logoUrl,
        fit: 'contain',
      },
      metadata: { role: 'brand-logo' },
    });

    return elements;
  }

  private generateImagePrompts(
    elements: Omit<DesignElement, 'id'>[],
    direction: CreativeDirection
  ): ImagePromptSpec[] {
    const prompts: ImagePromptSpec[] = [];

    // Find background element
    const bgElement = elements.find(e => e.metadata?.role === 'background');
    if (bgElement) {
      prompts.push({
        elementId: 'background',
        prompt: `${direction.imageryStyle}, ${direction.moodKeywords.join(', ')}, professional marketing visual, high quality, ${direction.visualStyle}`,
        negativePrompt: 'blurry, low quality, distorted, text, watermark',
        style: direction.visualStyle,
        aspectRatio: '16:9',
        parameters: {
          width: 1920,
          height: 1080,
          quality: 'hd',
        },
      });
    }

    return prompts;
  }
}

export default CreativePlanner;
