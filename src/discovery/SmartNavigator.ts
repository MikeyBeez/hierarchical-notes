// SmartNavigator.ts - Phase 3: Smart Navigation & Discovery
// Context-aware navigation suggestions and intelligent document flow guidance

import { HierarchicalDocument } from '../types/HierarchicalDocument.js';

/**
 * Navigation suggestion with contextual reasoning
 */
export interface NavigationSuggestion {
  document: HierarchicalDocument;
  suggestionType: 'next_logical' | 'prerequisite' | 'related' | 'deep_dive' | 'summary' | 'alternative';
  confidence: number; // 0-1
  reasoning: string;
  estimatedReadTime: number; // minutes
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  path: HierarchicalDocument[]; // How to get there from current
}

/**
 * Learning path with adaptive progression
 */
export interface LearningPath {
  id: string;
  title: string;
  description: string;
  totalDocuments: number;
  estimatedTime: number; // minutes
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
  timeAvailable?: number; // minutes
  completedDocuments: Set<string>;
  bookmarkedDocuments: Set<string>;
}

/**
 * Navigation analytics and behavior tracking
 */
export interface NavigationAnalytics {
  sessionStats: {
    documentsVisited: number;
    timeSpent: number; // minutes
    pathsFollowed: string[];
    backtrackCount: number;
    searchCount: number;
  };
  behaviorPatterns: {
    preferredLevels: Record<number, number>;
    averageSessionLength: number;
    commonPaths: Array<{ path: string[]; frequency: number }>;
    abandonmentPoints: Array<{ document: string; frequency: number }>;
  };
  learningProgress: {
    completedPaths: string[];
    partialPaths: Array<{ pathId: string; progress: number }>;
    masteredTopics: string[];
    strugglingAreas: string[];
  };
}

/**
 * SmartNavigator - Intelligent navigation guidance and learning path optimization
 */
export class SmartNavigator {
  private documents: Map<string, HierarchicalDocument> = new Map();
  private navigationContext: NavigationContext;
  private analytics: NavigationAnalytics;
  private learningPaths: Map<string, LearningPath> = new Map();
  private sessionHistory: Array<{ document: string; timestamp: Date; timeSpent: number }> = [];

  constructor(initialContext?: Partial<NavigationContext>) {
    this.navigationContext = {
      recentDocuments: [],
      userLevel: 'intermediate',
      preferredDepth: 'detailed',
      completedDocuments: new Set(),
      bookmarkedDocuments: new Set(),
      ...initialContext
    };

    this.analytics = {
      sessionStats: {
        documentsVisited: 0,
        timeSpent: 0,
        pathsFollowed: [],
        backtrackCount: 0,
        searchCount: 0
      },
      behaviorPatterns: {
        preferredLevels: {},
        averageSessionLength: 0,
        commonPaths: [],
        abandonmentPoints: []
      },
      learningProgress: {
        completedPaths: [],
        partialPaths: [],
        masteredTopics: [],
        strugglingAreas: []
      }
    };
  }

  /**
   * Add documents to the navigator
   */
  public addDocuments(documents: HierarchicalDocument[]): void {
    console.log(`🧭 Adding ${documents.length} documents to smart navigator...`);

    for (const doc of documents) {
      this.documents.set(doc.id, doc);
    }

    // Auto-generate learning paths
    this.generateLearningPaths();

    console.log(`✅ Navigator updated: ${this.documents.size} documents, ${this.learningPaths.size} learning paths`);
  }

  /**
   * Get intelligent navigation suggestions for current context
   */
  public getNavigationSuggestions(
    currentDocument?: HierarchicalDocument,
    limit: number = 5
  ): NavigationSuggestion[] {
    if (currentDocument) {
      this.updateNavigationContext(currentDocument);
    }

    const suggestions: NavigationSuggestion[] = [];

    // Get different types of suggestions
    suggestions.push(...this.getNextLogicalSuggestions(limit));
    suggestions.push(...this.getPrerequisiteSuggestions(limit));
    suggestions.push(...this.getRelatedSuggestions(limit));
    suggestions.push(...this.getDeepDiveSuggestions(limit));
    suggestions.push(...this.getSummarySuggestions(limit));
    suggestions.push(...this.getAlternativeSuggestions(limit));

    // Score and rank suggestions
    const rankedSuggestions = this.rankSuggestions(suggestions);

    // Apply user preferences and context
    const contextualSuggestions = this.applyContextualFiltering(rankedSuggestions);

    console.log(`🎯 Generated ${contextualSuggestions.length} navigation suggestions`);

    return contextualSuggestions.slice(0, limit);
  }

