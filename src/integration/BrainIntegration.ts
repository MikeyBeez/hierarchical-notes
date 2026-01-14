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
    satisfaction?: number; // 1-5 scale
  };
  metadata: {
    importance: number; // 1-10 scale
    confidence: number; // 0-1 scale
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
    expertise: Record<string, number>; // topic -> expertise level (0-1)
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
    estimatedImpact: number; // 0-1 scale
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
    estimatedTime: number; // minutes
  };
}

export class BrainIntegration {
  private memoryStore: Map<string, BrainMemoryEntry> = new Map();
  private userProfiles: Map<string, UserProfile> = new Map();
  private learningInsights: Map<string, LearningInsight> = new Map();
  private search: HierarchicalSearch;
  private navigator: SmartNavigator;
  private generator: DocGenerator;
  private currentSession: {
    sessionId: string;
    userId: string;
    startTime: string;
    lastActivity: string;
    context: Record<string, any>;
  } | null = null;

  // External Brain callback for persistent storage
  private brainCallback?: (key: string, value: any) => Promise<void>;
  private brainQueryCallback?: (query: string) => Promise<any[]>;

  constructor(
    search: HierarchicalSearch,
    navigator: SmartNavigator,
    generator: DocGenerator,
    brainCallbacks?: {
      store: (key: string, value: any) => Promise<void>;
      query: (query: string) => Promise<any[]>;
    }
  ) {
    this.search = search;
    this.navigator = navigator;
    this.generator = generator;
    this.brainCallback = brainCallbacks?.store;
    this.brainQueryCallback = brainCallbacks?.query;
  }

  /**
   * Initialize or resume a user session
   */
  async startSession(userId: string, context?: Record<string, any>): Promise<string> {
    const sessionId = this.generateSessionId();
    
    this.currentSession = {
      sessionId,
      userId,
      startTime: new Date().toISOString(),
      lastActivity: new Date().toISOString(),
      context: context || {}
    };

    // Load or create user profile
    await this.loadUserProfile(userId);

    // Record session start
    await this.recordMemory({
      type: 'navigation',
      data: { action: 'session_start', context },
      context: {},
      metadata: {
        importance: 3,
        confidence: 1.0,
        source: 'system',
        tags: ['session', 'start']
      }
    });

    console.log(`🧠 Brain session started for user ${userId}: ${sessionId}`);
    return sessionId;
  }

  /**
   * Record user interaction in memory
   */
  async recordMemory(memoryData: Omit<BrainMemoryEntry, 'id' | 'timestamp' | 'userId' | 'sessionId'>): Promise<string> {
    if (!this.currentSession) {
      throw new Error('No active session. Call startSession() first.');
    }

    const memory: BrainMemoryEntry = {
      id: this.generateMemoryId(),
      timestamp: new Date().toISOString(),
      userId: this.currentSession.userId,
      sessionId: this.currentSession.sessionId,
      ...memoryData
    };

    this.memoryStore.set(memory.id, memory);
    this.currentSession.lastActivity = memory.timestamp;

    // Store in external Brain if available
    if (this.brainCallback) {
      await this.brainCallback(`brain_memory_${memory.id}`, memory);
    }

    // Update user profile based on memory
    await this.updateUserProfileFromMemory(memory);

    return memory.id;
  }

  /**
   * Record document access for learning tracking
   */
  async recordDocumentAccess(
    document: HierarchicalDocument,
    intent: DocumentIntent,
    timeSpent?: number,
    satisfaction?: number
  ): Promise<void> {
    await this.recordMemory({
      type: 'document_access',
      data: {
        documentId: document.id,
        documentTitle: document.title,
        documentLevel: document.level,
        intent,
        timeSpent: timeSpent || 0,
        satisfaction: satisfaction || 3
      },
      context: {
        currentDocument: document.id,
        intent,
        timeSpent,
        satisfaction
      },
      metadata: {
        importance: this.calculateDocumentImportance(document, intent),
        confidence: 0.9,
        source: 'explicit',
        tags: ['document_access', document.level, intent]
      }
    });
  }

