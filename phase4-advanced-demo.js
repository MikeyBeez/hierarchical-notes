#!/usr/bin/env node
/**
 * Phase 4 Advanced Demo - Integration & Automation Complete
 * Demonstrates all Phase 4 components working together:
 * - ObsidianIntegration ✅
 * - BrainIntegration 🆕
 * - MaintenanceEngine 🆕
 */

import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { promises as fs } from 'fs';

// Phase 4 Integration Components
import { ObsidianIntegration } from './dist/integration/ObsidianIntegration.js';
import { BrainIntegration } from './dist/integration/BrainIntegration.js';
import { MaintenanceEngine } from './dist/integration/MaintenanceEngine.js';

// Core Components
import { HierarchicalSearch } from './dist/discovery/HierarchicalSearch.js';
import { SmartNavigator } from './dist/discovery/SmartNavigator.js';
import { DocGenerator } from './dist/discovery/DocGenerator.js';
import { ContentValidator } from './dist/validation/ContentValidator.js';
import { GapAnalyzer } from './dist/analysis/GapAnalyzer.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

async function demonstratePhase4Advanced() {
  console.log('🚀 Phase 4 Advanced Demo - Complete Integration & Automation');
  console.log('=============================================================\n');

  try {
    // Setup demo environment
    const vaultPath = join(__dirname, 'demo-vault-advanced');
    await createAdvancedVault(vaultPath);

    // Initialize all components
    console.log('🔧 Initializing all Phase 4 components...');
    
    // Core components
    const search = new HierarchicalSearch();
    const navigator = new SmartNavigator();
    const generator = new DocGenerator();
    const validator = new ContentValidator();
    const gapAnalyzer = new GapAnalyzer();

    // Phase 4 integration components
    const obsidianIntegration = new ObsidianIntegration({
      vaultPath,
      autoTagging: true,
      generateTemplates: true,
      createNavigationNotes: true,
      excludePatterns: ['.obsidian', '.git']
    });

    // Mock Brain callbacks for demonstration
    const mockBrainMemory = new Map();
    const brainCallbacks = {
      store: async (key, value) => {
        mockBrainMemory.set(key, value);
        console.log(`  🧠 Brain stored: ${key}`);
      },
      query: async (query) => {
        const results = [];
        for (const [key, value] of mockBrainMemory.entries()) {
          if (key.includes(query)) {
            results.push(value);
          }
        }
        return results;
      }
    };

    const brainIntegration = new BrainIntegration(
      search,
      navigator,
      generator,
      brainCallbacks
    );

    const maintenanceEngine = new MaintenanceEngine(
      {
        schedules: {
          validation: 'daily',
          linkCheck: 'weekly',
          cleanup: 'weekly',
          optimization: 'daily'
        },
        autoFix: {
          brokenLinks: true,
          duplicateContent: true,
          missingMetadata: true,
          inconsistentTags: true,
          outdatedContent: false
        },
        thresholds: {
          linkCheckTimeout: 5000,
          duplicateThreshold: 0.8,
          outdatedThreshold: 30,
          performanceThreshold: 100
        },
        notifications: {
          logLevel: 'info'
        },
        paths: {
          documentsRoot: vaultPath,
          backupLocation: join(vaultPath, '.backups'),
          logLocation: join(vaultPath, '.logs'),
          reportLocation: join(vaultPath, '.reports')
        }
      },
      validator,
      gapAnalyzer,
      search,
      obsidianIntegration
    );

    console.log('✅ All components initialized\n');

    // === DEMONSTRATION SEQUENCE ===

    // 1. ObsidianIntegration: Vault Analysis
    console.log('📊 1. OBSIDIAN INTEGRATION - Vault Analysis');
    console.log('==========================================');
    const vaultAnalysis = await obsidianIntegration.analyzeVault();
    console.log(`📈 Analyzed ${vaultAnalysis.totalDocuments} documents`);
    console.log('📋 Hierarchy distribution:');
    Object.entries(vaultAnalysis.hierarchyDistribution).forEach(([level, count]) => {
      console.log(`  ${level}: ${count} documents`);
    });
    console.log();

    // 2. BrainIntegration: User Session & Learning
    console.log('🧠 2. BRAIN INTEGRATION - Learning & Memory');
    console.log('==========================================');
    
    // Start user session
    const sessionId = await brainIntegration.startSession('demo_user', {
      intent: 'learning',
      topic: 'hierarchical_documentation'
    });
    console.log(`🎯 Started learning session: ${sessionId}`);

    // Simulate user interactions
    await simulateUserInteractions(brainIntegration, vaultAnalysis);

    // Get personalized recommendations
    const recommendations = await brainIntegration.getPersonalizedRecommendations(
      undefined, 'learn', 3
    );
    console.log(`💡 Generated ${recommendations.length} personalized recommendations`);
    recommendations.forEach(rec => {
      console.log(`  📌 ${rec.title} (confidence: ${(rec.confidence * 100).toFixed(1)}%)`);
    });

    // Analyze behavior patterns
    const insights = await brainIntegration.analyzeBehaviorPatterns();
    console.log(`🔍 Generated ${insights.length} behavioral insights`);
    console.log();

    // 3. MaintenanceEngine: Health Check & Automation
    console.log('🔧 3. MAINTENANCE ENGINE - Health & Automation');
    console.log('=============================================');
    
    // Initialize maintenance engine
    await maintenanceEngine.initialize();
    
    // Run comprehensive health check
    const healthReport = await maintenanceEngine.runHealthCheck();
    console.log('📋 Health Check Results:');
    console.log(`  Total issues: ${healthReport.summary.totalIssues}`);
    console.log(`  Critical issues: ${healthReport.summary.criticalIssues}`);
    console.log(`  Auto-fixed: ${healthReport.summary.autoFixedIssues}`);
    console.log(`  Quality score: ${healthReport.trends.qualityScore}/100`);
    
    if (healthReport.recommendations.length > 0) {
      console.log('  Top recommendations:');
      healthReport.recommendations.slice(0, 2).forEach(rec => {
        console.log(`    🎯 ${rec.recommendation}`);
      });
    }
    console.log();

    // 4. Integration Showcase: All Systems Working Together
    console.log('🌟 4. COMPLETE INTEGRATION - All Systems Combined');
    console.log('===============================================');
    
    // Generate navigation templates with Brain insights
    console.log('📄 Generating intelligent navigation templates...');
    const templates = await obsidianIntegration.generateNavigationTemplates();
    console.log(`✅ Created ${templates.length} intelligent templates`);
    
    // Sync all data with Brain memory
    console.log('🧠 Syncing all systems with Brain memory...');
    await obsidianIntegration.syncWithBrain(brainCallbacks.store);
    const brainSyncResults = await brainIntegration.syncWithBrain();
    console.log(`💾 Brain sync: stored ${brainSyncResults.stored}, loaded ${brainSyncResults.loaded}`);
    
    // Get system status overview
    const maintenanceStatus = maintenanceEngine.getStatus();
    const learningProgress = brainIntegration.getLearningProgress();
    
    console.log('📊 System Status Overview:');
    console.log(`  📈 Learning progress: ${(learningProgress?.overallProgress * 100 || 0).toFixed(1)}%`);
    console.log(`  ⚡ Performance trend: ${maintenanceStatus.performanceTrend}`);
    console.log(`  🎯 Quality score: ${maintenanceStatus.qualityScore}/100`);
    console.log(`  📚 Brain memories: ${mockBrainMemory.size} entries`);
    console.log();

    // 5. Smart Automation Features
    console.log('🤖 5. SMART AUTOMATION - Intelligent Features');
    console.log('===========================================');
    
    // Demonstrate smart tagging
    const smartTagging = await obsidianIntegration.applySmartTagging(true);
    console.log(`🏷️ Smart tagging would update ${smartTagging.length} documents`);
    
    // Show adaptive recommendations
    console.log('🧭 Adaptive navigation suggestions:');
    const navSuggestions = navigator.getNavigationSuggestions(undefined, 3);
    navSuggestions.forEach(suggestion => {
      console.log(`  📍 ${suggestion.title}: ${suggestion.reasoning}`);
    });
    
    console.log();

    // === FINAL RESULTS ===
    console.log('🎉 PHASE 4 COMPLETE - RESULTS SUMMARY');
    console.log('====================================');
    console.log('✅ ObsidianIntegration: Vault analysis, smart tagging, template generation');
    console.log('✅ BrainIntegration: User learning, behavior analysis, personalized recommendations');
    console.log('✅ MaintenanceEngine: Health monitoring, automated fixes, quality assurance');
    console.log('✅ Complete Integration: All systems working together seamlessly');
    console.log();
    
    console.log('🚀 PHASE 4 CAPABILITIES:');
    console.log('  🔍 Intelligent vault analysis and hierarchical classification');
    console.log('  🧠 Memory-based learning with user behavior adaptation');
    console.log('  🔧 Automated maintenance with health monitoring');
    console.log('  📊 Real-time quality metrics and performance tracking');
    console.log('  🎯 Personalized recommendations and adaptive navigation');
    console.log('  🤖 Smart automation with continuous improvement');
    console.log();
    
    console.log('🎯 NEXT: Phase 4 Final Components');
    console.log('  4. CollaborationEngine - Team features and real-time sync');
    console.log('  5. PluginEcosystem - Extensibility and custom integrations');
    console.log();
    
    console.log('💫 The hierarchical documentation system is now INTELLIGENT, AUTOMATED, and INTEGRATED!');
    
    // End session
    const sessionResults = await brainIntegration.endSession();
    console.log(`📝 Session ended: ${Math.round(sessionResults.sessionDuration / 1000)}s, ${sessionResults.memoriesRecorded} memories`);
    
    // Stop maintenance engine
    maintenanceEngine.stop();
    
  } catch (error) {
    console.error('❌ Demo failed:', error.message);
    console.error('Stack:', error.stack);
  }
}

