/**
 * ObsidianIntegration - Phase 4: Integration & Automation
 * 
 * Provides seamless integration with Obsidian vaults:
 * - Automatic vault analysis and hierarchical classification
 * - Smart tagging based on document hierarchy levels
 * - Bi-directional sync with hierarchical documentation system
 * - Auto-generation of navigation templates
 * - Learning path suggestions based on vault content
 */

import { promises as fs } from 'fs';
import path from 'path';
import { DocumentClassifier } from '../core/DocumentClassifier.js';
import { HierarchicalSearch } from '../discovery/HierarchicalSearch.js';
import { SmartNavigator } from '../discovery/SmartNavigator.js';
import { DocGenerator } from '../discovery/DocGenerator.js';
import { 
  HierarchicalDocument, 
  DocumentLevel, 
  DocumentIntent,
  HierarchyMetadata 
} from '../types/HierarchicalDocument.js';

export interface ObsidianVaultConfig {
  vaultPath: string;
  autoTagging: boolean;
  generateTemplates: boolean;
  createNavigationNotes: boolean;
  excludePatterns?: string[];
  includePaths?: string[];
}

export interface VaultAnalysisResult {
  totalDocuments: number;
  hierarchyDistribution: Record<DocumentLevel, number>;
  gapAnalysis: {
    missingLevels: DocumentLevel[];
    underRepresentedTopics: string[];
    recommendedTemplates: string[];
  };
  suggestedImprovements: {
    taggingRecommendations: Array<{
      filePath: string;
      suggestedTags: string[];
      hierarchyLevel: DocumentLevel;
    }>;
    navigationEnhancements: Array<{
      type: 'hub' | 'index' | 'pathway';
      title: string;
      description: string;
      targetPath: string;
    }>;
  };
}

export interface ObsidianNote {
  filePath: string;
  fileName: string;
  frontmatter: Record<string, any>;
  content: string;
  tags: string[];
  links: string[];
  backlinks: string[];
  hierarchicalClassification?: {
    level: DocumentLevel;
    confidence: number;
    suggestedTags: string[];
  };
}

export class ObsidianIntegration {
  private classifier: DocumentClassifier;
  private search: HierarchicalSearch;
  private navigator: SmartNavigator;
  private generator: DocGenerator;
  private config: ObsidianVaultConfig;

  constructor(config: ObsidianVaultConfig) {
    this.config = config;
    this.classifier = new DocumentClassifier();
    this.search = new HierarchicalSearch();
    this.navigator = new SmartNavigator();
    this.generator = new DocGenerator();
  }

  /**
   * Analyze entire Obsidian vault and classify documents hierarchically
   */
  async analyzeVault(): Promise<VaultAnalysisResult> {
    console.log(`🔍 Analyzing Obsidian vault: ${this.config.vaultPath}`);
    
    const markdownFiles = await this.findMarkdownFiles();
    const processedNotes: ObsidianNote[] = [];
    const hierarchyDistribution: Record<DocumentLevel, number> = {
      strategic: 0,
      tactical: 0,
      operational: 0,
      reference: 0
    };

    // Process each markdown file
    for (const filePath of markdownFiles) {
      try {
        const note = await this.processObsidianNote(filePath);
        processedNotes.push(note);

        if (note.hierarchicalClassification) {
          hierarchyDistribution[note.hierarchicalClassification.level]++;
        }
      } catch (error) {
        console.warn(`⚠️ Could not process ${filePath}:`, error);
      }
    }

    // Perform gap analysis
    const gapAnalysis = this.performGapAnalysis(processedNotes, hierarchyDistribution);

    // Generate improvement suggestions
    const suggestedImprovements = await this.generateImprovementSuggestions(processedNotes);

    return {
      totalDocuments: processedNotes.length,
      hierarchyDistribution,
      gapAnalysis,
      suggestedImprovements
    };
  }

