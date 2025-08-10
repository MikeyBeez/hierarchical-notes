export { DocumentClassifier } from './core/DocumentClassifier.js';
export { HierarchyNavigator } from './core/HierarchyNavigator.js';
export { MetadataManager } from './core/MetadataManager.js';
export { DocumentScanner } from './processors/DocumentScanner.js';
export { GapAnalyzer } from './analysis/GapAnalyzer.js';
export { ContentValidator } from './validation/ContentValidator.js';
export * from './types/HierarchicalDocument.js';
import { HierarchyNavigator } from './core/HierarchyNavigator.js';
import { DocumentScanner } from './processors/DocumentScanner.js';
import { GapAnalyzer } from './analysis/GapAnalyzer.js';
import { ContentValidator } from './validation/ContentValidator.js';
import { HierarchicalDocument, ValidationResult, Gap } from './types/HierarchicalDocument.js';
export declare class HierarchicalNotes {
    private classifier;
    private navigator;
    private metadataManager;
    private scanner;
    private gapAnalyzer;
    private validator;
    constructor();
    /**
     * PHASE 1: Process a single document
     */
    processDocument(content: string, title: string, filePath: string): HierarchicalDocument;
    /**
     * PHASE 2: Scan entire directory for documentation
     */
    scanDirectory(rootPath: string, options?: {
        recursive?: boolean;
        fileExtensions?: string[];
        maxDepth?: number;
        includeHidden?: boolean;
        excludePatterns?: (string | RegExp)[];
    }): Promise<{
        documents: HierarchicalDocument[];
        scanSummary: ReturnType<DocumentScanner['getScanSummary']>;
    }>;
    /**
     * PHASE 2: Comprehensive gap analysis
     */
    analyzeDocumentationGaps(): {
        gaps: Gap[];
        orphanedDocuments: HierarchicalDocument[];
        missingLevels: Array<{
            topic: string;
            missingLevel: number;
            suggestedTitle: string;
        }>;
        brokenReferences: Array<{
            document: HierarchicalDocument;
            brokenRefs: string[];
        }>;
        coverage: ReturnType<GapAnalyzer['analyzeCoverage']>;
        recommendations: string[];
        suggestedDocuments: ReturnType<GapAnalyzer['suggestMissingDocuments']>;
    };
    /**
     * PHASE 2: Comprehensive validation
     */
    validateDocumentation(): {
        validation: ReturnType<ContentValidator['validateAllDocuments']>;
        report: string;
    };
    /**
     * PHASE 2: Complete analysis and reporting
     */
    analyzeDocumentationSystem(rootPath: string): Promise<{
        scan: {
            documents: HierarchicalDocument[];
            summary: ReturnType<DocumentScanner['getScanSummary']>;
        };
        gaps: ReturnType<HierarchicalNotes['analyzeDocumentationGaps']>;
        validation: ReturnType<HierarchicalNotes['validateDocumentation']>;
        navigation: {
            tree: ReturnType<HierarchyNavigator['buildNavigationTree']>;
            stats: ReturnType<HierarchyNavigator['getNavigationStats']>;
        };
        recommendations: {
            immediate: string[];
            improvements: string[];
            restructuring: string[];
        };
    }>;
    /**
     * Generate comprehensive recommendations based on all analysis
     */
    private generateComprehensiveRecommendations;
    /**
     * PHASE 1: Get navigation tree
     */
    getNavigationTree(): import("./types/HierarchicalDocument.js").NavigationTree;
    /**
     * PHASE 1: Find optimal reading path for a document
     */
    getReadingPath(documentId: string): HierarchicalDocument[];
    /**
     * PHASE 1: Get document suggestions
     */
    getSuggestedDocuments(documentId: string): HierarchicalDocument[];
    /**
     * PHASE 1: Validate hierarchy
     */
    validateHierarchy(): ValidationResult;
    /**
     * PHASE 1: Get system statistics
     */
    getStats(): {
        totalDocuments: number;
        documentsByLevel: Record<import("./types/HierarchicalDocument.js").HierarchyLevel, number>;
        orphanedDocuments: number;
        maxDepth: number;
        averageChildren: number;
    };
    /**
     * Clear all data
     */
    clear(): void;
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
}
/**
 * Default export for convenience
 */
export default HierarchicalNotes;
export declare function example(): void;
//# sourceMappingURL=index.d.ts.map