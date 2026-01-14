export { DocumentClassifier } from './core/DocumentClassifier.js';
export { HierarchyNavigator } from './core/HierarchyNavigator.js';
export { MetadataManager } from './core/MetadataManager.js';
export { DocumentScanner } from './processors/DocumentScanner.js';
export { GapAnalyzer } from './analysis/GapAnalyzer.js';
export { ContentValidator } from './validation/ContentValidator.js';
export { HierarchicalSearch } from './discovery/HierarchicalSearch.js';
export { SmartNavigator } from './discovery/SmartNavigator.js';
export { DocGenerator } from './discovery/DocGenerator.js';
export * from './types/HierarchicalDocument.js';
export type { SearchResult, SearchOptions, SearchAnalytics } from './discovery/HierarchicalSearch.js';
export type { NavigationSuggestion, LearningPath, NavigationContext, NavigationAnalytics } from './discovery/SmartNavigator.js';
export type { DocumentTemplate, ContentSuggestion, TemplateOptions, GenerationAnalytics } from './discovery/DocGenerator.js';
import { HierarchyNavigator } from './core/HierarchyNavigator.js';
import { DocumentScanner } from './processors/DocumentScanner.js';
import { GapAnalyzer } from './analysis/GapAnalyzer.js';
import { ContentValidator } from './validation/ContentValidator.js';
import { HierarchicalSearch } from './discovery/HierarchicalSearch.js';
import { SmartNavigator } from './discovery/SmartNavigator.js';
import { DocGenerator } from './discovery/DocGenerator.js';
import { HierarchicalDocument, ValidationResult, Gap } from './types/HierarchicalDocument.js';
import type { SearchResult, SearchOptions } from './discovery/HierarchicalSearch.js';
import type { NavigationSuggestion, LearningPath, NavigationContext } from './discovery/SmartNavigator.js';
import type { DocumentTemplate, TemplateOptions } from './discovery/DocGenerator.js';
export declare class HierarchicalNotes {
    private classifier;
    private navigator;
    private metadataManager;
    private scanner;
    private gapAnalyzer;
    private validator;
    private search;
    private smartNavigator;
    private docGenerator;
    constructor(navigationContext?: Partial<NavigationContext>);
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
     * PHASE 3: Intelligent search with context awareness
     */
    searchDocuments(query: string, options?: SearchOptions): SearchResult[];
    /**
     * PHASE 3: Smart search with user intent detection
     */
    smartSearch(query: string, userIntent?: 'learn' | 'implement' | 'reference' | 'troubleshoot'): {
        results: SearchResult[];
        suggestions: {
            betterQueries: string[];
            recommendedPath: HierarchicalDocument[];
            missingContent: string[];
        };
    };
    /**
     * PHASE 3: Get navigation suggestions for current document
     */
    getNavigationSuggestions(currentDocument?: HierarchicalDocument, limit?: number): NavigationSuggestion[];
    /**
     * PHASE 3: Get adaptive learning path for a topic
     */
    createLearningPath(topic: string, userGoal?: 'overview' | 'mastery' | 'implementation'): LearningPath | null;
    /**
     * PHASE 3: Get personalized dashboard
     */
    getPersonalizedDashboard(): {
        continueReading: NavigationSuggestion[];
        recommendedPaths: LearningPath[];
        quickWins: HierarchicalDocument[];
        reviewItems: HierarchicalDocument[];
        newContent: HierarchicalDocument[];
        progressSummary: {
            documentsRead: number;
            pathsCompleted: number;
            timeSpent: number;
            streak: number;
        };
    };
    /**
     * PHASE 3: Generate templates for missing documents
     */
    generateDocumentTemplates(gaps?: Gap[], options?: Partial<TemplateOptions>): DocumentTemplate[];
    /**
     * PHASE 3: Create custom document template
     */
    createCustomTemplate(title: string, hierarchyLevel: number, documentType: string, context?: {
        parentDocument?: HierarchicalDocument;
        relatedTopics?: string[];
        targetAudience?: string;
    }, options?: Partial<TemplateOptions>): DocumentTemplate;
    /**
     * PHASE 3: Track user navigation for analytics
     */
    trackNavigation(fromDocument: HierarchicalDocument, toDocument: HierarchicalDocument, method: 'suggestion' | 'search' | 'link' | 'breadcrumb' | 'manual'): void;
    /**
     * PHASE 3: Mark document as completed for learning tracking
     */
    markDocumentCompleted(document: HierarchicalDocument): void;
    /**
     * PHASE 3: Update user navigation preferences
     */
    updateNavigationPreferences(preferences: Partial<NavigationContext>): void;
    /**
     * PHASE 3: Get comprehensive system analytics
     */
    getSystemAnalytics(): {
        search: ReturnType<HierarchicalSearch['getAnalytics']>;
        navigation: ReturnType<SmartNavigator['getAnalytics']>;
        generation: ReturnType<DocGenerator['getAnalytics']>;
    };
    /**
     * Clear all data including Phase 3 components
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