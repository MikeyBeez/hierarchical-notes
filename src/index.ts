// hierarchical-notes - Phase 3 Complete: Smart Navigation & Discovery
// Implementation of hierarchical documentation system for AI knowledge management

// Phase 1: Foundation Components
export { DocumentClassifier } from './core/DocumentClassifier.js';
export { HierarchyNavigator } from './core/HierarchyNavigator.js';
export { MetadataManager } from './core/MetadataManager.js';

// Phase 2: Content Processing Components  
export { DocumentScanner } from './processors/DocumentScanner.js';
export { GapAnalyzer } from './analysis/GapAnalyzer.js';
export { ContentValidator } from './validation/ContentValidator.js';

// Phase 3: Smart Navigation & Discovery Components
export { HierarchicalSearch } from './discovery/HierarchicalSearch.js';
export { SmartNavigator } from './discovery/SmartNavigator.js';
export { DocGenerator } from './discovery/DocGenerator.js';

// Type definitions
export * from './types/HierarchicalDocument.js';

// Export search and navigation interfaces
export type { SearchResult, SearchOptions, SearchAnalytics } from './discovery/HierarchicalSearch.js';
export type { NavigationSuggestion, LearningPath, NavigationContext, NavigationAnalytics } from './discovery/SmartNavigator.js';
export type { DocumentTemplate, ContentSuggestion, TemplateOptions, GenerationAnalytics } from './discovery/DocGenerator.js';

/**
 * Enhanced HierarchicalNotes class with Phase 3 capabilities
 */
import { DocumentClassifier } from './core/DocumentClassifier.js';
import { HierarchyNavigator } from './core/HierarchyNavigator.js';
import { MetadataManager } from './core/MetadataManager.js';
import { DocumentScanner } from './processors/DocumentScanner.js';
import { GapAnalyzer } from './analysis/GapAnalyzer.js';
import { ContentValidator } from './validation/ContentValidator.js';
import { HierarchicalSearch } from './discovery/HierarchicalSearch.js';
import { SmartNavigator } from './discovery/SmartNavigator.js';
import { DocGenerator } from './discovery/DocGenerator.js';
import { HierarchicalDocument, ValidationResult, Gap } from './types/HierarchicalDocument.js';
import type { SearchResult, SearchOptions } from './discovery/HierarchicalSearch.js';
import type { NavigationSuggestion, LearningPath, NavigationContext } from './discovery/SmartNavigator.js';
import type { DocumentTemplate, TemplateOptions } from './discovery/DocGenerator.js';

export class HierarchicalNotes {
  private classifier: DocumentClassifier;
  private navigator: HierarchyNavigator;
  private metadataManager: MetadataManager;
  private scanner: DocumentScanner;
  private gapAnalyzer: GapAnalyzer;
  private validator: ContentValidator;
  
  // Phase 3: Smart Navigation & Discovery
  private search: HierarchicalSearch;
  private smartNavigator: SmartNavigator;
  private docGenerator: DocGenerator;

  constructor(navigationContext?: Partial<NavigationContext>) {
    this.classifier = new DocumentClassifier();
    this.navigator = new HierarchyNavigator();
    this.metadataManager = new MetadataManager();
    this.scanner = new DocumentScanner();
    this.gapAnalyzer = new GapAnalyzer();
    this.validator = new ContentValidator();
    
    // Phase 3: Initialize smart components
    this.search = new HierarchicalSearch();
    this.smartNavigator = new SmartNavigator(navigationContext);
    this.docGenerator = new DocGenerator();
  }

  /**
   * PHASE 1: Process a single document
   */
  public processDocument(
    content: string,
    title: string,
    filePath: string
  ): HierarchicalDocument {
    const { frontmatter, contentWithoutFrontmatter } = this.metadataManager.parseFrontmatter(content);
    const extractedMetadata = this.metadataManager.extractMetadata(content, filePath);
    
    const classification = this.classifier.classifyDocument(
      contentWithoutFrontmatter,
      title,
      filePath,
      extractedMetadata
    );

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

    this.navigator.addDocument(document);
    this.gapAnalyzer.addDocuments([document]);
    this.validator.addDocuments([document]);

    return document;
  }

