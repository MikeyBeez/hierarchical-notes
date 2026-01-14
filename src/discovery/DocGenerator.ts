// DocGenerator.ts - Phase 3: Smart Navigation & Discovery
// Intelligent document template generation and missing content creation

import { HierarchicalDocument, Gap } from '../types/HierarchicalDocument.js';

export interface DocumentTemplate {
  id: string;
  title: string;
  hierarchyLevel: number;
  documentType: string;
  audience: string;
  estimatedLength: number;
  priority: 'critical' | 'high' | 'medium' | 'low';
  outline: Array<{
    section: string;
    subsections?: string[];
    contentHints: string[];
    estimatedWords: number;
  }>;
  frontmatter: {
    parent?: string;
    children: string[];
    tags: string[];
    topics: string[];
    crossReferences: Array<{
      id: string;
      relationshipType: string;
      description: string;
    }>;
  };
  generationContext: {
    sourceDocuments: string[];
    gapType: string;
    reasoning: string;
    suggestedFilePath: string;
  };
}

export interface ContentSuggestion {
  type: 'introduction' | 'overview' | 'implementation' | 'example' | 'reference' | 'conclusion';
  content: string;
  reasoning: string;
  confidence: number;
  sources: string[];
}

export interface TemplateOptions {
  includeExamples: boolean;
  includeReferences: boolean;
  includeTechnicalDetails: boolean;
  targetAudience: 'beginner' | 'intermediate' | 'advanced' | 'mixed';
  preferredLength: 'brief' | 'standard' | 'comprehensive';
  includeImplementation: boolean;
  includeTroubleshooting: boolean;
  existingDocuments: HierarchicalDocument[];
  domainContext: string;
  organizationStyle?: 'academic' | 'corporate' | 'tutorial' | 'reference';
}

export interface GenerationAnalytics {
  templatesGenerated: number;
  documentsCreated: number;
  averageAccuracy: number;
  popularTemplateTypes: Record<string, number>;
  userSatisfactionScores: number[];
  timeToComplete: Array<{ templateId: string; timeMinutes: number }>;
}

export class DocGenerator {
  private documents: Map<string, HierarchicalDocument> = new Map();
  private templates: Map<string, DocumentTemplate> = new Map();
  private analytics: GenerationAnalytics;

  constructor() {
    this.analytics = {
      templatesGenerated: 0,
      documentsCreated: 0,
      averageAccuracy: 0,
      popularTemplateTypes: {},
      userSatisfactionScores: [],
      timeToComplete: []
    };
  }

  public addDocuments(documents: HierarchicalDocument[]): void {
    console.log(`📝 Adding ${documents.length} documents to template generator...`);
    for (const doc of documents) {
      this.documents.set(doc.id, doc);
    }
    console.log(`✅ Generator updated: ${this.documents.size} documents available for context`);
  }

  public generateTemplatesForGaps(gaps: Gap[], options: Partial<TemplateOptions> = {}): DocumentTemplate[] {
    console.log(`🔧 Generating templates for ${gaps.length} identified gaps...`);
    
    const defaultOptions: TemplateOptions = {
      includeExamples: true,
      includeReferences: true,
      includeTechnicalDetails: true,
      targetAudience: 'intermediate',
      preferredLength: 'standard',
      includeImplementation: true,
      includeTroubleshooting: false,
      existingDocuments: Array.from(this.documents.values()),
      domainContext: 'technical documentation',
      ...options
    };

    const templates: DocumentTemplate[] = [];
    for (const gap of gaps) {
      const template = this.generateTemplateForGap(gap, defaultOptions);
      if (template) {
        templates.push(template);
        this.templates.set(template.id, template);
        this.analytics.templatesGenerated++;
      }
    }

    console.log(`✅ Generated ${templates.length} document templates`);
    return templates;
  }

