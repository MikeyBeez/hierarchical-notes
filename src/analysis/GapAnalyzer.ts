import { 
  HierarchicalDocument, 
  Gap, 
  HierarchyLevel, 
  DocumentType,
  AudienceType 
} from '../types/HierarchicalDocument.js';

/**
 * GapAnalyzer identifies missing documentation levels, orphaned documents,
 * and gaps in hierarchical coverage to ensure complete documentation structure.
 */
export class GapAnalyzer {
  private documents: Map<string, HierarchicalDocument> = new Map();

  /**
   * Add documents for analysis
   */
  public addDocuments(documents: HierarchicalDocument[]): void {
    for (const doc of documents) {
      this.documents.set(doc.id, doc);
    }
  }

  /**
   * Clear all documents
   */
  public clear(): void {
    this.documents.clear();
  }

  /**
   * Perform comprehensive gap analysis
   */
  public analyzeGaps(): {
    gaps: Gap[];
    orphanedDocuments: HierarchicalDocument[];
    missingLevels: { topic: string; missingLevel: HierarchyLevel; suggestedTitle: string }[];
    brokenReferences: { document: HierarchicalDocument; brokenRefs: string[] }[];
    recommendations: string[];
  } {
    console.log(`🔍 Analyzing gaps in ${this.documents.size} documents...`);

    const gaps: Gap[] = [];
    const orphanedDocuments = this.findOrphanedDocuments();
    const missingLevels = this.findMissingLevels();
    const brokenReferences = this.findBrokenReferences();
    const recommendations = this.generateRecommendations();

    // Convert findings to Gap objects
    for (const orphan of orphanedDocuments) {
      gaps.push({
        type: 'orphaned_document',
        description: `Document "${orphan.title}" (Level ${orphan.hierarchyLevel}) has no parent`,
        suggestedAction: `Add parent reference or create parent document`,
        priority: orphan.hierarchyLevel === 1 ? 'low' : 'high',
        affectedDocuments: [orphan.id],
        suggestedTitle: this.suggestParentTitle(orphan)
      });
    }

    for (const missing of missingLevels) {
      gaps.push({
        type: 'missing_level',
        description: `Missing Level ${missing.missingLevel} document for topic "${missing.topic}"`,
        suggestedAction: `Create ${this.getLevelName(missing.missingLevel)} document`,
        priority: missing.missingLevel === 1 ? 'critical' : 'medium',
        affectedDocuments: [],
        suggestedTitle: missing.suggestedTitle
      });
    }

    for (const broken of brokenReferences) {
      gaps.push({
        type: 'broken_hierarchy',
        description: `Document "${broken.document.title}" has broken references: ${broken.brokenRefs.join(', ')}`,
        suggestedAction: `Fix or remove broken references`,
        priority: 'medium',
        affectedDocuments: [broken.document.id]
      });
    }

    console.log(`✅ Gap analysis complete: Found ${gaps.length} gaps`);

    return {
      gaps,
      orphanedDocuments,
      missingLevels,
      brokenReferences,
      recommendations
    };
  }

  /**
   * Find documents that don't have proper parent relationships
   */
  public findOrphanedDocuments(): HierarchicalDocument[] {
    const orphaned: HierarchicalDocument[] = [];

    for (const [id, doc] of this.documents) {
      // Level 1 documents should not have parents
      if (doc.hierarchyLevel === 1) {
        if (doc.parent) {
          // Level 1 document with a parent is suspicious
          console.warn(`⚠️ Level 1 document "${doc.title}" has parent: ${doc.parent}`);
        }
        continue;
      }

      // Higher level documents should have parents
      if (!doc.parent) {
        // Check if any other document claims this as a child
        const hasReferenceParent = Array.from(this.documents.values())
          .some(parentDoc => parentDoc.children.includes(id));
        
        if (!hasReferenceParent) {
          orphaned.push(doc);
        }
      } else {
        // Check if parent exists
        const parent = this.documents.get(doc.parent);
        if (!parent) {
          orphaned.push(doc);
        }
      }
    }

    return orphaned.sort((a, b) => a.hierarchyLevel - b.hierarchyLevel);
  }