  /**
   * Get adaptive learning path for a topic or goal
   */
  public getAdaptiveLearningPath(
    topic: string,
    userGoal?: 'overview' | 'mastery' | 'implementation'
  ): LearningPath | null {
    console.log(`📚 Generating adaptive learning path for: ${topic}`);

    // Find relevant documents
    const relevantDocuments = this.findDocumentsByTopic(topic);
    if (relevantDocuments.length === 0) {
      console.log(`❌ No documents found for topic: ${topic}`);
      return null;
    }

    // Create adaptive path based on user level and goal
    const pathId = `adaptive_${topic.toLowerCase().replace(/\s+/g, '_')}_${userGoal || 'general'}`;
    const path = this.createAdaptivePath(pathId, topic, relevantDocuments, userGoal);

    this.learningPaths.set(pathId, path);

    console.log(`✅ Created learning path: ${path.documents.length} documents, ~${path.estimatedTime} minutes`);

    return path;
  }

  /**
   * Get personalized dashboard for current user
   */
  public getPersonalizedDashboard(): {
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
  } {
    console.log('📊 Generating personalized dashboard...');

    const continueReading = this.getContinueReadingSuggestions();
    const recommendedPaths = this.getRecommendedPaths();
    const quickWins = this.getQuickWinDocuments();
    const reviewItems = this.getReviewItems();
    const newContent = this.getNewContent();
    const progressSummary = this.getProgressSummary();

    return {
      continueReading,
      recommendedPaths,
      quickWins,
      reviewItems,
      newContent,
      progressSummary
    };
  }

  /**
   * Track navigation behavior for analytics
   */
  public trackNavigation(
    fromDocument: HierarchicalDocument,
    toDocument: HierarchicalDocument,
    method: 'suggestion' | 'search' | 'link' | 'breadcrumb' | 'manual'
  ): void {
    // Update session history
    this.sessionHistory.push({
      document: toDocument.id,
      timestamp: new Date(),
      timeSpent: 0 // Will be updated when leaving
    });

    // Update analytics
    this.analytics.sessionStats.documentsVisited++;

    // Track path
    const path = `${fromDocument.id}->${toDocument.id}`;
    this.analytics.sessionStats.pathsFollowed.push(path);

    // Update behavior patterns
    const level = toDocument.hierarchyLevel;
    this.analytics.behaviorPatterns.preferredLevels[level] = 
      (this.analytics.behaviorPatterns.preferredLevels[level] || 0) + 1;

    // Track method usage
    if (method === 'search') {
      this.analytics.sessionStats.searchCount++;
    }

    console.log(`📈 Tracked navigation: ${fromDocument.title} → ${toDocument.title} (via ${method})`);
  }

  /**
   * Mark document as completed
   */
  public markCompleted(document: HierarchicalDocument): void {
    this.navigationContext.completedDocuments.add(document.id);
    
    // Update learning path progress
    this.updateLearningPathProgress(document);
    
    // Check for mastery achievements
    this.checkMasteryAchievements(document);

    console.log(`✅ Marked completed: ${document.title}`);
  }

  /**
   * Get navigation analytics
   */
  public getAnalytics(): NavigationAnalytics {
    return { ...this.analytics };
  }

  /**
   * Update user preferences based on behavior
   */
  public updateUserPreferences(preferences: Partial<NavigationContext>): void {
    this.navigationContext = { ...this.navigationContext, ...preferences };
    console.log('⚙️ Updated user navigation preferences');
  }

  /**
   * Clear all navigation data
   */
  public clear(): void {
    this.documents.clear();
    this.learningPaths.clear();
    this.sessionHistory = [];
    this.resetAnalytics();
  }

  // --- Private Implementation Methods ---

  /**
   * Update navigation context with current document
   */
  private updateNavigationContext(document: HierarchicalDocument): void {
    this.navigationContext.currentDocument = document;
    
    // Update recent documents
    this.navigationContext.recentDocuments = this.navigationContext.recentDocuments
      .filter(doc => doc.id !== document.id);
    this.navigationContext.recentDocuments.unshift(document);
    this.navigationContext.recentDocuments = this.navigationContext.recentDocuments.slice(0, 10);
  }

