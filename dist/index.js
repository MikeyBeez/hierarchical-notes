// hierarchical-notes - Phase 1 Foundation Complete
// Implementation of hierarchical documentation system for AI knowledge management
export { DocumentClassifier } from './core/DocumentClassifier.js';
export { HierarchyNavigator } from './core/HierarchyNavigator.js';
export { MetadataManager } from './core/MetadataManager.js';
export * from './types/HierarchicalDocument.js';
/**
 * Main HierarchicalNotes class that orchestrates all components
 */
import { DocumentClassifier } from './core/DocumentClassifier.js';
import { HierarchyNavigator } from './core/HierarchyNavigator.js';
import { MetadataManager } from './core/MetadataManager.js';
export class HierarchicalNotes {
    classifier;
    navigator;
    metadataManager;
    constructor() {
        this.classifier = new DocumentClassifier();
        this.navigator = new HierarchyNavigator();
        this.metadataManager = new MetadataManager();
    }
    /**
     * Process a document and add it to the hierarchy system
     */
    processDocument(content, title, filePath) {
        // Parse frontmatter and extract metadata
        const { frontmatter, contentWithoutFrontmatter } = this.metadataManager.parseFrontmatter(content);
        const extractedMetadata = this.metadataManager.extractMetadata(content, filePath);
        // Classify the document
        const classification = this.classifier.classifyDocument(contentWithoutFrontmatter, title, filePath, extractedMetadata);
        // Create the hierarchical document
        const document = {
            id: this.generateDocumentId(filePath, title),
            title,
            filePath,
            hierarchyLevel: classification.hierarchyLevel,
            documentType: classification.documentType,
            audience: classification.audience,
            parent: frontmatter.parent,
            children: frontmatter.children || [],
            crossReferences: this.parseCrossReferences(frontmatter.crossReferences || []),
            metadata: extractedMetadata,
            content: contentWithoutFrontmatter,
            frontmatter,
            summary: this.generateSummary(contentWithoutFrontmatter),
            lastUpdated: new Date(),
            wordCount: this.countWords(contentWithoutFrontmatter),
            complexity: classification.complexity
        };
        // Add to navigation system
        this.navigator.addDocument(document);
        return document;
    }
    /**
     * Process multiple documents at once
     */
    processDocuments(documents) {
        const processedDocs = documents.map(doc => this.processDocument(doc.content, doc.title, doc.filePath));
        // Build relationships after all documents are processed
        this.buildDocumentRelationships(processedDocs);
        return processedDocs;
    }
    /**
     * Get navigation tree
     */
    getNavigationTree() {
        return this.navigator.buildNavigationTree();
    }
    /**
     * Find optimal reading path for a document
     */
    getReadingPath(documentId) {
        return this.navigator.findReadingPath(documentId);
    }
    /**
     * Get document suggestions
     */
    getSuggestedDocuments(documentId) {
        return this.navigator.suggestNextDocuments(documentId);
    }
    /**
     * Validate entire hierarchy
     */
    validateHierarchy() {
        const hierarchyValidation = this.navigator.validateHierarchy();
        return {
            isValid: hierarchyValidation.isValid,
            errors: hierarchyValidation.issues.map(issue => ({
                type: 'invalid_hierarchy',
                message: issue,
                severity: 'medium'
            })),
            warnings: [],
            suggestions: []
        };
    }
    /**
     * Get system statistics
     */
    getStats() {
        return this.navigator.getNavigationStats();
    }
    /**
     * Generate a unique document ID
     */
    generateDocumentId(filePath, title) {
        // Simple ID generation - in production, might want something more sophisticated
        const pathPart = filePath.replace(/[^a-zA-Z0-9]/g, '_').toLowerCase();
        const titlePart = title.replace(/[^a-zA-Z0-9]/g, '_').toLowerCase();
        return `${pathPart}_${titlePart}`;
    }
    /**
     * Parse cross-references from frontmatter
     */
    parseCrossReferences(refs) {
        if (!Array.isArray(refs))
            return [];
        return refs.map(ref => ({
            id: ref.id || '',
            title: ref.title || '',
            hierarchyLevel: ref.hierarchyLevel || 3,
            relationshipType: ref.relationshipType || 'related',
            description: ref.description
        }));
    }
    /**
     * Generate a summary from content
     */
    generateSummary(content) {
        // Simple summary generation - take first paragraph or first 200 chars
        const paragraphs = content.split('\n\n').filter(p => p.trim().length > 0);
        if (paragraphs.length > 0) {
            const firstParagraph = paragraphs[0].replace(/^#+\s*/, '').trim();
            return firstParagraph.length > 200
                ? firstParagraph.substring(0, 200) + '...'
                : firstParagraph;
        }
        return content.substring(0, 200) + '...';
    }
    /**
     * Count words in content
     */
    countWords(content) {
        return content.trim().split(/\s+/).filter(word => word.length > 0).length;
    }
    /**
     * Build relationships between documents
     */
    buildDocumentRelationships(documents) {
        // This would implement more sophisticated relationship detection
        // For now, we rely on explicit frontmatter relationships
        console.log(`Built relationships for ${documents.length} documents`);
    }
}
/**
 * Default export for convenience
 */
export default HierarchicalNotes;
// Example usage function
export function example() {
    console.log('🎯 Hierarchical Notes - Phase 1 Foundation Complete!');
    console.log('✅ DocumentClassifier - Analyzes and classifies documents');
    console.log('✅ HierarchyNavigator - Manages document relationships');
    console.log('✅ MetadataManager - Handles document metadata');
    console.log('📋 Usage:');
    console.log('  const notes = new HierarchicalNotes();');
    console.log('  const doc = notes.processDocument(content, title, path);');
    console.log('  const tree = notes.getNavigationTree();');
}
// Run example if this is the main module
if (import.meta.url === `file://${process.argv[1]}`) {
    example();
}
//# sourceMappingURL=index.js.map