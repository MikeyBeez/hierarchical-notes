import { promises as fs } from 'fs';
import { join, extname, relative } from 'path';
import { HierarchicalDocument, HierarchyLevel } from '../types/HierarchicalDocument.js';
import { DocumentClassifier } from '../core/DocumentClassifier.js';
import { MetadataManager } from '../core/MetadataManager.js';

/**
 * DocumentScanner recursively scans directories for markdown files and processes them
 * into HierarchicalDocument objects with full classification and metadata extraction.
 */
export class DocumentScanner {
  private classifier: DocumentClassifier;
  private metadataManager: MetadataManager;
  private scannedFiles: Map<string, HierarchicalDocument> = new Map();
  private excludePatterns: RegExp[] = [];

  constructor() {
    this.classifier = new DocumentClassifier();
    this.metadataManager = new MetadataManager();
    
    // Default exclude patterns
    this.setDefaultExcludes();
  }

  /**
   * Set default file/directory exclusions
   */
  private setDefaultExcludes(): void {
    const defaultExcludes = [
      /node_modules/,
      /\.git/,
      /\.DS_Store/,
      /Thumbs\.db/,
      /\.npm/,
      /\.cache/,
      /dist/,
      /build/,
      /coverage/,
      /\.nyc_output/,
      /\.vscode/,
      /\.idea/
    ];
    
    this.excludePatterns = defaultExcludes;
  }

  /**
   * Add custom exclude patterns
   */
  public addExcludePatterns(patterns: (string | RegExp)[]): void {
    for (const pattern of patterns) {
      if (typeof pattern === 'string') {
        this.excludePatterns.push(new RegExp(pattern));
      } else {
        this.excludePatterns.push(pattern);
      }
    }
  }

  /**
   * Scan a directory recursively for markdown files
   */
  public async scanDirectory(
    rootPath: string,
    options: {
      recursive?: boolean;
      fileExtensions?: string[];
      maxDepth?: number;
      includeHidden?: boolean;
    } = {}
  ): Promise<HierarchicalDocument[]> {
    
    const {
      recursive = true,
      fileExtensions = ['.md', '.markdown'],
      maxDepth = 10,
      includeHidden = false
    } = options;

    console.log(`📁 Scanning directory: ${rootPath}`);
    
    try {
      const stats = await fs.stat(rootPath);
      if (!stats.isDirectory()) {
        throw new Error(`Path is not a directory: ${rootPath}`);
      }
    } catch (error) {
      throw new Error(`Cannot access directory: ${rootPath}`);
    }

    this.scannedFiles.clear();
    const documents = await this.scanDirectoryRecursive(
      rootPath, 
      rootPath,
      fileExtensions, 
      recursive ? maxDepth : 1,
      0,
      includeHidden
    );

    console.log(`✅ Scan complete: Found ${documents.length} documents`);
    return documents;
  }

  /**
   * Scan a single file and convert to HierarchicalDocument
   */
  public async scanFile(filePath: string): Promise<HierarchicalDocument | null> {
    try {
      const stats = await fs.stat(filePath);
      if (!stats.isFile()) {
        return null;
      }

      if (!this.isMarkdownFile(filePath)) {
        return null;
      }

      const content = await fs.readFile(filePath, 'utf-8');
      const title = this.extractTitleFromPath(filePath);
      
      return this.processFileContent(content, title, filePath, stats);
      
    } catch (error) {
      console.warn(`⚠️ Failed to scan file ${filePath}:`, error);
      return null;
    }
  }