  /**
   * Find missing hierarchy levels for topics
   */
  public findMissingLevels(): Array<{
    topic: string;
    missingLevel: HierarchyLevel;
    suggestedTitle: string;
  }> {
    const topicHierarchies = this.groupDocumentsByTopic();
    const missingLevels: Array<{
      topic: string;
      missingLevel: HierarchyLevel;
      suggestedTitle: string;
    }> = [];

    for (const [topic, documents] of topicHierarchies) {
      const existingLevels = new Set(documents.map(doc => doc.hierarchyLevel));
      const documentsByLevel = this.groupBy(documents, doc => doc.hierarchyLevel);

      // Check for missing levels in the sequence
      const allLevels: HierarchyLevel[] = [1, 2, 3, 4];
      const maxLevel = Math.max(...existingLevels);
      
      for (const level of allLevels) {
        if (level <= maxLevel && !existingLevels.has(level)) {
          missingLevels.push({
            topic,
            missingLevel: level,
            suggestedTitle: this.suggestTitleForLevel(topic, level)
          });
        }
      }

      // Check for gaps that skip levels (e.g., Level 1 and Level 3 but no Level 2)
      if (existingLevels.has(1) && existingLevels.has(3) && !existingLevels.has(2)) {
        missingLevels.push({
          topic,
          missingLevel: 2,
          suggestedTitle: this.suggestTitleForLevel(topic, 2)
        });
      }

      // Recommend Level 1 if there are multiple higher-level documents but no overview
      if (!existingLevels.has(1) && (existingLevels.has(2) || existingLevels.has(3))) {
        const level2or3Docs = documents.filter(doc => doc.hierarchyLevel === 2 || doc.hierarchyLevel === 3);
        if (level2or3Docs.length >= 2) {
          missingLevels.push({
            topic,
            missingLevel: 1,
            suggestedTitle: `${topic} - Overview`
          });
        }
      }
    }

    return missingLevels.sort((a, b) => a.missingLevel - b.missingLevel);
  }

  /**
   * Find broken references between documents
   */
  public findBrokenReferences(): Array<{
    document: HierarchicalDocument;
    brokenRefs: string[];
  }> {
    const brokenReferences: Array<{
      document: HierarchicalDocument;
      brokenRefs: string[];
    }> = [];

    for (const [id, doc] of this.documents) {
      const broken: string[] = [];

      // Check parent reference
      if (doc.parent && !this.documents.has(doc.parent)) {
        broken.push(`parent:${doc.parent}`);
      }

      // Check children references
      for (const childId of doc.children) {
        if (!this.documents.has(childId)) {
          broken.push(`child:${childId}`);
        }
      }

      // Check cross-references
      for (const ref of doc.crossReferences) {
        if (!this.documents.has(ref.id)) {
          broken.push(`crossref:${ref.id}`);
        }
      }

      if (broken.length > 0) {
        brokenReferences.push({
          document: doc,
          brokenRefs: broken
        });
      }
    }

    return brokenReferences;
  }

  /**
   * Analyze coverage completeness for topics
   */
  public analyzeCoverage(): {
    topicCoverage: Array<{
      topic: string;
      coverage: number;
      missingLevels: HierarchyLevel[];
      recommendations: string[];
    }>;
    overallCoverage: number;
  } {
    const topicHierarchies = this.groupDocumentsByTopic();
    const topicCoverage: Array<{
      topic: string;
      coverage: number;
      missingLevels: HierarchyLevel[];
      recommendations: string[];
    }> = [];

    let totalPossibleLevels = 0;
    let totalExistingLevels = 0;

    for (const [topic, documents] of topicHierarchies) {
      const existingLevels = new Set(documents.map(doc => doc.hierarchyLevel));
      const missingLevels: HierarchyLevel[] = [];
      const recommendations: string[] = [];

      // Check each level
      const allLevels: HierarchyLevel[] = [1, 2, 3, 4];
      for (const level of allLevels) {
        if (!existingLevels.has(level)) {
          missingLevels.push(level);
        }
      }

      // Calculate coverage (0-1)
      const coverage = existingLevels.size / 4;

      // Generate recommendations
      if (!existingLevels.has(1)) {
        recommendations.push('Create strategic overview document');
      }
      if (!existingLevels.has(2) && (existingLevels.has(3) || existingLevels.has(4))) {
        recommendations.push('Create implementation guide');
      }
      if (existingLevels.has(1) && existingLevels.has(2) && !existingLevels.has(3)) {
        recommendations.push('Add operational documentation');
      }

      topicCoverage.push({
        topic,
        coverage,
        missingLevels,
        recommendations
      });

      totalPossibleLevels += 4;
      totalExistingLevels += existingLevels.size;
    }

    const overallCoverage = totalPossibleLevels > 0 ? totalExistingLevels / totalPossibleLevels : 0;

    return {
      topicCoverage: topicCoverage.sort((a, b) => a.coverage - b.coverage),
      overallCoverage
    };
  }

