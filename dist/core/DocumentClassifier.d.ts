import { HierarchicalDocument, HierarchyLevel, DocumentType, AudienceType, ComplexityMetrics, DocumentMetadata } from '../types/HierarchicalDocument.js';
/**
 * DocumentClassifier analyzes documents and determines their hierarchical level,
 * document type, and audience based on content analysis and metadata.
 */
export declare class DocumentClassifier {
    private readonly LEVEL_INDICATORS;
    private readonly DOCUMENT_TYPE_INDICATORS;
    /**
     * Classify a document's hierarchy level based on content analysis
     */
    classifyHierarchyLevel(content: string, metadata?: Partial<DocumentMetadata>): HierarchyLevel;
    /**
     * Classify document type based on content and title analysis
     */
    classifyDocumentType(content: string, title: string): DocumentType;
    /**
     * Determine audience type based on hierarchy level and content complexity
     */
    classifyAudience(hierarchyLevel: HierarchyLevel, complexity: ComplexityMetrics): AudienceType;
    /**
     * Analyze content complexity metrics
     */
    analyzeComplexity(content: string): ComplexityMetrics;
    /**
     * Perform complete classification of a document
     */
    classifyDocument(content: string, title: string, filePath: string, metadata?: Partial<DocumentMetadata>): Pick<HierarchicalDocument, 'hierarchyLevel' | 'documentType' | 'audience' | 'complexity'>;
    /**
     * Extract suggested metadata from content
     */
    extractSuggestedMetadata(content: string, title: string): Partial<DocumentMetadata>;
    /**
     * Count words in content
     */
    private countWords;
    /**
     * Extract keywords from content (simplified implementation)
     */
    private extractKeywords;
    /**
     * Extract tags from content
     */
    private extractTags;
}
//# sourceMappingURL=DocumentClassifier.d.ts.map