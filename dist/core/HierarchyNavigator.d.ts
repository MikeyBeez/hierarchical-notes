import { HierarchicalDocument, NavigationTree, HierarchyLevel } from '../types/HierarchicalDocument.js';
/**
 * HierarchyNavigator manages document relationships and builds navigation structures
 * for hierarchical documentation systems.
 */
export declare class HierarchyNavigator {
    private documents;
    private navigationTree;
    /**
     * Add a document to the navigation system
     */
    addDocument(document: HierarchicalDocument): void;
    /**
     * Add multiple documents at once
     */
    addDocuments(documents: HierarchicalDocument[]): void;
    /**
     * Remove a document from the navigation system
     */
    removeDocument(documentId: string): boolean;
    /**
     * Build complete navigation tree
     */
    buildNavigationTree(): NavigationTree;
    /**
     * Build a navigation node recursively
     */
    private buildNodeRecursive;
    /**
     * Find direct children of a document
     */
    findChildren(documentId: string): HierarchicalDocument[];
    /**
     * Find the parent of a document
     */
    findParent(documentId: string): HierarchicalDocument | null;
    /**
     * Find all ancestors of a document (path to root)
     */
    findAncestors(documentId: string): HierarchicalDocument[];
    /**
     * Find all descendants of a document
     */
    findDescendants(documentId: string): HierarchicalDocument[];
    /**
     * Find sibling documents (same parent)
     */
    findSiblings(documentId: string): HierarchicalDocument[];
    /**
     * Find related documents based on cross-references
     */
    findRelatedDocuments(documentId: string): HierarchicalDocument[];
    /**
     * Get breadcrumb path for a document
     */
    getBreadcrumbs(documentId: string): HierarchicalDocument[];
    /**
     * Find the optimal reading path for a topic
     */
    findReadingPath(targetDocumentId: string): HierarchicalDocument[];
    /**
     * Suggest next documents to read
     */
    suggestNextDocuments(currentDocumentId: string): HierarchicalDocument[];
    /**
     * Update references when a document is added, removed, or modified
     */
    private updateReferences;
    /**
     * Validate hierarchy structure
     */
    validateHierarchy(): {
        isValid: boolean;
        issues: string[];
    };
    /**
     * Check for circular references starting from a document
     */
    private hasCircularReference;
    /**
     * Get navigation statistics
     */
    getNavigationStats(): {
        totalDocuments: number;
        documentsByLevel: Record<HierarchyLevel, number>;
        orphanedDocuments: number;
        maxDepth: number;
        averageChildren: number;
    };
    /**
     * Check if a document has a parent that references it
     */
    private hasReferenceParent;
}
//# sourceMappingURL=HierarchyNavigator.d.ts.map