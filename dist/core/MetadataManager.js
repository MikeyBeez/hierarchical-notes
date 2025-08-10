/**
 * MetadataManager handles document metadata extraction, validation, and management
 * for hierarchical documentation systems.
 */
export class MetadataManager {
    REQUIRED_FIELDS = ['hierarchyLevel', 'docType', 'audience'];
    VALID_STATUS_VALUES = ['active', 'draft', 'archived', 'deprecated'];
    VALID_PRIORITY_VALUES = ['critical', 'high', 'medium', 'low'];
    /**
     * Parse frontmatter from markdown content
     */
    parseFrontmatter(content) {
        const frontmatterRegex = /^---\s*\n([\s\S]*?)\n---\s*\n([\s\S]*)$/;
        const match = content.match(frontmatterRegex);
        if (!match) {
            return {
                frontmatter: {},
                contentWithoutFrontmatter: content
            };
        }
        const frontmatterText = match[1];
        const contentWithoutFrontmatter = match[2];
        try {
            const frontmatter = this.parseYamlFrontmatter(frontmatterText);
            return { frontmatter, contentWithoutFrontmatter };
        }
        catch (error) {
            console.warn('Failed to parse frontmatter:', error);
            return {
                frontmatter: {},
                contentWithoutFrontmatter: content
            };
        }
    }
    /**
     * Parse YAML frontmatter (simplified implementation)
     */
    parseYamlFrontmatter(yamlText) {
        const result = {};
        const lines = yamlText.split('\n');
        for (const line of lines) {
            const trimmedLine = line.trim();
            if (!trimmedLine || trimmedLine.startsWith('#'))
                continue;
            // Handle key-value pairs
            const colonIndex = trimmedLine.indexOf(':');
            if (colonIndex === -1)
                continue;
            const key = trimmedLine.substring(0, colonIndex).trim();
            let value = trimmedLine.substring(colonIndex + 1).trim();
            // Parse different value types
            if (value.startsWith('[') && value.endsWith(']')) {
                // Array value
                const arrayContent = value.substring(1, value.length - 1);
                result[key] = arrayContent.split(',').map(item => item.trim().replace(/['"]/g, ''));
            }
            else if (value === 'true' || value === 'false') {
                // Boolean value
                result[key] = value === 'true';
            }
            else if (!isNaN(Number(value))) {
                // Numeric value
                result[key] = Number(value);
            }
            else {
                // String value
                result[key] = value.replace(/['"]/g, '');
            }
        }
        return result;
    }
    /**
     * Extract metadata from frontmatter and content
     */
    extractMetadata(content, filePath) {
        const { frontmatter } = this.parseFrontmatter(content);
        const now = new Date();
        // Parse dates
        const created = frontmatter.created ? new Date(frontmatter.created) : now;
        const modified = frontmatter.modified ? new Date(frontmatter.modified) : now;
        // Build metadata object with defaults
        const metadata = {
            created,
            modified,
            type: frontmatter.type || 'document',
            status: this.validateStatus(frontmatter.status) || 'draft',
            priority: this.validatePriority(frontmatter.priority) || 'medium',
            category: frontmatter.category,
            hierarchyLevel: this.validateHierarchyLevel(frontmatter.hierarchyLevel) || 3,
            docType: this.validateDocumentType(frontmatter.docType) || 'operational',
            audience: this.validateAudienceType(frontmatter.audience) || 'operational',
            tags: Array.isArray(frontmatter.tags) ? frontmatter.tags : [],
            keywords: Array.isArray(frontmatter.keywords) ? frontmatter.keywords : [],
            estimatedReadTime: frontmatter.estimatedReadTime || this.calculateReadTime(content),
            version: frontmatter.version
        };
        return metadata;
    }
    /**
     * Generate frontmatter from metadata
     */
    generateFrontmatter(metadata) {
        const lines = ['---'];
        // Add required fields first
        lines.push(`created: ${metadata.created.toISOString()}`);
        lines.push(`modified: ${metadata.modified.toISOString()}`);
        lines.push(`type: ${metadata.type}`);
        lines.push(`status: ${metadata.status}`);
        lines.push(`priority: ${metadata.priority}`);
        if (metadata.category) {
            lines.push(`category: ${metadata.category}`);
        }
        lines.push(`hierarchy_level: ${metadata.hierarchyLevel}`);
        lines.push(`doc_type: ${metadata.docType}`);
        lines.push(`audience: ${metadata.audience}`);
        // Add optional arrays
        if (metadata.tags && metadata.tags.length > 0) {
            lines.push(`tags: [${metadata.tags.map(tag => `"${tag}"`).join(', ')}]`);
        }
        if (metadata.keywords && metadata.keywords.length > 0) {
            lines.push(`keywords: [${metadata.keywords.map(kw => `"${kw}"`).join(', ')}]`);
        }
        if (metadata.estimatedReadTime) {
            lines.push(`estimated_read_time: ${metadata.estimatedReadTime}`);
        }
        if (metadata.version) {
            lines.push(`version: ${metadata.version}`);
        }
        lines.push('---');
        lines.push(''); // Empty line after frontmatter
        return lines.join('\n');
    }
    /**
     * Validate document metadata
     */
    validateMetadata(metadata) {
        const errors = [];
        const warnings = [];
        const suggestions = [];
        // Check required fields
        for (const field of this.REQUIRED_FIELDS) {
            if (!metadata[field]) {
                errors.push({
                    type: 'missing_metadata',
                    message: `Required field '${field}' is missing`,
                    field,
                    severity: 'critical',
                    fix: `Add ${field} to document frontmatter`
                });
            }
        }
        // Validate field values
        if (metadata.status && !this.VALID_STATUS_VALUES.includes(metadata.status)) {
            errors.push({
                type: 'invalid_hierarchy',
                message: `Invalid status value: ${metadata.status}`,
                field: 'status',
                severity: 'medium',
                fix: `Use one of: ${this.VALID_STATUS_VALUES.join(', ')}`
            });
        }
        if (metadata.priority && !this.VALID_PRIORITY_VALUES.includes(metadata.priority)) {
            errors.push({
                type: 'invalid_hierarchy',
                message: `Invalid priority value: ${metadata.priority}`,
                field: 'priority',
                severity: 'medium',
                fix: `Use one of: ${this.VALID_PRIORITY_VALUES.join(', ')}`
            });
        }
        // Check for outdated content
        const daysSinceModified = (Date.now() - metadata.modified.getTime()) / (1000 * 60 * 60 * 24);
        if (daysSinceModified > 90) {
            warnings.push({
                type: 'outdated_content',
                message: `Document hasn't been updated in ${Math.floor(daysSinceModified)} days`,
                suggestion: 'Review content for accuracy and update modified date'
            });
        }
        // Suggest improvements
        if (!metadata.tags || metadata.tags.length === 0) {
            suggestions.push({
                type: 'improvement',
                message: 'Document has no tags',
                action: 'Add relevant tags to improve discoverability',
                impact: 'medium'
            });
        }
        if (!metadata.keywords || metadata.keywords.length === 0) {
            suggestions.push({
                type: 'improvement',
                message: 'Document has no keywords',
                action: 'Add keywords to improve search functionality',
                impact: 'medium'
            });
        }
        if (!metadata.category) {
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
     * Update metadata with new values
     */
    updateMetadata(existing, updates) {
        const updated = {
            ...existing,
            ...updates,
            modified: new Date() // Always update modified time
        };
        // Ensure arrays are properly handled
        if (updates.tags) {
            updated.tags = [...updates.tags];
        }
        if (updates.keywords) {
            updated.keywords = [...updates.keywords];
        }
        return updated;
    }
    /**
     * Merge metadata from multiple sources
     */
    mergeMetadata(frontmatter, extracted, manual = {}) {
        // Priority: manual > frontmatter > extracted
        return {
            ...extracted,
            ...frontmatter,
            ...manual,
            modified: new Date()
        };
    }
    /**
     * Check if metadata needs updating
     */
    needsUpdate(metadata, content) {
        // Check if estimated read time matches content
        const currentReadTime = this.calculateReadTime(content);
        if (Math.abs((metadata.estimatedReadTime || 0) - currentReadTime) > 1) {
            return true;
        }
        // Check if modified date is very old compared to file system
        const daysSinceModified = (Date.now() - metadata.modified.getTime()) / (1000 * 60 * 60 * 24);
        if (daysSinceModified > 30) {
            return true;
        }
        return false;
    }
    /**
     * Generate suggested metadata based on content analysis
     */
    generateSuggestedMetadata(content, title, existingMetadata) {
        const suggestions = {};
        // Extract keywords from content
        const keywords = this.extractKeywords(content);
        if (keywords.length > 0) {
            suggestions.keywords = keywords;
        }
        // Extract tags from content and title
        const tags = this.extractTags(content, title);
        if (tags.length > 0) {
            suggestions.tags = tags;
        }
        // Calculate read time
        suggestions.estimatedReadTime = this.calculateReadTime(content);
        // Suggest category based on content
        const category = this.suggestCategory(content, title);
        if (category) {
            suggestions.category = category;
        }
        return suggestions;
    }
    /**
     * Validate hierarchy level
     */
    validateHierarchyLevel(value) {
        if (typeof value === 'number' && [1, 2, 3, 4].includes(value)) {
            return value;
        }
        return null;
    }
    /**
     * Validate document type
     */
    validateDocumentType(value) {
        const validTypes = ['overview', 'implementation', 'operational', 'reference'];
        if (typeof value === 'string' && validTypes.includes(value)) {
            return value;
        }
        return null;
    }
    /**
     * Validate audience type
     */
    validateAudienceType(value) {
        const validAudiences = ['strategic', 'tactical', 'operational', 'technical'];
        if (typeof value === 'string' && validAudiences.includes(value)) {
            return value;
        }
        return null;
    }
    /**
     * Validate status
     */
    validateStatus(value) {
        if (typeof value === 'string' && this.VALID_STATUS_VALUES.includes(value)) {
            return value;
        }
        return null;
    }
    /**
     * Validate priority
     */
    validatePriority(value) {
        if (typeof value === 'string' && this.VALID_PRIORITY_VALUES.includes(value)) {
            return value;
        }
        return null;
    }
    /**
     * Calculate estimated reading time (words per minute)
     */
    calculateReadTime(content) {
        const wordsPerMinute = 200;
        const wordCount = content.trim().split(/\s+/).length;
        return Math.ceil(wordCount / wordsPerMinute);
    }
    /**
     * Extract keywords from content
     */
    extractKeywords(content) {
        const commonWords = new Set(['the', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by']);
        const words = content.toLowerCase()
            .replace(/[^\w\s]/g, ' ')
            .split(/\s+/)
            .filter(word => word.length > 3 && !commonWords.has(word));
        const wordCount = new Map();
        for (const word of words) {
            wordCount.set(word, (wordCount.get(word) || 0) + 1);
        }
        return Array.from(wordCount.entries())
            .sort((a, b) => b[1] - a[1])
            .slice(0, 10)
            .map(([word]) => word);
    }
    /**
     * Extract tags from content and title
     */
    extractTags(content, title) {
        const tags = new Set();
        // Extract hashtags
        const hashtagMatches = content.match(/#(\w+)/g) || [];
        for (const match of hashtagMatches) {
            tags.add(match.substring(1).toLowerCase());
        }
        // Extract technical terms from title
        const titleWords = title.toLowerCase().split(/\s+/);
        for (const word of titleWords) {
            if (word.length > 3) {
                tags.add(word);
            }
        }
        return Array.from(tags).slice(0, 8);
    }
    /**
     * Suggest category based on content analysis
     */
    suggestCategory(content, title) {
        const contentLower = content.toLowerCase();
        const titleLower = title.toLowerCase();
        const categoryKeywords = {
            'architecture': ['architecture', 'system', 'design', 'structure'],
            'development': ['code', 'programming', 'development', 'implementation'],
            'documentation': ['guide', 'manual', 'documentation', 'reference'],
            'process': ['process', 'workflow', 'procedure', 'protocol'],
            'tool': ['tool', 'utility', 'function', 'command'],
            'analysis': ['analysis', 'research', 'study', 'investigation']
        };
        for (const [category, keywords] of Object.entries(categoryKeywords)) {
            const score = keywords.reduce((acc, keyword) => {
                const titleMatches = (titleLower.match(new RegExp(`\\b${keyword}\\b`, 'g')) || []).length;
                const contentMatches = (contentLower.match(new RegExp(`\\b${keyword}\\b`, 'g')) || []).length;
                return acc + titleMatches * 3 + contentMatches;
            }, 0);
            if (score > 2) {
                return category;
            }
        }
        return null;
    }
}
//# sourceMappingURL=MetadataManager.js.map