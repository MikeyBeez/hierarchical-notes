import { HierarchicalDocument, Gap, HierarchyLevel, DocumentType, AudienceType } from '../types/HierarchicalDocument.js';
/**
 * GapAnalyzer identifies missing documentation levels, orphaned documents,
 * and gaps in hierarchical coverage to ensure complete documentation structure.
 */
export declare class GapAnalyzer {
    private documents;
    /**
     * Add documents for analysis
     */
    addDocuments(documents: HierarchicalDocument[]): void;
    /**
     * Clear all documents
     */
    clear(): void;
    /**
     * Perform comprehensive gap analysis
     */
    analyzeGaps(): {
        gaps: Gap[];
        orphanedDocuments: HierarchicalDocument[];
        missingLevels: {
            topic: string;
            missingLevel: HierarchyLevel;
            suggestedTitle: string;
        }[];
        brokenReferences: {
            document: HierarchicalDocument;
            brokenRefs: string[];
        }[];
        recommendations: string[];
    };
    /**
     * Find documents that don't have proper parent relationships
     */
    findOrphanedDocuments(): HierarchicalDocument[];
    /**
     * Find missing hierarchy levels for topics
     */
    findMissingLevels(): Array<{
        topic: string;
        missingLevel: HierarchyLevel;
        suggestedTitle: string;
    }>;
    /**
     * Find broken references between documents
     */
    findBrokenReferences(): Array<{
        document: HierarchicalDocument;
        brokenRefs: string[];
    }>;
    /**
     * Analyze coverage completeness for topics
     */
    analyzeCoverage(): {
        topicCoverage: Array<{
            topic: string;
            coverage: number;
            missingLevels: HierarchyLevel[];
            recommendations: string[];
        }>;
        overallCoverage: number;
    };
    /**
     * Generate improvement recommendations
     */
    generateRecommendations(): string[];
    /**
     * Suggest missing document templates
     */
    suggestMissingDocuments(): Array<{
        suggestedTitle: string;
        hierarchyLevel: HierarchyLevel;
        documentType: DocumentType;
        audience: AudienceType;
        purpose: string;
        suggestedContent: string;
    }>;
    /**
     * Group documents by topic/category
     */
    private groupDocumentsByTopic;
    /**
     * Extract topic from document title
     */
    private extractTopicFromTitle;
    /**
     * Extract topic from file path
     */
    private extractTopicFromPath;
    /**
     * Group items by a key function
     */
    private groupBy;
    /**
     * Suggest title for a missing level
     */
    private suggestTitleForLevel;
    /**
     * Suggest parent title for orphaned document
     */
    private suggestParentTitle;
    /**
     * Get level name for messaging
     */
    private getLevelName;
    /**
     * Get document type for hierarchy level
     */
    private getDocumentTypeForLevel;
    /**
     * Get audience for hierarchy level
     */
    private getAudienceForLevel;
    /**
     * Get purpose description for level
     */
    private getPurposeForLevel;
    /**
     * Generate template content for missing document
     */
    private generateTemplateContent;
}
//# sourceMappingURL=GapAnalyzer.d.ts.map