  /**
   * Record search behavior for pattern learning
   */
  async recordSearch(
    query: string,
    results: any[],
    selectedResult?: any,
    satisfaction?: number
  ): Promise<void> {
    await this.recordMemory({
      type: 'search',
      data: {
        query,
        resultCount: results.length,
        selectedResult: selectedResult?.id,
        satisfaction: satisfaction || 3,
        queryType: this.classifyQuery(query)
      },
      context: {
        satisfaction
      },
      metadata: {
        importance: selectedResult ? 7 : 4,
        confidence: 0.8,
        source: 'explicit',
        tags: ['search', this.classifyQuery(query)]
      }
    });
  }

  /**
   * Record navigation patterns
   */
  async recordNavigation(
    fromDocument: HierarchicalDocument,
    toDocument: HierarchicalDocument,
    method: 'suggestion' | 'search' | 'link' | 'manual'
  ): Promise<void> {
    await this.recordMemory({
      type: 'navigation',
      data: {
        fromDocumentId: fromDocument.id,
        fromLevel: fromDocument.level,
        toDocumentId: toDocument.id,
        toLevel: toDocument.level,
        method,
        levelTransition: `${fromDocument.level}_to_${toDocument.level}`
      },
      context: {
        currentDocument: toDocument.id,
        previousDocument: fromDocument.id
      },
      metadata: {
        importance: this.calculateNavigationImportance(fromDocument, toDocument, method),
        confidence: 0.9,
        source: 'explicit',
        tags: ['navigation', method, fromDocument.level, toDocument.level]
      }
    });
  }

  /**
   * Get personalized recommendations based on memory and patterns
   */
  async getPersonalizedRecommendations(
    currentDocument?: HierarchicalDocument,
    intent?: DocumentIntent,
    limit: number = 5
  ): Promise<AdaptiveRecommendation[]> {
    if (!this.currentSession) {
      throw new Error('No active session');
    }

    const userProfile = this.userProfiles.get(this.currentSession.userId);
    if (!userProfile) {
      return this.getFallbackRecommendations(currentDocument, intent, limit);
    }

    const recommendations: AdaptiveRecommendation[] = [];

    // Content-based recommendations
    const contentRecs = await this.generateContentRecommendations(userProfile, currentDocument, intent);
    recommendations.push(...contentRecs);

    // Behavior-based recommendations
    const behaviorRecs = await this.generateBehaviorRecommendations(userProfile, currentDocument);
    recommendations.push(...behaviorRecs);

    // Knowledge gap recommendations
    const gapRecs = await this.generateGapRecommendations(userProfile, currentDocument);
    recommendations.push(...gapRecs);

    // Learning path recommendations
    const pathRecs = await this.generatePathRecommendations(userProfile, currentDocument, intent);
    recommendations.push(...pathRecs);

    // Sort by personalized score and return top results
    return recommendations
      .sort((a, b) => b.personalizedScore - a.personalizedScore)
      .slice(0, limit);
  }

  /**
   * Analyze user behavior patterns and generate insights
   */
  async analyzeBehaviorPatterns(userId?: string): Promise<LearningInsight[]> {
    const targetUserId = userId || this.currentSession?.userId;
    if (!targetUserId) return [];

    const userProfile = this.userProfiles.get(targetUserId);
    if (!userProfile) return [];

    const insights: LearningInsight[] = [];

    // Analyze reading patterns
    const readingInsights = this.analyzeReadingPatterns(userProfile);
    insights.push(...readingInsights);

    // Analyze search patterns
    const searchInsights = this.analyzeSearchPatterns(userProfile);
    insights.push(...searchInsights);

    // Analyze navigation patterns
    const navigationInsights = this.analyzeNavigationPatterns(userProfile);
    insights.push(...navigationInsights);

    // Analyze knowledge progression
    const knowledgeInsights = this.analyzeKnowledgeProgression(userProfile);
    insights.push(...knowledgeInsights);

    // Store insights
    for (const insight of insights) {
      this.learningInsights.set(insight.id, insight);
    }

    return insights;
  }