  /**
   * Recursive directory scanning implementation
   */
  private async scanDirectoryRecursive(
    rootPath: string,
    currentPath: string,
    fileExtensions: string[],
    maxDepth: number,
    currentDepth: number,
    includeHidden: boolean
  ): Promise<HierarchicalDocument[]> {
    
    if (currentDepth >= maxDepth) {
      return [];
    }

    const documents: HierarchicalDocument[] = [];

    try {
      const entries = await fs.readdir(currentPath, { withFileTypes: true });
      
      for (const entry of entries) {
        const entryPath = join(currentPath, entry.name);
        const relativePath = relative(rootPath, entryPath);

        // Skip hidden files/directories unless explicitly included
        if (!includeHidden && entry.name.startsWith('.')) {
          continue;
        }

        // Check exclude patterns
        if (this.shouldExclude(relativePath)) {
          continue;
        }

        if (entry.isDirectory()) {
          // Recursively scan subdirectories
          const subDocuments = await this.scanDirectoryRecursive(
            rootPath,
            entryPath,
            fileExtensions,
            maxDepth,
            currentDepth + 1,
            includeHidden
          );
          documents.push(...subDocuments);
          
        } else if (entry.isFile()) {
          // Process files
          const ext = extname(entry.name).toLowerCase();
          if (fileExtensions.includes(ext)) {
            try {
              const content = await fs.readFile(entryPath, 'utf-8');
              const title = this.extractTitleFromPath(entryPath);
              const stats = await fs.stat(entryPath);
              
              const document = this.processFileContent(content, title, entryPath, stats);
              if (document) {
                documents.push(document);
                this.scannedFiles.set(entryPath, document);
              }
            } catch (error) {
              console.warn(`⚠️ Failed to process file ${entryPath}:`, error);
            }
          }
        }
      }
      
    } catch (error) {
      console.warn(`⚠️ Failed to scan directory ${currentPath}:`, error);
    }

    return documents;
  }

  /**
   * Process file content into HierarchicalDocument
   */
  private processFileContent(
    content: string,
    title: string,
    filePath: string,
    stats: any
  ): HierarchicalDocument | null {
    
    try {
      // Parse frontmatter and extract metadata
      const { frontmatter, contentWithoutFrontmatter } = this.metadataManager.parseFrontmatter(content);
      const extractedMetadata = this.metadataManager.extractMetadata(content, filePath);
      
      // Use file system dates if metadata dates are missing
      if (!extractedMetadata.created) {
        extractedMetadata.created = stats.birthtime || stats.mtime;
      }
      if (!extractedMetadata.modified) {
        extractedMetadata.modified = stats.mtime;
      }

      // Classify the document
      const classification = this.classifier.classifyDocument(
        contentWithoutFrontmatter,
        title,
        filePath,
        extractedMetadata
      );

      // Generate document ID
      const documentId = this.generateDocumentId(filePath, title);

      // Create the hierarchical document
      const document: HierarchicalDocument = {
        id: documentId,
        title,
        filePath,
        hierarchyLevel: classification.hierarchyLevel,
        documentType: classification.documentType,
        audience: classification.audience,
        parent: frontmatter.parent,
        children: Array.isArray(frontmatter.children) ? frontmatter.children : [],
        crossReferences: this.parseCrossReferences(frontmatter.crossReferences || []),
        metadata: extractedMetadata,
        content: contentWithoutFrontmatter,
        frontmatter,
        summary: this.generateSummary(contentWithoutFrontmatter),
        lastUpdated: stats.mtime,
        wordCount: this.countWords(contentWithoutFrontmatter),
        complexity: classification.complexity
      };

      return document;
      
    } catch (error) {
      console.warn(`⚠️ Failed to process content for ${filePath}:`, error);
      return null;
    }
  }

  /**
   * Check if a path should be excluded
   */
  private shouldExclude(path: string): boolean {
    return this.excludePatterns.some(pattern => pattern.test(path));
  }

  /**
   * Check if file is a markdown file
   */
  private isMarkdownFile(filePath: string): boolean {
    const ext = extname(filePath).toLowerCase();
    return ['.md', '.markdown'].includes(ext);
  }

  /**
   * Extract title from file path and content
   */
  private extractTitleFromPath(filePath: string): string {
    // Try to extract from filename first
    const basename = filePath.split('/').pop() || '';
    const nameWithoutExt = basename.replace(/\.(md|markdown)$/i, '');
    
    // Clean up common patterns
    let title = nameWithoutExt
      .replace(/[-_]/g, ' ')           // Replace dashes and underscores with spaces
      .replace(/([a-z])([A-Z])/g, '$1 $2')  // Add space before capitals
      .replace(/\s+/g, ' ')           // Normalize whitespace
      .trim();
    
    // Capitalize first letter of each word
    title = title.replace(/\b\w/g, char => char.toUpperCase());
    
    return title || 'Untitled Document';
  }