  /**
   * Generate improvement recommendations
   */
  public generateRecommendations(): string[] {
    const recommendations: string[] = [];
    const docs = Array.from(this.documents.values());

    // Analyze distribution
    const levelCounts = { 1: 0, 2: 0, 3: 0, 4: 0 };
    for (const doc of docs) {
      levelCounts[doc.hierarchyLevel]++;
    }

    // Check for missing strategic overview
    if (levelCounts[1] === 0 && docs.length > 3) {
      recommendations.push('Create a Level 1 strategic overview document to provide system-wide context');
    }

    // Check for missing implementation guides
    if (levelCounts[2] === 0 && levelCounts[3] > 5) {
      recommendations.push('Create Level 2 implementation guides to bridge strategic overview and operational details');
    }

    // Check for imbalanced hierarchy
    if (levelCounts[1] > 0 && levelCounts[2] === 0 && levelCounts[3] > levelCounts[1] * 3) {
      recommendations.push('Add Level 2 tactical documents to create better hierarchy balance');
    }

    // Check for orphaned high-level documents
    const orphaned = this.findOrphanedDocuments();
    if (orphaned.length > 0) {
      recommendations.push(`Fix ${orphaned.length} orphaned documents by establishing parent relationships`);
    }

    // Check for broken references
    const broken = this.findBrokenReferences();
    if (broken.length > 0) {
      recommendations.push(`Resolve ${broken.length} documents with broken references`);
    }

    // Check for documentation without cross-references
    const isolatedDocs = docs.filter(doc => 
      doc.crossReferences.length === 0 && 
      doc.children.length === 0 && 
      !doc.parent
    );
    if (isolatedDocs.length > docs.length * 0.3) {
      recommendations.push('Improve document interconnectivity by adding cross-references and parent-child relationships');
    }

    return recommendations;
  }

  /**
   * Suggest missing document templates
   */
  public suggestMissingDocuments(): Array<{
    suggestedTitle: string;
    hierarchyLevel: HierarchyLevel;
    documentType: DocumentType;
    audience: AudienceType;
    purpose: string;
    suggestedContent: string;
  }> {
    const suggestions: Array<{
      suggestedTitle: string;
      hierarchyLevel: HierarchyLevel;
      documentType: DocumentType;
      audience: AudienceType;
      purpose: string;
      suggestedContent: string;
    }> = [];

    const missingLevels = this.findMissingLevels();
    
    for (const missing of missingLevels) {
      const level = missing.missingLevel;
      suggestions.push({
        suggestedTitle: missing.suggestedTitle,
        hierarchyLevel: level,
        documentType: this.getDocumentTypeForLevel(level),
        audience: this.getAudienceForLevel(level),
        purpose: this.getPurposeForLevel(level),
        suggestedContent: this.generateTemplateContent(missing.suggestedTitle, level)
      });
    }

    return suggestions;
  }

  /**
   * Group documents by topic/category
   */
  private groupDocumentsByTopic(): Map<string, HierarchicalDocument[]> {
    const topicGroups = new Map<string, HierarchicalDocument[]>();

    for (const doc of this.documents.values()) {
      // Try to extract topic from various sources
      let topic = doc.metadata.category || 
                 this.extractTopicFromTitle(doc.title) ||
                 this.extractTopicFromPath(doc.filePath) ||
                 'General';

      if (!topicGroups.has(topic)) {
        topicGroups.set(topic, []);
      }
      topicGroups.get(topic)!.push(doc);
    }

    return topicGroups;
  }

  /**
   * Extract topic from document title
   */
  private extractTopicFromTitle(title: string): string | null {
    // Look for common topic patterns
    const topicPatterns = [
      /^(.+?)\s*[-:]\s*(Overview|Guide|Documentation|Reference)/i,
      /^(.+?)\s+(System|Architecture|Framework)/i,
      /^(.+?)\s+(Tool|Component|Service)/i
    ];

    for (const pattern of topicPatterns) {
      const match = title.match(pattern);
      if (match) {
        return match[1].trim();
      }
    }

    // Fallback: use first significant word
    const words = title.split(/\s+/).filter(w => w.length > 3);
    return words.length > 0 ? words[0] : null;
  }

