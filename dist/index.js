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
export class HierarchicalNotes {
    classifier;
    navigator;
    metadataManager;
    scanner;
    gapAnalyzer;
    validator;
    // Phase 3: Smart Navigation & Discovery
    search;
    smartNavigator;
    docGenerator;
    constructor(navigationContext) {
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
    processDocument(content, title, filePath) {
        const { frontmatter, contentWithoutFrontmatter } = this.metadataManager.parseFrontmatter(content);
        const extractedMetadata = this.metadataManager.extractMetadata(content, filePath);
        const classification = this.classifier.classifyDocument(contentWithoutFrontmatter, title, filePath, extractedMetadata);
        const document = {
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
    async scanDirectory(rootPath, options) {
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
    analyzeDocumentationGaps() {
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
    validateDocumentation() {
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
    async analyzeDocumentationSystem(rootPath) {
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
    generateComprehensiveRecommendations(gaps, validation, stats) {
        const immediate = [];
        const improvements = [];
        const restructuring = [];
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
    getNavigationTree() {
        return this.navigator.buildNavigationTree();
    }
    /**
     * PHASE 1: Find optimal reading path for a document
     */
    getReadingPath(documentId) {
        return this.navigator.findReadingPath(documentId);
    }
    /**
     * PHASE 1: Get document suggestions
     */
    getSuggestedDocuments(documentId) {
        return this.navigator.suggestNextDocuments(documentId);
    }
    /**
     * PHASE 1: Validate hierarchy
     */
    validateHierarchy() {
        const hierarchyValidation = this.navigator.validateHierarchy();
        return {
            isValid: hierarchyValidation.isValid,
            errors: hierarchyValidation.issues.map(issue => ({
                type: 'invalid_hierarchy',
                message: issue,
                severity: 'medium'
            })),
            warnings: [],
            suggestions: []
        };
    }
    /**
     * PHASE 1: Get system statistics
     */
    getStats() {
        return this.navigator.getNavigationStats();
    }
    /**
     * PHASE 3: Intelligent search with context awareness
     */
    searchDocuments(query, options) {
        console.log(`🔍 Performing intelligent search: "${query}"`);
        return this.search.search(query, options || {});
    }
    /**
     * PHASE 3: Smart search with user intent detection
     */
    smartSearch(query, userIntent) {
        console.log(`🧠 Smart search with intent: ${userIntent || 'auto-detect'}`);
        return this.search.smartSearch(query, userIntent);
    }
    /**
     * PHASE 3: Get navigation suggestions for current document
     */
    getNavigationSuggestions(currentDocument, limit) {
        console.log(`🧭 Getting navigation suggestions...`);
        return this.smartNavigator.getNavigationSuggestions(currentDocument, limit);
    }
    /**
     * PHASE 3: Get adaptive learning path for a topic
     */
    createLearningPath(topic, userGoal) {
        console.log(`📚 Creating adaptive learning path for: ${topic}`);
        return this.smartNavigator.getAdaptiveLearningPath(topic, userGoal);
    }
    /**
     * PHASE 3: Get personalized dashboard
     */
    getPersonalizedDashboard() {
        console.log(`📊 Generating personalized dashboard...`);
        return this.smartNavigator.getPersonalizedDashboard();
    }
    /**
     * PHASE 3: Generate templates for missing documents
     */
    generateDocumentTemplates(gaps, options) {
        console.log(`🏗️ Generating document templates...`);
        // Use existing gaps or analyze for new ones
        const gapsToUse = gaps || this.gapAnalyzer.analyzeGaps().gaps;
        return this.docGenerator.generateTemplatesForGaps(gapsToUse, options);
    }
    /**
     * PHASE 3: Create custom document template
     */
    createCustomTemplate(title, hierarchyLevel, documentType, context, options) {
        console.log(`📋 Creating custom template: ${title}`);
        return this.docGenerator.generateTemplate(title, hierarchyLevel, documentType, context || {}, options);
    }
    /**
     * PHASE 3: Track user navigation for analytics
     */
    trackNavigation(fromDocument, toDocument, method) {
        this.smartNavigator.trackNavigation(fromDocument, toDocument, method);
    }
    /**
     * PHASE 3: Mark document as completed for learning tracking
     */
    markDocumentCompleted(document) {
        this.smartNavigator.markCompleted(document);
    }
    /**
     * PHASE 3: Update user navigation preferences
     */
    updateNavigationPreferences(preferences) {
        this.smartNavigator.updateUserPreferences(preferences);
    }
    /**
     * PHASE 3: Get comprehensive system analytics
     */
    getSystemAnalytics() {
        return {
            search: this.search.getAnalytics(),
            navigation: this.smartNavigator.getAnalytics(),
            generation: this.docGenerator.getAnalytics()
        };
    }
    /**
     * Clear all data including Phase 3 components
     */
    clear() {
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
    generateDocumentId(filePath, title) {
        const pathPart = filePath.replace(/[^a-zA-Z0-9]/g, '_').toLowerCase();
        const titlePart = title.replace(/[^a-zA-Z0-9]/g, '_').toLowerCase();
        return `${pathPart}_${titlePart}`;
    }
    /**
     * Parse cross-references from frontmatter
     */
    parseCrossReferences(refs) {
        if (!Array.isArray(refs))
            return [];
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
    generateSummary(content) {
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
    countWords(content) {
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
//# sourceMappingURL=index.js.map