  /**
   * Process individual Obsidian note and extract metadata
   */
  async processObsidianNote(filePath: string): Promise<ObsidianNote> {
    const content = await fs.readFile(filePath, 'utf-8');
    const fileName = path.basename(filePath, '.md');
    
    // Parse frontmatter
    const frontmatter = this.parseFrontmatter(content);
    
    // Extract content without frontmatter
    const contentWithoutFrontmatter = this.stripFrontmatter(content);
    
    // Extract existing tags
    const tags = this.extractTags(content, frontmatter);
    
    // Extract wiki-style links
    const links = this.extractWikiLinks(content);
    
    // Classify hierarchically
    const hierarchicalDoc: HierarchicalDocument = {
      id: fileName,
      title: frontmatter.title || fileName,
      content: contentWithoutFrontmatter,
      level: 'reference', // Default, will be classified
      metadata: {
        tags,
        created: frontmatter.created || new Date().toISOString(),
        modified: frontmatter.modified || new Date().toISOString(),
        author: frontmatter.author || 'unknown'
      }
    };

    const classification = await this.classifier.classifyDocument(hierarchicalDoc);

    return {
      filePath,
      fileName,
      frontmatter,
      content,
      tags,
      links,
      backlinks: [], // Would need to scan vault for backlinks
      hierarchicalClassification: {
        level: classification.level,
        confidence: classification.confidence,
        suggestedTags: classification.suggestedTags || []
      }
    };
  }

  /**
   * Apply smart tagging to vault based on hierarchical classification
   */
  async applySmartTagging(dryRun: boolean = true): Promise<Array<{
    filePath: string;
    changes: string[];
    newContent?: string;
  }>> {
    if (!this.config.autoTagging) {
      console.log('🏷️ Auto-tagging is disabled in configuration');
      return [];
    }

    console.log(`🏷️ ${dryRun ? 'Simulating' : 'Applying'} smart tagging...`);
    
    const markdownFiles = await this.findMarkdownFiles();
    const changes: Array<{
      filePath: string;
      changes: string[];
      newContent?: string;
    }> = [];

    for (const filePath of markdownFiles) {
      try {
        const note = await this.processObsidianNote(filePath);
        
        if (!note.hierarchicalClassification) continue;

        const { level, suggestedTags } = note.hierarchicalClassification;
        
        // Determine tags to add
        const hierarchyTag = `hierarchy/${level}`;
        const newTags = [hierarchyTag, ...suggestedTags];
        const tagsToAdd = newTags.filter(tag => !note.tags.includes(tag));

        if (tagsToAdd.length === 0) continue;

        // Generate updated content
        const updatedContent = this.addTagsToNote(note.content, tagsToAdd);
        
        changes.push({
          filePath,
          changes: [
            `Added hierarchy level: ${level}`,
            `Added tags: ${tagsToAdd.join(', ')}`
          ],
          newContent: dryRun ? undefined : updatedContent
        });

        // Write changes if not dry run
        if (!dryRun) {
          await fs.writeFile(filePath, updatedContent, 'utf-8');
        }

      } catch (error) {
        console.warn(`⚠️ Could not process ${filePath} for tagging:`, error);
      }
    }

    return changes;
  }

  /**
   * Generate navigation templates and hub notes
   */
  async generateNavigationTemplates(): Promise<Array<{
    fileName: string;
    content: string;
    path: string;
  }>> {
    if (!this.config.generateTemplates) {
      console.log('📄 Template generation is disabled in configuration');
      return [];
    }

    console.log('📄 Generating navigation templates...');
    
    const analysis = await this.analyzeVault();
    const templates: Array<{
      fileName: string;
      content: string;
      path: string;
    }> = [];

    // Generate hierarchy index
    const hierarchyIndex = await this.generateHierarchyIndex(analysis);
    templates.push({
      fileName: '📊 Hierarchy Index.md',
      content: hierarchyIndex,
      path: path.join(this.config.vaultPath, '📊 Hierarchy Index.md')
    });

    // Generate level-specific hubs
    for (const level of ['strategic', 'tactical', 'operational', 'reference'] as DocumentLevel[]) {
      const hubContent = await this.generateLevelHub(level, analysis);
      templates.push({
        fileName: `📋 ${this.capitalize(level)} Hub.md`,
        content: hubContent,
        path: path.join(this.config.vaultPath, `📋 ${this.capitalize(level)} Hub.md`)
      });
    }

    // Generate learning pathways
    const pathwayContent = await this.generateLearningPathways(analysis);
    templates.push({
      fileName: '🗺️ Learning Pathways.md',
      content: pathwayContent,
      path: path.join(this.config.vaultPath, '🗺️ Learning Pathways.md')
    });

    // Write templates if enabled
    if (this.config.createNavigationNotes) {
      for (const template of templates) {
        await fs.writeFile(template.path, template.content, 'utf-8');
        console.log(`✅ Created: ${template.fileName}`);
      }
    }

    return templates;
  }

