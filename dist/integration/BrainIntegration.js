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
export class BrainIntegration {
    memoryStore = new Map();
    userProfiles = new Map();
    learningInsights = new Map();
    search;
    navigator;
    generator;
    currentSession = null;
    // External Brain callback for persistent storage
    brainCallback;
    brainQueryCallback;
    constructor(search, navigator, generator, brainCallbacks) {
        this.search = search;
        this.navigator = navigator;
        this.generator = generator;
        this.brainCallback = brainCallbacks?.store;
        this.brainQueryCallback = brainCallbacks?.query;
    }
    /**
     * Initialize or resume a user session
     */
    async startSession(userId, context) {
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
    async recordMemory(memoryData) {
        if (!this.currentSession) {
            throw new Error('No active session. Call startSession() first.');
        }
        const memory = {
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
    async recordDocumentAccess(document, intent, timeSpent, satisfaction) {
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
    async recordSearch(query, results, selectedResult, satisfaction) {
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
    async recordNavigation(fromDocument, toDocument, method) {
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
    async getPersonalizedRecommendations(currentDocument, intent, limit = 5) {
        if (!this.currentSession) {
            throw new Error('No active session');
        }
        const userProfile = this.userProfiles.get(this.currentSession.userId);
        if (!userProfile) {
            return this.getFallbackRecommendations(currentDocument, intent, limit);
        }
        const recommendations = [];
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
    async analyzeBehaviorPatterns(userId) {
        const targetUserId = userId || this.currentSession?.userId;
        if (!targetUserId)
            return [];
        const userProfile = this.userProfiles.get(targetUserId);
        if (!userProfile)
            return [];
        const insights = [];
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
    async updateUserPreferences(userId, explicitPreferences) {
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
    getLearningProgress(userId) {
        const targetUserId = userId || this.currentSession?.userId;
        if (!targetUserId)
            return null;
        const userProfile = this.userProfiles.get(targetUserId);
        if (!userProfile)
            return null;
        const insights = Array.from(this.learningInsights.values())
            .filter(insight => insight.evidence.some(evidence => evidence.userId === targetUserId));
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
    async syncWithBrain() {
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
        }
        catch (error) {
            console.error('Brain sync failed:', error);
        }
        return { stored, loaded, insights };
    }
    /**
     * Clear session and cleanup
     */
    async endSession() {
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
    async loadUserProfile(userId) {
        // Try to load from external Brain first
        if (this.brainQueryCallback) {
            try {
                const profiles = await this.brainQueryCallback(`user_profile_${userId}`);
                if (profiles.length > 0) {
                    this.userProfiles.set(userId, profiles[0]);
                    return;
                }
            }
            catch (error) {
                console.warn('Could not load user profile from Brain:', error);
            }
        }
        // Create default profile if not found
        if (!this.userProfiles.has(userId)) {
            const defaultProfile = this.createDefaultUserProfile(userId);
            this.userProfiles.set(userId, defaultProfile);
        }
    }
    createDefaultUserProfile(userId) {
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
    async updateUserProfileFromMemory(memory) {
        const userProfile = this.userProfiles.get(memory.userId);
        if (!userProfile)
            return;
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
            }
            else {
                userProfile.behavior.searchPatterns.push({
                    query: memory.data.query,
                    frequency: 1,
                    success: memory.data.satisfaction > 3
                });
            }
        }
        if (memory.type === 'navigation') {
            const existingPattern = userProfile.behavior.navigationPatterns
                .find(p => p.fromLevel === memory.data.fromLevel &&
                p.toLevel === memory.data.toLevel);
            if (existingPattern) {
                existingPattern.frequency++;
            }
            else {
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
    calculateDocumentImportance(document, intent) {
        let importance = 5; // Base importance
        // Strategic documents are more important
        if (document.level === 'strategic')
            importance += 2;
        // Implementation intent increases importance
        if (intent === 'implement')
            importance += 2;
        // Learning intent for tactical/operational content
        if (intent === 'learn' && ['tactical', 'operational'].includes(document.level)) {
            importance += 1;
        }
        return Math.min(importance, 10);
    }
    calculateNavigationImportance(from, to, method) {
        let importance = 5;
        // Cross-hierarchy navigation is more important
        if (from.level !== to.level)
            importance += 2;
        // Suggestion-based navigation shows system effectiveness
        if (method === 'suggestion')
            importance += 1;
        // Strategic to operational jumps are significant
        if (from.level === 'strategic' && to.level === 'operational')
            importance += 2;
        return Math.min(importance, 10);
    }
    classifyQuery(query) {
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
    async generateContentRecommendations(profile, currentDoc, intent) {
        // Implementation would use search and navigator to find relevant content
        // Based on user's topic interests and reading patterns
        return [];
    }
    async generateBehaviorRecommendations(profile, currentDoc) {
        // Implementation would analyze navigation patterns and suggest similar paths
        return [];
    }
    async generateGapRecommendations(profile, currentDoc) {
        // Implementation would identify knowledge gaps and suggest filling them
        return [];
    }
    async generatePathRecommendations(profile, currentDoc, intent) {
        // Implementation would suggest optimal learning paths
        return [];
    }
    async getFallbackRecommendations(currentDocument, intent, limit = 5) {
        // Basic recommendations for new users
        return [];
    }
    analyzeReadingPatterns(profile) {
        // Analyze reading behavior and generate insights
        return [];
    }
    analyzeSearchPatterns(profile) {
        // Analyze search behavior and generate insights
        return [];
    }
    analyzeNavigationPatterns(profile) {
        // Analyze navigation behavior and generate insights
        return [];
    }
    analyzeKnowledgeProgression(profile) {
        // Analyze knowledge growth and generate insights
        return [];
    }
    inferPreferencesFromBehavior(profile) {
        // Infer preferences from behavior patterns
        return {};
    }
    calculateOverallProgress(profile) {
        // Calculate overall learning progress
        const expertiseValues = Object.values(profile.knowledge.expertise);
        return expertiseValues.length > 0
            ? expertiseValues.reduce((sum, val) => sum + val, 0) / expertiseValues.length
            : 0;
    }
    getRecentAchievements(profile) {
        // Get recent learning achievements
        return profile.knowledge.masteredTopics.slice(-3);
    }
    getNextMilestones(profile) {
        // Suggest next learning milestones
        return profile.knowledge.currentlyLearning.slice(0, 3);
    }
    calculateLearningVelocity(profile) {
        // Calculate learning speed/velocity
        return profile.behavior.documentsRead / Math.max(profile.behavior.totalSessions, 1);
    }
    generateSessionSummary() {
        // Generate summary of current session
        return {
            memoriesCount: this.memoryStore.size,
            duration: this.currentSession ?
                Date.now() - new Date(this.currentSession.startTime).getTime() : 0
        };
    }
    generateSessionId() {
        return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }
    generateMemoryId() {
        return `memory_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }
}
export default BrainIntegration;
//# sourceMappingURL=BrainIntegration.js.map