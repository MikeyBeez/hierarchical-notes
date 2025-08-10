import { DocumentClassifier } from '../../core/DocumentClassifier.js';
import { HierarchyNavigator } from '../../core/HierarchyNavigator.js';
import { MetadataManager } from '../../core/MetadataManager.js';
import { HierarchicalDocument, HierarchyLevel } from '../../types/HierarchicalDocument.js';

describe('DocumentClassifier', () => {
  let classifier: DocumentClassifier;

  beforeEach(() => {
    classifier = new DocumentClassifier();
  });

  describe('classifyHierarchyLevel', () => {
    it('should classify Level 1 strategic documents', () => {
      const content = `
        # Master Architecture Index
        This is a strategic overview of the system architecture.
        High-level system design and you are here for navigation.
      `;
      
      const level = classifier.classifyHierarchyLevel(content);
      expect(level).toBe(1);
    });

    it('should classify Level 2 implementation documents', () => {
      const content = `
        # Implementation Guide
        This guide shows how to implement the hierarchical system.
        Follow these steps and workflows for best practices.
      `;
      
      const level = classifier.classifyHierarchyLevel(content);
      expect(level).toBe(2);
    });

    it('should classify Level 3 operational documents', () => {
      const content = `
        # Tool Usage Documentation
        This document explains specific tool usage and operational details.
        Use these commands and functions for day-to-day operations.
      `;
      
      const level = classifier.classifyHierarchyLevel(content);
      expect(level).toBe(3);
    });
  });

  describe('classifyDocumentType', () => {
    it('should classify overview documents', () => {
      const type = classifier.classifyDocumentType(
        'This is a system overview with architecture details.',
        'System Architecture Overview'
      );
      expect(type).toBe('overview');
    });

    it('should classify implementation documents', () => {
      const type = classifier.classifyDocumentType(
        'This implementation guide shows how to build the system.',
        'Implementation Guide'
      );
      expect(type).toBe('implementation');
    });
  });

  describe('analyzeComplexity', () => {
    it('should analyze basic content complexity', () => {
      const content = 'This is simple content with basic words.';
      const complexity = classifier.analyzeComplexity(content);
      
      expect(complexity.conceptualDepth).toBe('basic');
      expect(complexity.technicalTermCount).toBe(0);
      expect(complexity.codeBlockCount).toBe(0);
    });

    it('should detect technical content', () => {
      const content = `
        Use the \`DocumentClassifier\` API with these parameters.
        \`\`\`typescript
        const classifier = new DocumentClassifier();
        \`\`\`
        The HTTP/REST endpoint requires authentication.
      `;
      
      const complexity = classifier.analyzeComplexity(content);
      
      expect(complexity.technicalTermCount).toBeGreaterThan(0);
      expect(complexity.codeBlockCount).toBe(1);
      expect(complexity.conceptualDepth).not.toBe('basic');
    });
  });
});

describe('MetadataManager', () => {
  let manager: MetadataManager;

  beforeEach(() => {
    manager = new MetadataManager();
  });

  describe('parseFrontmatter', () => {
    it('should parse valid frontmatter', () => {
      const content = `---
hierarchy_level: 1
doc_type: overview
audience: strategic
tags: [test, example]
---

# Test Document
This is the content.`;

      const { frontmatter, contentWithoutFrontmatter } = manager.parseFrontmatter(content);
      
      expect(frontmatter.hierarchy_level).toBe(1);
      expect(frontmatter.doc_type).toBe('overview');
      expect(frontmatter.audience).toBe('strategic');
      expect(frontmatter.tags).toEqual(['test', 'example']);
      expect(contentWithoutFrontmatter.trim()).toStart('# Test Document');
    });

    it('should handle content without frontmatter', () => {
      const content = '# Simple Document\nThis has no frontmatter.';
      const { frontmatter, contentWithoutFrontmatter } = manager.parseFrontmatter(content);
      
      expect(frontmatter).toEqual({});
      expect(contentWithoutFrontmatter).toBe(content);
    });
  });

  describe('extractMetadata', () => {
    it('should extract metadata with defaults', () => {
      const content = `---
hierarchy_level: 2
status: active
---
# Test Content`;

      const metadata = manager.extractMetadata(content, '/test/path.md');
      
      expect(metadata.hierarchyLevel).toBe(2);
      expect(metadata.status).toBe('active');
      expect(metadata.docType).toBe('operational'); // default
      expect(metadata.created).toBeInstanceOf(Date);
      expect(metadata.modified).toBeInstanceOf(Date);
    });
  });

  describe('validateMetadata', () => {
    it('should validate correct metadata', () => {
      const metadata = {
        created: new Date(),
        modified: new Date(),
        type: 'document',
        status: 'active' as const,
        priority: 'medium' as const,
        hierarchyLevel: 1 as HierarchyLevel,
        docType: 'overview' as const,
        audience: 'strategic' as const
      };

      const result = manager.validateMetadata(metadata);
      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should detect invalid status', () => {
      const metadata = {
        created: new Date(),
        modified: new Date(),
        type: 'document',
        status: 'invalid' as any,
        priority: 'medium' as const,
        hierarchyLevel: 1 as HierarchyLevel,
        docType: 'overview' as const,
        audience: 'strategic' as const
      };

      const result = manager.validateMetadata(metadata);
      expect(result.isValid).toBe(false);
      expect(result.errors.length).toBeGreaterThan(0);
    });
  });
});

