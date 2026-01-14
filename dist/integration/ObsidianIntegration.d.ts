/**
 * ObsidianIntegration - Phase 4: Integration & Automation
 *
 * Provides seamless integration with Obsidian vaults:
 * - Automatic vault analysis and hierarchical classification
 * - Smart tagging based on document hierarchy levels
 * - Bi-directional sync with hierarchical documentation system
 * - Auto-generation of navigation templates
 * - Learning path suggestions based on vault content
 */
import { DocumentLevel } from '../types/HierarchicalDocument.js';
export interface ObsidianVaultConfig {
    vaultPath: string;
    autoTagging: boolean;
    generateTemplates: boolean;
    createNavigationNotes: boolean;
    excludePatterns?: string[];
    includePaths?: string[];
}
export interface VaultAnalysisResult {
    totalDocuments: number;
    hierarchyDistribution: Record<DocumentLevel, number>;
    gapAnalysis: {
        missingLevels: DocumentLevel[];
        underRepresentedTopics: string[];
        recommendedTemplates: string[];
    };
    suggestedImprovements: {
        taggingRecommendations: Array<{
            filePath: string;
            suggestedTags: string[];
            hierarchyLevel: DocumentLevel;
        }>;
        navigationEnhancements: Array<{
            type: 'hub' | 'index' | 'pathway';
            title: string;
            description: string;
            targetPath: string;
        }>;
    };
}
export interface ObsidianNote {
    filePath: string;
    fileName: string;
    frontmatter: Record<string, any>;
    content: string;
    tags: string[];
    links: string[];
    backlinks: string[];
    hierarchicalClassification?: {
        level: DocumentLevel;
        confidence: number;
        suggestedTags: string[];
    };
}
export declare class ObsidianIntegration {
    private classifier;
    private search;
    private navigator;
    private generator;
    private config;
    constructor(config: ObsidianVaultConfig);
    /**
     * Analyze entire Obsidian vault and classify documents hierarchically
     */
    analyzeVault(): Promise<VaultAnalysisResult>;
    /**
     * Process individual Obsidian note and extract metadata
     */
    processObsidianNote(filePath: string): Promise<ObsidianNote>;
    /**
     * Apply smart tagging to vault based on hierarchical classification
     */
    applySmartTagging(dryRun?: boolean): Promise<Array<{
        filePath: string;
        changes: string[];
        newContent?: string;
    }>>;
    /**
     * Generate navigation templates and hub notes
     */
    generateNavigationTemplates(): Promise<Array<{
        fileName: string;
        content: string;
        path: string;
    }>>;
    /**
     * Sync with Brain memory system for learning and suggestions
     */
    syncWithBrain(brainMemoryCallback?: (key: string, value: any) => Promise<void>): Promise<void>;
    private findMarkdownFiles;
    private parseFrontmatter;
    private stripFrontmatter;
    private extractTags;
    private extractWikiLinks;
    private performGapAnalysis;
    private generateImprovementSuggestions;
    private addTagsToNote;
    private generateHierarchyIndex;
    private generateLevelHub;
    private generateLearningPathways;
    private getLevelPurpose;
    private capitalize;
}
export default ObsidianIntegration;
//# sourceMappingURL=ObsidianIntegration.d.ts.map