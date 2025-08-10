/**
 * Core type definitions for hierarchical documentation system
 */
export type HierarchyLevel = 1 | 2 | 3 | 4;
export type DocumentType = 'overview' | 'implementation' | 'operational' | 'reference';
export type AudienceType = 'strategic' | 'tactical' | 'operational' | 'technical';
export interface DocumentMetadata {
    created: Date;
    modified: Date;
    type: string;
    status: 'active' | 'draft' | 'archived' | 'deprecated';
    priority: 'critical' | 'high' | 'medium' | 'low';
    category?: string;
    hierarchyLevel: HierarchyLevel;
    docType: DocumentType;
    audience: AudienceType;
    tags?: string[];
    keywords?: string[];
    estimatedReadTime?: number;
    version?: string;
}
export interface CrossReference {
    id: string;
    title: string;
    hierarchyLevel: HierarchyLevel;
    relationshipType: 'parent' | 'child' | 'sibling' | 'related' | 'prerequisite';
    description?: string;
}
export interface HierarchicalDocument {
    id: string;
    title: string;
    filePath: string;
    hierarchyLevel: HierarchyLevel;
    documentType: DocumentType;
    audience: AudienceType;
    parent?: string;
    children: string[];
    crossReferences: CrossReference[];
    metadata: DocumentMetadata;
    content: string;
    frontmatter: Record<string, any>;
    summary?: string;
    lastUpdated: Date;
    wordCount: number;
    complexity: ComplexityMetrics;
}
export interface ComplexityMetrics {
    readingLevel: number;
    technicalTermCount: number;
    codeBlockCount: number;
    linkCount: number;
    estimatedReadingTime: number;
    conceptualDepth: 'basic' | 'intermediate' | 'advanced' | 'expert';
}
export interface ValidationResult {
    isValid: boolean;
    errors: ValidationError[];
    warnings: ValidationWarning[];
    suggestions: ValidationSuggestion[];
}
export interface ValidationError {
    type: 'missing_metadata' | 'invalid_hierarchy' | 'broken_reference' | 'format_error';
    message: string;
    field?: string;
    severity: 'critical' | 'high' | 'medium' | 'low';
    fix?: string;
}
export interface ValidationWarning {
    type: 'outdated_content' | 'missing_reference' | 'inconsistent_style' | 'accessibility';
    message: string;
    suggestion: string;
}
export interface ValidationSuggestion {
    type: 'improvement' | 'optimization' | 'restructure' | 'addition';
    message: string;
    action: string;
    impact: 'high' | 'medium' | 'low';
}
export interface NavigationTree {
    root: NavigationNode;
    flatMap: Map<string, NavigationNode>;
    breadcrumbs: Map<string, string[]>;
}
export interface NavigationNode {
    id: string;
    title: string;
    hierarchyLevel: HierarchyLevel;
    parent?: NavigationNode;
    children: NavigationNode[];
    depth: number;
    path: string[];
    isRoot: boolean;
    isLeaf: boolean;
}
export interface Gap {
    type: 'missing_level' | 'orphaned_document' | 'broken_hierarchy' | 'incomplete_coverage';
    description: string;
    suggestedAction: string;
    priority: 'critical' | 'high' | 'medium' | 'low';
    affectedDocuments: string[];
    parentDocument?: string;
    suggestedTitle?: string;
    suggestedContent?: string;
}
export interface SearchResult {
    document: HierarchicalDocument;
    relevanceScore: number;
    matchedFields: string[];
    snippet?: string;
    hierarchyContext: NavigationNode[];
}
//# sourceMappingURL=HierarchicalDocument.d.ts.map