  /**
   * Get next logical step suggestions
   */
  private getNextLogicalSuggestions(limit: number): NavigationSuggestion[] {
    const suggestions: NavigationSuggestion[] = [];
    const current = this.navigationContext.currentDocument;
    
    if (!current) return suggestions;

    // Next in sequence (same level, next sibling)
    const nextSibling = this.findNextSibling(current);
    if (nextSibling) {
      suggestions.push({
        document: nextSibling,
        suggestionType: 'next_logical',
        confidence: 0.9,
        reasoning: 'Next document in sequence at the same level',
        estimatedReadTime: this.estimateReadTime(nextSibling),
        difficulty: this.estimateDifficulty(nextSibling),
        path: [nextSibling]
      });
    }

    // Drill down (go to first child)
    if (current.children.length > 0) {
      const firstChild = this.documents.get(current.children[0]);
      if (firstChild) {
        suggestions.push({
          document: firstChild,
          suggestionType: 'next_logical',
          confidence: 0.8,
          reasoning: 'Drill down to detailed implementation',
          estimatedReadTime: this.estimateReadTime(firstChild),
          difficulty: this.estimateDifficulty(firstChild),
          path: [firstChild]
        });
      }
    }

    return suggestions.slice(0, limit);
  }

  /**
   * Get prerequisite suggestions
   */
  private getPrerequisiteSuggestions(limit: number): NavigationSuggestion[] {
    const suggestions: NavigationSuggestion[] = [];
    const current = this.navigationContext.currentDocument;
    
    if (!current) return suggestions;

    // Parent document (higher level overview)
    if (current.parent) {
      const parent = this.documents.get(current.parent);
      if (parent && !this.navigationContext.completedDocuments.has(parent.id)) {
        suggestions.push({
          document: parent,
          suggestionType: 'prerequisite',
          confidence: 0.7,
          reasoning: 'Review higher-level context and overview',
          estimatedReadTime: this.estimateReadTime(parent),
          difficulty: this.estimateDifficulty(parent),
          path: [parent]
        });
      }
    }

    // Cross-referenced prerequisites
    for (const ref of current.crossReferences) {
      const refDoc = this.documents.get(ref.id);
      if (refDoc && 
          ref.relationshipType === 'prerequisite' &&
          !this.navigationContext.completedDocuments.has(refDoc.id)) {
        suggestions.push({
          document: refDoc,
          suggestionType: 'prerequisite',
          confidence: 0.6,
          reasoning: `Prerequisite: ${ref.description || 'Required background knowledge'}`,
          estimatedReadTime: this.estimateReadTime(refDoc),
          difficulty: this.estimateDifficulty(refDoc),
          path: this.findShortestPath(current, refDoc)
        });
      }
    }

    return suggestions.slice(0, limit);
  }

  /**
   * Get related document suggestions
   */
  private getRelatedSuggestions(limit: number): NavigationSuggestion[] {
    const suggestions: NavigationSuggestion[] = [];
    const current = this.navigationContext.currentDocument;
    
    if (!current) return suggestions;

    // Cross-referenced related documents
    for (const ref of current.crossReferences) {
      const refDoc = this.documents.get(ref.id);
      if (refDoc && 
          ref.relationshipType === 'related' &&
          !this.navigationContext.completedDocuments.has(refDoc.id)) {
        suggestions.push({
          document: refDoc,
          suggestionType: 'related',
          confidence: 0.5,
          reasoning: `Related: ${ref.description || 'Complementary information'}`,
          estimatedReadTime: this.estimateReadTime(refDoc),
          difficulty: this.estimateDifficulty(refDoc),
          path: this.findShortestPath(current, refDoc)
        });
      }
    }

    // Documents with similar tags
    if (current.metadata.tags) {
      for (const doc of this.documents.values()) {
        if (doc.id === current.id || this.navigationContext.completedDocuments.has(doc.id)) continue;
        
        const commonTags = doc.metadata.tags?.filter(tag => 
          current.metadata.tags!.includes(tag)
        ) || [];
        
        if (commonTags.length > 0) {
          suggestions.push({
            document: doc,
            suggestionType: 'related',
            confidence: 0.4 + (commonTags.length * 0.1),
            reasoning: `Similar topics: ${commonTags.join(', ')}`,
            estimatedReadTime: this.estimateReadTime(doc),
            difficulty: this.estimateDifficulty(doc),
            path: this.findShortestPath(current, doc)
          });
        }
      }
    }

    return suggestions.slice(0, limit);
  }

