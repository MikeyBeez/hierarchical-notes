import { HierarchicalDocument } from '../types/HierarchicalDocument.js';
/**
 * Search result with contextual ranking
 */
export interface SearchResult {
    document: HierarchicalDocument;
    relevanceScore: number;
    contextualRank: number;
    matchDetails: {
        titleMatches: string[];
        contentMatches: string[];
        metadataMatches: string[];
        hierarchyContextScore: number;
        recencyScore: number;
        completenessScore: number;
    };
    suggestedPath: HierarchicalDocument[];
    relatedDocuments: HierarchicalDocument[];
}
/**
 * Search configuration options
 */
export interface SearchOptions {
    caseSensitive?: boolean;
    fuzzySearch?: boolean;
    maxResults?: number;
    preferredLevels?: number[];
    searchScope?: 'all' | 'current-branch' | 'descendants' | 'ancestors';
    contextDocument?: HierarchicalDocument;
    documentTypes?: string[];
    audiences?: string[];
    minWordCount?: number;
    maxAge?: number;
    prioritizeStrategy?: boolean;
    prioritizeImplementation?: boolean;
    prioritizeOperational?: boolean;
    prioritizeReference?: boolean;
    prioritizeRecent?: boolean;
    prioritizeComplete?: boolean;
}
/**
 * Search analytics and insights
 */
export interface SearchAnalytics {
    totalQueries: number;
    commonQueries: Array<{
        query: string;
        frequency: number;
    }>;
    popularDocuments: Array<{
        document: HierarchicalDocument;
        accessCount: number;
    }>;
    searchPatterns: {
        levelPreferences: Record<number, number>;
        typePreferences: Record<string, number>;
        averageResultsViewed: number;
    };
    performanceMetrics: {
        averageSearchTime: number;
        averageResultRelevance: number;
    };
}
/**
 * HierarchicalSearch - Intelligent search with level-awareness and contextual ranking
 */
export declare class HierarchicalSearch {
    private documents;
    private searchIndex;
    private analytics;
    private searchHistory;
    constructor();
    /**
     * Add documents to the search index
     */
    addDocuments(documents: HierarchicalDocument[]): void;
    /**
     * Add a single document to the search index
     */
    addDocument(document: HierarchicalDocument): void;
    /**
     * Perform hierarchical search with contextual ranking
     */
    search(query: string, options?: SearchOptions): SearchResult[];
    /**
     * Search with intelligent suggestions based on user intent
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
     * Search within a specific hierarchical context
     */
    searchInContext(query: string, contextDocument: HierarchicalDocument, scope?: 'siblings' | 'children' | 'descendants' | 'ancestors' | 'related'): SearchResult[];
    /**
     * Get search suggestions before user types (autocomplete)
     */
    getSuggestions(partialQuery: string, limit?: number): string[];
    /**
     * Get search analytics and insights
     */
    getAnalytics(): SearchAnalytics;
    /**
     * Clear search index and analytics
     */
    clear(): void;
    /**
     * Index a document for search
     */
    private indexDocument;
    /**
     * Extract searchable terms from a document
     */
    private extractSearchTerms;
    /**
     * Tokenize text into searchable terms
     */
    private tokenize;
    /**
     * Find candidate documents for a query
     */
    private findCandidateDocuments;
    /**
     * Check if two terms are a fuzzy match
     */
    private isFuzzyMatch;
    /**
     * Apply basic filtering to candidates
     */
    private applyBasicFilters;
    /**
     * Score a document for relevance to the query
     */
    private scoreDocument;
    /**
     * Calculate hierarchy context score
     */
    private calculateHierarchyContextScore;
    /**
     * Calculate recency score
     */
    private calculateRecencyScore;
    /**
     * Calculate completeness score
     */
    private calculateCompletenessScore;
    /**
     * Apply hierarchical ranking to search results
     */
    private applyHierarchicalRanking;
    /**
     * Enrich search result with additional context
     */
    private enrichSearchResult;
    /**
     * Generate suggested reading path for a document
     */
    private generateSuggestedPath;
    /**
     * Find related documents
     */
    private findRelatedDocuments;
    /**
     * Apply final filtering and limits
     */
    private applyFinalFiltering;
    /**
     * Check if document matches query
     */
    private matchesQuery;
    /**
     * Get search options based on user intent
     */
    private getOptionsForIntent;
    /**
     * Generate smart suggestions for improving search
     */
    private generateSmartSuggestions;
    /**
     * Get documents within a specific scope relative to context document
     */
    private getDocumentsInScope;
    /**
     * Helper methods for document relationships
     */
    private areInSameBranch;
    private isInReadingPath;
    private getAncestors;
    private addDescendants;
    private addAncestors;
    /**
     * Analytics helper methods
     */
    private updateSearchAnalytics;
    private getCommonQueries;
    private getPopularDocuments;
    private getCommonTermsInResults;
    private resetAnalytics;
}
export default HierarchicalSearch;
//# sourceMappingURL=HierarchicalSearch.d.ts.map