  /**
   * Update user preferences based on behavior
   */
  async updateUserPreferences(
    userId: string,
    explicitPreferences?: Partial<UserProfile['preferences']>
  ): Promise<void> {
    let userProfile = this.userProfiles.get(userId);
    
    if (!userProfile) {
      userProfile = this.createDefaultUserProfile(userId);
    }

    // Apply explicit preferences
    if (explicitPreferences) {
      userProfile.preferences = { ...userProfile.preferences, ...explicitPreferences };
    }

    // Infer preferences from behavior
    const inferredPreferences = this.inferPreferencesFromBehavior(userProfile);
    userProfile.preferences = { ...userProfile.preferences, ...inferredPreferences };

    this.userProfiles.set(userId, userProfile);

    // Store in external Brain
    if (this.brainCallback) {
      await this.brainCallback(`user_profile_${userId}`, userProfile);
    }
  }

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
  } | null {
    const targetUserId = userId || this.currentSession?.userId;
    if (!targetUserId) return null;

    const userProfile = this.userProfiles.get(targetUserId);
    if (!userProfile) return null;

    const insights = Array.from(this.learningInsights.values())
      .filter(insight => 
        insight.evidence.some(evidence => evidence.userId === targetUserId)
      );

    return {
      overallProgress: this.calculateOverallProgress(userProfile),
      topicProgress: userProfile.knowledge.expertise,
      recentAchievements: this.getRecentAchievements(userProfile),
      nextMilestones: this.getNextMilestones(userProfile),
      learningVelocity: this.calculateLearningVelocity(userProfile),
      insights
    };
  }

  /**
   * Sync with external Brain memory system
   */
  async syncWithBrain(): Promise<{
    stored: number;
    loaded: number;
    insights: number;
  }> {
    if (!this.brainCallback || !this.brainQueryCallback) {
      console.warn('Brain callbacks not configured');
      return { stored: 0, loaded: 0, insights: 0 };
    }

    let stored = 0;
    let loaded = 0;
    let insights = 0;

    try {
      // Store recent memories
      for (const memory of this.memoryStore.values()) {
        await this.brainCallback(`brain_memory_${memory.id}`, memory);
        stored++;
      }

      // Store user profiles
      for (const [userId, profile] of this.userProfiles.entries()) {
        await this.brainCallback(`user_profile_${userId}`, profile);
        stored++;
      }

      // Store learning insights
      for (const [insightId, insight] of this.learningInsights.entries()) {
        await this.brainCallback(`learning_insight_${insightId}`, insight);
        insights++;
      }

      // Load additional memories from Brain
      const brainMemories = await this.brainQueryCallback('brain_memory');
      for (const memory of brainMemories) {
        if (memory && !this.memoryStore.has(memory.id)) {
          this.memoryStore.set(memory.id, memory);
          loaded++;
        }
      }

      console.log(`🧠 Brain sync complete: stored ${stored}, loaded ${loaded}, insights ${insights}`);

    } catch (error) {
      console.error('Brain sync failed:', error);
    }

    return { stored, loaded, insights };
  }

  /**
   * Clear session and cleanup
   */
  async endSession(): Promise<{
    sessionDuration: number;
    memoriesRecorded: number;
    insightsGenerated: number;
  }> {
    if (!this.currentSession) {
      return { sessionDuration: 0, memoriesRecorded: 0, insightsGenerated: 0 };
    }

    const sessionStart = new Date(this.currentSession.startTime);
    const sessionEnd = new Date();
    const sessionDuration = sessionEnd.getTime() - sessionStart.getTime();

    // Record session end
    await this.recordMemory({
      type: 'navigation',
      data: { 
        action: 'session_end',
        duration: sessionDuration,
        sessionSummary: this.generateSessionSummary()
      },
      context: {},
      metadata: {
        importance: 5,
        confidence: 1.0,
        source: 'system',
        tags: ['session', 'end']
      }
    });

    // Generate final insights
    const insights = await this.analyzeBehaviorPatterns();

    // Sync with Brain
    await this.syncWithBrain();

    const result = {
      sessionDuration,
      memoriesRecorded: this.memoryStore.size,
      insightsGenerated: insights.length
    };

    this.currentSession = null;
    console.log(`🧠 Session ended: ${JSON.stringify(result)}`);

    return result;
  }

  // Private helper methods

  private async loadUserProfile(userId: string): Promise<void> {
    // Try to load from external Brain first
    if (this.brainQueryCallback) {
      try {
        const profiles = await this.brainQueryCallback(`user_profile_${userId}`);
        if (profiles.length > 0) {
          this.userProfiles.set(userId, profiles[0]);
          return;
        }
      } catch (error) {
        console.warn('Could not load user profile from Brain:', error);
      }
    }

    // Create default profile if not found
    if (!this.userProfiles.has(userId)) {
      const defaultProfile = this.createDefaultUserProfile(userId);
      this.userProfiles.set(userId, defaultProfile);
    }
  }

  private createDefaultUserProfile(userId: string): UserProfile {
    return {
      userId,
      preferences: {
        learningStyle: 'exploratory',
        preferredDepth: 'detailed',
        navigationStyle: 'mixed',
        contentTypes: ['strategic', 'tactical', 'operational', 'reference'],
        topicInterests: [],
        timePreferences: {
          sessionLength: 'medium',
          preferredTimes: []
        }
      },
      behavior: {
        totalSessions: 0,
        averageSessionLength: 0,
        documentsRead: 0,
        pathsCompleted: 0,
        searchPatterns: [],
        navigationPatterns: []
      },
      knowledge: {
        masteredTopics: [],
        currentlyLearning: [],
        strugglingWith: [],
        expertise: {}
      },
      lastActive: new Date().toISOString(),
      created: new Date().toISOString()
    };
  }

  private async updateUserProfileFromMemory(memory: BrainMemoryEntry): Promise<void> {
    const userProfile = this.userProfiles.get(memory.userId!);
    if (!userProfile) return;

    // Update behavior statistics
    if (memory.type === 'document_access') {
      userProfile.behavior.documentsRead++;
      
      if (memory.data.timeSpent) {
        const currentAvg = userProfile.behavior.averageSessionLength;
        const totalSessions = userProfile.behavior.totalSessions;
        userProfile.behavior.averageSessionLength = 
          (currentAvg * totalSessions + memory.data.timeSpent) / (totalSessions + 1);
      }
    }

    if (memory.type === 'search') {
      const existingPattern = userProfile.behavior.searchPatterns
        .find(p => p.query === memory.data.query);
      
      if (existingPattern) {
        existingPattern.frequency++;
        existingPattern.success = memory.data.satisfaction > 3;
      } else {
        userProfile.behavior.searchPatterns.push({
          query: memory.data.query,
          frequency: 1,
          success: memory.data.satisfaction > 3
        });
      }
    }

    if (memory.type === 'navigation') {
      const existingPattern = userProfile.behavior.navigationPatterns
        .find(p => 
          p.fromLevel === memory.data.fromLevel && 
          p.toLevel === memory.data.toLevel
        );
      
      if (existingPattern) {
        existingPattern.frequency++;
      } else {
        userProfile.behavior.navigationPatterns.push({
          fromLevel: memory.data.fromLevel,
          toLevel: memory.data.toLevel,
          frequency: 1,
          context: memory.data.method
        });
      }
    }

    userProfile.lastActive = memory.timestamp;
  }

  private calculateDocumentImportance(document: HierarchicalDocument, intent: DocumentIntent): number {
    let importance = 5; // Base importance

    // Strategic documents are more important
    if (document.level === 'strategic') importance += 2;
    
    // Implementation intent increases importance
    if (intent === 'implement') importance += 2;
    
    // Learning intent for tactical/operational content
    if (intent === 'learn' && ['tactical', 'operational'].includes(document.level)) {
      importance += 1;
    }

    return Math.min(importance, 10);
  }

  private calculateNavigationImportance(
    from: HierarchicalDocument,
    to: HierarchicalDocument,
    method: string
  ): number {
    let importance = 5;

    // Cross-hierarchy navigation is more important
    if (from.level !== to.level) importance += 2;
    
    // Suggestion-based navigation shows system effectiveness
    if (method === 'suggestion') importance += 1;
    
    // Strategic to operational jumps are significant
    if (from.level === 'strategic' && to.level === 'operational') importance += 2;

    return Math.min(importance, 10);
  }

  private classifyQuery(query: string): string {
    const lowercaseQuery = query.toLowerCase();
    
    if (lowercaseQuery.includes('how to') || lowercaseQuery.includes('implement')) {
      return 'implementation';
    }
    if (lowercaseQuery.includes('what is') || lowercaseQuery.includes('explain')) {
      return 'conceptual';
    }
    if (lowercaseQuery.includes('example') || lowercaseQuery.includes('sample')) {
      return 'example';
    }
    if (lowercaseQuery.includes('troubleshoot') || lowercaseQuery.includes('error')) {
      return 'troubleshooting';
    }
    
    return 'general';
  }

  private async generateContentRecommendations(
    profile: UserProfile,
    currentDoc?: HierarchicalDocument,
    intent?: DocumentIntent
  ): Promise<AdaptiveRecommendation[]> {
    // Implementation would use search and navigator to find relevant content
    // Based on user's topic interests and reading patterns
    return [];
  }

  private async generateBehaviorRecommendations(
    profile: UserProfile,
    currentDoc?: HierarchicalDocument
  ): Promise<AdaptiveRecommendation[]> {
    // Implementation would analyze navigation patterns and suggest similar paths
    return [];
  }

  private async generateGapRecommendations(
    profile: UserProfile,
    currentDoc?: HierarchicalDocument
  ): Promise<AdaptiveRecommendation[]> {
    // Implementation would identify knowledge gaps and suggest filling them
    return [];
  }

  private async generatePathRecommendations(
    profile: UserProfile,
    currentDoc?: HierarchicalDocument,
    intent?: DocumentIntent
  ): Promise<AdaptiveRecommendation[]> {
    // Implementation would suggest optimal learning paths
    return [];
  }

  private async getFallbackRecommendations(
    currentDocument?: HierarchicalDocument,
    intent?: DocumentIntent,
    limit: number = 5
  ): Promise<AdaptiveRecommendation[]> {
    // Basic recommendations for new users
    return [];
  }

  private analyzeReadingPatterns(profile: UserProfile): LearningInsight[] {
    // Analyze reading behavior and generate insights
    return [];
  }

  private analyzeSearchPatterns(profile: UserProfile): LearningInsight[] {
    // Analyze search behavior and generate insights
    return [];
  }

  private analyzeNavigationPatterns(profile: UserProfile): LearningInsight[] {
    // Analyze navigation behavior and generate insights
    return [];
  }

  private analyzeKnowledgeProgression(profile: UserProfile): LearningInsight[] {
    // Analyze knowledge growth and generate insights
    return [];
  }

  private inferPreferencesFromBehavior(profile: UserProfile): Partial<UserProfile['preferences']> {
    // Infer preferences from behavior patterns
    return {};
  }

  private calculateOverallProgress(profile: UserProfile): number {
    // Calculate overall learning progress
    const expertiseValues = Object.values(profile.knowledge.expertise);
    return expertiseValues.length > 0 
      ? expertiseValues.reduce((sum, val) => sum + val, 0) / expertiseValues.length 
      : 0;
  }

  private getRecentAchievements(profile: UserProfile): string[] {
    // Get recent learning achievements
    return profile.knowledge.masteredTopics.slice(-3);
  }

  private getNextMilestones(profile: UserProfile): string[] {
    // Suggest next learning milestones
    return profile.knowledge.currentlyLearning.slice(0, 3);
  }

  private calculateLearningVelocity(profile: UserProfile): number {
    // Calculate learning speed/velocity
    return profile.behavior.documentsRead / Math.max(profile.behavior.totalSessions, 1);
  }

  private generateSessionSummary(): Record<string, any> {
    // Generate summary of current session
    return {
      memoriesCount: this.memoryStore.size,
      duration: this.currentSession ? 
        Date.now() - new Date(this.currentSession.startTime).getTime() : 0
    };
  }

  private generateSessionId(): string {
    return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private generateMemoryId(): string {
    return `memory_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}

export default BrainIntegration;