  /**
   * Sync with Brain memory system for learning and suggestions
   */
  async syncWithBrain(brainMemoryCallback?: (key: string, value: any) => Promise<void>): Promise<void> {
    console.log('🧠 Syncing vault analysis with Brain memory...');
    
    const analysis = await this.analyzeVault();
    
    if (brainMemoryCallback) {
      await brainMemoryCallback('obsidian_vault_analysis', {
        timestamp: new Date().toISOString(),
        vaultPath: this.config.vaultPath,
        analysis,
        lastSync: new Date().toISOString()
      });

      await brainMemoryCallback('hierarchical_patterns', {
        distribution: analysis.hierarchyDistribution,
        gapPatterns: analysis.gapAnalysis,
        learningOpportunities: analysis.suggestedImprovements
      });
    }
  }

  // Private helper methods

  private async findMarkdownFiles(): Promise<string[]> {
    const files: string[] = [];
    
    const scanDirectory = async (dir: string): Promise<void> => {
      try {
        const entries = await fs.readdir(dir, { withFileTypes: true });
        
        for (const entry of entries) {
          const fullPath = path.join(dir, entry.name);
          
          // Skip excluded patterns
          if (this.config.excludePatterns?.some(pattern => 
            fullPath.includes(pattern) || entry.name.includes(pattern)
          )) {
            continue;
          }

          if (entry.isDirectory()) {
            // Skip .obsidian directory and other hidden directories
            if (!entry.name.startsWith('.')) {
              await scanDirectory(fullPath);
            }
          } else if (entry.name.endsWith('.md')) {
            files.push(fullPath);
          }
        }
      } catch (error) {
        console.warn(`⚠️ Could not scan directory ${dir}:`, error);
      }
    };

    await scanDirectory(this.config.vaultPath);
    return files;
  }

  private parseFrontmatter(content: string): Record<string, any> {
    const frontmatterMatch = content.match(/^---\n([\s\S]*?)\n---/);
    if (!frontmatterMatch) return {};

    const frontmatterText = frontmatterMatch[1];
    const frontmatter: Record<string, any> = {};

    // Simple YAML parsing (for basic key-value pairs)
    for (const line of frontmatterText.split('\n')) {
      const colonIndex = line.indexOf(':');
      if (colonIndex > 0) {
        const key = line.slice(0, colonIndex).trim();
        const value = line.slice(colonIndex + 1).trim();
        
        // Handle arrays (tags)
        if (value.startsWith('[') && value.endsWith(']')) {
          frontmatter[key] = value.slice(1, -1).split(',').map(item => item.trim());
        } else {
          frontmatter[key] = value;
        }
      }
    }

    return frontmatter;
  }

  private stripFrontmatter(content: string): string {
    return content.replace(/^---\n[\s\S]*?\n---\n/, '');
  }