  public generateTemplate(
    title: string,
    hierarchyLevel: number,
    documentType: string,
    context: {
      parentDocument?: HierarchicalDocument;
      siblingDocuments?: HierarchicalDocument[];
      relatedTopics?: string[];
      targetAudience?: string;
    },
    options: Partial<TemplateOptions> = {}
  ): DocumentTemplate {
    console.log(`📋 Generating custom template: ${title} (Level ${hierarchyLevel})`);

    const defaultOptions: TemplateOptions = {
      includeExamples: true,
      includeReferences: true,
      includeTechnicalDetails: hierarchyLevel >= 3,
      targetAudience: 'intermediate',
      preferredLength: 'standard',
      includeImplementation: hierarchyLevel >= 2,
      includeTroubleshooting: hierarchyLevel >= 3,
      existingDocuments: Array.from(this.documents.values()),
      domainContext: 'technical documentation',
      ...options
    };

    const template = this.createDocumentTemplate(title, hierarchyLevel, documentType, context, defaultOptions);
    this.templates.set(template.id, template);
    this.analytics.templatesGenerated++;

    console.log(`✅ Custom template generated: ${template.outline.length} sections, ~${template.estimatedLength} words`);
    return template;
  }

  public generateContentSuggestions(template: DocumentTemplate, sectionIndex?: number): ContentSuggestion[] {
    console.log(`💡 Generating content suggestions for: ${template.title}`);
    
    const suggestions: ContentSuggestion[] = [];
    const sections = sectionIndex !== undefined ? [template.outline[sectionIndex]] : template.outline;

    for (const section of sections) {
      suggestions.push(...this.generateSectionContent(template, section));
    }

    suggestions.sort((a, b) => b.confidence - a.confidence);
    console.log(`✅ Generated ${suggestions.length} content suggestions`);
    return suggestions;
  }

  public createDocumentFromTemplate(
    template: DocumentTemplate,
    customizations?: {
      additionalSections?: string[];
      removeSections?: string[];
      contentOverrides?: Record<string, string>;
      metadataOverrides?: Partial<DocumentTemplate['frontmatter']>;
    }
  ): {
    content: string;
    frontmatter: Record<string, any>;
    filePath: string;
    estimatedCompletionTime: number;
  } {
    console.log(`🏗️ Creating document from template: ${template.title}`);

    const finalTemplate = this.applyCustomizations(template, customizations);
    const content = this.generateFullContent(finalTemplate);
    const frontmatter = this.generateFrontmatter(finalTemplate);
    const filePath = this.generateFilePath(finalTemplate);
    const estimatedCompletionTime = this.estimateCompletionTime(finalTemplate);

    this.analytics.documentsCreated++;
    console.log(`✅ Document created: ${content.split('\n').length} lines, ${filePath}`);

    return { content, frontmatter, filePath, estimatedCompletionTime };
  }

  public getTemplate(templateId: string): DocumentTemplate | null {
    return this.templates.get(templateId) || null;
  }

  public getAllTemplates(): DocumentTemplate[] {
    return Array.from(this.templates.values());
  }

  public getAnalytics(): GenerationAnalytics {
    return { ...this.analytics };
  }

  public clear(): void {
    this.documents.clear();
    this.templates.clear();
    this.resetAnalytics();
  }

  // Private methods
  private generateTemplateForGap(gap: Gap, options: TemplateOptions): DocumentTemplate | null {
    const { hierarchyLevel, documentType, title } = this.parseGapContext(gap);
    
    if (!hierarchyLevel || !documentType || !title) {
      console.warn(`⚠️ Cannot generate template for gap: ${gap.description}`);
      return null;
    }

    const relatedDocs = this.findRelatedDocuments(gap);
    const context = {
      parentDocument: relatedDocs.parent,
      siblingDocuments: relatedDocs.siblings,
      relatedTopics: gap.suggestedTopics || [],
      targetAudience: options.targetAudience
    };

    const template = this.createDocumentTemplate(title, hierarchyLevel, documentType, context, options);
    template.generationContext.gapType = gap.type;
    template.generationContext.reasoning = `Generated to fill ${gap.type} gap: ${gap.description}`;
    template.priority = gap.priority;

    return template;
  }