  /**
   * PHASE 2: Scan entire directory for documentation
   */
  public async scanDirectory(
    rootPath: string,
    options?: {
      recursive?: boolean;
      fileExtensions?: string[];
      maxDepth?: number;
      includeHidden?: boolean;
      excludePatterns?: (string | RegExp)[];
    }
  ): Promise<{
    documents: HierarchicalDocument[];
    scanSummary: ReturnType<DocumentScanner['getScanSummary']>;
  }> {
    console.log('📁 Starting comprehensive directory scan...');

    // Add custom exclude patterns if provided
    if (options?.excludePatterns) {
      this.scanner.addExcludePatterns(options.excludePatterns);
    }

    // Scan all documents
    const documents = await this.scanner.scanDirectory(rootPath, options);
    
    // Add to all analyzers AND Phase 3 components
    this.navigator.addDocuments(documents);
    this.gapAnalyzer.addDocuments(documents);
    this.validator.addDocuments(documents);
    
    // Phase 3: Add to smart components
    this.search.addDocuments(documents);
    this.smartNavigator.addDocuments(documents);
    this.docGenerator.addDocuments(documents);

    const scanSummary = this.scanner.getScanSummary();

    console.log(`✅ Scan complete: ${documents.length} documents processed`);
    console.log(`📊 Distribution: L1:${scanSummary.documentsByLevel[1]} L2:${scanSummary.documentsByLevel[2]} L3:${scanSummary.documentsByLevel[3]} L4:${scanSummary.documentsByLevel[4]}`);

    return {
      documents,
      scanSummary
    };
  }

  /**
   * PHASE 2: Comprehensive gap analysis
   */
  public analyzeDocumentationGaps(): {
    gaps: Gap[];
    orphanedDocuments: HierarchicalDocument[];
    missingLevels: Array<{ topic: string; missingLevel: number; suggestedTitle: string }>;
    brokenReferences: Array<{ document: HierarchicalDocument; brokenRefs: string[] }>;
    coverage: ReturnType<GapAnalyzer['analyzeCoverage']>;
    recommendations: string[];
    suggestedDocuments: ReturnType<GapAnalyzer['suggestMissingDocuments']>;
  } {
    console.log('🔍 Performing comprehensive gap analysis...');

    const gapAnalysis = this.gapAnalyzer.analyzeGaps();
    const coverage = this.gapAnalyzer.analyzeCoverage();
    const suggestedDocuments = this.gapAnalyzer.suggestMissingDocuments();

    console.log(`📊 Gap Analysis Results:`);
    console.log(`  - ${gapAnalysis.gaps.length} gaps identified`);
    console.log(`  - ${gapAnalysis.orphanedDocuments.length} orphaned documents`);
    console.log(`  - ${gapAnalysis.missingLevels.length} missing levels`);
    console.log(`  - ${gapAnalysis.brokenReferences.length} broken references`);
    console.log(`  - ${(coverage.overallCoverage * 100).toFixed(1)}% overall coverage`);

    return {
      gaps: gapAnalysis.gaps,
      orphanedDocuments: gapAnalysis.orphanedDocuments,
      missingLevels: gapAnalysis.missingLevels,
      brokenReferences: gapAnalysis.brokenReferences,
      coverage,
      recommendations: gapAnalysis.recommendations,
      suggestedDocuments
    };
  }

