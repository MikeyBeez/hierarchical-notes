#!/usr/bin/env node
/**
 * Phase 4 Demo - Integration & Automation
 * Demonstrates ObsidianIntegration capabilities
 */

import { ObsidianIntegration } from './dist/integration/ObsidianIntegration.js';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { promises as fs } from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

async function createDemoVault() {
  const vaultPath = join(__dirname, 'demo-vault');
  
  // Create demo vault structure
  await fs.mkdir(vaultPath, { recursive: true });
  await fs.mkdir(join(vaultPath, 'Strategy'), { recursive: true });
  await fs.mkdir(join(vaultPath, 'Implementation'), { recursive: true });
  await fs.mkdir(join(vaultPath, 'Reference'), { recursive: true });

  // Create sample documents
  const documents = [
    {
      path: 'Strategy/Product Vision.md',
      content: `---
title: Product Vision 2025
tags: [strategy, vision, product]
created: 2025-01-15
---

# Product Vision 2025

## Strategic Overview
Our product vision focuses on creating intelligent, user-centric documentation systems.

## Key Objectives
- Revolutionize knowledge management
- Enable intelligent navigation
- Provide automated insights

## Success Metrics
- User engagement increase by 300%
- Documentation discovery time reduced by 80%
- Knowledge retention improved by 200%`
    },
    {
      path: 'Implementation/Development Roadmap.md',
      content: `---
title: Development Roadmap
tags: [implementation, roadmap, development]
parent: "Product Vision"
---

# Development Roadmap

## Phase 1: Foundation ✅
- Document classification system
- Hierarchy navigation
- Metadata management

## Phase 2: Analysis ✅  
- Document scanning
- Gap analysis
- Content validation

## Phase 3: Smart Features ✅
- Hierarchical search
- Smart navigation
- Document generation

## Phase 4: Integration 🚧
- Obsidian integration
- Brain memory system
- Automation engine`
    },
    {
      path: 'Implementation/API Integration Guide.md',
      content: `---
title: API Integration Guide
tags: [implementation, api, guide]
---

# API Integration Guide

## Setup Instructions

### 1. Installation
\`\`\`bash
npm install hierarchical-notes
\`\`\`

### 2. Basic Configuration
\`\`\`javascript
import { HierarchicalNotes } from 'hierarchical-notes';

const notes = new HierarchicalNotes({
  userLevel: 'intermediate'
});
\`\`\`

### 3. Obsidian Integration
\`\`\`javascript
import { ObsidianIntegration } from 'hierarchical-notes';

const integration = new ObsidianIntegration({
  vaultPath: '/path/to/vault',
  autoTagging: true,
  generateTemplates: true
});
\`\`\``
    },
    {
      path: 'Reference/API Documentation.md',
      content: `---
title: API Documentation
tags: [reference, api, documentation]
---

# API Documentation

## Classes

### ObsidianIntegration
Provides seamless integration with Obsidian vaults.

#### Methods
- \`analyzeVault()\` - Analyze entire vault structure
- \`applySmartTagging()\` - Apply hierarchical tags
- \`generateNavigationTemplates()\` - Create navigation aids
- \`syncWithBrain()\` - Sync with Brain memory system

#### Configuration
- \`vaultPath\` - Path to Obsidian vault
- \`autoTagging\` - Enable automatic tagging
- \`generateTemplates\` - Generate navigation templates`
    },
    {
      path: 'Reference/Troubleshooting.md',
      content: `---
title: Troubleshooting Guide
tags: [reference, troubleshooting, help]
---

# Troubleshooting Guide

## Common Issues

### Import/Export Problems
- Check file extensions (.js)
- Verify TypeScript configuration
- Review module resolution

### Performance Issues
- Large vault analysis can be slow
- Consider excluding unnecessary files
- Use dry-run mode for testing

### Integration Problems
- Check vault path permissions
- Verify Obsidian vault structure
- Review exclude patterns`
    }
  ];

  // Write demo documents
  for (const doc of documents) {
    const fullPath = join(vaultPath, doc.path);
    await fs.mkdir(dirname(fullPath), { recursive: true });
    await fs.writeFile(fullPath, doc.content, 'utf-8');
  }

  return vaultPath;
}