async function createAdvancedVault(vaultPath) {
  // Create comprehensive demo vault with more realistic content
  await fs.mkdir(vaultPath, { recursive: true });
  await fs.mkdir(join(vaultPath, '01-Strategy'), { recursive: true });
  await fs.mkdir(join(vaultPath, '02-Planning'), { recursive: true });
  await fs.mkdir(join(vaultPath, '03-Implementation'), { recursive: true });
  await fs.mkdir(join(vaultPath, '04-Reference'), { recursive: true });

  const documents = [
    // Strategic Level
    {
      path: '01-Strategy/Vision and Mission.md',
      content: `---
title: Vision and Mission 2025
tags: [strategy, vision, mission]
created: 2025-01-15
modified: 2025-08-10
---

# Vision and Mission 2025

## Our Vision
To revolutionize knowledge management through intelligent, hierarchical documentation systems.

## Mission Statement
We create AI-powered documentation tools that eliminate information silos and enable intelligent navigation.

## Strategic Objectives
1. **User-Centric Design**: Everything built around user needs
2. **Intelligent Automation**: AI handles routine tasks
3. **Seamless Integration**: Works with existing tools
4. **Continuous Learning**: System improves over time`
    },
    
    // Planning Level
    {
      path: '02-Planning/Development Roadmap.md',
      content: `---
title: Development Roadmap
tags: [planning, roadmap, milestones]
parent: "Vision and Mission"
---

# Development Roadmap

## Phase 1: Foundation ✅
- Document classification system
- Hierarchy navigation core
- Metadata management

## Phase 4: Integration & Automation 🚧
- Obsidian vault integration
- Brain memory system
- Automated maintenance
- Collaboration features`
    },
    
    // Implementation Level
    {
      path: '03-Implementation/Setup Guide.md',
      content: `---
title: Setup Guide
tags: [implementation, setup, guide]
---

# Setup Guide

## Prerequisites
- Node.js 18+
- TypeScript 5+
- Modern browser

## Quick Start
\`\`\`bash
npm install hierarchical-notes
npm run build
\`\`\`

## Configuration
Basic configuration for getting started with all Phase 4 features.`
    },
    
    // Reference Level
    {
      path: '04-Reference/API Documentation.md',
      content: `---
title: API Documentation
tags: [reference, api, documentation]
---

# API Documentation

## Core Classes

### ObsidianIntegration
- \`analyzeVault()\` - Comprehensive vault analysis
- \`applySmartTagging()\` - Apply hierarchical tags
- \`generateNavigationTemplates()\` - Create navigation aids

### BrainIntegration  
- \`startSession()\` - Start user session
- \`recordMemory()\` - Record interactions
- \`getPersonalizedRecommendations()\` - Get adaptive suggestions

### MaintenanceEngine
- \`runHealthCheck()\` - System health analysis
- \`getStatus()\` - Current system status`
    }
  ];

  // Write all documents
  for (const doc of documents) {
    const fullPath = join(vaultPath, doc.path);
    await fs.mkdir(dirname(fullPath), { recursive: true });
    await fs.writeFile(fullPath, doc.content, 'utf-8');
  }

  console.log(`✅ Created advanced demo vault with ${documents.length} documents`);
}