  /**
   * PHASE 2: Comprehensive validation
   */
  public validateDocumentation(): {
    validation: ReturnType<ContentValidator['validateAllDocuments']>;
    report: string;
  } {
    console.log('✅ Validating all documentation...');

    const validation = this.validator.validateAllDocuments();
    const report = this.validator.generateValidationReport();

    console.log(`📋 Validation Results:`);
    console.log(`  - ${validation.summary.validDocuments}/${validation.summary.totalDocuments} documents valid`);
    console.log(`  - ${validation.summary.totalErrors} errors found`);
    console.log(`  - ${validation.summary.totalWarnings} warnings found`);
    console.log(`  - ${((validation.summary.validDocuments / validation.summary.totalDocuments) * 100).toFixed(1)}% success rate`);

    return {
      validation,
      report
    };
  }

  /**
   * PHASE 2: Complete analysis and reporting
   */
  public async analyzeDocumentationSystem(rootPath: string): Promise<{
    scan: {
      documents: HierarchicalDocument[];
      summary: ReturnType<DocumentScanner['getScanSummary']>;
    };
    gaps: ReturnType<HierarchicalNotes['analyzeDocumentationGaps']>;
    validation: ReturnType<HierarchicalNotes['validateDocumentation']>;
    navigation: {
      tree: ReturnType<HierarchyNavigator['buildNavigationTree']>;
      stats: ReturnType<HierarchyNavigator['getNavigationStats']>;
    };
    recommendations: {
      immediate: string[];
      improvements: string[];
      restructuring: string[];
    };
  }> {
    console.log('🚀 Starting comprehensive documentation system analysis...');

    // Step 1: Scan directory
    const scan = await this.scanDirectory(rootPath);

    // Step 2: Analyze gaps
    const gaps = this.analyzeDocumentationGaps();

    // Step 3: Validate content
    const validation = this.validateDocumentation();

    // Step 4: Build navigation
    const tree = this.navigator.buildNavigationTree();
    const stats = this.navigator.getNavigationStats();

    // Step 5: Generate comprehensive recommendations
    const recommendations = this.generateComprehensiveRecommendations(gaps, validation, stats);

    console.log('🎯 Analysis complete! Check results for detailed findings.');

    return {
      scan,
      gaps,
      validation,
      navigation: { tree, stats },
      recommendations
    };
  }

  /**
   * Generate comprehensive recommendations based on all analysis
   */
  private generateComprehensiveRecommendations(
    gaps: ReturnType<HierarchicalNotes['analyzeDocumentationGaps']>,
    validation: ReturnType<HierarchicalNotes['validateDocumentation']>,
    stats: ReturnType<HierarchyNavigator['getNavigationStats']>
  ): {
    immediate: string[];
    improvements: string[];
    restructuring: string[];
  } {
    const immediate: string[] = [];
    const improvements: string[] = [];
    const restructuring: string[] = [];

    // Immediate actions (critical issues)
    if (gaps.gaps.filter(g => g.priority === 'critical').length > 0) {
      immediate.push('Fix critical gaps: missing Level 1 strategic overviews');
    }

    if (validation.validation.summary.totalErrors > 0) {
      immediate.push(`Resolve ${validation.validation.summary.totalErrors} validation errors`);
    }

    if (gaps.brokenReferences.length > 0) {
      immediate.push(`Fix ${gaps.brokenReferences.length} broken document references`);
    }

    // Improvements (enhance quality)
    if (gaps.coverage.overallCoverage < 0.7) {
      improvements.push(`Improve documentation coverage from ${(gaps.coverage.overallCoverage * 100).toFixed(1)}% to >70%`);
    }

    if (stats.orphanedDocuments > 0) {
      improvements.push(`Connect ${stats.orphanedDocuments} orphaned documents to hierarchy`);
    }

    if (validation.validation.summary.totalWarnings > stats.totalDocuments * 0.5) {
      improvements.push('Address content quality warnings to improve consistency');
    }

    // Restructuring (major changes)
    if (stats.documentsByLevel[1] === 0 && stats.totalDocuments > 5) {
      restructuring.push('Create Level 1 strategic overview documents');
    }

    if (stats.documentsByLevel[2] === 0 && stats.documentsByLevel[3] > 10) {
      restructuring.push('Add Level 2 implementation guides to bridge strategy and operations');
    }

    if (gaps.missingLevels.length > stats.totalDocuments * 0.3) {
      restructuring.push('Consider reorganizing documentation to create more complete hierarchies');
    }

    return { immediate, improvements, restructuring };
  }