  /**
   * Get deep dive suggestions
   */
  private getDeepDiveSuggestions(limit: number): NavigationSuggestion[] {
    const suggestions: NavigationSuggestion[] = [];
    const current = this.navigationContext.currentDocument;
    
    if (!current || current.hierarchyLevel >= 4) return suggestions;

    // Find detailed documents in the same topic area
    const descendants = this.getAllDescendants(current);
    for (const descendant of descendants) {
      if (descendant.hierarchyLevel > current.hierarchyLevel &&
          !this.navigationContext.completedDocuments.has(descendant.id)) {
        suggestions.push({
          document: descendant,
          suggestionType: 'deep_dive',
          confidence: 0.6 - (descendant.hierarchyLevel - current.hierarchyLevel) * 0.1,
          reasoning: `Deep dive: ${this.getLevelDescription(descendant.hierarchyLevel)} details`,
          estimatedReadTime: this.estimateReadTime(descendant),
          difficulty: this.estimateDifficulty(descendant),
          path: this.findShortestPath(current, descendant)
        });
      }
    }

    return suggestions.slice(0, limit);
  }

  /**
   * Get summary suggestions
   */
  private getSummarySuggestions(limit: number): NavigationSuggestion[] {
    const suggestions: NavigationSuggestion[] = [];
    const current = this.navigationContext.currentDocument;
    
    if (!current || current.hierarchyLevel <= 1) return suggestions;

    // Find summary/overview documents
    const ancestors = this.getAllAncestors(current);
    for (const ancestor of ancestors) {
      if (ancestor.hierarchyLevel < current.hierarchyLevel &&
          !this.navigationContext.completedDocuments.has(ancestor.id)) {
        suggestions.push({
          document: ancestor,
          suggestionType: 'summary',
          confidence: 0.5 + (current.hierarchyLevel - ancestor.hierarchyLevel) * 0.1,
          reasoning: `Summary: ${this.getLevelDescription(ancestor.hierarchyLevel)} overview`,
          estimatedReadTime: this.estimateReadTime(ancestor),
          difficulty: this.estimateDifficulty(ancestor),
          path: this.findShortestPath(current, ancestor)
        });
      }
    }

    return suggestions.slice(0, limit);
  }

  /**
   * Get alternative approach suggestions
   */
  private getAlternativeSuggestions(limit: number): NavigationSuggestion[] {
    const suggestions: NavigationSuggestion[] = [];
    const current = this.navigationContext.currentDocument;
    
    if (!current) return suggestions;

    // Find documents at same level but different branches
    for (const doc of this.documents.values()) {
      if (doc.id === current.id || 
          this.navigationContext.completedDocuments.has(doc.id) ||
          doc.hierarchyLevel !== current.hierarchyLevel) continue;
      
      // Check if it's in a different branch
      if (!this.areInSameBranch(current, doc)) {
        suggestions.push({
          document: doc,
          suggestionType: 'alternative',
          confidence: 0.3,
          reasoning: 'Alternative approach to similar problems',
          estimatedReadTime: this.estimateReadTime(doc),
          difficulty: this.estimateDifficulty(doc),
          path: this.findShortestPath(current, doc)
        });
      }
    }

    return suggestions.slice(0, limit);
  }

  /**
   * Rank suggestions based on context and user preferences
   */
  private rankSuggestions(suggestions: NavigationSuggestion[]): NavigationSuggestion[] {
    return suggestions.sort((a, b) => {
      // Primary: confidence score
      let scoreA = a.confidence;
      let scoreB = b.confidence;
      
      // Adjust for user level
      if (this.navigationContext.userLevel === 'beginner') {
        if (a.difficulty === 'beginner') scoreA += 0.2;
        if (b.difficulty === 'beginner') scoreB += 0.2;
      } else if (this.navigationContext.userLevel === 'advanced') {
        if (a.difficulty === 'advanced') scoreA += 0.1;
        if (b.difficulty === 'advanced') scoreB += 0.1;
      }
      
      // Adjust for time available
      if (this.navigationContext.timeAvailable) {
        if (a.estimatedReadTime <= this.navigationContext.timeAvailable) scoreA += 0.1;
        if (b.estimatedReadTime <= this.navigationContext.timeAvailable) scoreB += 0.1;
      }
      
      // Adjust for preferred depth
      if (this.navigationContext.preferredDepth === 'overview') {
        if (a.document.hierarchyLevel <= 2) scoreA += 0.1;
        if (b.document.hierarchyLevel <= 2) scoreB += 0.1;
      } else if (this.navigationContext.preferredDepth === 'comprehensive') {
        if (a.document.hierarchyLevel >= 3) scoreA += 0.1;
        if (b.document.hierarchyLevel >= 3) scoreB += 0.1;
      }
      
      return scoreB - scoreA;
    });
  }