  /**
   * Extract topic from file path
   */
  private extractTopicFromPath(filePath: string): string | null {
    const pathParts = filePath.split('/').filter(part => part.length > 0);
    
    // Look for meaningful directory names
    for (const part of pathParts) {
      if (part !== 'docs' && part !== 'documentation' && !part.includes('.')) {
        return part.replace(/[-_]/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
      }
    }

    return null;
  }

  /**
   * Group items by a key function
   */
  private groupBy<T, K>(items: T[], keyFn: (item: T) => K): Map<K, T[]> {
    const groups = new Map<K, T[]>();
    for (const item of items) {
      const key = keyFn(item);
      if (!groups.has(key)) {
        groups.set(key, []);
      }
      groups.get(key)!.push(item);
    }
    return groups;
  }

  /**
   * Suggest title for a missing level
   */
  private suggestTitleForLevel(topic: string, level: HierarchyLevel): string {
    const levelTemplates = {
      1: `${topic} - Overview`,
      2: `${topic} - Implementation Guide`,
      3: `${topic} - Usage Documentation`,
      4: `${topic} - Reference Manual`
    };

    return levelTemplates[level] || `${topic} - Level ${level} Documentation`;
  }

  /**
   * Suggest parent title for orphaned document
   */
  private suggestParentTitle(doc: HierarchicalDocument): string {
    const topic = doc.metadata.category || this.extractTopicFromTitle(doc.title) || 'System';
    const parentLevel = (doc.hierarchyLevel - 1) as HierarchyLevel;
    
    if (parentLevel >= 1) {
      return this.suggestTitleForLevel(topic, parentLevel);
    }
    
    return `${topic} - Overview`;
  }

  /**
   * Get level name for messaging
   */
  private getLevelName(level: HierarchyLevel): string {
    const names = {
      1: 'Strategic Overview',
      2: 'Implementation Guide',
      3: 'Operational Documentation',
      4: 'Reference Material'
    };
    return names[level];
  }

  /**
   * Get document type for hierarchy level
   */
  private getDocumentTypeForLevel(level: HierarchyLevel): DocumentType {
    const types: Record<HierarchyLevel, DocumentType> = {
      1: 'overview',
      2: 'implementation',
      3: 'operational',
      4: 'reference'
    };
    return types[level];
  }

  /**
   * Get audience for hierarchy level
   */
  private getAudienceForLevel(level: HierarchyLevel): AudienceType {
    const audiences: Record<HierarchyLevel, AudienceType> = {
      1: 'strategic',
      2: 'tactical',
      3: 'operational',
      4: 'technical'
    };
    return audiences[level];
  }

  /**
   * Get purpose description for level
   */
  private getPurposeForLevel(level: HierarchyLevel): string {
    const purposes = {
      1: 'Provide strategic overview and system understanding',
      2: 'Guide implementation and tactical execution',
      3: 'Document operational procedures and usage',
      4: 'Serve as detailed reference and troubleshooting guide'
    };
    return purposes[level];
  }

  /**
   * Generate template content for missing document
   */
  private generateTemplateContent(title: string, level: HierarchyLevel): string {
    const templates = {
      1: `---
hierarchy_level: 1
doc_type: overview
audience: strategic
status: draft
---

# ${title}

## Strategic Overview

This document provides a high-level overview of [TOPIC]. 

## System Architecture

[Describe the overall system design and key components]

## Key Concepts

[Define important concepts and terminology]

## Related Documentation

- [[Level 2 Implementation Guide]]
- [[Level 3 Operational Documentation]]

## Navigation

This is a Level 1 strategic document. For implementation details, see the Level 2 guides.
`,
      2: `---
hierarchy_level: 2
doc_type: implementation
audience: tactical
status: draft
---

# ${title}

## Implementation Overview

This guide explains how to implement [TOPIC].

## Prerequisites

[List what readers need before starting]

## Step-by-Step Process

### Phase 1: [Phase Name]
[Implementation steps]

### Phase 2: [Phase Name]
[Implementation steps]

## Best Practices

[Key recommendations and gotchas]

## Related Documentation

- [[Level 1 Overview]] - Strategic context
- [[Level 3 Usage]] - Operational details
`,
      3: `---
hierarchy_level: 3
doc_type: operational
audience: operational
status: draft
---

# ${title}

## Usage Instructions

This document explains how to use [TOPIC] for day-to-day operations.

## Common Tasks

### Task 1: [Task Name]
[Step-by-step instructions]

### Task 2: [Task Name]
[Step-by-step instructions]

## Configuration

[Configuration options and settings]

## Troubleshooting

[Common issues and solutions]

## Related Documentation

- [[Level 2 Implementation]] - Setup and configuration
- [[Level 4 Reference]] - Detailed parameters
`,
      4: `---
hierarchy_level: 4
doc_type: reference
audience: technical
status: draft
---

# ${title}

## Reference Documentation

Complete technical reference for [TOPIC].

## API Reference

[Function/method documentation]

## Parameters

[Detailed parameter specifications]

## Examples

[Code examples and usage patterns]

## Error Codes

[Error handling and troubleshooting]

## Related Documentation

- [[Level 3 Usage]] - Operational procedures
- [[Level 2 Implementation]] - Setup guide
`
    };

    return templates[level] || `# ${title}\n\n[Content to be added]`;
  }
}
