/**
 * BrainIntegration - Phase 4: Integration & Automation
 *
 * Provides memory-based learning and adaptive suggestions:
 * - User behavior pattern recognition and learning
 * - Intelligent content recommendations based on usage history
 * - Adaptive navigation suggestions that improve over time
 * - Cross-session knowledge retention and personalization
 * - Smart content curation and priority ranking
 */
import { HierarchicalDocument, DocumentLevel, DocumentIntent } from '../types/HierarchicalDocument.js';
import { HierarchicalSearch } from '../discovery/HierarchicalSearch.js';
import { SmartNavigator } from '../discovery/SmartNavigator.js';
import { DocGenerator } from '../discovery/DocGenerator.js';
export interface BrainMemoryEntry {
    id: string;
    type: 'navigation' | 'search' | 'document_access' | 'learning_path' | 'preference' | 'insight';
    timestamp: string;
    userId?: string;
    sessionId?: string;
    data: Record<string, any>;
    context: {
        currentDocument?: string;
        previousDocument?: string;
        intent?: DocumentIntent;
        timeSpent?: number;
        satisfaction?: number;
    };
    metadata: {
        importance: number;
        confidence: number;
        source: 'explicit' | 'inferred' | 'system';
        tags: string[];
    };
}
export interface UserProfile {
    userId: string;
    preferences: {
        learningStyle: 'sequential' | 'exploratory' | 'reference-focused' | 'implementation-first';
        preferredDepth: 'overview' | 'detailed' | 'comprehensive';
        navigationStyle: 'guided' | 'independent' | 'mixed';
        contentTypes: DocumentLevel[];
        topicInterests: string[];
        timePreferences: {
            sessionLength: 'short' | 'medium' | 'long';
            preferredTimes: string[];
        };
    };
    behavior: {
        totalSessions: number;
        averageSessionLength: number;
        documentsRead: number;
        pathsCompleted: number;
        searchPatterns: Array<{
            query: string;
            frequency: number;
            success: boolean;
        }>;
        navigationPatterns: Array<{
            fromLevel: DocumentLevel;
            toLevel: DocumentLevel;
            frequency: number;
            context: string;
        }>;
    };
    knowledge: {
        masteredTopics: string[];
        currentlyLearning: string[];
        strugglingWith: string[];
        expertise: Record<string, number>;
    };
    lastActive: string;
    created: string;
}
export interface LearningInsight {
    id: string;
    type: 'gap' | 'strength' | 'pattern' | 'recommendation' | 'warning';
    title: string;
    description: string;
    confidence: number;
    actionable: boolean;
    suggestions: Array<{
        action: string;
        priority: 'low' | 'medium' | 'high' | 'critical';
        estimatedImpact: number;
    }>;
    evidence: BrainMemoryEntry[];
    createdAt: string;
}
export interface AdaptiveRecommendation {
    id: string;
    type: 'document' | 'path' | 'search' | 'creation' | 'review';
    title: string;
    description: string;
    targetDocument?: HierarchicalDocument;
    targetPath?: HierarchicalDocument[];
    reasoning: string[];
    confidence: number;
    personalizedScore: number;
    expires?: string;
    metadata: {
        basedOn: string[];
        learningGoal?: string;
        difficulty: 'beginner' | 'intermediate' | 'advanced';
        estimatedTime: number;
    };
}
export declare class BrainIntegration {
    private memoryStore;
    private userProfiles;
    private learningInsights;
    private search;
    private navigator;
    private generator;
    private currentSession;
    private brainCallback?;
    private brainQueryCallback?;
    constructor(search: HierarchicalSearch, navigator: SmartNavigator, generator: DocGenerator, brainCallbacks?: {
        store: (key: string, value: any) => Promise<void>;
        query: (query: string) => Promise<any[]>;
    });
    /**
     * Initialize or resume a user session
     */
    startSession(userId: string, context?: Record<string, any>): Promise<string>;
    /**
     * Record user interaction in memory
     */
    recordMemory(memoryData: Omit<BrainMemoryEntry, 'id' | 'timestamp' | 'userId' | 'sessionId'>): Promise<string>;
    /**
     * Record document access for learning tracking
     */
    recordDocumentAccess(document: HierarchicalDocument, intent: DocumentIntent, timeSpent?: number, satisfaction?: number): Promise<void>;
    /**
     * Record search behavior for pattern learning
     */
    recordSearch(query: string, results: any[], selectedResult?: any, satisfaction?: number): Promise<void>;
    /**
     * Record navigation patterns
     */
    recordNavigation(fromDocument: HierarchicalDocument, toDocument: HierarchicalDocument, method: 'suggestion' | 'search' | 'link' | 'manual'): Promise<void>;
    /**
     * Get personalized recommendations based on memory and patterns
     */
    getPersonalizedRecommendations(currentDocument?: HierarchicalDocument, intent?: DocumentIntent, limit?: number): Promise<AdaptiveRecommendation[]>;
    /**
     * Analyze user behavior patterns and generate insights
     */
    analyzeBehaviorPatterns(userId?: string): Promise<LearningInsight[]>;
    /**
     * Update user preferences based on behavior
     */
    updateUserPreferences(userId: string, explicitPreferences?: Partial<UserProfile['preferences']>): Promise<void>;
    /**
     * Get learning progress for user
     */
    getLearningProgress(userId?: string): {
        overallProgress: number;
        topicProgress: Record<string, number>;
        recentAchievements: string[];
        nextMilestones: string[];
        learningVelocity: number;
        insights: LearningInsight[];
    } | null;
    /**
     * Sync with external Brain memory system
     */
    syncWithBrain(): Promise<{
        stored: number;
        loaded: number;
        insights: number;
    }>;
    /**
     * Clear session and cleanup
     */
    endSession(): Promise<{
        sessionDuration: number;
        memoriesRecorded: number;
        insightsGenerated: number;
    }>;
    private loadUserProfile;
    private createDefaultUserProfile;
    private updateUserProfileFromMemory;
    private calculateDocumentImportance;
    private calculateNavigationImportance;
    private classifyQuery;
    private generateContentRecommendations;
    private generateBehaviorRecommendations;
    private generateGapRecommendations;
    private generatePathRecommendations;
    private getFallbackRecommendations;
    private analyzeReadingPatterns;
    private analyzeSearchPatterns;
    private analyzeNavigationPatterns;
    private analyzeKnowledgeProgression;
    private inferPreferencesFromBehavior;
    private calculateOverallProgress;
    private getRecentAchievements;
    private getNextMilestones;
    private calculateLearningVelocity;
    private generateSessionSummary;
    private generateSessionId;
    private generateMemoryId;
}
export default BrainIntegration;
//# sourceMappingURL=BrainIntegration.d.ts.map