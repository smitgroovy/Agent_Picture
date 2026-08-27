import { describe, it, expect } from 'vitest';
import { CreativePlanner } from '../src/ai-planner/creative-planner';
import { validateDesignDocument } from '../src/validators/schema-validator';

describe('CreativePlanner', () => {
  const planner = new CreativePlanner();

  const sampleBrief = {
    id: 'campaign-001',
    title: 'Q4 Product Launch',
    objective: 'Drive brand awareness for our new AI platform',
    targetAudience: 'Marketing professionals and business leaders',
    keyMessage: 'Transform your marketing with AI-powered creativity',
    callToAction: 'Learn More',
    platform: 'linkedin' as const,
    tone: 'professional',
  };

  const sampleBrand = {
    primaryColors: ['#2563EB', '#1E40AF'],
    secondaryColors: ['#10B981', '#F59E0B'],
    fonts: {
      heading: 'Inter',
      body: 'Roboto',
    },
    logoUrl: 'https://example.com/logo.png',
    brandVoice: 'Innovative and trustworthy',
  };

  describe('generateCreativeDirection', () => {
    it('should generate creative direction from brief and brand', async () => {
      const direction = await planner.generateCreativeDirection(sampleBrief, sampleBrand);

      expect(direction).toBeDefined();
      expect(direction.concept).toBeTruthy();
      expect(direction.visualStyle).toBeTruthy();
      expect(direction.composition).toBeTruthy();
      expect(direction.moodKeywords).toBeInstanceOf(Array);
      expect(direction.colorPalette).toBeInstanceOf(Array);
      expect(direction.imageryStyle).toBeTruthy();
    });

    it('should extract appropriate mood keywords based on tone', async () => {
      const direction = await planner.generateCreativeDirection(sampleBrief, sampleBrand);
      
      expect(direction.moodKeywords.length).toBeGreaterThan(0);
      expect(direction.moodKeywords.every(k => typeof k === 'string')).toBe(true);
    });

    it('should select color palette from brand guidelines', async () => {
      const direction = await planner.generateCreativeDirection(sampleBrief, sampleBrand);
      
      expect(direction.colorPalette.length).toBeGreaterThan(0);
      expect(direction.colorPalette[0]).toBe(sampleBrand.primaryColors[0]);
    });
  });

  describe('generateDesignPlan', () => {
    it('should generate complete design plan', async () => {
      const plan = await planner.generateDesignPlan(sampleBrief, sampleBrand);

      expect(plan).toBeDefined();
      expect(plan.creativeDirection).toBeDefined();
      expect(plan.canvas).toBeDefined();
      expect(plan.elements).toBeInstanceOf(Array);
      expect(plan.imagePrompts).toBeInstanceOf(Array);
      expect(plan.metadata.version).toBe('1.0.0');
      expect(plan.metadata.generatedAt).toBeDefined();
    });

    it('should create platform-specific canvas config', async () => {
      const linkedinPlan = await planner.generateDesignPlan(
        { ...sampleBrief, platform: 'linkedin' },
        sampleBrand
      );
      const instagramPlan = await planner.generateDesignPlan(
        { ...sampleBrief, platform: 'instagram_post' },
        sampleBrand
      );
      const storyPlan = await planner.generateDesignPlan(
        { ...sampleBrief, platform: 'instagram_story' },
        sampleBrand
      );

      expect(linkedinPlan.canvas.width).toBe(1200);
      expect(linkedinPlan.canvas.height).toBe(627);

      expect(instagramPlan.canvas.width).toBe(1080);
      expect(instagramPlan.canvas.height).toBe(1080);

      expect(storyPlan.canvas.width).toBe(1080);
      expect(storyPlan.canvas.height).toBe(1920);
    });

    it('should plan appropriate elements for the design', async () => {
      const plan = await planner.generateDesignPlan(sampleBrief, sampleBrand);

      expect(plan.elements.length).toBeGreaterThan(0);
      
      // Check for expected element types
      const types = plan.elements.map(e => e.type);
      expect(types).toContain('image'); // background
      expect(types).toContain('text'); // headline, description, CTA
      expect(types).toContain('shape'); // overlay, CTA button
      expect(types).toContain('logo');
    });

    it('should generate image prompts for AI-generated elements', async () => {
      const plan = await planner.generateDesignPlan(sampleBrief, sampleBrand);

      expect(plan.imagePrompts.length).toBeGreaterThan(0);
      
      const prompt = plan.imagePrompts[0];
      expect(prompt.elementId).toBe('background');
      expect(prompt.prompt).toBeTruthy();
      expect(prompt.parameters.width).toBeGreaterThan(0);
      expect(prompt.parameters.height).toBeGreaterThan(0);
    });
  });

  describe('compileToDesignDocument', () => {
    it('should compile design plan to valid DesignDocument', async () => {
      const plan = await planner.generateDesignPlan(sampleBrief, sampleBrand);
      const designDoc = planner.compileToDesignDocument(plan);

      expect(designDoc).toBeDefined();
      expect(designDoc.schemaVersion).toBe('1.0.0');
      expect(designDoc.id).toBeTruthy();
      expect(designDoc.canvas).toEqual(plan.canvas);
      expect(designDoc.elements.length).toBe(plan.elements.length);
      expect(designDoc.layers.length).toBe(plan.elements.length);
    });

    it('should assign unique IDs to all elements', async () => {
      const plan = await planner.generateDesignPlan(sampleBrief, sampleBrand);
      const designDoc = planner.compileToDesignDocument(plan);

      const ids = designDoc.elements.map(e => e.id);
      const uniqueIds = new Set(ids);
      
      expect(ids.length).toBe(uniqueIds.size);
      // Check that IDs are valid UUIDs
      const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
      expect(ids.every(id => uuidRegex.test(id))).toBe(true);
    });

    it('should create proper layer structure', async () => {
      const plan = await planner.generateDesignPlan(sampleBrief, sampleBrand);
      const designDoc = planner.compileToDesignDocument(plan);

      expect(designDoc.layers.length).toBe(designDoc.elements.length);
      
      // Check layer properties
      designDoc.layers.forEach((layer, index) => {
        expect(layer.elementIds).toContain(designDoc.elements[index].id);
        expect(layer.visible).toBe(true);
      });
    });

    it('should produce valid design document that passes validation', async () => {
      const plan = await planner.generateDesignPlan(sampleBrief, sampleBrand);
      const designDoc = planner.compileToDesignDocument(plan);

      const validation = validateDesignDocument(designDoc);
      
      expect(validation.valid).toBe(true);
      expect(validation.errors).toHaveLength(0);
    });

    it('should include generation metadata', async () => {
      const plan = await planner.generateDesignPlan(sampleBrief, sampleBrand);
      const designDoc = planner.compileToDesignDocument(plan);

      expect(designDoc.generation).toBeDefined();
      expect(designDoc.generation?.model).toBe(planner['config'].modelVersion);
      expect(designDoc.generation?.generatedAt).toBe(plan.metadata.generatedAt);
    });
  });

  describe('platform-specific planning', () => {
    it('should adapt layout for Instagram Story vertical format', async () => {
      const storyBrief = { ...sampleBrief, platform: 'instagram_story' as const };
      const plan = await planner.generateDesignPlan(storyBrief, sampleBrand);

      expect(plan.canvas.height).toBeGreaterThan(plan.canvas.width);
      
      // Elements should be positioned for vertical layout
      const textElements = plan.elements.filter(e => e.type === 'text');
      textElements.forEach(elem => {
        expect(elem.y).toBeGreaterThanOrEqual(200); // Above safe area top
      });
    });
  });
});