  /**
   * Generate a unique document ID
   */
  private generateDocumentId(filePath: string, title: string): string {
    // Create a more readable ID from file path
    const pathPart = filePath
      .replace(/\.(md|markdown)$/i, '')
      .replace(/[^a-zA-Z0-9\/]/g, '_')
      .replace(/\/{2,}/g, '/')
      .replace(/^\/|\/$/g, '')
      .toLowerCase();
    
    return pathPart || title.replace(/[^a-zA-Z0-9]/g, '_').toLowerCase();
  }

  /**
   * Parse cross-references from frontmatter
   */
  private parseCrossReferences(refs: any[]): HierarchicalDocument['crossReferences'] {
    if (!Array.isArray(refs)) return [];
    
    return refs.map(ref => ({
      id: ref.id || '',
      title: ref.title || '',
      hierarchyLevel: ref.hierarchyLevel || 3,
      relationshipType: ref.relationshipType || 'related',
      description: ref.description
    }));
  }

  /**
   * Generate a summary from content
   */
  private generateSummary(content: string): string {
    // Remove markdown formatting for summary
    const cleanContent = content
      .replace(/^#+\s*/gm, '')        // Remove headers
      .replace(/\*\*(.*?)\*\*/g, '$1') // Remove bold
      .replace(/\*(.*?)\*/g, '$1')     // Remove italic
      .replace(/`(.*?)`/g, '$1')       // Remove inline code
      .replace(/\[(.*?)\]\(.*?\)/g, '$1') // Remove links
      .replace(/^\s*[-*+]\s+/gm, '')   // Remove list markers
      .replace(/^\s*\d+\.\s+/gm, '')   // Remove numbered lists
      .trim();

    // Find the first substantial paragraph
    const paragraphs = cleanContent.split('\n\n').filter(p => p.trim().length > 20);
    
    if (paragraphs.length > 0) {
      const firstParagraph = paragraphs[0].replace(/\s+/g, ' ').trim();
      return firstParagraph.length > 200 
        ? firstParagraph.substring(0, 200).trim() + '...'
        : firstParagraph;
    }
    
    // Fallback to first 200 characters
    const fallback = cleanContent.replace(/\s+/g, ' ').trim();
    return fallback.length > 200 
      ? fallback.substring(0, 200).trim() + '...'
      : fallback;
  }

  /**
   * Count words in content
   */
  private countWords(content: string): number {
    // Remove code blocks and inline code first
    const textContent = content
      .replace(/```[\s\S]*?```/g, '')  // Remove code blocks
      .replace(/`[^`]+`/g, '')         // Remove inline code
      .replace(/\[[^\]]*\]\([^)]*\)/g, '') // Remove links
      .trim();
    
    if (!textContent) return 0;
    
    return textContent.split(/\s+/).filter(word => word.length > 0).length;
  }

  /**
   * Get scan results summary
   */
  public getScanSummary(): {
    totalFiles: number;
    documentsByLevel: Record<HierarchyLevel, number>;
    documentsByType: Record<string, number>;
    averageWordCount: number;
    complexityDistribution: Record<string, number>;
  } {
    const documents = Array.from(this.scannedFiles.values());
    const summary = {
      totalFiles: documents.length,
      documentsByLevel: { 1: 0, 2: 0, 3: 0, 4: 0 } as Record<HierarchyLevel, number>,
      documentsByType: {} as Record<string, number>,
      averageWordCount: 0,
      complexityDistribution: {} as Record<string, number>
    };

    if (documents.length === 0) return summary;

    let totalWords = 0;

    for (const doc of documents) {
      // Count by hierarchy level
      summary.documentsByLevel[doc.hierarchyLevel]++;
      
      // Count by document type
      summary.documentsByType[doc.documentType] = (summary.documentsByType[doc.documentType] || 0) + 1;
      
      // Sum word counts
      totalWords += doc.wordCount;
      
      // Count by complexity
      const complexity = doc.complexity.conceptualDepth;
      summary.complexityDistribution[complexity] = (summary.complexityDistribution[complexity] || 0) + 1;
    }

    summary.averageWordCount = Math.round(totalWords / documents.length);

    return summary;
  }

  /**
   * Get all scanned documents
   */
  public getScannedDocuments(): HierarchicalDocument[] {
    return Array.from(this.scannedFiles.values());
  }

  /**
   * Clear scan results
   */
  public clearResults(): void {
    this.scannedFiles.clear();
  }
}
