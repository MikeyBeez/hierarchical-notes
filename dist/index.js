// hierarchical-notes - Phase 2 Complete: Content Processing & Analysis
// Implementation of hierarchical documentation system for AI knowledge management
// Phase 1: Foundation Components
export { DocumentClassifier } from './core/DocumentClassifier.js';
export { HierarchyNavigator } from './core/HierarchyNavigator.js';
export { MetadataManager } from './core/MetadataManager.js';
// Phase 2: Content Processing Components  
export { DocumentScanner } from './processors/DocumentScanner.js';
export { GapAnalyzer } from './analysis/GapAnalyzer.js';
export { ContentValidator } from './validation/ContentValidator.js';
// Type definitions
export * from './types/HierarchicalDocument.js';
/**
 * Enhanced HierarchicalNotes class with Phase 2 capabilities
 */
import { DocumentClassifier } from './core/DocumentClassifier.js';
import { HierarchyNavigator } from './core/HierarchyNavigator.js';
import { MetadataManager } from './core/MetadataManager.js';
import { DocumentScanner } from './processors/DocumentScanner.js';
import { GapAnalyzer } from './analysis/GapAnalyzer.js';
import { ContentValidator } from './validation/ContentValidator.js';
export class HierarchicalNotes {
    classifier;
    navigator;
    metadataManager;
    scanner;
    gapAnalyzer;
    validator;
    constructor() {
        this.classifier = new DocumentClassifier();
        this.navigator = new HierarchyNavigator();
        this.metadataManager = new MetadataManager();
        this.scanner = new DocumentScanner();
        this.gapAnalyzer = new GapAnalyzer();
        this.validator = new ContentValidator();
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
        // Add to all analyzers
        this.navigator.addDocuments(documents);
        this.gapAnalyzer.addDocuments(documents);
        this.validator.addDocuments(documents);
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
     * Clear all data
     */
    clear() {
        this.scanner.clearResults();
        this.gapAnalyzer.clear();
        this.validator.clear();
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
// Example usage function with Phase 2 capabilities
export function example() {
    console.log('🎯 Hierarchical Notes - Phase 2 Content Processing Complete!');
    console.log('✅ Phase 1: DocumentClassifier, HierarchyNavigator, MetadataManager');
    console.log('✅ Phase 2: DocumentScanner, GapAnalyzer, ContentValidator');
    console.log('');
    console.log('📋 Advanced Usage:');
    console.log('  const notes = new HierarchicalNotes();');
    console.log('  const analysis = await notes.analyzeDocumentationSystem("/path/to/docs");');
    console.log('  console.log(analysis.gaps.recommendations);');
    console.log('  console.log(analysis.validation.report);');
    console.log('');
    console.log('🎯 Next: Phase 3 - Smart Navigation & Discovery');
}
// Run example if this is the main module
if (import.meta.url === `file://${process.argv[1]}`) {
    example();
}
//# sourceMappingURL=index.js.map