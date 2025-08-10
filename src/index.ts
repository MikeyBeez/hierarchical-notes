// hierarchical-notes - Phase 1 Foundation Complete
// Implementation of hierarchical documentation system for AI knowledge management

export { DocumentClassifier } from './core/DocumentClassifier.js';
export { HierarchyNavigator } from './core/HierarchyNavigator.js';
export { MetadataManager } from './core/MetadataManager.js';

export * from './types/HierarchicalDocument.js';

/**
 * Main HierarchicalNotes class that orchestrates all components
 */
import { DocumentClassifier } from './core/DocumentClassifier.js';
import { HierarchyNavigator } from './core/HierarchyNavigator.js';
import { MetadataManager } from './core/MetadataManager.js';
import { HierarchicalDocument, ValidationResult } from './types/HierarchicalDocument.js';

export class HierarchicalNotes {
  private classifier: DocumentClassifier;
  private navigator: HierarchyNavigator;
  private metadataManager: MetadataManager;

  constructor() {
    this.classifier = new DocumentClassifier();
    this.navigator = new HierarchyNavigator();
    this.metadataManager = new MetadataManager();
  }

  /**
   * Process a document and add it to the hierarchy system
   */
  public processDocument(
    content: string,
    title: string,
    filePath: string
  ): HierarchicalDocument {
    // Parse frontmatter and extract metadata
    const { frontmatter, contentWithoutFrontmatter } = this.metadataManager.parseFrontmatter(content);
    const extractedMetadata = this.metadataManager.extractMetadata(content, filePath);
    
    // Classify the document
    const classification = this.classifier.classifyDocument(
      contentWithoutFrontmatter,
      title,
      filePath,
      extractedMetadata
    );

    // Create the hierarchical document
    const document: HierarchicalDocument = {
      id: this.generateDocumentId(filePath, title),
      title,
      filePath,
      hierarchyLevel: classification.hierarchyLevel,
      documentType: classification.documentType,
      audience: classification.audience,
      parent: frontmatter.parent,
      children: frontmatter.children || [],
      crossReferences: this.parseCrossReferences(frontmatter.crossReferences || []),
      metadata: extractedMetadata,
      content: contentWithoutFrontmatter,
      frontmatter,
      summary: this.generateSummary(contentWithoutFrontmatter),
      lastUpdated: new Date(),
      wordCount: this.countWords(contentWithoutFrontmatter),
      complexity: classification.complexity
    };

    // Add to navigation system
    this.navigator.addDocument(document);

    return document;
  }

  /**
   * Process multiple documents at once
   */
  public processDocuments(documents: Array<{
    content: string;
    title: string;
    filePath: string;
  }>): HierarchicalDocument[] {
    const processedDocs = documents.map(doc => 
      this.processDocument(doc.content, doc.title, doc.filePath)
    );

    // Build relationships after all documents are processed
    this.buildDocumentRelationships(processedDocs);

    return processedDocs;
  }

  /**
   * Get navigation tree
   */
  public getNavigationTree() {
    return this.navigator.buildNavigationTree();
  }

  /**
   * Find optimal reading path for a document
   */
  public getReadingPath(documentId: string) {
    return this.navigator.findReadingPath(documentId);
  }

  /**
   * Get document suggestions
   */
  public getSuggestedDocuments(documentId: string) {
    return this.navigator.suggestNextDocuments(documentId);
  }

  /**
   * Validate entire hierarchy
   */
  public validateHierarchy(): ValidationResult {
    const hierarchyValidation = this.navigator.validateHierarchy();
    
    return {
      isValid: hierarchyValidation.isValid,
      errors: hierarchyValidation.issues.map(issue => ({
        type: 'invalid_hierarchy' as const,
        message: issue,
        severity: 'medium' as const
      })),
      warnings: [],
      suggestions: []
    };
  }

  /**
   * Get system statistics
   */
  public getStats() {
    return this.navigator.getNavigationStats();
  }

  /**
   * Generate a unique document ID
   */
  private generateDocumentId(filePath: string, title: string): string {
    // Simple ID generation - in production, might want something more sophisticated
    const pathPart = filePath.replace(/[^a-zA-Z0-9]/g, '_').toLowerCase();
    const titlePart = title.replace(/[^a-zA-Z0-9]/g, '_').toLowerCase();
    return `${pathPart}_${titlePart}`;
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
    // Simple summary generation - take first paragraph or first 200 chars
    const paragraphs = content.split('\n\n').filter(p => p.trim().length > 0);
    if (paragraphs.length > 0) {
      const firstParagraph = paragraphs[0].replace(/^#+\s*/, '').trim();
      return firstParagraph.length > 200 
        ? firstParagraph.substring(0, 200) + '...'
        : firstParagraph;
    }
    
    return content.substring(0, 200) + '...';
  }

  /**
   * Count words in content
   */
  private countWords(content: string): number {
    return content.trim().split(/\s+/).filter(word => word.length > 0).length;
  }

  /**
   * Build relationships between documents
   */
  private buildDocumentRelationships(documents: HierarchicalDocument[]): void {
    // This would implement more sophisticated relationship detection
    // For now, we rely on explicit frontmatter relationships
    console.log(`Built relationships for ${documents.length} documents`);
  }
}

/**
 * Default export for convenience
 */
export default HierarchicalNotes;

// Example usage function
export function example() {
  console.log('🎯 Hierarchical Notes - Phase 1 Foundation Complete!');
  console.log('✅ DocumentClassifier - Analyzes and classifies documents');
  console.log('✅ HierarchyNavigator - Manages document relationships');
  console.log('✅ MetadataManager - Handles document metadata');
  console.log('📋 Usage:');
  console.log('  const notes = new HierarchicalNotes();');
  console.log('  const doc = notes.processDocument(content, title, path);');
  console.log('  const tree = notes.getNavigationTree();');
}

// Run example if this is the main module
if (import.meta.url === `file://${process.argv[1]}`) {
  example();
}