describe('HierarchyNavigator', () => {
  let navigator: HierarchyNavigator;
  let mockDocuments: HierarchicalDocument[];

  beforeEach(() => {
    navigator = new HierarchyNavigator();
    
    // Create mock hierarchical documents
    mockDocuments = [
      {
        id: 'root',
        title: 'System Overview',
        filePath: '/root.md',
        hierarchyLevel: 1,
        documentType: 'overview',
        audience: 'strategic',
        parent: undefined,
        children: ['implementation', 'details'],
        crossReferences: [],
        metadata: {
          created: new Date(),
          modified: new Date(),
          type: 'document',
          status: 'active',
          priority: 'high',
          hierarchyLevel: 1,
          docType: 'overview',
          audience: 'strategic'
        },
        content: 'System overview content',
        frontmatter: {},
        lastUpdated: new Date(),
        wordCount: 100,
        complexity: {
          readingLevel: 8,
          technicalTermCount: 5,
          codeBlockCount: 0,
          linkCount: 2,
          estimatedReadingTime: 1,
          conceptualDepth: 'basic'
        }
      },
      {
        id: 'implementation',
        title: 'Implementation Guide',
        filePath: '/implementation.md',
        hierarchyLevel: 2,
        documentType: 'implementation',
        audience: 'tactical',
        parent: 'root',
        children: ['tool1', 'tool2'],
        crossReferences: [],
        metadata: {
          created: new Date(),
          modified: new Date(),
          type: 'document',
          status: 'active',
          priority: 'medium',
          hierarchyLevel: 2,
          docType: 'implementation',
          audience: 'tactical'
        },
        content: 'Implementation guide content',
        frontmatter: {},
        lastUpdated: new Date(),
        wordCount: 200,
        complexity: {
          readingLevel: 10,
          technicalTermCount: 10,
          codeBlockCount: 2,
          linkCount: 3,
          estimatedReadingTime: 2,
          conceptualDepth: 'intermediate'
        }
      },
      {
        id: 'tool1',
        title: 'Tool 1 Usage',
        filePath: '/tool1.md',
        hierarchyLevel: 3,
        documentType: 'operational',
        audience: 'operational',
        parent: 'implementation',
        children: [],
        crossReferences: [{ id: 'tool2', title: 'Tool 2', hierarchyLevel: 3, relationshipType: 'related' }],
        metadata: {
          created: new Date(),
          modified: new Date(),
          type: 'document',
          status: 'active',
          priority: 'medium',
          hierarchyLevel: 3,
          docType: 'operational',
          audience: 'operational'
        },
        content: 'Tool 1 usage instructions',
        frontmatter: {},
        lastUpdated: new Date(),
        wordCount: 150,
        complexity: {
          readingLevel: 12,
          technicalTermCount: 15,
          codeBlockCount: 3,
          linkCount: 1,
          estimatedReadingTime: 1,
          conceptualDepth: 'advanced'
        }
      }
    ];

    navigator.addDocuments(mockDocuments);
  });

  describe('buildNavigationTree', () => {
    it('should build a navigation tree from hierarchical documents', () => {
      const tree = navigator.buildNavigationTree();
      
      expect(tree.root.id).toBe('root');
      expect(tree.root.hierarchyLevel).toBe(1);
      expect(tree.root.children).toHaveLength(1); // implementation
      expect(tree.flatMap.size).toBe(3);
    });
  });

  describe('findChildren', () => {
    it('should find direct children of a document', () => {
      const children = navigator.findChildren('root');
      
      expect(children).toHaveLength(1);
      expect(children[0].id).toBe('implementation');
    });

    it('should return empty array for leaf documents', () => {
      const children = navigator.findChildren('tool1');
      expect(children).toHaveLength(0);
    });
  });

  describe('findAncestors', () => {
    it('should find all ancestors of a document', () => {
      const ancestors = navigator.findAncestors('tool1');
      
      expect(ancestors).toHaveLength(2);
      expect(ancestors[0].id).toBe('root');
      expect(ancestors[1].id).toBe('implementation');
    });

    it('should return empty array for root documents', () => {
      const ancestors = navigator.findAncestors('root');
      expect(ancestors).toHaveLength(0);
    });
  });

  describe('findReadingPath', () => {
    it('should suggest optimal reading path', () => {
      const path = navigator.findReadingPath('tool1');
      
      expect(path.length).toBeGreaterThan(1);
      expect(path[0].hierarchyLevel).toBe(1); // Should start with overview
      expect(path[path.length - 1].id).toBe('tool1'); // Should end with target
    });
  });

  describe('validateHierarchy', () => {
    it('should validate correct hierarchy structure', () => {
      const validation = navigator.validateHierarchy();
      expect(validation.isValid).toBe(true);
      expect(validation.issues).toHaveLength(0);
    });
  });

  describe('getNavigationStats', () => {
    it('should provide navigation statistics', () => {
      const stats = navigator.getNavigationStats();
      
      expect(stats.totalDocuments).toBe(3);
      expect(stats.documentsByLevel[1]).toBe(1);
      expect(stats.documentsByLevel[2]).toBe(1);
      expect(stats.documentsByLevel[3]).toBe(1);
      expect(stats.orphanedDocuments).toBe(0);
    });
  });
});