async function simulateUserInteractions(brainIntegration, vaultAnalysis) {
  console.log('🎭 Simulating user learning interactions...');
  
  // Simulate document access
  const mockDoc = {
    id: 'vision_mission',
    title: 'Vision and Mission 2025',
    level: 'strategic',
    content: 'Strategic document content...'
  };
  
  await brainIntegration.recordDocumentAccess(mockDoc, 'learn', 180, 4);
  console.log('  📖 Recorded document access: Vision and Mission (3min, satisfied)');
  
  // Simulate search behavior
  await brainIntegration.recordSearch(
    'implementation guide',
    [{ id: 'setup_guide', title: 'Setup Guide' }],
    { id: 'setup_guide', title: 'Setup Guide' },
    5
  );
  console.log('  🔍 Recorded successful search: "implementation guide"');
  
  // Simulate navigation
  const fromDoc = { id: 'strategy', level: 'strategic', title: 'Strategy' };
  const toDoc = { id: 'implementation', level: 'operational', title: 'Implementation' };
  await brainIntegration.recordNavigation(fromDoc, toDoc, 'suggestion');
  console.log('  🧭 Recorded navigation: Strategic → Operational (via suggestion)');
  
  console.log('  ✅ User interaction simulation complete');
}

// Run the advanced demo
demonstratePhase4Advanced().catch(console.error);