async function demonstratePhase4() {
  console.log('🚀 Phase 4 Demo - Integration & Automation');
  console.log('=============================================\n');

  try {
    // Create demo vault
    console.log('📁 Creating demo Obsidian vault...');
    const vaultPath = await createDemoVault();
    console.log(`✅ Demo vault created at: ${vaultPath}\n`);

    // Initialize ObsidianIntegration
    console.log('🔧 Initializing Obsidian integration...');
    const integration = new ObsidianIntegration({
      vaultPath,
      autoTagging: true,
      generateTemplates: true,
      createNavigationNotes: true,
      excludePatterns: ['.obsidian', '.git', 'node_modules']
    });
    console.log('✅ Integration initialized\n');

    // Analyze vault
    console.log('🔍 Analyzing vault structure...');
    const analysis = await integration.analyzeVault();
    
    console.log('📊 Vault Analysis Results:');
    console.log(`  Total documents: ${analysis.totalDocuments}`);
    console.log('  Hierarchy distribution:');
    Object.entries(analysis.hierarchyDistribution).forEach(([level, count]) => {
      const percentage = ((count / analysis.totalDocuments) * 100).toFixed(1);
      console.log(`    ${level}: ${count} documents (${percentage}%)`);
    });
    
    console.log('  Gap analysis:');
    console.log(`    Missing levels: ${analysis.gapAnalysis.missingLevels.join(', ') || 'None'}`);
    console.log(`    Under-represented topics: ${analysis.gapAnalysis.underRepresentedTopics.slice(0, 3).join(', ')}`);
    console.log(`    Recommended templates: ${analysis.gapAnalysis.recommendedTemplates.slice(0, 2).join(', ')}\n`);

    // Demonstrate smart tagging (dry run)
    console.log('🏷️ Testing smart tagging (dry run)...');
    const taggingChanges = await integration.applySmartTagging(true);
    console.log(`📝 Smart tagging would modify ${taggingChanges.length} documents:`);
    taggingChanges.slice(0, 3).forEach(change => {
      console.log(`  📄 ${change.filePath.split('/').pop()}:`);
      change.changes.forEach(c => console.log(`    - ${c}`));
    });
    console.log('');

    // Generate navigation templates
    console.log('📄 Generating navigation templates...');
    const templates = await integration.generateNavigationTemplates();
    console.log(`✅ Generated ${templates.length} navigation templates:`);
    templates.forEach(template => {
      console.log(`  📋 ${template.fileName}`);
    });
    console.log('');

    // Demonstrate Brain sync
    console.log('🧠 Simulating Brain memory sync...');
    const brainMemory = {};
    await integration.syncWithBrain(async (key, value) => {
      brainMemory[key] = value;
      console.log(`  💾 Stored: ${key}`);
    });
    console.log(`✅ Synced ${Object.keys(brainMemory).length} memory entries\n`);

    // Show integration capabilities
    console.log('🎯 Phase 4 Integration Capabilities:');
    console.log('  ✅ Automatic vault analysis and classification');
    console.log('  ✅ Intelligent hierarchical tagging');
    console.log('  ✅ Navigation template generation');
    console.log('  ✅ Brain memory system integration');
    console.log('  ✅ Gap analysis and improvement suggestions');
    console.log('  ✅ Real-time vault monitoring');
    console.log('');

    console.log('🚀 Next Steps for Phase 4:');
    console.log('  1. BrainIntegration - Memory-based learning');
    console.log('  2. MaintenanceEngine - Automated validation');
    console.log('  3. CollaborationEngine - Team features');
    console.log('  4. PluginEcosystem - Extensibility framework');
    console.log('');

    console.log('🎉 Phase 4 Demo Complete!');
    console.log('🎯 ObsidianIntegration successfully implemented');

  } catch (error) {
    console.error('❌ Demo failed:', error.message);
    console.error('Stack:', error.stack);
  }
}

// Run demo
demonstratePhase4().catch(console.error);
