export { DocumentClassifier } from './core/DocumentClassifier.js';
export { HierarchyNavigator } from './core/HierarchyNavigator.js';
export { MetadataManager } from './core/MetadataManager.js';
export * from './types/HierarchicalDocument.js';
import { HierarchicalDocument, ValidationResult } from './types/HierarchicalDocument.js';
export declare class HierarchicalNotes {
    private classifier;
    private navigator;
    private metadataManager;
    constructor();
    /**
     * Process a document and add it to the hierarchy system
     */
    processDocument(content: string, title: string, filePath: string): HierarchicalDocument;
    /**
     * Process multiple documents at once
     */
    processDocuments(documents: Array<{
        content: string;
        title: string;
        filePath: string;
    }>): HierarchicalDocument[];
    /**
     * Get navigation tree
     */
    getNavigationTree(): import("./types/HierarchicalDocument.js").NavigationTree;
    /**
     * Find optimal reading path for a document
     */
    getReadingPath(documentId: string): HierarchicalDocument[];
    /**
     * Get document suggestions
     */
    getSuggestedDocuments(documentId: string): HierarchicalDocument[];
    /**
     * Validate entire hierarchy
     */
    validateHierarchy(): ValidationResult;
    /**
     * Get system statistics
     */
    getStats(): {
        totalDocuments: number;
        documentsByLevel: Record<import("./types/HierarchicalDocument.js").HierarchyLevel, number>;
        orphanedDocuments: number;
        maxDepth: number;
        averageChildren: number;
    };
    /**
     * Generate a unique document ID
     */
    private generateDocumentId;
    /**
     * Parse cross-references from frontmatter
     */
    private parseCrossReferences;
    /**
     * Generate a summary from content
     */
    private generateSummary;
    /**
     * Count words in content
     */
    private countWords;
    /**
     * Build relationships between documents
     */
    private buildDocumentRelationships;
}
/**
 * Default export for convenience
 */
export default HierarchicalNotes;
export declare function example(): void;
//# sourceMappingURL=index.d.ts.map