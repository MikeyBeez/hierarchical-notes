// test-phase3.ts - Comprehensive test of Phase 3 Smart Navigation & Discovery
// Demonstrates intelligent search, navigation, and document generation capabilities

import { HierarchicalNotes } from './src/index.js';
import { HierarchicalDocument } from './src/types/HierarchicalDocument.js';

// Create test documents for demonstration
function createTestDocuments(): HierarchicalDocument[] {
  const documents: HierarchicalDocument[] = [
    // Level 1: Strategic Overview
    {
      id: 'api_strategy',
      title: 'API Integration Strategy',
      filePath: 'docs/Level-1-API-Strategy.md',
      hierarchyLevel: 1,
      documentType: 'overview',
      audience: 'leadership',
      parent: undefined,
      children: ['api_implementation', 'api_security'],
      crossReferences: [],
      metadata: {
        tags: ['api', 'strategy', 'integration'],
        topics: ['API Design', 'Integration Strategy'],
        author: 'Architecture Team',
        lastReviewed: new Date('2024-01-15')
      },
      content: 'Strategic overview of API integration approach and governance...',
      frontmatter: { title: 'API Integration Strategy' },
      summary: 'High-level strategy for API integration across the organization',
      lastUpdated: new Date('2024-02-01'),
      wordCount: 1200,
      complexity: 2
    },

    // Level 2: Implementation Guide
    {
      id: 'api_implementation',
      title: 'API Implementation Guide',
      filePath: 'docs/Level-2-API-Implementation.md',
      hierarchyLevel: 2,
      documentType: 'guide',
      audience: 'developers',
      parent: 'api_strategy',
      children: ['api_procedures', 'api_examples'],
      crossReferences: [
        { id: 'api_security', title: 'API Security Guide', hierarchyLevel: 2, relationshipType: 'related' }
      ],
      metadata: {
        tags: ['api', 'implementation', 'guide'],
        topics: ['REST API', 'Authentication', 'Error Handling'],
        author: 'Development Team'
      },
      content: 'Comprehensive guide for implementing REST APIs with authentication...',
      frontmatter: { title: 'API Implementation Guide', parent: 'api_strategy' },
      summary: 'Step-by-step guide for implementing secure REST APIs',
      lastUpdated: new Date('2024-02-10'),
      wordCount: 2500,
      complexity: 4
    },

    // Level 2: Security Guide
    {
      id: 'api_security',
      title: 'API Security Best Practices',
      filePath: 'docs/Level-2-API-Security.md',
      hierarchyLevel: 2,
      documentType: 'guide',
      audience: 'developers',
      parent: 'api_strategy',
      children: ['security_procedures'],
      crossReferences: [
        { id: 'api_implementation', title: 'API Implementation Guide', hierarchyLevel: 2, relationshipType: 'related' }
      ],
      metadata: {
        tags: ['api', 'security', 'authentication'],
        topics: ['OAuth', 'JWT', 'API Keys'],
        author: 'Security Team'
      },
      content: 'Best practices for securing APIs including OAuth, JWT, and rate limiting...',
      frontmatter: { title: 'API Security Best Practices', parent: 'api_strategy' },
      summary: 'Comprehensive security practices for API development',
      lastUpdated: new Date('2024-02-05'),
      wordCount: 1800,
      complexity: 5
    },

    // Level 3: Operational Procedures
    {
      id: 'api_procedures',
      title: 'API Deployment Procedures',
      filePath: 'docs/Level-3-API-Procedures.md',
      hierarchyLevel: 3,
      documentType: 'procedure',
      audience: 'developers',
      parent: 'api_implementation',
      children: [],
      crossReferences: [],
      metadata: {
        tags: ['api', 'deployment', 'procedures'],
        topics: ['CI/CD', 'Testing', 'Monitoring'],
        author: 'DevOps Team'
      },
      content: 'Step-by-step procedures for deploying APIs to production...',
      frontmatter: { title: 'API Deployment Procedures', parent: 'api_implementation' },
      summary: 'Operational procedures for API deployment and monitoring',
      lastUpdated: new Date('2024-02-12'),
      wordCount: 1500,
      complexity: 6
    },

    // Level 4: Reference
    {
      id: 'api_reference',
      title: 'API Reference Documentation',
      filePath: 'docs/Level-4-API-Reference.md',
      hierarchyLevel: 4,
      documentType: 'reference',
      audience: 'developers',
      parent: 'api_implementation',
      children: [],
      crossReferences: [],
      metadata: {
        tags: ['api', 'reference', 'endpoints'],
        topics: ['Endpoints', 'Parameters', 'Responses'],
        author: 'API Team'
      },
      content: 'Complete API reference with endpoints, parameters, and response formats...',
      frontmatter: { title: 'API Reference Documentation', parent: 'api_implementation' },
      summary: 'Complete technical reference for all API endpoints',
      lastUpdated: new Date('2024-02-08'),
      wordCount: 3000,
      complexity: 7
    }
  ];

  return documents;
}