  /**
   * Apply contextual filtering to suggestions
   */
  private applyContextualFiltering(suggestions: NavigationSuggestion[]): NavigationSuggestion[] {
    let filtered = suggestions;
    
    // Remove already completed documents
    filtered = filtered.filter(s => 
      !this.navigationContext.completedDocuments.has(s.document.id)
    );
    
    // Remove documents from recent history if too recent
    const recentIds = this.navigationContext.recentDocuments.slice(0, 3).map(d => d.id);
    filtered = filtered.filter(s => 
      !recentIds.includes(s.document.id)
    );
    
    // Apply session goal filtering
    if (this.navigationContext.sessionGoal) {
      filtered = this.filterBySessionGoal(filtered, this.navigationContext.sessionGoal);
    }
    
    return filtered;
  }

  /**
   * Filter suggestions by session goal
   */
  private filterBySessionGoal(
    suggestions: NavigationSuggestion[], 
    goal: string
  ): NavigationSuggestion[] {
    switch (goal) {
      case 'learn':
        return suggestions.filter(s => 
          s.suggestionType === 'next_logical' || 
          s.suggestionType === 'prerequisite' ||
          s.document.hierarchyLevel <= 2
        );
      
      case 'implement':
        return suggestions.filter(s => 
          s.suggestionType === 'next_logical' || 
          s.suggestionType === 'deep_dive' ||
          s.document.hierarchyLevel >= 2
        );
      
      case 'reference':
        return suggestions.filter(s => 
          s.suggestionType === 'related' || 
          s.document.hierarchyLevel >= 3
        );
      
      case 'explore':
      default:
        return suggestions;
    }
  }

  /**
   * Helper methods for document relationships and analysis
   */
  private findNextSibling(document: HierarchicalDocument): HierarchicalDocument | null {
    if (!document.parent) return null;
    
    const parent = this.documents.get(document.parent);
    if (!parent) return null;
    
    const currentIndex = parent.children.indexOf(document.id);
    if (currentIndex === -1 || currentIndex === parent.children.length - 1) return null;
    
    const nextSiblingId = parent.children[currentIndex + 1];
    return this.documents.get(nextSiblingId) || null;
  }

  private getAllDescendants(document: HierarchicalDocument): HierarchicalDocument[] {
    const descendants: HierarchicalDocument[] = [];
    
    for (const childId of document.children) {
      const child = this.documents.get(childId);
      if (child) {
        descendants.push(child);
        descendants.push(...this.getAllDescendants(child));
      }
    }
    
    return descendants;
  }

  private getAllAncestors(document: HierarchicalDocument): HierarchicalDocument[] {
    const ancestors: HierarchicalDocument[] = [];
    let current = document;
    
    while (current.parent) {
      const parent = this.documents.get(current.parent);
      if (parent) {
        ancestors.push(parent);
        current = parent;
      } else {
        break;
      }
    }
    
    return ancestors;
  }

  private areInSameBranch(doc1: HierarchicalDocument, doc2: HierarchicalDocument): boolean {
    const ancestors1 = this.getAllAncestors(doc1);
    const ancestors2 = this.getAllAncestors(doc2);
    
    return ancestors1.some(a1 => ancestors2.some(a2 => a1.id === a2.id));
  }

  private findShortestPath(from: HierarchicalDocument, to: HierarchicalDocument): HierarchicalDocument[] {
    // Simple implementation: return direct path
    // In a full implementation, this would use BFS to find optimal path
    return [to];
  }

  private estimateReadTime(document: HierarchicalDocument): number {
    // Estimate based on word count (average 200 words per minute)
    return Math.max(1, Math.ceil(document.wordCount / 200));
  }

