/**
 * CollaborationEngine - Phase 4: Integration & Automation
 *
 * Provides team collaboration and real-time synchronization:
 * - Real-time document collaboration and conflict resolution
 * - Team workspace management and shared knowledge bases
 * - Collaborative learning paths and progress tracking
 * - Synchronized annotations, comments, and reviews
 * - Team analytics and knowledge sharing insights
 * - Role-based access control and permissions
 */
import { EventEmitter } from 'events';
import { HierarchicalDocument } from '../types/HierarchicalDocument.js';
import { BrainIntegration, LearningInsight } from './BrainIntegration.js';
import { ObsidianIntegration } from './ObsidianIntegration.js';
export interface TeamMember {
    id: string;
    name: string;
    email: string;
    role: 'owner' | 'admin' | 'editor' | 'viewer' | 'guest';
    permissions: {
        canEdit: boolean;
        canDelete: boolean;
        canInvite: boolean;
        canManageRoles: boolean;
        canAccessAnalytics: boolean;
    };
    expertise: Record<string, number>;
    preferences: {
        notificationLevel: 'all' | 'mentions' | 'critical' | 'none';
        workingHours: {
            start: string;
            end: string;
            timezone: string;
        };
        preferredLanguage: string;
    };
    status: 'online' | 'away' | 'busy' | 'offline';
    lastActive: string;
    joinedAt: string;
}
export interface TeamWorkspace {
    id: string;
    name: string;
    description: string;
    owner: string;
    members: Map<string, TeamMember>;
    settings: {
        isPublic: boolean;
        allowGuests: boolean;
        requireApproval: boolean;
        autoArchiveInactive: boolean;
        retentionPeriod: number;
        collaborationMode: 'open' | 'structured' | 'review-required';
    };
    documents: Set<string>;
    sharedLearningPaths: Map<string, SharedLearningPath>;
    analytics: WorkspaceAnalytics;
    created: string;
    lastModified: string;
}
export interface SharedLearningPath {
    id: string;
    title: string;
    description: string;
    creator: string;
    documents: HierarchicalDocument[];
    collaborators: string[];
    progress: Map<string, number>;
    reviews: Array<{
        memberId: string;
        rating: number;
        comment: string;
        timestamp: string;
    }>;
    isTemplate: boolean;
    difficulty: 'beginner' | 'intermediate' | 'advanced';
    estimatedTime: number;
    tags: string[];
    created: string;
    lastModified: string;
}
export interface CollaborationEvent {
    id: string;
    type: 'document_edit' | 'comment_add' | 'review_request' | 'path_complete' | 'member_join' | 'sync_conflict';
    workspaceId: string;
    userId: string;
    targetId: string;
    data: Record<string, any>;
    timestamp: string;
    metadata: {
        source: 'web' | 'desktop' | 'mobile' | 'api';
        version: string;
        sessionId?: string;
    };
}
export interface DocumentComment {
    id: string;
    documentId: string;
    userId: string;
    content: string;
    type: 'comment' | 'suggestion' | 'question' | 'approval';
    position?: {
        line?: number;
        section?: string;
        selection?: {
            start: number;
            end: number;
        };
    };
    replies: DocumentComment[];
    status: 'open' | 'resolved' | 'dismissed';
    created: string;
    lastModified: string;
    metadata: {
        importance: 'low' | 'medium' | 'high';
        category: string[];
        mentions: string[];
    };
}
export interface SyncConflict {
    id: string;
    documentId: string;
    conflictType: 'concurrent_edit' | 'version_mismatch' | 'permission_change';
    participants: Array<{
        userId: string;
        version: string;
        timestamp: string;
        changes: any[];
    }>;
    autoResolvable: boolean;
    resolution?: {
        strategy: 'merge' | 'latest_wins' | 'manual';
        resolvedBy?: string;
        resolvedAt?: string;
        finalVersion: any;
    };
    created: string;
}
export interface WorkspaceAnalytics {
    activity: {
        dailyActiveUsers: Map<string, number>;
        documentViews: Map<string, number>;
        collaborationEvents: Map<string, number>;
        peakActivityHours: number[];
    };
    knowledge: {
        expertiseDistribution: Map<string, Map<string, number>>;
        learningVelocity: Map<string, number>;
        knowledgeGaps: Array<{
            topic: string;
            severity: 'low' | 'medium' | 'high';
            affectedMembers: string[];
        }>;
        mentorshipOpportunities: Array<{
            expert: string;
            novice: string;
            topic: string;
            confidence: number;
        }>;
    };
    collaboration: {
        averageResponseTime: number;
        reviewCompletionRate: number;
        conflictResolutionTime: number;
        mostActiveCollaborators: Array<{
            userId: string;
            score: number;
        }>;
    };
    trends: {
        engagementTrend: 'increasing' | 'stable' | 'decreasing';
        qualityTrend: 'improving' | 'stable' | 'degrading';
        collaborationHealth: number;
    };
}
export interface NotificationSettings {
    channels: {
        email: boolean;
        inApp: boolean;
        slack?: {
            webhook: string;
            channel: string;
        };
        discord?: {
            webhook: string;
        };
        webhook?: string;
    };
    triggers: {
        mentions: boolean;
        documentChanges: boolean;
        reviewRequests: boolean;
        pathCompletions: boolean;
        conflictAlerts: boolean;
        dailyDigest: boolean;
    };
    schedule: {
        quietHours: {
            start: string;
            end: string;
        };
        timezone: string;
        digestTime: string;
    };
}
export declare class CollaborationEngine extends EventEmitter {
    private workspaces;
    private activeConnections;
    private collaborationEvents;
    private comments;
    private conflicts;
    private brainIntegration?;
    private obsidianIntegration?;
    private notificationSettings;
    private syncInterval;
    private conflictResolutionQueue;
    private lastSyncTimestamp;
    constructor(brainIntegration?: BrainIntegration, obsidianIntegration?: ObsidianIntegration);
    /**
     * Initialize collaboration engine with real-time sync
     */
    initialize(syncIntervalMs?: number): Promise<void>;
    /**
     * Create a new team workspace
     */
    createWorkspace(name: string, description: string, owner: TeamMember, settings?: Partial<TeamWorkspace['settings']>): Promise<string>;
    /**
     * Add member to workspace with role and permissions
     */
    addMember(workspaceId: string, member: TeamMember, invitedBy: string): Promise<void>;
    /**
     * Start collaborative editing session for a document
     */
    startCollaborativeSession(workspaceId: string, documentId: string, userId: string): Promise<{
        sessionId: string;
        currentVersion: string;
        activeCollaborators: string[];
    }>;
    /**
     * Add comment or suggestion to document
     */
    addComment(workspaceId: string, documentId: string, comment: Omit<DocumentComment, 'id' | 'created' | 'lastModified' | 'replies'>): Promise<string>;
    /**
     * Create shared learning path for team collaboration
     */
    createSharedLearningPath(workspaceId: string, pathData: Omit<SharedLearningPath, 'id' | 'progress' | 'reviews' | 'created' | 'lastModified'>): Promise<string>;
    /**
     * Update learning path progress for a member
     */
    updateLearningProgress(workspaceId: string, pathId: string, userId: string, completedDocuments: string[]): Promise<void>;
    /**
     * Detect and handle synchronization conflicts
     */
    detectSyncConflict(documentId: string, userId: string, userVersion: string, changes: any[]): Promise<SyncConflict | null>;
    /**
     * Resolve synchronization conflict
     */
    resolveSyncConflict(conflictId: string, strategy: 'merge' | 'latest_wins' | 'manual', resolvedBy: string, finalVersion?: any): Promise<void>;
    /**
     * Get workspace analytics and insights
     */
    getWorkspaceAnalytics(workspaceId: string): WorkspaceAnalytics | null;
    /**
     * Get collaboration insights for team improvement
     */
    getCollaborationInsights(workspaceId: string): {
        knowledgeGaps: Array<{
            topic: string;
            members: string[];
            severity: string;
        }>;
        mentorshipOpportunities: Array<{
            expert: string;
            novice: string;
            topic: string;
        }>;
        collaborationBottlenecks: Array<{
            issue: string;
            impact: string;
            suggestion: string;
        }>;
        teamHealthScore: number;
    };
    /**
     * Sync with Brain and Obsidian integrations
     */
    syncWithIntegrations(workspaceId: string): Promise<{
        brainSync: boolean;
        obsidianSync: boolean;
        insights: LearningInsight[];
    }>;
    /**
     * Stop collaboration engine and cleanup
     */
    stop(): Promise<void>;
    private startRealTimeSync;
    private performSync;
    private syncWorkspace;
    private setupEventHandlers;
    private recordEvent;
    private sendMentionNotifications;
    private updateMemberAnalytics;
    private updateLearningAnalytics;
    private updateWorkspaceAnalytics;
    private calculateCollaborationHealth;
    private identifyCollaborationBottlenecks;
    private isAutoResolvable;
    private processConflictResolutionQueue;
    private createEmptyAnalytics;
    private generateWorkspaceId;
    private generateSessionId;
    private generateCommentId;
    private generatePathId;
    private generateConflictId;
    private generateEventId;
}
export default CollaborationEngine;
//# sourceMappingURL=CollaborationEngine.d.ts.map