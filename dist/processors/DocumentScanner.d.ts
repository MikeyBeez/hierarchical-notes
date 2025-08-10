import { HierarchicalDocument, HierarchyLevel } from '../types/HierarchicalDocument.js';
/**
 * DocumentScanner recursively scans directories for markdown files and processes them
 * into HierarchicalDocument objects with full classification and metadata extraction.
 */
export declare class DocumentScanner {
    private classifier;
    private metadataManager;
    private scannedFiles;
    private excludePatterns;
    constructor();
    /**
     * Set default file/directory exclusions
     */
    private setDefaultExcludes;
    /**
     * Add custom exclude patterns
     */
    addExcludePatterns(patterns: (string | RegExp)[]): void;
    /**
     * Scan a directory recursively for markdown files
     */
    scanDirectory(rootPath: string, options?: {
        recursive?: boolean;
        fileExtensions?: string[];
        maxDepth?: number;
        includeHidden?: boolean;
    }): Promise<HierarchicalDocument[]>;
    /**
     * Scan a single file and convert to HierarchicalDocument
     */
    scanFile(filePath: string): Promise<HierarchicalDocument | null>;
    /**
     * Recursive directory scanning implementation
     */
    private scanDirectoryRecursive;
    /**
     * Process file content into HierarchicalDocument
     */
    private processFileContent;
    /**
     * Check if a path should be excluded
     */
    private shouldExclude;
    /**
     * Check if file is a markdown file
     */
    private isMarkdownFile;
    /**
     * Extract title from file path and content
     */
    private extractTitleFromPath;
    /**
     * Generate a unique document ID
     */
    private generateDocumentId;
    /**
     * Parse cross-references from frontmatter
     */
    private parseCrossReferences;
    /**
     * Generate a summary from content
     */
    private generateSummary;
    /**
     * Count words in content
     */
    private countWords;
    /**
     * Get scan results summary
     */
    getScanSummary(): {
        totalFiles: number;
        documentsByLevel: Record<HierarchyLevel, number>;
        documentsByType: Record<string, number>;
        averageWordCount: number;
        complexityDistribution: Record<string, number>;
    };
    /**
     * Get all scanned documents
     */
    getScannedDocuments(): HierarchicalDocument[];
    /**
     * Clear scan results
     */
    clearResults(): void;
}
//# sourceMappingURL=DocumentScanner.d.ts.map