  private estimateDifficulty(document: HierarchicalDocument): 'beginner' | 'intermediate' | 'advanced' {
    // Estimate based on hierarchy level and complexity
    if (document.hierarchyLevel <= 1) return 'beginner';
    if (document.hierarchyLevel <= 3) return 'intermediate';
    return 'advanced';
  }

  private getLevelDescription(level: number): string {
    switch (level) {
      case 1: return 'Strategic';
      case 2: return 'Tactical';
      case 3: return 'Operational';
      case 4: return 'Reference';
      default: return 'Unknown';
    }
  }

  /**
   * Auto-generate learning paths from document structure
   */
  private generateLearningPaths(): void {
    console.log('🛤️ Auto-generating learning paths...');

    // Find topics from level 1 documents
    const topicRoots = Array.from(this.documents.values())
      .filter(doc => doc.hierarchyLevel === 1);

    for (const root of topicRoots) {
      const pathId = `auto_${root.id}`;
      const descendants = this.getAllDescendants(root);
      
      if (descendants.length > 0) {
        const path = this.createTopicLearningPath(pathId, root, descendants);
        this.learningPaths.set(pathId, path);
      }
    }

    console.log(`✅ Generated ${this.learningPaths.size} learning paths`);
  }

  /**
   * Create a learning path for a specific topic
   */
  private createTopicLearningPath(
    pathId: string, 
    root: HierarchicalDocument, 
    descendants: HierarchicalDocument[]
  ): LearningPath {
    const orderedDocuments = [root, ...descendants].sort((a, b) => {
      // Sort by hierarchy level, then by complexity
      if (a.hierarchyLevel !== b.hierarchyLevel) {
        return a.hierarchyLevel - b.hierarchyLevel;
      }
      return (a.complexity || 0) - (b.complexity || 0);
    });

    const pathDocuments = orderedDocuments.map((doc, index) => ({
      document: doc,
      order: index + 1,
      isOptional: doc.hierarchyLevel >= 4, // Reference docs are optional
      prerequisites: index > 0 ? [orderedDocuments[index - 1].id] : [],
      estimatedTime: this.estimateReadTime(doc)
    }));

    const totalTime = pathDocuments.reduce((sum, pd) => sum + pd.estimatedTime, 0);
    const avgLevel = orderedDocuments.reduce((sum, doc) => sum + doc.hierarchyLevel, 0) / orderedDocuments.length;

    return {
      id: pathId,
      title: `${root.title} - Complete Guide`,
      description: `Comprehensive learning path covering ${root.title} from overview to implementation`,
      totalDocuments: pathDocuments.length,
      estimatedTime: totalTime,
      difficulty: avgLevel <= 2 ? 'beginner' : avgLevel <= 3 ? 'intermediate' : 'advanced',
      prerequisites: [],
      documents: pathDocuments,
      completionCriteria: [
        'Read all required documents',
        'Complete Level 1-3 documents',
        'Understand key concepts and implementation'
      ]
    };
  }

  /**
   * Create adaptive path based on user preferences
   */
  private createAdaptivePath(
    pathId: string,
    topic: string,
    documents: HierarchicalDocument[],
    userGoal?: 'overview' | 'mastery' | 'implementation'
  ): LearningPath {
    let filteredDocs = [...documents];
    let difficulty: 'beginner' | 'intermediate' | 'advanced' = 'intermediate';

    // Filter based on user goal
    switch (userGoal) {
      case 'overview':
        filteredDocs = documents.filter(doc => doc.hierarchyLevel <= 2);
        difficulty = 'beginner';
        break;
      case 'implementation':
        filteredDocs = documents.filter(doc => doc.hierarchyLevel >= 2 && doc.hierarchyLevel <= 3);
        difficulty = 'intermediate';
        break;
      case 'mastery':
        // Include all documents
        difficulty = 'advanced';
        break;
    }

    // Adapt to user level
    if (this.navigationContext.userLevel === 'beginner') {
      filteredDocs = filteredDocs.filter(doc => (doc.complexity || 0) <= 3);
    } else if (this.navigationContext.userLevel === 'advanced') {
      // Include complex documents for advanced users
      filteredDocs = documents; // Reset filter for advanced users
    }

    // Order documents logically
    const orderedDocs = filteredDocs.sort((a, b) => {
      if (a.hierarchyLevel !== b.hierarchyLevel) {
        return a.hierarchyLevel - b.hierarchyLevel;
      }
      return (a.complexity || 0) - (b.complexity || 0);
    });

    const pathDocuments = orderedDocs.map((doc, index) => ({
      document: doc,
      order: index + 1,
      isOptional: doc.hierarchyLevel >= 4,
      prerequisites: this.getDocumentPrerequisites(doc, orderedDocs.slice(0, index)),
      estimatedTime: this.estimateReadTime(doc)
    }));

    const totalTime = pathDocuments.reduce((sum, pd) => sum + pd.estimatedTime, 0);

    return {
      id: pathId,
      title: `${topic} - ${userGoal || 'Complete'} Path`,
      description: `Adaptive learning path for ${topic} tailored to ${this.navigationContext.userLevel} level`,
      totalDocuments: pathDocuments.length,
      estimatedTime: totalTime,
      difficulty,
      prerequisites: [],
      documents: pathDocuments,
      completionCriteria: this.getCompletionCriteria(userGoal)
    };
  }

