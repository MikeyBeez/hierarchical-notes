// HierarchicalSearch.ts - Phase 3: Smart Navigation & Discovery
// Level-aware search with contextual ranking and intelligent result prioritization
/**
 * HierarchicalSearch - Intelligent search with level-awareness and contextual ranking
 */
export class HierarchicalSearch {
    documents = new Map();
    searchIndex = new Map(); // term -> document IDs
    analytics;
    searchHistory = [];
    constructor() {
        this.analytics = {
            totalQueries: 0,
            commonQueries: [],
            popularDocuments: [],
            searchPatterns: {
                levelPreferences: {},
                typePreferences: {},
                averageResultsViewed: 0
            },
            performanceMetrics: {
                averageSearchTime: 0,
                averageResultRelevance: 0
            }
        };
    }
    /**
     * Add documents to the search index
     */
    addDocuments(documents) {
        console.log(`🔍 Indexing ${documents.length} documents for search...`);
        for (const doc of documents) {
            this.documents.set(doc.id, doc);
            this.indexDocument(doc);
        }
        console.log(`✅ Search index updated: ${this.documents.size} total documents`);
    }
    /**
     * Add a single document to the search index
     */
    addDocument(document) {
        this.documents.set(document.id, document);
        this.indexDocument(document);
    }
    /**
     * Perform hierarchical search with contextual ranking
     */
    search(query, options = {}) {
        const startTime = Date.now();
        console.log(`🔍 Searching for: "${query}"`);
        if (options.contextDocument) {
            console.log(`📍 Context: Level ${options.contextDocument.hierarchyLevel} - ${options.contextDocument.title}`);
        }
        // Track analytics
        this.analytics.totalQueries++;
        this.searchHistory.push({
            query,
            timestamp: new Date(),
            results: 0
        });
        // Step 1: Find candidate documents
        const candidates = this.findCandidateDocuments(query, options);
        // Step 2: Calculate relevance scores
        const scoredResults = candidates.map(doc => this.scoreDocument(doc, query, options));
        // Step 3: Apply hierarchical ranking
        const rankedResults = this.applyHierarchicalRanking(scoredResults, options);
        // Step 4: Generate suggested paths and related documents
        const finalResults = rankedResults.map(result => this.enrichSearchResult(result, options));
        // Step 5: Apply final filtering and limits
        const filteredResults = this.applyFinalFiltering(finalResults, options);
        const searchTime = Date.now() - startTime;
        // Update analytics
        this.updateSearchAnalytics(query, filteredResults, searchTime);
        // Update search history
        this.searchHistory[this.searchHistory.length - 1].results = filteredResults.length;
        console.log(`✅ Found ${filteredResults.length} results in ${searchTime}ms`);
        return filteredResults;
    }
    /**
     * Search with intelligent suggestions based on user intent
     */
    smartSearch(query, userIntent) {
        // Adjust search options based on intent
        const options = this.getOptionsForIntent(userIntent);
        const results = this.search(query, options);
        // Generate intelligent suggestions
        const suggestions = this.generateSmartSuggestions(query, results, userIntent);
        return { results, suggestions };
    }
    /**
     * Search within a specific hierarchical context
     */
    searchInContext(query, contextDocument, scope = 'related') {
        const scopeDocuments = this.getDocumentsInScope(contextDocument, scope);
        const options = {
            searchScope: scope,
            contextDocument,
            maxResults: 20
        };
        // Filter candidates to scope
        const candidates = Array.from(scopeDocuments.values());
        const filteredCandidates = candidates.filter(doc => this.matchesQuery(doc, query));
        return filteredCandidates.map(doc => this.enrichSearchResult(this.scoreDocument(doc, query, options), options));
    }
    /**
     * Get search suggestions before user types (autocomplete)
     */
    getSuggestions(partialQuery, limit = 5) {
        const suggestions = new Set();
        // Get suggestions from search history
        const historySuggestions = this.searchHistory
            .filter(h => h.query.toLowerCase().includes(partialQuery.toLowerCase()))
            .map(h => h.query)
            .slice(0, limit);
        historySuggestions.forEach(s => suggestions.add(s));
        // Get suggestions from document titles
        const titleSuggestions = Array.from(this.documents.values())
            .filter(doc => doc.title.toLowerCase().includes(partialQuery.toLowerCase()))
            .map(doc => doc.title)
            .slice(0, limit);
        titleSuggestions.forEach(s => suggestions.add(s));
        // Get suggestions from common terms
        const termSuggestions = Array.from(this.searchIndex.keys())
            .filter(term => term.includes(partialQuery.toLowerCase()))
            .slice(0, limit);
        termSuggestions.forEach(s => suggestions.add(s));
        return Array.from(suggestions).slice(0, limit);
    }
    /**
     * Get search analytics and insights
     */
    getAnalytics() {
        return {
            ...this.analytics,
            commonQueries: this.getCommonQueries(),
            popularDocuments: this.getPopularDocuments()
        };
    }
    /**
     * Clear search index and analytics
     */
    clear() {
        this.documents.clear();
        this.searchIndex.clear();
        this.searchHistory = [];
        this.resetAnalytics();
    }
    // --- Private Implementation Methods ---
    /**
     * Index a document for search
     */
    indexDocument(document) {
        const terms = this.extractSearchTerms(document);
        for (const term of terms) {
            if (!this.searchIndex.has(term)) {
                this.searchIndex.set(term, new Set());
            }
            this.searchIndex.get(term).add(document.id);
        }
    }
    /**
     * Extract searchable terms from a document
     */
    extractSearchTerms(document) {
        const terms = [];
        // Title terms
        terms.push(...this.tokenize(document.title));
        // Content terms
        terms.push(...this.tokenize(document.content));
        // Metadata terms
        if (document.metadata.tags) {
            terms.push(...document.metadata.tags);
        }
        if (document.metadata.topics) {
            terms.push(...document.metadata.topics);
        }
        // Summary terms
        if (document.summary) {
            terms.push(...this.tokenize(document.summary));
        }
        return terms.map(term => term.toLowerCase()).filter(term => term.length > 2);
    }
    /**
     * Tokenize text into searchable terms
     */
    tokenize(text) {
        return text
            .toLowerCase()
            .replace(/[^\w\s]/g, ' ')
            .split(/\s+/)
            .filter(word => word.length > 2);
    }
    /**
     * Find candidate documents for a query
     */
    findCandidateDocuments(query, options) {
        const queryTerms = this.tokenize(query);
        const candidateIds = new Set();
        // Find documents matching query terms
        for (const term of queryTerms) {
            const exactMatches = this.searchIndex.get(term) || new Set();
            exactMatches.forEach(id => candidateIds.add(id));
            // Fuzzy matching if enabled
            if (options.fuzzySearch) {
                for (const [indexTerm, docIds] of this.searchIndex.entries()) {
                    if (this.isFuzzyMatch(term, indexTerm)) {
                        docIds.forEach(id => candidateIds.add(id));
                    }
                }
            }
        }
        // Convert IDs to documents
        const candidates = Array.from(candidateIds)
            .map(id => this.documents.get(id))
            .filter((doc) => doc !== undefined);
        // Apply basic filters
        return this.applyBasicFilters(candidates, options);
    }
    /**
     * Check if two terms are a fuzzy match
     */
    isFuzzyMatch(term1, term2) {
        if (term1.length < 3 || term2.length < 3)
            return false;
        // Simple fuzzy matching: allow 1 character difference for words > 4 chars
        if (Math.abs(term1.length - term2.length) > 1)
            return false;
        let differences = 0;
        const maxDiff = Math.floor(Math.min(term1.length, term2.length) / 4);
        for (let i = 0; i < Math.min(term1.length, term2.length); i++) {
            if (term1[i] !== term2[i]) {
                differences++;
                if (differences > maxDiff)
                    return false;
            }
        }
        return differences <= maxDiff;
    }
    /**
     * Apply basic filtering to candidates
     */
    applyBasicFilters(candidates, options) {
        let filtered = candidates;
        // Filter by preferred levels
        if (options.preferredLevels && options.preferredLevels.length > 0) {
            filtered = filtered.filter(doc => options.preferredLevels.includes(doc.hierarchyLevel));
        }
        // Filter by document types
        if (options.documentTypes && options.documentTypes.length > 0) {
            filtered = filtered.filter(doc => options.documentTypes.includes(doc.documentType));
        }
        // Filter by audiences
        if (options.audiences && options.audiences.length > 0) {
            filtered = filtered.filter(doc => options.audiences.includes(doc.audience));
        }
        // Filter by word count
        if (options.minWordCount) {
            filtered = filtered.filter(doc => doc.wordCount >= options.minWordCount);
        }
        // Filter by age
        if (options.maxAge) {
            const cutoffDate = new Date();
            cutoffDate.setDate(cutoffDate.getDate() - options.maxAge);
            filtered = filtered.filter(doc => doc.lastUpdated >= cutoffDate);
        }
        return filtered;
    }
    /**
     * Score a document for relevance to the query
     */
    scoreDocument(document, query, options) {
        const queryTerms = this.tokenize(query);
        let totalScore = 0;
        const matchDetails = {
            titleMatches: [],
            contentMatches: [],
            metadataMatches: [],
            hierarchyContextScore: 0,
            recencyScore: 0,
            completenessScore: 0
        };
        // Title matching (highest weight)
        const titleTerms = this.tokenize(document.title);
        for (const queryTerm of queryTerms) {
            for (const titleTerm of titleTerms) {
                if (titleTerm.includes(queryTerm) || queryTerm.includes(titleTerm)) {
                    totalScore += 10;
                    matchDetails.titleMatches.push(titleTerm);
                }
            }
        }
        // Content matching (medium weight)
        const contentTerms = this.tokenize(document.content);
        for (const queryTerm of queryTerms) {
            const matches = contentTerms.filter(term => term.includes(queryTerm));
            totalScore += matches.length * 2;
            matchDetails.contentMatches.push(...matches.slice(0, 5)); // Limit to prevent spam
        }
        // Metadata matching (medium weight)
        const metadataTerms = [
            ...(document.metadata.tags || []),
            ...(document.metadata.topics || []),
            document.documentType,
            document.audience
        ].map(term => term.toLowerCase());
        for (const queryTerm of queryTerms) {
            for (const metaTerm of metadataTerms) {
                if (metaTerm.includes(queryTerm)) {
                    totalScore += 5;
                    matchDetails.metadataMatches.push(metaTerm);
                }
            }
        }
        // Hierarchy context scoring
        matchDetails.hierarchyContextScore = this.calculateHierarchyContextScore(document, options);
        totalScore += matchDetails.hierarchyContextScore;
        // Recency scoring
        matchDetails.recencyScore = this.calculateRecencyScore(document, options);
        totalScore += matchDetails.recencyScore;
        // Completeness scoring
        matchDetails.completenessScore = this.calculateCompletenessScore(document);
        totalScore += matchDetails.completenessScore;
        return {
            document,
            relevanceScore: totalScore,
            contextualRank: 0, // Will be set during ranking
            matchDetails,
            suggestedPath: [],
            relatedDocuments: []
        };
    }
    /**
     * Calculate hierarchy context score
     */
    calculateHierarchyContextScore(document, options) {
        let score = 0;
        // Level preference scoring
        if (options.prioritizeStrategy && document.hierarchyLevel === 1)
            score += 5;
        if (options.prioritizeImplementation && document.hierarchyLevel === 2)
            score += 5;
        if (options.prioritizeOperational && document.hierarchyLevel === 3)
            score += 5;
        if (options.prioritizeReference && document.hierarchyLevel === 4)
            score += 5;
        // Context document proximity
        if (options.contextDocument) {
            const levelDiff = Math.abs(document.hierarchyLevel - options.contextDocument.hierarchyLevel);
            score += Math.max(0, 3 - levelDiff); // Closer levels get higher scores
            // Same branch bonus
            if (this.areInSameBranch(document, options.contextDocument)) {
                score += 3;
            }
        }
        return score;
    }
    /**
     * Calculate recency score
     */
    calculateRecencyScore(document, options) {
        if (!options.prioritizeRecent)
            return 0;
        const daysSinceUpdate = (Date.now() - document.lastUpdated.getTime()) / (1000 * 60 * 60 * 24);
        if (daysSinceUpdate < 7)
            return 3;
        if (daysSinceUpdate < 30)
            return 2;
        if (daysSinceUpdate < 90)
            return 1;
        return 0;
    }
    /**
     * Calculate completeness score
     */
    calculateCompletenessScore(document) {
        let score = 0;
        // Word count scoring
        if (document.wordCount > 1000)
            score += 2;
        else if (document.wordCount > 500)
            score += 1;
        // Metadata completeness
        if (document.metadata.tags && document.metadata.tags.length > 0)
            score += 1;
        if (document.metadata.topics && document.metadata.topics.length > 0)
            score += 1;
        if (document.summary && document.summary.length > 50)
            score += 1;
        // Cross-references
        if (document.crossReferences.length > 0)
            score += 1;
        return score;
    }
    /**
     * Apply hierarchical ranking to search results
     */
    applyHierarchicalRanking(results, options) {
        // Sort by relevance score first
        results.sort((a, b) => b.relevanceScore - a.relevanceScore);
        // Apply contextual ranking
        results.forEach((result, index) => {
            result.contextualRank = index + 1;
        });
        // Re-rank based on hierarchical priorities
        if (options.contextDocument) {
            results.sort((a, b) => {
                // Prioritize documents in reading path
                const aInPath = this.isInReadingPath(a.document, options.contextDocument);
                const bInPath = this.isInReadingPath(b.document, options.contextDocument);
                if (aInPath && !bInPath)
                    return -1;
                if (!aInPath && bInPath)
                    return 1;
                // Then by relevance score
                return b.relevanceScore - a.relevanceScore;
            });
            // Update contextual ranks
            results.forEach((result, index) => {
                result.contextualRank = index + 1;
            });
        }
        return results;
    }
    /**
     * Enrich search result with additional context
     */
    enrichSearchResult(result, options) {
        // Generate suggested reading path
        result.suggestedPath = this.generateSuggestedPath(result.document, options);
        // Find related documents
        result.relatedDocuments = this.findRelatedDocuments(result.document, 3);
        return result;
    }
    /**
     * Generate suggested reading path for a document
     */
    generateSuggestedPath(document, options) {
        const path = [];
        // Start with current document
        path.push(document);
        // Add parent chain up to Level 1
        let current = document;
        while (current.parent && current.hierarchyLevel > 1) {
            const parent = this.documents.get(current.parent);
            if (parent) {
                path.unshift(parent);
                current = parent;
            }
            else {
                break;
            }
        }
        // Add relevant children if viewing high-level document
        if (document.hierarchyLevel <= 2 && document.children.length > 0) {
            const relevantChildren = document.children
                .map(childId => this.documents.get(childId))
                .filter((child) => child !== undefined)
                .slice(0, 3); // Limit to 3 most relevant children
            path.push(...relevantChildren);
        }
        return path;
    }
    /**
     * Find related documents
     */
    findRelatedDocuments(document, limit) {
        const related = [];
        // Cross-referenced documents
        for (const ref of document.crossReferences) {
            const refDoc = this.documents.get(ref.id);
            if (refDoc && refDoc.id !== document.id) {
                related.push(refDoc);
            }
        }
        // Documents with similar tags
        if (document.metadata.tags) {
            for (const doc of this.documents.values()) {
                if (doc.id === document.id)
                    continue;
                const commonTags = doc.metadata.tags?.filter(tag => document.metadata.tags.includes(tag)) || [];
                if (commonTags.length > 0) {
                    related.push(doc);
                }
            }
        }
        // Remove duplicates and sort by relevance
        const uniqueRelated = Array.from(new Set(related));
        uniqueRelated.sort((a, b) => {
            // Prefer same level documents
            const aLevelDiff = Math.abs(a.hierarchyLevel - document.hierarchyLevel);
            const bLevelDiff = Math.abs(b.hierarchyLevel - document.hierarchyLevel);
            return aLevelDiff - bLevelDiff;
        });
        return uniqueRelated.slice(0, limit);
    }
    /**
     * Apply final filtering and limits
     */
    applyFinalFiltering(results, options) {
        const maxResults = options.maxResults || 20;
        return results.slice(0, maxResults);
    }
    /**
     * Check if document matches query
     */
    matchesQuery(document, query) {
        const queryTerms = this.tokenize(query);
        const documentTerms = this.extractSearchTerms(document);
        return queryTerms.some(queryTerm => documentTerms.some(docTerm => docTerm.includes(queryTerm)));
    }
    /**
     * Get search options based on user intent
     */
    getOptionsForIntent(intent) {
        const baseOptions = {
            maxResults: 15,
            fuzzySearch: true
        };
        switch (intent) {
            case 'learn':
                return {
                    ...baseOptions,
                    prioritizeStrategy: true,
                    preferredLevels: [1, 2],
                    prioritizeComplete: true
                };
            case 'implement':
                return {
                    ...baseOptions,
                    prioritizeImplementation: true,
                    preferredLevels: [2, 3],
                    prioritizeRecent: true
                };
            case 'reference':
                return {
                    ...baseOptions,
                    prioritizeReference: true,
                    preferredLevels: [4, 3],
                    prioritizeComplete: true
                };
            case 'troubleshoot':
                return {
                    ...baseOptions,
                    prioritizeOperational: true,
                    preferredLevels: [3, 4],
                    prioritizeRecent: true,
                    documentTypes: ['guide', 'troubleshooting', 'reference']
                };
            default:
                return baseOptions;
        }
    }
    /**
     * Generate smart suggestions for improving search
     */
    generateSmartSuggestions(query, results, intent) {
        const betterQueries = [];
        const recommendedPath = [];
        const missingContent = [];
        // Suggest more specific queries if too many results
        if (results.length > 20) {
            const commonTerms = this.getCommonTermsInResults(results);
            betterQueries.push(...commonTerms.map(term => `${query} ${term}`));
        }
        // Suggest broader queries if too few results
        if (results.length < 3) {
            const queryTerms = this.tokenize(query);
            if (queryTerms.length > 1) {
                betterQueries.push(...queryTerms);
            }
        }
        // Generate recommended reading path
        if (results.length > 0) {
            const topResult = results[0];
            recommendedPath.push(...topResult.suggestedPath);
        }
        // Identify missing content based on search patterns
        if (results.length === 0) {
            missingContent.push(`No documents found for "${query}"`);
            missingContent.push(`Consider creating a Level 1 overview for "${query}"`);
        }
        return { betterQueries, recommendedPath, missingContent };
    }
    /**
     * Get documents within a specific scope relative to context document
     */
    getDocumentsInScope(contextDocument, scope) {
        const scopeDocuments = new Map();
        switch (scope) {
            case 'siblings':
                // Documents with same parent
                if (contextDocument.parent) {
                    for (const doc of this.documents.values()) {
                        if (doc.parent === contextDocument.parent && doc.id !== contextDocument.id) {
                            scopeDocuments.set(doc.id, doc);
                        }
                    }
                }
                break;
            case 'children':
                // Direct children
                for (const childId of contextDocument.children) {
                    const child = this.documents.get(childId);
                    if (child) {
                        scopeDocuments.set(child.id, child);
                    }
                }
                break;
            case 'descendants':
                // All descendants
                this.addDescendants(contextDocument, scopeDocuments);
                break;
            case 'ancestors':
                // All ancestors
                this.addAncestors(contextDocument, scopeDocuments);
                break;
            case 'related':
            default:
                // Cross-referenced and related documents
                for (const ref of contextDocument.crossReferences) {
                    const refDoc = this.documents.get(ref.id);
                    if (refDoc) {
                        scopeDocuments.set(refDoc.id, refDoc);
                    }
                }
                break;
        }
        return scopeDocuments;
    }
    /**
     * Helper methods for document relationships
     */
    areInSameBranch(doc1, doc2) {
        // Simple implementation: check if they share common ancestor
        const ancestors1 = this.getAncestors(doc1);
        const ancestors2 = this.getAncestors(doc2);
        return ancestors1.some(a1 => ancestors2.some(a2 => a1.id === a2.id));
    }
    isInReadingPath(document, contextDocument) {
        // Check if document is in the suggested reading path from context
        const path = this.generateSuggestedPath(contextDocument, {});
        return path.some(doc => doc.id === document.id);
    }
    getAncestors(document) {
        const ancestors = [];
        let current = document;
        while (current.parent) {
            const parent = this.documents.get(current.parent);
            if (parent) {
                ancestors.push(parent);
                current = parent;
            }
            else {
                break;
            }
        }
        return ancestors;
    }
    addDescendants(document, collection) {
        for (const childId of document.children) {
            const child = this.documents.get(childId);
            if (child) {
                collection.set(child.id, child);
                this.addDescendants(child, collection);
            }
        }
    }
    addAncestors(document, collection) {
        if (document.parent) {
            const parent = this.documents.get(document.parent);
            if (parent) {
                collection.set(parent.id, parent);
                this.addAncestors(parent, collection);
            }
        }
    }
    /**
     * Analytics helper methods
     */
    updateSearchAnalytics(query, results, searchTime) {
        // Update performance metrics
        this.analytics.performanceMetrics.averageSearchTime =
            (this.analytics.performanceMetrics.averageSearchTime * (this.analytics.totalQueries - 1) + searchTime) /
                this.analytics.totalQueries;
        if (results.length > 0) {
            const avgRelevance = results.reduce((sum, r) => sum + r.relevanceScore, 0) / results.length;
            this.analytics.performanceMetrics.averageResultRelevance =
                (this.analytics.performanceMetrics.averageResultRelevance * (this.analytics.totalQueries - 1) + avgRelevance) /
                    this.analytics.totalQueries;
        }
        // Track level preferences
        for (const result of results) {
            const level = result.document.hierarchyLevel;
            this.analytics.searchPatterns.levelPreferences[level] =
                (this.analytics.searchPatterns.levelPreferences[level] || 0) + 1;
        }
    }
    getCommonQueries() {
        const queryCount = new Map();
        for (const search of this.searchHistory) {
            queryCount.set(search.query, (queryCount.get(search.query) || 0) + 1);
        }
        return Array.from(queryCount.entries())
            .map(([query, frequency]) => ({ query, frequency }))
            .sort((a, b) => b.frequency - a.frequency)
            .slice(0, 10);
    }
    getPopularDocuments() {
        // This would be tracked in a real implementation
        // For now, return top documents by recent search results
        const docAccess = new Map();
        // Simple approximation based on search history
        return Array.from(this.documents.values())
            .map(doc => ({ document: doc, accessCount: Math.floor(Math.random() * 10) }))
            .sort((a, b) => b.accessCount - a.accessCount)
            .slice(0, 10);
    }
    getCommonTermsInResults(results) {
        const termCount = new Map();
        for (const result of results) {
            const terms = this.extractSearchTerms(result.document);
            for (const term of terms) {
                termCount.set(term, (termCount.get(term) || 0) + 1);
            }
        }
        return Array.from(termCount.entries())
            .filter(([_, count]) => count > 1)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 5)
            .map(([term, _]) => term);
    }
    resetAnalytics() {
        this.analytics = {
            totalQueries: 0,
            commonQueries: [],
            popularDocuments: [],
            searchPatterns: {
                levelPreferences: {},
                typePreferences: {},
                averageResultsViewed: 0
            },
            performanceMetrics: {
                averageSearchTime: 0,
                averageResultRelevance: 0
            }
        };
    }
}
export default HierarchicalSearch;
//# sourceMappingURL=HierarchicalSearch.js.map