  private createDocumentTemplate(
    title: string,
    hierarchyLevel: number,
    documentType: string,
    context: any,
    options: TemplateOptions
  ): DocumentTemplate {
    const templateId = this.generateTemplateId(title, hierarchyLevel);
    const outline = this.generateOutline(hierarchyLevel, documentType, options);
    const estimatedLength = this.estimateContentLength(outline, options);
    const frontmatter = this.generateTemplateFrontmatter(context, hierarchyLevel);
    const suggestedFilePath = this.generateTemplateFilePath(title, hierarchyLevel, context);
    const sourceDocuments = this.findSourceDocuments(context, hierarchyLevel);

    return {
      id: templateId,
      title,
      hierarchyLevel,
      documentType,
      audience: context.targetAudience || options.targetAudience,
      estimatedLength,
      priority: this.determinePriority(hierarchyLevel, context),
      outline,
      frontmatter,
      generationContext: {
        sourceDocuments: sourceDocuments.map(doc => doc.id),
        gapType: 'custom',
        reasoning: `Custom template for ${title} at level ${hierarchyLevel}`,
        suggestedFilePath
      }
    };
  }

  private generateOutline(hierarchyLevel: number, documentType: string, options: TemplateOptions): DocumentTemplate['outline'] {
    const baseOutline = this.getBaseOutlineForLevel(hierarchyLevel);
    return this.applyOutlineOptions(baseOutline, options);
  }

  private getBaseOutlineForLevel(level: number): DocumentTemplate['outline'] {
    switch (level) {
      case 1:
        return [
          { section: 'Executive Summary', contentHints: ['High-level overview', 'Key objectives'], estimatedWords: 200 },
          { section: 'Strategic Context', contentHints: ['Business rationale', 'Market context'], estimatedWords: 300 },
          { section: 'Approach Overview', contentHints: ['High-level methodology', 'Key principles'], estimatedWords: 400 },
          { section: 'Implementation Roadmap', contentHints: ['Major phases', 'Key milestones'], estimatedWords: 300 }
        ];
      case 2:
        return [
          { section: 'Overview', contentHints: ['Purpose and scope', 'Audience', 'Prerequisites'], estimatedWords: 200 },
          { section: 'Implementation Approach', contentHints: ['Methodology', 'Best practices'], estimatedWords: 500 },
          { section: 'Step-by-Step Guide', contentHints: ['Detailed instructions', 'Decision points'], estimatedWords: 800 },
          { section: 'Examples and Use Cases', contentHints: ['Real-world examples', 'Common scenarios'], estimatedWords: 400 }
        ];
      case 3:
        return [
          { section: 'Quick Start', contentHints: ['Immediate actions', 'Prerequisites'], estimatedWords: 150 },
          { section: 'Detailed Procedures', contentHints: ['Step-by-step instructions', 'Command examples'], estimatedWords: 1000 },
          { section: 'Configuration Options', contentHints: ['Parameters', 'Settings'], estimatedWords: 300 },
          { section: 'Troubleshooting', contentHints: ['Error messages', 'Solutions'], estimatedWords: 400 }
        ];
      case 4:
        return [
          { section: 'Quick Reference', contentHints: ['Key information', 'Common values'], estimatedWords: 100 },
          { section: 'Complete Specification', contentHints: ['Detailed specifications', 'Data types'], estimatedWords: 600 },
          { section: 'Examples', contentHints: ['Code samples', 'Usage patterns'], estimatedWords: 400 },
          { section: 'Related Information', contentHints: ['Cross-references', 'Dependencies'], estimatedWords: 200 }
        ];
      default:
        return [
          { section: 'Overview', contentHints: ['Purpose', 'Scope'], estimatedWords: 200 },
          { section: 'Main Content', contentHints: ['Core information', 'Key concepts'], estimatedWords: 600 },
          { section: 'Conclusion', contentHints: ['Summary', 'Next steps'], estimatedWords: 200 }
        ];
    }
  }

  private generateSectionContent(template: DocumentTemplate, section: any): ContentSuggestion[] {
    const suggestions: ContentSuggestion[] = [];
    
    if (section.section.toLowerCase().includes('overview')) {
      suggestions.push({
        type: 'overview',
        content: `This section provides an overview of ${template.title.toLowerCase()}.`,
        reasoning: 'Overview sections help orient readers',
        confidence: 0.8,
        sources: []
      });
    }
    
    return suggestions;
  }