  /**
   * Get prerequisites for a document within a learning path
   */
  private getDocumentPrerequisites(
    document: HierarchicalDocument, 
    previousDocs: HierarchicalDocument[]
  ): string[] {
    const prerequisites: string[] = [];

    // Parent document is always a prerequisite
    if (document.parent) {
      const parent = previousDocs.find(doc => doc.id === document.parent);
      if (parent) {
        prerequisites.push(parent.id);
      }
    }

    // Cross-referenced prerequisites
    for (const ref of document.crossReferences) {
      if (ref.relationshipType === 'prerequisite') {
        const prereq = previousDocs.find(doc => doc.id === ref.id);
        if (prereq) {
          prerequisites.push(prereq.id);
        }
      }
    }

    return prerequisites;
  }

  /**
   * Get completion criteria based on user goal
   */
  private getCompletionCriteria(userGoal?: string): string[] {
    switch (userGoal) {
      case 'overview':
        return [
          'Read all strategic and tactical documents',
          'Understand high-level concepts',
          'Identify key implementation approaches'
        ];
      case 'implementation':
        return [
          'Read tactical and operational documents',
          'Understand implementation details',
          'Complete practical exercises'
        ];
      case 'mastery':
        return [
          'Read all documents in the path',
          'Understand concepts at all levels',
          'Apply knowledge in practical scenarios',
          'Reference technical specifications'
        ];
      default:
        return [
          'Read required documents',
          'Understand key concepts',
          'Complete learning objectives'
        ];
    }
  }

  /**
   * Find documents by topic
   */
  private findDocumentsByTopic(topic: string): HierarchicalDocument[] {
    const topicLower = topic.toLowerCase();
    return Array.from(this.documents.values()).filter(doc => {
      // Check title
      if (doc.title.toLowerCase().includes(topicLower)) return true;
      
      // Check tags
      if (doc.metadata.tags?.some(tag => tag.toLowerCase().includes(topicLower))) return true;
      
      // Check topics
      if (doc.metadata.topics?.some(t => t.toLowerCase().includes(topicLower))) return true;
      
      // Check content (sample)
      if (doc.content.toLowerCase().includes(topicLower)) return true;
      
      return false;
    });
  }

  /**
   * Dashboard helper methods
   */
  private getContinueReadingSuggestions(): NavigationSuggestion[] {
    // Get suggestions based on recent activity
    if (this.navigationContext.recentDocuments.length > 0) {
      return this.getNavigationSuggestions(this.navigationContext.recentDocuments[0], 3);
    }
    return [];
  }

  private getRecommendedPaths(): LearningPath[] {
    // Return paths that match user level and haven't been completed
    return Array.from(this.learningPaths.values())
      .filter(path => {
        const isCompleted = this.analytics.learningProgress.completedPaths.includes(path.id);
        const matchesLevel = path.difficulty === this.navigationContext.userLevel ||
                           (this.navigationContext.userLevel === 'intermediate' && path.difficulty !== 'advanced');
        return !isCompleted && matchesLevel;
      })
      .slice(0, 5);
  }

  private getQuickWinDocuments(): HierarchicalDocument[] {
    // Short documents that can be read quickly
    return Array.from(this.documents.values())
      .filter(doc => {
        const isCompleted = this.navigationContext.completedDocuments.has(doc.id);
        const isQuick = this.estimateReadTime(doc) <= 5;
        const isAccessible = this.estimateDifficulty(doc) !== 'advanced' || 
                            this.navigationContext.userLevel === 'advanced';
        return !isCompleted && isQuick && isAccessible;
      })
      .sort((a, b) => this.estimateReadTime(a) - this.estimateReadTime(b))
      .slice(0, 5);
  }

