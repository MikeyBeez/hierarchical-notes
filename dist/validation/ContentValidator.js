/**
 * ContentValidator ensures documents meet hierarchical documentation standards
 * and maintain consistency across the entire documentation system.
 */
export class ContentValidator {
    documents = new Map();
    // Validation rules configuration
    LEVEL_REQUIREMENTS = {
        1: {
            minWordCount: 300,
            maxWordCount: 2000,
            requiredSections: ['overview', 'navigation'],
            forbiddenSections: ['examples', 'parameters'],
            maxComplexity: 'intermediate'
        },
        2: {
            minWordCount: 500,
            maxWordCount: 5000,
            requiredSections: ['implementation', 'steps'],
            recommendedSections: ['prerequisites', 'best practices'],
            maxComplexity: 'advanced'
        },
        3: {
            minWordCount: 200,
            maxWordCount: 3000,
            requiredSections: ['usage'],
            recommendedSections: ['examples', 'troubleshooting'],
            maxComplexity: 'expert'
        },
        4: {
            minWordCount: 100,
            maxWordCount: 10000,
            requiredSections: ['reference'],
            recommendedSections: ['parameters', 'examples', 'api'],
            maxComplexity: 'expert'
        }
    };
    /**
     * Add documents for validation
     */
    addDocuments(documents) {
        for (const doc of documents) {
            this.documents.set(doc.id, doc);
        }
    }
    /**
     * Validate a single document
     */
    validateDocument(document) {
        const errors = [];
        const warnings = [];
        const suggestions = [];
        // Validate metadata
        const metadataValidation = this.validateMetadata(document);
        errors.push(...metadataValidation.errors);
        warnings.push(...metadataValidation.warnings);
        suggestions.push(...metadataValidation.suggestions);
        // Validate hierarchy level requirements
        const hierarchyValidation = this.validateHierarchyRequirements(document);
        errors.push(...hierarchyValidation.errors);
        warnings.push(...hierarchyValidation.warnings);
        suggestions.push(...hierarchyValidation.suggestions);
        // Validate content structure
        const contentValidation = this.validateContentStructure(document);
        errors.push(...contentValidation.errors);
        warnings.push(...contentValidation.warnings);
        suggestions.push(...contentValidation.suggestions);
        // Validate relationships
        const relationshipValidation = this.validateRelationships(document);
        errors.push(...relationshipValidation.errors);
        warnings.push(...relationshipValidation.warnings);
        suggestions.push(...relationshipValidation.suggestions);
        // Validate accessibility
        const accessibilityValidation = this.validateAccessibility(document);
        warnings.push(...accessibilityValidation.warnings);
        suggestions.push(...accessibilityValidation.suggestions);
        return {
            isValid: errors.length === 0,
            errors,
            warnings,
            suggestions
        };
    }
    /**
     * Validate all documents in the system
     */
    validateAllDocuments() {
        const results = new Map();
        let totalErrors = 0;
        let totalWarnings = 0;
        const issueCount = new Map();
        for (const [id, doc] of this.documents) {
            const result = this.validateDocument(doc);
            results.set(id, result);
            totalErrors += result.errors.length;
            totalWarnings += result.warnings.length;
            // Count issue types
            for (const error of result.errors) {
                issueCount.set(error.type, (issueCount.get(error.type) || 0) + 1);
            }
            for (const warning of result.warnings) {
                issueCount.set(warning.type, (issueCount.get(warning.type) || 0) + 1);
            }
        }
        const mostCommonIssues = Array.from(issueCount.entries())
            .map(([issue, count]) => ({ issue, count }))
            .sort((a, b) => b.count - a.count)
            .slice(0, 10);
        const validDocuments = Array.from(results.values()).filter(r => r.isValid).length;
        return {
            results,
            summary: {
                totalDocuments: this.documents.size,
                validDocuments,
                totalErrors,
                totalWarnings,
                mostCommonIssues
            }
        };
    }
    /**
     * Validate document metadata
     */
    validateMetadata(document) {
        const errors = [];
        const warnings = [];
        const suggestions = [];
        // Check required metadata fields
        if (!document.metadata.hierarchyLevel) {
            errors.push({
                type: 'missing_metadata',
                message: 'Document missing hierarchy_level in metadata',
                field: 'hierarchyLevel',
                severity: 'critical',
                fix: 'Add hierarchy_level to document frontmatter'
            });
        }
        if (!document.metadata.docType) {
            errors.push({
                type: 'missing_metadata',
                message: 'Document missing doc_type in metadata',
                field: 'docType',
                severity: 'high',
                fix: 'Add doc_type to document frontmatter'
            });
        }
        if (!document.metadata.audience) {
            errors.push({
                type: 'missing_metadata',
                message: 'Document missing audience in metadata',
                field: 'audience',
                severity: 'medium',
                fix: 'Add audience to document frontmatter'
            });
        }
        // Check metadata consistency
        if (document.metadata.hierarchyLevel !== document.hierarchyLevel) {
            errors.push({
                type: 'invalid_hierarchy',
                message: `Metadata hierarchy_level (${document.metadata.hierarchyLevel}) doesn't match classified level (${document.hierarchyLevel})`,
                field: 'hierarchyLevel',
                severity: 'high',
                fix: 'Update metadata to match classified hierarchy level'
            });
        }
        // Check outdated content
        const daysSinceModified = (Date.now() - document.metadata.modified.getTime()) / (1000 * 60 * 60 * 24);
        if (daysSinceModified > 180) {
            warnings.push({
                type: 'outdated_content',
                message: `Document hasn't been updated in ${Math.floor(daysSinceModified)} days`,
                suggestion: 'Review content for accuracy and update if necessary'
            });
        }
        // Suggest improvements
        if (!document.metadata.tags || document.metadata.tags.length === 0) {
            suggestions.push({
                type: 'improvement',
                message: 'Document has no tags',
                action: 'Add relevant tags to improve discoverability',
                impact: 'medium'
            });
        }
        if (!document.metadata.category) {
            suggestions.push({
                type: 'improvement',
                message: 'Document has no category',
                action: 'Add category to improve organization',
                impact: 'low'
            });
        }
        return {
            isValid: errors.length === 0,
            errors,
            warnings,
            suggestions
        };
    }
    /**
     * Validate hierarchy level requirements
     */
    validateHierarchyRequirements(document) {
        const errors = [];
        const warnings = [];
        const suggestions = [];
        const requirements = this.LEVEL_REQUIREMENTS[document.hierarchyLevel];
        // Check word count
        if (document.wordCount < requirements.minWordCount) {
            warnings.push({
                type: 'inconsistent_style',
                message: `Document has ${document.wordCount} words, minimum recommended is ${requirements.minWordCount}`,
                suggestion: 'Consider expanding content or combining with related documents'
            });
        }
        if (document.wordCount > requirements.maxWordCount) {
            warnings.push({
                type: 'inconsistent_style',
                message: `Document has ${document.wordCount} words, maximum recommended is ${requirements.maxWordCount}`,
                suggestion: 'Consider splitting into multiple documents or moving details to lower levels'
            });
        }
        // Check required sections
        if (requirements.requiredSections) {
            const contentLower = document.content.toLowerCase();
            for (const section of requirements.requiredSections) {
                if (!contentLower.includes(section.toLowerCase())) {
                    warnings.push({
                        type: 'missing_reference',
                        message: `Level ${document.hierarchyLevel} document missing "${section}" section`,
                        suggestion: `Add ${section} section appropriate for this hierarchy level`
                    });
                }
            }
        }
        // Check forbidden sections for Level 1
        if (requirements.forbiddenSections) {
            const contentLower = document.content.toLowerCase();
            for (const section of requirements.forbiddenSections) {
                if (contentLower.includes(section.toLowerCase())) {
                    suggestions.push({
                        type: 'restructure',
                        message: `Level ${document.hierarchyLevel} document contains "${section}" section`,
                        action: `Move ${section} content to lower-level documents`,
                        impact: 'medium'
                    });
                }
            }
        }
        // Check complexity appropriateness
        const complexityLevels = ['basic', 'intermediate', 'advanced', 'expert'];
        const currentComplexityIndex = complexityLevels.indexOf(document.complexity.conceptualDepth);
        const maxComplexityIndex = complexityLevels.indexOf(requirements.maxComplexity);
        if (currentComplexityIndex > maxComplexityIndex) {
            warnings.push({
                type: 'inconsistent_style',
                message: `Document complexity (${document.complexity.conceptualDepth}) too high for Level ${document.hierarchyLevel}`,
                suggestion: `Simplify content or move complex details to Level ${Math.min(document.hierarchyLevel + 1, 4)} documents`
            });
        }
        return {
            isValid: errors.length === 0,
            errors,
            warnings,
            suggestions
        };
    }
    /**
     * Validate content structure
     */
    validateContentStructure(document) {
        const errors = [];
        const warnings = [];
        const suggestions = [];
        // Check for title
        if (!document.title || document.title.trim().length === 0) {
            errors.push({
                type: 'format_error',
                message: 'Document has no title',
                severity: 'high',
                fix: 'Add a descriptive title to the document'
            });
        }
        // Check for headers
        const headerCount = (document.content.match(/^#+\s/gm) || []).length;
        if (headerCount === 0 && document.wordCount > 200) {
            warnings.push({
                type: 'inconsistent_style',
                message: 'Document has no section headers',
                suggestion: 'Add section headers to improve readability'
            });
        }
        // Check for summary
        if (!document.summary || document.summary.trim().length < 50) {
            suggestions.push({
                type: 'improvement',
                message: 'Document has no summary or summary is too short',
                action: 'Add a comprehensive summary for better navigation',
                impact: 'medium'
            });
        }
        // Check for navigation helpers (Level 1 and 2)
        if (document.hierarchyLevel <= 2) {
            const hasNavigationHelpers = document.content.toLowerCase().includes('you are here') ||
                document.content.toLowerCase().includes('next steps') ||
                document.content.toLowerCase().includes('related documentation');
            if (!hasNavigationHelpers) {
                suggestions.push({
                    type: 'improvement',
                    message: 'High-level document lacks navigation helpers',
                    action: 'Add "you are here", "next steps", or "related documentation" sections',
                    impact: 'high'
                });
            }
        }
        // Check for code blocks in wrong levels
        if (document.hierarchyLevel === 1 && document.complexity.codeBlockCount > 2) {
            warnings.push({
                type: 'inconsistent_style',
                message: 'Strategic overview contains too many code blocks',
                suggestion: 'Move detailed code examples to implementation or operational documents'
            });
        }
        return {
            isValid: errors.length === 0,
            errors,
            warnings,
            suggestions
        };
    }
    /**
     * Validate document relationships
     */
    validateRelationships(document) {
        const errors = [];
        const warnings = [];
        const suggestions = [];
        // Check parent relationship for non-root documents
        if (document.hierarchyLevel > 1 && !document.parent) {
            const hasReferenceParent = Array.from(this.documents.values())
                .some(doc => doc.children.includes(document.id));
            if (!hasReferenceParent) {
                errors.push({
                    type: 'broken_reference',
                    message: `Level ${document.hierarchyLevel} document has no parent`,
                    severity: 'medium',
                    fix: 'Add parent reference or create parent document'
                });
            }
        }
        // Check for broken parent reference
        if (document.parent && !this.documents.has(document.parent)) {
            errors.push({
                type: 'broken_reference',
                message: `Document references non-existent parent: ${document.parent}`,
                severity: 'high',
                fix: 'Remove broken parent reference or create missing parent document'
            });
        }
        // Check for broken child references
        for (const childId of document.children) {
            if (!this.documents.has(childId)) {
                errors.push({
                    type: 'broken_reference',
                    message: `Document references non-existent child: ${childId}`,
                    severity: 'medium',
                    fix: 'Remove broken child reference or create missing child document'
                });
            }
        }
        // Check for broken cross-references
        for (const ref of document.crossReferences) {
            if (!this.documents.has(ref.id)) {
                warnings.push({
                    type: 'missing_reference',
                    message: `Document references non-existent document: ${ref.id}`,
                    suggestion: 'Remove broken cross-reference or create missing document'
                });
            }
        }
        // Suggest cross-references for isolated documents
        if (document.crossReferences.length === 0 && document.children.length === 0) {
            suggestions.push({
                type: 'improvement',
                message: 'Document has no cross-references',
                action: 'Add cross-references to related documents to improve navigation',
                impact: 'medium'
            });
        }
        return {
            isValid: errors.length === 0,
            errors,
            warnings,
            suggestions
        };
    }
    /**
     * Validate accessibility
     */
    validateAccessibility(document) {
        const warnings = [];
        const suggestions = [];
        // Check for alt text in images (simplified check)
        const imageMatches = document.content.match(/!\[[^\]]*\]\([^)]+\)/g) || [];
        const imagesWithoutAlt = imageMatches.filter(img => {
            const altMatch = img.match(/!\[([^\]]*)\]/);
            return !altMatch || altMatch[1].trim().length === 0;
        });
        if (imagesWithoutAlt.length > 0) {
            warnings.push({
                type: 'accessibility',
                message: `${imagesWithoutAlt.length} images missing alt text`,
                suggestion: 'Add descriptive alt text for all images'
            });
        }
        // Check for descriptive link text
        const linkMatches = document.content.match(/\[([^\]]+)\]\([^)]+\)/g) || [];
        const vagueLinkText = linkMatches.filter(link => {
            const textMatch = link.match(/\[([^\]]+)\]/);
            if (!textMatch)
                return false;
            const linkText = textMatch[1].toLowerCase();
            return ['here', 'click here', 'link', 'this'].includes(linkText);
        });
        if (vagueLinkText.length > 0) {
            suggestions.push({
                type: 'improvement',
                message: `${vagueLinkText.length} links have vague text`,
                action: 'Use descriptive link text instead of "here" or "click here"',
                impact: 'low'
            });
        }
        // Check reading level appropriateness
        if (document.complexity.readingLevel > 16 && document.hierarchyLevel <= 2) {
            warnings.push({
                type: 'accessibility',
                message: 'Document reading level too high for hierarchy level',
                suggestion: 'Simplify language for better accessibility'
            });
        }
        return {
            isValid: true, // Accessibility issues are warnings/suggestions, not errors
            errors: [],
            warnings,
            suggestions
        };
    }
    /**
     * Generate validation report
     */
    generateValidationReport() {
        const validation = this.validateAllDocuments();
        const lines = [];
        lines.push('# Documentation Validation Report');
        lines.push('');
        lines.push(`Generated: ${new Date().toISOString()}`);
        lines.push('');
        // Summary
        lines.push('## Summary');
        lines.push('');
        lines.push(`- **Total Documents**: ${validation.summary.totalDocuments}`);
        lines.push(`- **Valid Documents**: ${validation.summary.validDocuments}`);
        lines.push(`- **Total Errors**: ${validation.summary.totalErrors}`);
        lines.push(`- **Total Warnings**: ${validation.summary.totalWarnings}`);
        lines.push(`- **Success Rate**: ${((validation.summary.validDocuments / validation.summary.totalDocuments) * 100).toFixed(1)}%`);
        lines.push('');
        // Most common issues
        if (validation.summary.mostCommonIssues.length > 0) {
            lines.push('## Most Common Issues');
            lines.push('');
            for (const issue of validation.summary.mostCommonIssues.slice(0, 5)) {
                lines.push(`- **${issue.issue}**: ${issue.count} occurrences`);
            }
            lines.push('');
        }
        // Document-specific issues
        lines.push('## Document Issues');
        lines.push('');
        for (const [docId, result] of validation.results) {
            const doc = this.documents.get(docId);
            if (!doc || result.isValid)
                continue;
            lines.push(`### ${doc.title}`);
            lines.push(`*Path: ${doc.filePath}*`);
            lines.push('');
            if (result.errors.length > 0) {
                lines.push('**Errors:**');
                for (const error of result.errors) {
                    lines.push(`- ${error.message} (${error.severity})`);
                    if (error.fix) {
                        lines.push(`  - *Fix: ${error.fix}*`);
                    }
                }
                lines.push('');
            }
            if (result.warnings.length > 0) {
                lines.push('**Warnings:**');
                for (const warning of result.warnings) {
                    lines.push(`- ${warning.message}`);
                    lines.push(`  - *Suggestion: ${warning.suggestion}*`);
                }
                lines.push('');
            }
        }
        return lines.join('\n');
    }
    /**
     * Clear all documents
     */
    clear() {
        this.documents.clear();
    }
}
//# sourceMappingURL=ContentValidator.js.map