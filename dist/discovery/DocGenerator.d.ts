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
    timeToComplete: Array<{
        templateId: string;
        timeMinutes: number;
    }>;
}
export declare class DocGenerator {
    private documents;
    private templates;
    private analytics;
    constructor();
    addDocuments(documents: HierarchicalDocument[]): void;
    generateTemplatesForGaps(gaps: Gap[], options?: Partial<TemplateOptions>): DocumentTemplate[];
    generateTemplate(title: string, hierarchyLevel: number, documentType: string, context: {
        parentDocument?: HierarchicalDocument;
        siblingDocuments?: HierarchicalDocument[];
        relatedTopics?: string[];
        targetAudience?: string;
    }, options?: Partial<TemplateOptions>): DocumentTemplate;
    generateContentSuggestions(template: DocumentTemplate, sectionIndex?: number): ContentSuggestion[];
    createDocumentFromTemplate(template: DocumentTemplate, customizations?: {
        additionalSections?: string[];
        removeSections?: string[];
        contentOverrides?: Record<string, string>;
        metadataOverrides?: Partial<DocumentTemplate['frontmatter']>;
    }): {
        content: string;
        frontmatter: Record<string, any>;
        filePath: string;
        estimatedCompletionTime: number;
    };
    getTemplate(templateId: string): DocumentTemplate | null;
    getAllTemplates(): DocumentTemplate[];
    getAnalytics(): GenerationAnalytics;
    clear(): void;
    private generateTemplateForGap;
    private createDocumentTemplate;
    private generateOutline;
    private getBaseOutlineForLevel;
    private generateSectionContent;
    private parseGapContext;
    private findRelatedDocuments;
    private applyOutlineOptions;
    private generateTemplateId;
    private estimateContentLength;
    private generateTemplateFrontmatter;
    private generateTemplateFilePath;
    private findSourceDocuments;
    private determinePriority;
    private applyCustomizations;
    private generateFullContent;
    private generateFrontmatter;
    private generateFilePath;
    private estimateCompletionTime;
    private resetAnalytics;
}
export default DocGenerator;
//# sourceMappingURL=DocGenerator.d.ts.map