import { HierarchicalDocument } from '../types/HierarchicalDocument.js';
/**
 * Navigation suggestion with contextual reasoning
 */
export interface NavigationSuggestion {
    document: HierarchicalDocument;
    suggestionType: 'next_logical' | 'prerequisite' | 'related' | 'deep_dive' | 'summary' | 'alternative';
    confidence: number;
    reasoning: string;
    estimatedReadTime: number;
    difficulty: 'beginner' | 'intermediate' | 'advanced';
    path: HierarchicalDocument[];
}
/**
 * Learning path with adaptive progression
 */
export interface LearningPath {
    id: string;
    title: string;
    description: string;
    totalDocuments: number;
    estimatedTime: number;
    difficulty: 'beginner' | 'intermediate' | 'advanced';
    prerequisites: string[];
    documents: Array<{
        document: HierarchicalDocument;
        order: number;
        isOptional: boolean;
        prerequisites: string[];
        estimatedTime: number;
    }>;
    completionCriteria: string[];
}
/**
 * User navigation context and preferences
 */
export interface NavigationContext {
    currentDocument?: HierarchicalDocument;
    recentDocuments: HierarchicalDocument[];
    sessionGoal?: 'learn' | 'implement' | 'reference' | 'explore';
    userLevel: 'beginner' | 'intermediate' | 'advanced';
    preferredDepth: 'overview' | 'detailed' | 'comprehensive';
    timeAvailable?: number;
    completedDocuments: Set<string>;
    bookmarkedDocuments: Set<string>;
}
/**
 * Navigation analytics and behavior tracking
 */
export interface NavigationAnalytics {
    sessionStats: {
        documentsVisited: number;
        timeSpent: number;
        pathsFollowed: string[];
        backtrackCount: number;
        searchCount: number;
    };
    behaviorPatterns: {
        preferredLevels: Record<number, number>;
        averageSessionLength: number;
        commonPaths: Array<{
            path: string[];
            frequency: number;
        }>;
        abandonmentPoints: Array<{
            document: string;
            frequency: number;
        }>;
    };
    learningProgress: {
        completedPaths: string[];
        partialPaths: Array<{
            pathId: string;
            progress: number;
        }>;
        masteredTopics: string[];
        strugglingAreas: string[];
    };
}
/**
 * SmartNavigator - Intelligent navigation guidance and learning path optimization
 */
export declare class SmartNavigator {
    private documents;
    private navigationContext;
    private analytics;
    private learningPaths;
    private sessionHistory;
    constructor(initialContext?: Partial<NavigationContext>);
    /**
     * Add documents to the navigator
     */
    addDocuments(documents: HierarchicalDocument[]): void;
    /**
     * Get intelligent navigation suggestions for current context
     */
    getNavigationSuggestions(currentDocument?: HierarchicalDocument, limit?: number): NavigationSuggestion[];
    /**
     * Get adaptive learning path for a topic or goal
     */
    getAdaptiveLearningPath(topic: string, userGoal?: 'overview' | 'mastery' | 'implementation'): LearningPath | null;
    /**
     * Get personalized dashboard for current user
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
     * Track navigation behavior for analytics
     */
    trackNavigation(fromDocument: HierarchicalDocument, toDocument: HierarchicalDocument, method: 'suggestion' | 'search' | 'link' | 'breadcrumb' | 'manual'): void;
    /**
     * Mark document as completed
     */
    markCompleted(document: HierarchicalDocument): void;
    /**
     * Get navigation analytics
     */
    getAnalytics(): NavigationAnalytics;
    /**
     * Update user preferences based on behavior
     */
    updateUserPreferences(preferences: Partial<NavigationContext>): void;
    /**
     * Clear all navigation data
     */
    clear(): void;
    /**
     * Update navigation context with current document
     */
    private updateNavigationContext;
    /**
     * Get next logical step suggestions
     */
    private getNextLogicalSuggestions;
    /**
     * Get prerequisite suggestions
     */
    private getPrerequisiteSuggestions;
    /**
     * Get related document suggestions
     */
    private getRelatedSuggestions;
    /**
     * Get deep dive suggestions
     */
    private getDeepDiveSuggestions;
    /**
     * Get summary suggestions
     */
    private getSummarySuggestions;
    /**
     * Get alternative approach suggestions
     */
    private getAlternativeSuggestions;
    /**
     * Rank suggestions based on context and user preferences
     */
    private rankSuggestions;
    /**
     * Apply contextual filtering to suggestions
     */
    private applyContextualFiltering;
    /**
     * Filter suggestions by session goal
     */
    private filterBySessionGoal;
    /**
     * Helper methods for document relationships and analysis
     */
    private findNextSibling;
    private getAllDescendants;
    private getAllAncestors;
    private areInSameBranch;
    private findShortestPath;
    private estimateReadTime;
    private estimateDifficulty;
    private getLevelDescription;
    /**
     * Auto-generate learning paths from document structure
     */
    private generateLearningPaths;
    /**
     * Create a learning path for a specific topic
     */
    private createTopicLearningPath;
    /**
     * Create adaptive path based on user preferences
     */
    private createAdaptivePath;
    /**
     * Get prerequisites for a document within a learning path
     */
    private getDocumentPrerequisites;
    /**
     * Get completion criteria based on user goal
     */
    private getCompletionCriteria;
    /**
     * Find documents by topic
     */
    private findDocumentsByTopic;
    /**
     * Dashboard helper methods
     */
    private getContinueReadingSuggestions;
    private getRecommendedPaths;
    private getQuickWinDocuments;
    private getReviewItems;
    private getNewContent;
    private getProgressSummary;
    /**
     * Update learning path progress when document is completed
     */
    private updateLearningPathProgress;
    /**
     * Check for mastery achievements
     */
    private checkMasteryAchievements;
    /**
     * Reset analytics
     */
    private resetAnalytics;
}
export default SmartNavigator;
//# sourceMappingURL=SmartNavigator.d.ts.map