  private parseGapContext(gap: Gap): { hierarchyLevel?: number; documentType?: string; title?: string; } {
    const description = gap.description.toLowerCase();
    
    let hierarchyLevel: number | undefined;
    if (description.includes('level 1') || description.includes('strategic')) hierarchyLevel = 1;
    else if (description.includes('level 2') || description.includes('tactical')) hierarchyLevel = 2;
    else if (description.includes('level 3') || description.includes('operational')) hierarchyLevel = 3;
    else if (description.includes('level 4') || description.includes('reference')) hierarchyLevel = 4;
    else hierarchyLevel = 2; // default
    
    let documentType = 'guide';
    if (description.includes('tutorial')) documentType = 'tutorial';
    else if (description.includes('reference')) documentType = 'reference';
    else if (description.includes('overview')) documentType = 'overview';
    
    const title = gap.suggestedTitle || 'Generated Document';
    
    return { hierarchyLevel, documentType, title };
  }

  private findRelatedDocuments(gap: Gap): { parent?: HierarchicalDocument; siblings: HierarchicalDocument[]; } {
    return { siblings: [] };
  }

  private applyOutlineOptions(outline: DocumentTemplate['outline'], options: TemplateOptions): DocumentTemplate['outline'] {
    let finalOutline = [...outline];
    
    if (options.includeExamples && !finalOutline.some(s => s.section.toLowerCase().includes('example'))) {
      finalOutline.splice(-1, 0, {
        section: 'Examples',
        contentHints: ['Practical examples', 'Use cases'],
        estimatedWords: 300
      });
    }
    
    if (options.includeReferences && !finalOutline.some(s => s.section.toLowerCase().includes('reference'))) {
      finalOutline.push({
        section: 'References',
        contentHints: ['Related documents', 'External links'],
        estimatedWords: 100
      });
    }
    
    return finalOutline;
  }

  private generateTemplateId(title: string, hierarchyLevel: number): string {
    const cleanTitle = title.toLowerCase().replace(/[^a-z0-9]/g, '_');
    return `template_l${hierarchyLevel}_${cleanTitle}_${Date.now()}`;
  }

  private estimateContentLength(outline: DocumentTemplate['outline'], options: TemplateOptions): number {
    return outline.reduce((total, section) => total + section.estimatedWords, 0);
  }

  private generateTemplateFrontmatter(context: any, hierarchyLevel: number): DocumentTemplate['frontmatter'] {
    return {
      children: [],
      tags: [`level-${hierarchyLevel}`, 'generated-template'],
      topics: context.relatedTopics || [],
      crossReferences: []
    };
  }

  private generateTemplateFilePath(title: string, hierarchyLevel: number, context: any): string {
    const cleanTitle = title.replace(/[^a-zA-Z0-9\s]/g, '').replace(/\s+/g, '-');
    return `docs/Level-${hierarchyLevel}-${cleanTitle}.md`;
  }

  private findSourceDocuments(context: any, hierarchyLevel: number): HierarchicalDocument[] {
    return [];
  }

  private determinePriority(hierarchyLevel: number, context: any): 'critical' | 'high' | 'medium' | 'low' {
    if (hierarchyLevel === 1) return 'critical';
    if (hierarchyLevel === 2) return 'high';
    return 'medium';
  }

  private applyCustomizations(template: DocumentTemplate, customizations?: any): DocumentTemplate {
    return template;
  }

  private generateFullContent(template: DocumentTemplate): string {
    let content = `# ${template.title}\n\n`;
    content += `## Overview\n\nThis document provides guidance for ${template.title.toLowerCase()}.\n\n`;
    
    for (const section of template.outline) {
      content += `## ${section.section}\n\n`;
      content += `<!-- Content for ${section.section} -->\n\n`;
    }
    
    return content;
  }

  private generateFrontmatter(template: DocumentTemplate): Record<string, any> {
    return {
      title: template.title,
      hierarchyLevel: template.hierarchyLevel,
      documentType: template.documentType,
      generated: true,
      templateId: template.id
    };
  }

  private generateFilePath(template: DocumentTemplate): string {
    return template.generationContext.suggestedFilePath;
  }

  private estimateCompletionTime(template: DocumentTemplate): number {
    return Math.ceil(template.estimatedLength / 10);
  }

  private resetAnalytics(): void {
    this.analytics = {
      templatesGenerated: 0,
      documentsCreated: 0,
      averageAccuracy: 0,
      popularTemplateTypes: {},
      userSatisfactionScores: [],
      timeToComplete: []
    };
  }
}

export default DocGenerator;
