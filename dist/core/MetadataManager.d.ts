import { DocumentMetadata, ValidationResult } from '../types/HierarchicalDocument.js';
/**
 * MetadataManager handles document metadata extraction, validation, and management
 * for hierarchical documentation systems.
 */
export declare class MetadataManager {
    private readonly REQUIRED_FIELDS;
    private readonly VALID_STATUS_VALUES;
    private readonly VALID_PRIORITY_VALUES;
    /**
     * Parse frontmatter from markdown content
     */
    parseFrontmatter(content: string): {
        frontmatter: Record<string, any>;
        contentWithoutFrontmatter: string;
    };
    /**
     * Parse YAML frontmatter (simplified implementation)
     */
    private parseYamlFrontmatter;
    /**
     * Extract metadata from frontmatter and content
     */
    extractMetadata(content: string, filePath: string): DocumentMetadata;
    /**
     * Generate frontmatter from metadata
     */
    generateFrontmatter(metadata: DocumentMetadata): string;
    /**
     * Validate document metadata
     */
    validateMetadata(metadata: DocumentMetadata): ValidationResult;
    /**
     * Update metadata with new values
     */
    updateMetadata(existing: DocumentMetadata, updates: Partial<DocumentMetadata>): DocumentMetadata;
    /**
     * Merge metadata from multiple sources
     */
    mergeMetadata(frontmatter: DocumentMetadata, extracted: Partial<DocumentMetadata>, manual?: Partial<DocumentMetadata>): DocumentMetadata;
    /**
     * Check if metadata needs updating
     */
    needsUpdate(metadata: DocumentMetadata, content: string): boolean;
    /**
     * Generate suggested metadata based on content analysis
     */
    generateSuggestedMetadata(content: string, title: string, existingMetadata?: Partial<DocumentMetadata>): Partial<DocumentMetadata>;
    /**
     * Validate hierarchy level
     */
    private validateHierarchyLevel;
    /**
     * Validate document type
     */
    private validateDocumentType;
    /**
     * Validate audience type
     */
    private validateAudienceType;
    /**
     * Validate status
     */
    private validateStatus;
    /**
     * Validate priority
     */
    private validatePriority;
    /**
     * Calculate estimated reading time (words per minute)
     */
    private calculateReadTime;
    /**
     * Extract keywords from content
     */
    private extractKeywords;
    /**
     * Extract tags from content and title
     */
    private extractTags;
    /**
     * Suggest category based on content analysis
     */
    private suggestCategory;
}
//# sourceMappingURL=MetadataManager.d.ts.map