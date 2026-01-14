/**
 * MaintenanceEngine - Phase 4: Integration & Automation
 *
 * Provides automated maintenance and validation capabilities:
 * - Continuous content validation and quality monitoring
 * - Automated link checking and reference validation
 * - Smart content updates and synchronization
 * - Performance monitoring and optimization
 * - Automated cleanup and organization
 */
import { ContentValidator } from '../validation/ContentValidator.js';
import { GapAnalyzer } from '../analysis/GapAnalyzer.js';
import { HierarchicalSearch } from '../discovery/HierarchicalSearch.js';
import { ObsidianIntegration } from './ObsidianIntegration.js';
export interface MaintenanceConfig {
    schedules: {
        validation: 'daily' | 'weekly' | 'monthly' | 'never';
        linkCheck: 'daily' | 'weekly' | 'monthly' | 'never';
        cleanup: 'weekly' | 'monthly' | 'quarterly' | 'never';
        optimization: 'daily' | 'weekly' | 'monthly' | 'never';
    };
    autoFix: {
        brokenLinks: boolean;
        duplicateContent: boolean;
        missingMetadata: boolean;
        inconsistentTags: boolean;
        outdatedContent: boolean;
    };
    thresholds: {
        linkCheckTimeout: number;
        duplicateThreshold: number;
        outdatedThreshold: number;
        performanceThreshold: number;
    };
    notifications: {
        email?: string;
        webhook?: string;
        logLevel: 'error' | 'warn' | 'info' | 'debug';
    };
    paths: {
        documentsRoot: string;
        backupLocation: string;
        logLocation: string;
        reportLocation: string;
    };
}
export interface MaintenanceIssue {
    id: string;
    type: 'error' | 'warning' | 'info' | 'optimization';
    category: 'content' | 'structure' | 'performance' | 'links' | 'metadata';
    title: string;
    description: string;
    affectedFiles: string[];
    severity: 'critical' | 'high' | 'medium' | 'low';
    autoFixable: boolean;
    suggestedActions: Array<{
        action: string;
        impact: 'low' | 'medium' | 'high';
        effort: 'low' | 'medium' | 'high';
        automated: boolean;
    }>;
    created: string;
    resolved?: string;
    metadata: Record<string, any>;
}
export interface MaintenanceReport {
    id: string;
    timestamp: string;
    summary: {
        totalIssues: number;
        criticalIssues: number;
        autoFixedIssues: number;
        pendingIssues: number;
        documentsProcessed: number;
        processingTime: number;
    };
    issuesByCategory: Record<string, number>;
    issuesBySeverity: Record<string, number>;
    performanceMetrics: {
        searchResponseTime: number;
        validationTime: number;
        indexSize: number;
        memoryUsage: number;
    };
    recommendations: Array<{
        priority: 'high' | 'medium' | 'low';
        recommendation: string;
        estimatedImpact: string;
        estimatedEffort: string;
    }>;
    issues: MaintenanceIssue[];
    trends: {
        issueGrowthRate: number;
        resolutionRate: number;
        qualityScore: number;
        previousQualityScore?: number;
    };
}
export interface PerformanceMetrics {
    timestamp: string;
    searchMetrics: {
        averageResponseTime: number;
        slowestQueries: Array<{
            query: string;
            time: number;
        }>;
        queryVolume: number;
        cacheHitRate: number;
    };
    systemMetrics: {
        memoryUsage: number;
        cpuUsage: number;
        diskUsage: number;
        indexSize: number;
    };
    contentMetrics: {
        totalDocuments: number;
        averageDocumentSize: number;
        linkDensity: number;
        updateFrequency: number;
    };
}
export declare class MaintenanceEngine {
    private config;
    private validator;
    private gapAnalyzer;
    private search;
    private obsidianIntegration?;
    private issues;
    private reports;
    private performanceHistory;
    private scheduledTasks;
    constructor(config: MaintenanceConfig, validator: ContentValidator, gapAnalyzer: GapAnalyzer, search: HierarchicalSearch, obsidianIntegration?: ObsidianIntegration);
    /**
     * Initialize maintenance engine and start scheduled tasks
     */
    initialize(): Promise<void>;
    /**
     * Run comprehensive health check
     */
    runHealthCheck(): Promise<MaintenanceReport>;
    /**
     * Validate content quality and consistency
     */
    private validateContent;
    /**
     * Validate internal and external links
     */
    private validateLinks;
    /**
     * Validate hierarchical structure integrity
     */
    private validateStructure;
    /**
     * Check system performance metrics
     */
    private checkPerformance;
    /**
     * Validate document metadata consistency
     */
    private validateMetadata;
    /**
     * Automatically fix issues where possible
     */
    private autoFixIssues;
    /**
     * Schedule recurring maintenance tasks
     */
    private scheduleMaintenanceTasks;
    /**
     * Run cleanup operations
     */
    private runCleanup;
    /**
     * Run optimization operations
     */
    private runOptimization;
    /**
     * Stop all scheduled tasks
     */
    stop(): void;
    /**
     * Get maintenance status and statistics
     */
    getStatus(): {
        activeIssues: number;
        criticalIssues: number;
        lastHealthCheck?: string;
        scheduledTasks: string[];
        performanceTrend: 'improving' | 'stable' | 'degrading';
        qualityScore: number;
    };
    private ensureDirectories;
    private getScheduleInterval;
    private createMaintenanceReport;
    private saveReport;
    private collectPerformanceMetrics;
    private fixStructureIssue;
    private fixLinkIssue;
    private fixMetadataIssue;
    private fixPerformanceIssue;
    private cleanOldReports;
    private cleanOldMetrics;
    private cleanResolvedIssues;
    private optimizeSearchIndex;
    private optimizeMemoryUsage;
    private calculatePerformanceTrend;
    private groupByCategory;
    private groupBySeverity;
    private generateRecommendations;
    private calculateIssueGrowthRate;
    private calculateResolutionRate;
    private calculateQualityScore;
    private createErrorIssue;
    private generateIssueId;
}
export default MaintenanceEngine;
//# sourceMappingURL=MaintenanceEngine.d.ts.map