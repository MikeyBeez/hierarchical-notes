import { HierarchicalDocument, ValidationResult } from '../types/HierarchicalDocument.js';
/**
 * ContentValidator ensures documents meet hierarchical documentation standards
 * and maintain consistency across the entire documentation system.
 */
export declare class ContentValidator {
    private documents;
    private readonly LEVEL_REQUIREMENTS;
    /**
     * Add documents for validation
     */
    addDocuments(documents: HierarchicalDocument[]): void;
    /**
     * Validate a single document
     */
    validateDocument(document: HierarchicalDocument): ValidationResult;
    /**
     * Validate all documents in the system
     */
    validateAllDocuments(): {
        results: Map<string, ValidationResult>;
        summary: {
            totalDocuments: number;
            validDocuments: number;
            totalErrors: number;
            totalWarnings: number;
            mostCommonIssues: Array<{
                issue: string;
                count: number;
            }>;
        };
    };
    /**
     * Validate document metadata
     */
    private validateMetadata;
    /**
     * Validate hierarchy level requirements
     */
    private validateHierarchyRequirements;
    /**
     * Validate content structure
     */
    private validateContentStructure;
    /**
     * Validate document relationships
     */
    private validateRelationships;
    /**
     * Validate accessibility
     */
    private validateAccessibility;
    /**
     * Generate validation report
     */
    generateValidationReport(): string;
    /**
     * Clear all documents
     */
    clear(): void;
}
//# sourceMappingURL=ContentValidator.d.ts.map