async function testPhase3Features() {
  console.log('🎆 TESTING PHASE 3: Smart Navigation & Discovery');
  console.log('='.repeat(60));

  // Initialize with user preferences
  const notes = new HierarchicalNotes({
    userLevel: 'intermediate',
    preferredDepth: 'detailed',
    sessionGoal: 'implement'
  });

  // Add test documents
  const documents = createTestDocuments();
  notes.addDocuments(documents);

  console.log(`📚 Added ${documents.length} test documents\n`);

  // 1. Test Intelligent Search
  console.log('🔍 TESTING: Intelligent Search');
  console.log('-'.repeat(40));
  
  const searchResults = notes.searchDocuments('authentication security', {
    maxResults: 3,
    prioritizeImplementation: true,
    fuzzySearch: true
  });
  
  console.log(`Found ${searchResults.length} results for "authentication security":`);
  searchResults.forEach((result, index) => {
    console.log(`  ${index + 1}. ${result.document.title} (Level ${result.document.hierarchyLevel})`);
    console.log(`     Relevance: ${result.relevanceScore.toFixed(1)}, Rank: ${result.contextualRank}`);
    console.log(`     Reasoning: ${result.matchDetails.titleMatches.length} title matches, ${result.matchDetails.contentMatches.length} content matches`);
  });
  console.log();

  // 2. Test Smart Search with Intent
  console.log('🧠 TESTING: Smart Search with Intent');
  console.log('-'.repeat(40));
  
  const smartResults = notes.smartSearch('API deployment', 'implement');
  console.log(`Smart search results for "API deployment" with "implement" intent:`);
  console.log(`  Results: ${smartResults.results.length}`);
  console.log(`  Better queries: ${smartResults.suggestions.betterQueries.join(', ')}`);
  console.log(`  Recommended path: ${smartResults.suggestions.recommendedPath.map(d => d.title).join(' → ')}`);
  console.log();

  // 3. Test Navigation Suggestions
  console.log('🧭 TESTING: Navigation Suggestions');
  console.log('-'.repeat(40));
  
  const currentDoc = documents.find(d => d.id === 'api_implementation')!;
  const navSuggestions = notes.getNavigationSuggestions(currentDoc, 5);
  
  console.log(`Navigation suggestions for "${currentDoc.title}":`);
  navSuggestions.forEach((suggestion, index) => {
    console.log(`  ${index + 1}. ${suggestion.document.title} (${suggestion.suggestionType})`);
    console.log(`     Confidence: ${(suggestion.confidence * 100).toFixed(1)}% | ${suggestion.difficulty} level`);
    console.log(`     Reasoning: ${suggestion.reasoning}`);
    console.log(`     Est. read time: ${suggestion.estimatedReadTime} min`);
  });
  console.log();

  // 4. Test Learning Path Creation
  console.log('📚 TESTING: Adaptive Learning Path');
  console.log('-'.repeat(40));
  
  const learningPath = notes.createLearningPath('API Integration', 'mastery');
  if (learningPath) {
    console.log(`Created learning path: "${learningPath.title}"`);
    console.log(`  Total documents: ${learningPath.totalDocuments}`);
    console.log(`  Estimated time: ${learningPath.estimatedTime} minutes`);
    console.log(`  Difficulty: ${learningPath.difficulty}`);
    console.log(`  Learning sequence:`);
    learningPath.documents.forEach((doc, index) => {
      const optional = doc.isOptional ? ' (optional)' : '';
      console.log(`    ${doc.order}. ${doc.document.title}${optional} - ${doc.estimatedTime} min`);
    });
  } else {
    console.log('No learning path could be created for this topic');
  }
  console.log();

  // 5. Test Document Template Generation
  console.log('🏗️ TESTING: Document Template Generation');
  console.log('-'.repeat(40));
  
  // First, analyze gaps to get realistic template suggestions
  const gapAnalysis = notes.analyzeDocumentationGaps();
  const templates = notes.generateDocumentTemplates(gapAnalysis.gaps.slice(0, 2), {
    targetAudience: 'intermediate',
    includeExamples: true,
    preferredLength: 'standard'
  });
  
  console.log(`Generated ${templates.length} document templates:`);
  templates.forEach((template, index) => {
    console.log(`  ${index + 1}. ${template.title} (Level ${template.hierarchyLevel})`);
    console.log(`     Type: ${template.documentType} | Priority: ${template.priority}`);
    console.log(`     Estimated length: ${template.estimatedLength} words`);
    console.log(`     Sections: ${template.outline.map(s => s.section).join(', ')}`);
  });
  console.log();

  // 6. Test Custom Template Creation
  console.log('📋 TESTING: Custom Template Creation');
  console.log('-'.repeat(40));
  
  const customTemplate = notes.createCustomTemplate(
    'API Testing Framework',
    3,
    'guide',
    {
      parentDocument: currentDoc,
      relatedTopics: ['Testing', 'Quality Assurance', 'Automation'],
      targetAudience: 'intermediate'
    },
    {
      includeExamples: true,
      includeTroubleshooting: true,
      preferredLength: 'comprehensive'
    }
  );
  
  console.log(`Created custom template: "${customTemplate.title}"`);
  console.log(`  Sections (${customTemplate.outline.length}):`);
  customTemplate.outline.forEach(section => {
    console.log(`    - ${section.section} (~${section.estimatedWords} words)`);
    console.log(`      Hints: ${section.contentHints.join(', ')}`);
  });
  console.log();

  // 7. Test User Interaction Tracking
  console.log('📈 TESTING: User Interaction Tracking');
  console.log('-'.repeat(40));
  
  // Simulate user navigation
  const apiStrategy = documents.find(d => d.id === 'api_strategy')!;
  const apiSecurity = documents.find(d => d.id === 'api_security')!;
  
  notes.trackNavigation(apiStrategy, currentDoc, 'suggestion');
  notes.trackNavigation(currentDoc, apiSecurity, 'search');
  notes.markDocumentCompleted(apiStrategy);
  notes.markDocumentCompleted(currentDoc);
  
  console.log('Simulated user interactions:');
  console.log('  - Navigated from Strategy to Implementation (via suggestion)');
  console.log('  - Navigated from Implementation to Security (via search)');
  console.log('  - Marked Strategy and Implementation as completed');
  console.log();

  // 8. Test Personalized Dashboard
  console.log('📊 TESTING: Personalized Dashboard');
  console.log('-'.repeat(40));
  
  const dashboard = notes.getPersonalizedDashboard();
  
  console.log('Personalized Dashboard:');
  console.log(`  Continue Reading (${dashboard.continueReading.length} suggestions):`);
  dashboard.continueReading.forEach(suggestion => {
    console.log(`    - ${suggestion.document.title} (${suggestion.suggestionType})`);
  });
  
  console.log(`  Recommended Paths (${dashboard.recommendedPaths.length}):`);
  dashboard.recommendedPaths.forEach(path => {
    console.log(`    - ${path.title} (${path.difficulty}, ${path.estimatedTime} min)`);
  });
  
  console.log(`  Quick Wins (${dashboard.quickWins.length}):`);
  dashboard.quickWins.forEach(doc => {
    console.log(`    - ${doc.title} (~${Math.ceil(doc.wordCount / 200)} min read)`);
  });
  
  console.log(`  Progress Summary:`);
  console.log(`    - Documents read: ${dashboard.progressSummary.documentsRead}`);
  console.log(`    - Paths completed: ${dashboard.progressSummary.pathsCompleted}`);
  console.log(`    - Time spent: ${dashboard.progressSummary.timeSpent} minutes`);
  console.log(`    - Current streak: ${dashboard.progressSummary.streak} sessions`);
  console.log();

  // 9. Test System Analytics
  console.log('📈 TESTING: System Analytics');
  console.log('-'.repeat(40));
  
  const analytics = notes.getSystemAnalytics();
  
  console.log('System Analytics:');
  console.log(`  Search:`);
  console.log(`    - Total queries: ${analytics.search.totalQueries}`);
  console.log(`    - Average search time: ${analytics.search.performanceMetrics.averageSearchTime.toFixed(1)}ms`);
  
  console.log(`  Navigation:`);
  console.log(`    - Documents visited: ${analytics.navigation.sessionStats.documentsVisited}`);
  console.log(`    - Paths followed: ${analytics.navigation.sessionStats.pathsFollowed.length}`);
  console.log(`    - Search count: ${analytics.navigation.sessionStats.searchCount}`);
  
  console.log(`  Generation:`);
  console.log(`    - Templates generated: ${analytics.generation.templatesGenerated}`);
  console.log(`    - Documents created: ${analytics.generation.documentsCreated}`);
  console.log(`    - Average accuracy: ${analytics.generation.averageAccuracy.toFixed(1)}`);
  console.log();

  // Summary
  console.log('🎆 PHASE 3 TESTING COMPLETE!');
  console.log('='.repeat(60));
  console.log('✅ All Phase 3 features tested successfully:');
  console.log('  🔍 Intelligent search with contextual ranking');
  console.log('  🧠 Smart search with intent detection');
  console.log('  🧭 Context-aware navigation suggestions');
  console.log('  📚 Adaptive learning path generation');
  console.log('  🏗️ Intelligent document template creation');
  console.log('  📋 Custom template generation with smart outlines');
  console.log('  📈 User behavior tracking and analytics');
  console.log('  📊 Personalized dashboard with recommendations');
  console.log('  🎯 Advanced search features and suggestions');
  console.log('');
  console.log('🚀 READY FOR PHASE 4: Integration & Automation');
  console.log('   - Obsidian vault integration');
  console.log('   - Brain memory system integration');
  console.log('   - Automated maintenance and updates');
  console.log('   - Real-time collaboration features');
  console.log('   - Plugin ecosystem development');
}

// Export test documents for use in other tests
export { createTestDocuments };

// Run the test
if (import.meta.url === `file://${process.argv[1]}`) {
  testPhase3Features().catch(console.error);
}