  /**
   * PHASE 1: Get navigation tree
   */
  public getNavigationTree() {
    return this.navigator.buildNavigationTree();
  }

  /**
   * PHASE 1: Find optimal reading path for a document
   */
  public getReadingPath(documentId: string) {
    return this.navigator.findReadingPath(documentId);
  }

  /**
   * PHASE 1: Get document suggestions
   */
  public getSuggestedDocuments(documentId: string) {
    return this.navigator.suggestNextDocuments(documentId);
  }

  /**
   * PHASE 1: Validate hierarchy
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
   * PHASE 1: Get system statistics
   */
  public getStats() {
    return this.navigator.getNavigationStats();
  }

  /**
   * PHASE 3: Intelligent search with context awareness
   */
  public searchDocuments(
    query: string,
    options?: SearchOptions
  ): SearchResult[] {
    console.log(`🔍 Performing intelligent search: "${query}"`);
    return this.search.search(query, options || {});
  }

  /**
   * PHASE 3: Smart search with user intent detection
   */
  public smartSearch(
    query: string,
    userIntent?: 'learn' | 'implement' | 'reference' | 'troubleshoot'
  ): {
    results: SearchResult[];
    suggestions: {
      betterQueries: string[];
      recommendedPath: HierarchicalDocument[];
      missingContent: string[];
    };
  } {
    console.log(`🧠 Smart search with intent: ${userIntent || 'auto-detect'}`);
    return this.search.smartSearch(query, userIntent);
  }

  /**
   * PHASE 3: Get navigation suggestions for current document
   */
  public getNavigationSuggestions(
    currentDocument?: HierarchicalDocument,
    limit?: number
  ): NavigationSuggestion[] {
    console.log(`🧭 Getting navigation suggestions...`);
    return this.smartNavigator.getNavigationSuggestions(currentDocument, limit);
  }

  /**
   * PHASE 3: Get adaptive learning path for a topic
   */
  public createLearningPath(
    topic: string,
    userGoal?: 'overview' | 'mastery' | 'implementation'
  ): LearningPath | null {
    console.log(`📚 Creating adaptive learning path for: ${topic}`);
    return this.smartNavigator.getAdaptiveLearningPath(topic, userGoal);
  }

  /**
   * PHASE 3: Get personalized dashboard
   */
  public getPersonalizedDashboard(): {
    continueReading: NavigationSuggestion[];
    recommendedPaths: LearningPath[];
    quickWins: HierarchicalDocument[];
    reviewItems: HierarchicalDocument[];
    newContent: HierarchicalDocument[];
    progressSummary: {
      documentsRead: number;
      pathsCompleted: number;
      timeSpent: number;
      streak: number;
    };
  } {
    console.log(`📊 Generating personalized dashboard...`);
    return this.smartNavigator.getPersonalizedDashboard();
  }

  /**
   * PHASE 3: Generate templates for missing documents
   */
  public generateDocumentTemplates(
    gaps?: Gap[],
    options?: Partial<TemplateOptions>
  ): DocumentTemplate[] {
    console.log(`🏗️ Generating document templates...`);
    
    // Use existing gaps or analyze for new ones
    const gapsToUse = gaps || this.gapAnalyzer.analyzeGaps().gaps;
    
    return this.docGenerator.generateTemplatesForGaps(gapsToUse, options);
  }

