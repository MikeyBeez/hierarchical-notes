// DocGenerator.ts - Phase 3: Smart Navigation & Discovery
// Intelligent document template generation and missing content creation
export class DocGenerator {
    documents = new Map();
    templates = new Map();
    analytics;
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
    addDocuments(documents) {
        console.log(`📝 Adding ${documents.length} documents to template generator...`);
        for (const doc of documents) {
            this.documents.set(doc.id, doc);
        }
        console.log(`✅ Generator updated: ${this.documents.size} documents available for context`);
    }
    generateTemplatesForGaps(gaps, options = {}) {
        console.log(`🔧 Generating templates for ${gaps.length} identified gaps...`);
        const defaultOptions = {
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
        const templates = [];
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
    generateTemplate(title, hierarchyLevel, documentType, context, options = {}) {
        console.log(`📋 Generating custom template: ${title} (Level ${hierarchyLevel})`);
        const defaultOptions = {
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
    generateContentSuggestions(template, sectionIndex) {
        console.log(`💡 Generating content suggestions for: ${template.title}`);
        const suggestions = [];
        const sections = sectionIndex !== undefined ? [template.outline[sectionIndex]] : template.outline;
        for (const section of sections) {
            suggestions.push(...this.generateSectionContent(template, section));
        }
        suggestions.sort((a, b) => b.confidence - a.confidence);
        console.log(`✅ Generated ${suggestions.length} content suggestions`);
        return suggestions;
    }
    createDocumentFromTemplate(template, customizations) {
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
    getTemplate(templateId) {
        return this.templates.get(templateId) || null;
    }
    getAllTemplates() {
        return Array.from(this.templates.values());
    }
    getAnalytics() {
        return { ...this.analytics };
    }
    clear() {
        this.documents.clear();
        this.templates.clear();
        this.resetAnalytics();
    }
    // Private methods
    generateTemplateForGap(gap, options) {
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
    createDocumentTemplate(title, hierarchyLevel, documentType, context, options) {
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
    generateOutline(hierarchyLevel, documentType, options) {
        const baseOutline = this.getBaseOutlineForLevel(hierarchyLevel);
        return this.applyOutlineOptions(baseOutline, options);
    }
    getBaseOutlineForLevel(level) {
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
    generateSectionContent(template, section) {
        const suggestions = [];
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
    parseGapContext(gap) {
        const description = gap.description.toLowerCase();
        let hierarchyLevel;
        if (description.includes('level 1') || description.includes('strategic'))
            hierarchyLevel = 1;
        else if (description.includes('level 2') || description.includes('tactical'))
            hierarchyLevel = 2;
        else if (description.includes('level 3') || description.includes('operational'))
            hierarchyLevel = 3;
        else if (description.includes('level 4') || description.includes('reference'))
            hierarchyLevel = 4;
        else
            hierarchyLevel = 2; // default
        let documentType = 'guide';
        if (description.includes('tutorial'))
            documentType = 'tutorial';
        else if (description.includes('reference'))
            documentType = 'reference';
        else if (description.includes('overview'))
            documentType = 'overview';
        const title = gap.suggestedTitle || 'Generated Document';
        return { hierarchyLevel, documentType, title };
    }
    findRelatedDocuments(gap) {
        return { siblings: [] };
    }
    applyOutlineOptions(outline, options) {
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
    generateTemplateId(title, hierarchyLevel) {
        const cleanTitle = title.toLowerCase().replace(/[^a-z0-9]/g, '_');
        return `template_l${hierarchyLevel}_${cleanTitle}_${Date.now()}`;
    }
    estimateContentLength(outline, options) {
        return outline.reduce((total, section) => total + section.estimatedWords, 0);
    }
    generateTemplateFrontmatter(context, hierarchyLevel) {
        return {
            children: [],
            tags: [`level-${hierarchyLevel}`, 'generated-template'],
            topics: context.relatedTopics || [],
            crossReferences: []
        };
    }
    generateTemplateFilePath(title, hierarchyLevel, context) {
        const cleanTitle = title.replace(/[^a-zA-Z0-9\s]/g, '').replace(/\s+/g, '-');
        return `docs/Level-${hierarchyLevel}-${cleanTitle}.md`;
    }
    findSourceDocuments(context, hierarchyLevel) {
        return [];
    }
    determinePriority(hierarchyLevel, context) {
        if (hierarchyLevel === 1)
            return 'critical';
        if (hierarchyLevel === 2)
            return 'high';
        return 'medium';
    }
    applyCustomizations(template, customizations) {
        return template;
    }
    generateFullContent(template) {
        let content = `# ${template.title}\n\n`;
        content += `## Overview\n\nThis document provides guidance for ${template.title.toLowerCase()}.\n\n`;
        for (const section of template.outline) {
            content += `## ${section.section}\n\n`;
            content += `<!-- Content for ${section.section} -->\n\n`;
        }
        return content;
    }
    generateFrontmatter(template) {
        return {
            title: template.title,
            hierarchyLevel: template.hierarchyLevel,
            documentType: template.documentType,
            generated: true,
            templateId: template.id
        };
    }
    generateFilePath(template) {
        return template.generationContext.suggestedFilePath;
    }
    estimateCompletionTime(template) {
        return Math.ceil(template.estimatedLength / 10);
    }
    resetAnalytics() {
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
//# sourceMappingURL=DocGenerator.js.map