  private getReviewItems(): HierarchicalDocument[] {
    // Documents that might need review (completed but important)
    const completedDocs = Array.from(this.documents.values())
      .filter(doc => this.navigationContext.completedDocuments.has(doc.id));
    
    // Prioritize strategic documents for review
    return completedDocs
      .filter(doc => doc.hierarchyLevel <= 2)
      .sort((a, b) => a.hierarchyLevel - b.hierarchyLevel)
      .slice(0, 3);
  }

  private getNewContent(): HierarchicalDocument[] {
    // Recently updated documents
    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
    
    return Array.from(this.documents.values())
      .filter(doc => {
        const isNew = doc.lastUpdated >= oneWeekAgo;
        const isNotCompleted = !this.navigationContext.completedDocuments.has(doc.id);
        return isNew && isNotCompleted;
      })
      .sort((a, b) => b.lastUpdated.getTime() - a.lastUpdated.getTime())
      .slice(0, 5);
  }

  private getProgressSummary() {
    const totalDocs = this.documents.size;
    const completedDocs = this.navigationContext.completedDocuments.size;
    const completedPaths = this.analytics.learningProgress.completedPaths.length;
    const timeSpent = this.analytics.sessionStats.timeSpent;
    
    // Calculate streak (simplified)
    const recentActivity = this.sessionHistory.slice(-7); // Last 7 sessions
    const streak = recentActivity.length;

    return {
      documentsRead: completedDocs,
      pathsCompleted: completedPaths,
      timeSpent,
      streak
    };
  }

  /**
   * Update learning path progress when document is completed
   */
  private updateLearningPathProgress(document: HierarchicalDocument): void {
    for (const path of this.learningPaths.values()) {
      const pathDoc = path.documents.find(pd => pd.document.id === document.id);
      if (pathDoc) {
        // Check if path is completed
        const requiredDocs = path.documents.filter(pd => !pd.isOptional);
        const completedRequired = requiredDocs.filter(pd => 
          this.navigationContext.completedDocuments.has(pd.document.id)
        );
        
        const progress = completedRequired.length / requiredDocs.length;
        
        // Update partial progress
        const existingPartial = this.analytics.learningProgress.partialPaths
          .find(pp => pp.pathId === path.id);
        
        if (existingPartial) {
          existingPartial.progress = progress;
        } else {
          this.analytics.learningProgress.partialPaths.push({
            pathId: path.id,
            progress
          });
        }
        
        // Mark as completed if 100%
        if (progress >= 1.0 && !this.analytics.learningProgress.completedPaths.includes(path.id)) {
          this.analytics.learningProgress.completedPaths.push(path.id);
          console.log(`🎉 Learning path completed: ${path.title}`);
        }
      }
    }
  }

  /**
   * Check for mastery achievements
   */
  private checkMasteryAchievements(document: HierarchicalDocument): void {
    // Check topic mastery
    if (document.metadata.topics) {
      for (const topic of document.metadata.topics) {
        const topicDocs = this.findDocumentsByTopic(topic);
        const completedTopicDocs = topicDocs.filter(doc => 
          this.navigationContext.completedDocuments.has(doc.id)
        );
        
        // If 80% of topic documents are completed, mark as mastered
        if (completedTopicDocs.length / topicDocs.length >= 0.8) {
          if (!this.analytics.learningProgress.masteredTopics.includes(topic)) {
            this.analytics.learningProgress.masteredTopics.push(topic);
            console.log(`🏆 Topic mastered: ${topic}`);
          }
        }
      }
    }
  }

  /**
   * Reset analytics
   */
  private resetAnalytics(): void {
    this.analytics = {
      sessionStats: {
        documentsVisited: 0,
        timeSpent: 0,
        pathsFollowed: [],
        backtrackCount: 0,
        searchCount: 0
      },
      behaviorPatterns: {
        preferredLevels: {},
        averageSessionLength: 0,
        commonPaths: [],
        abandonmentPoints: []
      },
      learningProgress: {
        completedPaths: [],
        partialPaths: [],
        masteredTopics: [],
        strugglingAreas: []
      }
    };
  }
}

export default SmartNavigator;