  /**
   * PHASE 3: Create custom document template
   */
  public createCustomTemplate(
    title: string,
    hierarchyLevel: number,
    documentType: string,
    context?: {
      parentDocument?: HierarchicalDocument;
      relatedTopics?: string[];
      targetAudience?: string;
    },
    options?: Partial<TemplateOptions>
  ): DocumentTemplate {
    console.log(`📋 Creating custom template: ${title}`);
    
    return this.docGenerator.generateTemplate(
      title,
      hierarchyLevel,
      documentType,
      context || {},
      options
    );
  }

  /**
   * PHASE 3: Track user navigation for analytics
   */
  public trackNavigation(
    fromDocument: HierarchicalDocument,
    toDocument: HierarchicalDocument,
    method: 'suggestion' | 'search' | 'link' | 'breadcrumb' | 'manual'
  ): void {
    this.smartNavigator.trackNavigation(fromDocument, toDocument, method);
  }

  /**
   * PHASE 3: Mark document as completed for learning tracking
   */
  public markDocumentCompleted(document: HierarchicalDocument): void {
    this.smartNavigator.markCompleted(document);
  }

  /**
   * PHASE 3: Update user navigation preferences
   */
  public updateNavigationPreferences(preferences: Partial<NavigationContext>): void {
    this.smartNavigator.updateUserPreferences(preferences);
  }

  /**
   * PHASE 3: Get comprehensive system analytics
   */
  public getSystemAnalytics(): {
    search: ReturnType<HierarchicalSearch['getAnalytics']>;
    navigation: ReturnType<SmartNavigator['getAnalytics']>;
    generation: ReturnType<DocGenerator['getAnalytics']>;
  } {
    return {
      search: this.search.getAnalytics(),
      navigation: this.smartNavigator.getAnalytics(),
      generation: this.docGenerator.getAnalytics()
    };
  }

  /**
   * Clear all data including Phase 3 components
   */
  public clear(): void {
    this.scanner.clearResults();
    this.gapAnalyzer.clear();
    this.validator.clear();
    
    // Phase 3: Clear smart components
    this.search.clear();
    this.smartNavigator.clear();
    this.docGenerator.clear();
  }

  /**
   * Generate a unique document ID
   */
  private generateDocumentId(filePath: string, title: string): string {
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
}

/**
 * Default export for convenience
 */
export default HierarchicalNotes;

// Example usage function with Phase 3 capabilities
export function example() {
  console.log('🎆 Hierarchical Notes - Phase 3 Smart Navigation & Discovery Complete!');
  console.log('✅ Phase 1: DocumentClassifier, HierarchyNavigator, MetadataManager');
  console.log('✅ Phase 2: DocumentScanner, GapAnalyzer, ContentValidator');
  console.log('✅ Phase 3: HierarchicalSearch, SmartNavigator, DocGenerator');
  console.log('');
  console.log('💫 Advanced Usage:');
  console.log('  const notes = new HierarchicalNotes({ userLevel: "intermediate" });');
  console.log('  const analysis = await notes.analyzeDocumentationSystem("/path/to/docs");');
  console.log('  ');
  console.log('  // Phase 3: Smart Features');
  console.log('  const searchResults = notes.smartSearch("implementation guide", "implement");');
  console.log('  const suggestions = notes.getNavigationSuggestions(currentDoc);');
  console.log('  const learningPath = notes.createLearningPath("API Integration", "mastery");');
  console.log('  const templates = notes.generateDocumentTemplates(analysis.gaps.gaps);');
  console.log('  const dashboard = notes.getPersonalizedDashboard();');
  console.log('');
  console.log('🎆 Features:');
  console.log('  🔍 Level-aware search with contextual ranking');
  console.log('  🧭 Context-aware navigation suggestions');
  console.log('  📚 Adaptive learning paths with progress tracking');
  console.log('  📋 Intelligent document template generation');
  console.log('  📊 Personalized dashboards and analytics');
  console.log('  🧠 User behavior learning and optimization');
  console.log('');
  console.log('🎯 Next: Phase 4 - Integration & Automation');
}

// Run example if this is the main module
if (import.meta.url === `file://${process.argv[1]}`) {
  example();
}