  private extractTags(content: string, frontmatter: Record<string, any>): string[] {
    const tags = new Set<string>();

    // Tags from frontmatter
    if (frontmatter.tags) {
      const fmTags = Array.isArray(frontmatter.tags) ? frontmatter.tags : [frontmatter.tags];
      fmTags.forEach(tag => tags.add(tag.replace(/^#/, '')));
    }

    // Inline tags (#tag)
    const inlineTags = content.match(/#[\w-]+/g) || [];
    inlineTags.forEach(tag => tags.add(tag.slice(1)));

    return Array.from(tags);
  }

  private extractWikiLinks(content: string): string[] {
    const linkMatches = content.match(/\[\[([^\]]+)\]\]/g) || [];
    return linkMatches.map(match => match.slice(2, -2));
  }

  private performGapAnalysis(
    notes: ObsidianNote[], 
    distribution: Record<DocumentLevel, number>
  ): VaultAnalysisResult['gapAnalysis'] {
    const missingLevels: DocumentLevel[] = [];
    const underRepresentedTopics: string[] = [];
    const recommendedTemplates: string[] = [];

    // Check for missing or underrepresented levels
    Object.entries(distribution).forEach(([level, count]) => {
      if (count === 0) {
        missingLevels.push(level as DocumentLevel);
        recommendedTemplates.push(`${this.capitalize(level)} template`);
      } else if (count < 3) { // Threshold for underrepresentation
        recommendedTemplates.push(`Additional ${level} documents`);
      }
    });

    // Analyze topic coverage (simplified)
    const allTags = notes.flatMap(note => note.tags);
    const tagCounts = allTags.reduce((acc, tag) => {
      acc[tag] = (acc[tag] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    // Topics with only 1-2 documents might need more coverage
    Object.entries(tagCounts).forEach(([tag, count]) => {
      if (count <= 2 && !tag.startsWith('hierarchy/')) {
        underRepresentedTopics.push(tag);
      }
    });

    return {
      missingLevels,
      underRepresentedTopics,
      recommendedTemplates
    };
  }

  private async generateImprovementSuggestions(
    notes: ObsidianNote[]
  ): Promise<VaultAnalysisResult['suggestedImprovements']> {
    const taggingRecommendations = notes
      .filter(note => note.hierarchicalClassification)
      .map(note => ({
        filePath: note.filePath,
        suggestedTags: note.hierarchicalClassification!.suggestedTags,
        hierarchyLevel: note.hierarchicalClassification!.level
      }));

    const navigationEnhancements = [
      {
        type: 'hub' as const,
        title: 'Knowledge Hub',
        description: 'Central navigation point for all hierarchical documentation',
        targetPath: 'Knowledge Hub.md'
      },
      {
        type: 'index' as const,
        title: 'Topic Index',
        description: 'Alphabetical index of all topics with hierarchy levels',
        targetPath: 'Topic Index.md'
      },
      {
        type: 'pathway' as const,
        title: 'Learning Pathways',
        description: 'Guided learning sequences from strategic to operational',
        targetPath: 'Learning Pathways.md'
      }
    ];

    return {
      taggingRecommendations,
      navigationEnhancements
    };
  }

  private addTagsToNote(content: string, tagsToAdd: string[]): string {
    const frontmatterMatch = content.match(/^(---\n[\s\S]*?\n---\n)/);
    
    if (frontmatterMatch) {
      // Has frontmatter - add tags there
      const frontmatter = frontmatterMatch[1];
      const rest = content.slice(frontmatter.length);
      
      // Simple approach: add tags at end of frontmatter
      const updatedFrontmatter = frontmatter.replace(
        /\n---\n$/,
        `\ntags: [${tagsToAdd.map(tag => `"${tag}"`).join(', ')}]\n---\n`
      );
      
      return updatedFrontmatter + rest;
    } else {
      // No frontmatter - add at beginning
      const frontmatter = `---\ntags: [${tagsToAdd.map(tag => `"${tag}"`).join(', ')}]\n---\n\n`;
      return frontmatter + content;
    }
  }

  private async generateHierarchyIndex(analysis: VaultAnalysisResult): Promise<string> {
    const { hierarchyDistribution, gapAnalysis } = analysis;
    
    return `# 📊 Hierarchy Index

*Auto-generated navigation for hierarchical documentation*

## 📈 Distribution Overview

| Level | Documents | Percentage |
|-------|-----------|------------|
| 🎯 Strategic | ${hierarchyDistribution.strategic} | ${((hierarchyDistribution.strategic / analysis.totalDocuments) * 100).toFixed(1)}% |
| 🎲 Tactical | ${hierarchyDistribution.tactical} | ${((hierarchyDistribution.tactical / analysis.totalDocuments) * 100).toFixed(1)}% |
| ⚙️ Operational | ${hierarchyDistribution.operational} | ${((hierarchyDistribution.operational / analysis.totalDocuments) * 100).toFixed(1)}% |
| 📚 Reference | ${hierarchyDistribution.reference} | ${((hierarchyDistribution.reference / analysis.totalDocuments) * 100).toFixed(1)}% |

## 🚀 Quick Navigation

- [[📋 Strategic Hub]] - High-level vision and strategy
- [[📋 Tactical Hub]] - Plans and approaches
- [[📋 Operational Hub]] - Implementation guides
- [[📋 Reference Hub]] - Detailed documentation

## 🔍 Analysis Insights

### Missing Levels
${gapAnalysis.missingLevels.length > 0 
  ? gapAnalysis.missingLevels.map(level => `- ⚠️ **${this.capitalize(level)}** - Consider creating documents at this level`).join('\n')
  : '✅ All hierarchy levels are represented'}

### Recommended Actions
${gapAnalysis.recommendedTemplates.map(template => `- 📝 ${template}`).join('\n')}

---
*Last updated: ${new Date().toISOString().split('T')[0]}*
*Generated by Hierarchical Notes System*`;
  }

  private async generateLevelHub(level: DocumentLevel, analysis: VaultAnalysisResult): Promise<string> {
    const emoji = {
      strategic: '🎯',
      tactical: '🎲', 
      operational: '⚙️',
      reference: '📚'
    }[level];

    const description = {
      strategic: 'High-level vision, goals, and strategic direction',
      tactical: 'Plans, approaches, and methodologies',
      operational: 'Step-by-step guides and implementation details',
      reference: 'Detailed documentation, specs, and reference materials'
    }[level];

    return `# ${emoji} ${this.capitalize(level)} Hub

*${description}*

## 📋 Documents at this Level

\`\`\`dataview
LIST
FROM #hierarchy/${level}
SORT file.name ASC
\`\`\`

## 🎯 Purpose & Focus

${this.getLevelPurpose(level)}

## 🔗 Related Levels

${level !== 'strategic' ? '⬆️ **Strategic**: [[📋 Strategic Hub]]' : ''}
${level !== 'tactical' ? '🔄 **Tactical**: [[📋 Tactical Hub]]' : ''}
${level !== 'operational' ? '⬇️ **Operational**: [[📋 Operational Hub]]' : ''}
${level !== 'reference' ? '📖 **Reference**: [[📋 Reference Hub]]' : ''}

## 📊 Statistics

- **Total documents**: ${analysis.hierarchyDistribution[level]}
- **Percentage of vault**: ${((analysis.hierarchyDistribution[level] / analysis.totalDocuments) * 100).toFixed(1)}%

---
*Auto-generated by Hierarchical Notes System*`;
  }

  private async generateLearningPathways(analysis: VaultAnalysisResult): Promise<string> {
    return `# 🗺️ Learning Pathways

*Guided sequences through hierarchical documentation*

## 🎯 Recommended Learning Flow

### 1. Start Strategic (🎯)
Begin with high-level understanding and context

\`\`\`dataview
LIST
FROM #hierarchy/strategic
LIMIT 5
\`\`\`

### 2. Move to Tactical (🎲)
Understand approaches and methodologies

\`\`\`dataview
LIST
FROM #hierarchy/tactical
LIMIT 5
\`\`\`

### 3. Implement Operationally (⚙️)
Follow step-by-step implementation guides

\`\`\`dataview
LIST
FROM #hierarchy/operational
LIMIT 5
\`\`\`

### 4. Reference as Needed (📚)
Dive into detailed documentation when required

\`\`\`dataview
LIST
FROM #hierarchy/reference
LIMIT 5
\`\`\`

## 🚀 Quick Start Paths

### New to the Topic
1. Read strategic overview
2. Identify relevant tactical approach
3. Follow operational guide
4. Reference details as needed

### Looking for Implementation
1. Check if strategic context is clear
2. Review tactical approach
3. Focus on operational guides
4. Use reference for specifics

### Need Quick Reference
1. Go directly to reference materials
2. Check operational context if needed
3. Understand tactical approach if unclear
4. Review strategic context for big picture

---
*Generated from ${analysis.totalDocuments} documents across all hierarchy levels*`;
  }

  private getLevelPurpose(level: DocumentLevel): string {
    const purposes = {
      strategic: `
**Strategic documents** provide the "why" and "what" of your knowledge base:
- Vision and long-term objectives
- High-level concepts and frameworks
- Decision rationale and trade-offs
- Organizational goals and priorities`,

      tactical: `
**Tactical documents** provide the "how" and "when":
- Methodologies and approaches
- Process flows and decision trees  
- Best practices and patterns
- Planning and coordination details`,

      operational: `
**Operational documents** provide step-by-step execution:
- Implementation guides and tutorials
- Procedures and checklists
- Configuration and setup instructions
- Troubleshooting and maintenance`,

      reference: `
**Reference documents** provide detailed specifications:
- API documentation and schemas
- Technical specifications
- Detailed examples and code samples
- Comprehensive feature lists and options`
    };

    return purposes[level];
  }

  private capitalize(str: string): string {
    return str.charAt(0).toUpperCase() + str.slice(1);
  }
}

export default ObsidianIntegration;
