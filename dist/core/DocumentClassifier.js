/**
 * DocumentClassifier analyzes documents and determines their hierarchical level,
 * document type, and audience based on content analysis and metadata.
 */
export class DocumentClassifier {
    LEVEL_INDICATORS = {
        1: {
            keywords: ['strategic', 'overview', 'vision', 'architecture', 'system', 'master', 'index'],
            phrases: ['high-level', 'strategic overview', 'system architecture', 'you are here'],
            maxWordCount: 2000,
            requiredSections: ['overview', 'summary']
        },
        2: {
            keywords: ['implementation', 'tactical', 'guide', 'workflow', 'process', 'how to'],
            phrases: ['implementation guide', 'how to use', 'best practices', 'workflow'],
            maxWordCount: 5000,
            requiredSections: ['steps', 'procedure', 'workflow']
        },
        3: {
            keywords: ['operational', 'specific', 'detailed', 'function', 'command', 'tool'],
            phrases: ['specific tool', 'function call', 'detailed usage', 'operational'],
            maxWordCount: 3000,
            requiredSections: ['usage', 'examples', 'parameters']
        },
        4: {
            keywords: ['reference', 'api', 'parameters', 'examples', 'troubleshooting'],
            phrases: ['api reference', 'parameter list', 'code examples', 'troubleshooting'],
            maxWordCount: 10000,
            requiredSections: ['parameters', 'examples', 'reference']
        }
    };
    DOCUMENT_TYPE_INDICATORS = {
        overview: {
            keywords: ['overview', 'introduction', 'summary', 'architecture', 'system'],
            titlePatterns: [/overview/i, /introduction/i, /architecture/i, /index/i]
        },
        implementation: {
            keywords: ['implementation', 'guide', 'how-to', 'workflow', 'process', 'steps'],
            titlePatterns: [/guide/i, /implementation/i, /how.?to/i, /workflow/i]
        },
        operational: {
            keywords: ['usage', 'operation', 'command', 'function', 'tool', 'specific'],
            titlePatterns: [/usage/i, /operation/i, /command/i, /tool/i]
        },
        reference: {
            keywords: ['reference', 'api', 'documentation', 'spec', 'manual'],
            titlePatterns: [/reference/i, /api/i, /manual/i, /spec/i]
        }
    };
    /**
     * Classify a document's hierarchy level based on content analysis
     */
    classifyHierarchyLevel(content, metadata) {
        // First check explicit metadata
        if (metadata?.hierarchyLevel) {
            return metadata.hierarchyLevel;
        }
        const contentLower = content.toLowerCase();
        const wordCount = this.countWords(content);
        const scores = new Map();
        // Initialize scores
        for (const level of [1, 2, 3, 4]) {
            scores.set(level, 0);
        }
        // Analyze content for each level
        for (const [level, indicators] of Object.entries(this.LEVEL_INDICATORS)) {
            const levelNum = parseInt(level);
            let score = 0;
            // Keyword matching
            for (const keyword of indicators.keywords) {
                const regex = new RegExp(`\\b${keyword}\\b`, 'gi');
                const matches = contentLower.match(regex);
                if (matches) {
                    score += matches.length * 2;
                }
            }
            // Phrase matching (higher weight)
            for (const phrase of indicators.phrases) {
                const regex = new RegExp(phrase.replace(/\s+/g, '\\s+'), 'gi');
                const matches = contentLower.match(regex);
                if (matches) {
                    score += matches.length * 5;
                }
            }
            // Word count consideration
            if (wordCount <= indicators.maxWordCount) {
                score += 3;
            }
            else {
                score -= 2;
            }
            // Section analysis
            const hasRequiredSections = indicators.requiredSections.some(section => contentLower.includes(section.toLowerCase()));
            if (hasRequiredSections) {
                score += 4;
            }
            scores.set(levelNum, score);
        }
        // Find the level with highest score
        let bestLevel = 3; // Default to operational
        let bestScore = -1;
        for (const [level, score] of scores.entries()) {
            if (score > bestScore) {
                bestScore = score;
                bestLevel = level;
            }
        }
        return bestLevel;
    }
    /**
     * Classify document type based on content and title analysis
     */
    classifyDocumentType(content, title) {
        const contentLower = content.toLowerCase();
        const titleLower = title.toLowerCase();
        const scores = new Map();
        // Initialize scores
        for (const type of ['overview', 'implementation', 'operational', 'reference']) {
            scores.set(type, 0);
        }
        // Analyze content for each type
        for (const [type, indicators] of Object.entries(this.DOCUMENT_TYPE_INDICATORS)) {
            const docType = type;
            let score = 0;
            // Keyword matching in content
            for (const keyword of indicators.keywords) {
                const regex = new RegExp(`\\b${keyword}\\b`, 'gi');
                const matches = contentLower.match(regex);
                if (matches) {
                    score += matches.length;
                }
            }
            // Title pattern matching (higher weight)
            for (const pattern of indicators.titlePatterns) {
                if (pattern.test(titleLower)) {
                    score += 10;
                }
            }
            scores.set(docType, score);
        }
        // Find the type with highest score
        let bestType = 'operational'; // Default
        let bestScore = -1;
        for (const [type, score] of scores.entries()) {
            if (score > bestScore) {
                bestScore = score;
                bestType = type;
            }
        }
        return bestType;
    }
    /**
     * Determine audience type based on hierarchy level and content complexity
     */
    classifyAudience(hierarchyLevel, complexity) {
        const audienceMap = {
            1: 'strategic',
            2: 'tactical',
            3: 'operational',
            4: 'technical'
        };
        // Start with level-based mapping
        let audience = audienceMap[hierarchyLevel];
        // Adjust based on complexity
        if (complexity.conceptualDepth === 'expert' && complexity.technicalTermCount > 20) {
            audience = 'technical';
        }
        else if (complexity.conceptualDepth === 'basic' && hierarchyLevel > 1) {
            // Downgrade complexity for simpler content
            const downgradeMap = {
                'technical': 'operational',
                'operational': 'tactical',
                'tactical': 'strategic',
                'strategic': 'strategic'
            };
            audience = downgradeMap[audience];
        }
        return audience;
    }
    /**
     * Analyze content complexity metrics
     */
    analyzeComplexity(content) {
        const wordCount = this.countWords(content);
        const sentences = content.split(/[.!?]+/).filter(s => s.trim().length > 0);
        const avgWordsPerSentence = wordCount / sentences.length || 0;
        // Count technical terms (simplified heuristic)
        const technicalTerms = content.match(/\b[A-Z]{2,}\b|\b\w*[A-Z]\w*[A-Z]\w*\b|\b\w+\(\)\b/g) || [];
        // Count code blocks
        const codeBlocks = content.match(/```[\s\S]*?```|`[^`]+`/g) || [];
        // Count links
        const links = content.match(/\[([^\]]+)\]\([^)]+\)|\bhttps?:\/\/\S+/g) || [];
        // Estimate reading time (200 words per minute)
        const estimatedReadingTime = Math.ceil(wordCount / 200);
        // Determine reading level based on sentence complexity
        let readingLevel;
        if (avgWordsPerSentence < 10) {
            readingLevel = 6; // Elementary
        }
        else if (avgWordsPerSentence < 15) {
            readingLevel = 9; // Middle school
        }
        else if (avgWordsPerSentence < 20) {
            readingLevel = 12; // High school
        }
        else {
            readingLevel = 16; // College
        }
        // Determine conceptual depth
        let conceptualDepth;
        const complexityScore = technicalTerms.length + codeBlocks.length * 2 + (readingLevel - 6);
        if (complexityScore < 5) {
            conceptualDepth = 'basic';
        }
        else if (complexityScore < 15) {
            conceptualDepth = 'intermediate';
        }
        else if (complexityScore < 30) {
            conceptualDepth = 'advanced';
        }
        else {
            conceptualDepth = 'expert';
        }
        return {
            readingLevel,
            technicalTermCount: technicalTerms.length,
            codeBlockCount: codeBlocks.length,
            linkCount: links.length,
            estimatedReadingTime,
            conceptualDepth
        };
    }
    /**
     * Perform complete classification of a document
     */
    classifyDocument(content, title, filePath, metadata) {
        const complexity = this.analyzeComplexity(content);
        const hierarchyLevel = this.classifyHierarchyLevel(content, metadata);
        const documentType = this.classifyDocumentType(content, title);
        const audience = this.classifyAudience(hierarchyLevel, complexity);
        return {
            hierarchyLevel,
            documentType,
            audience,
            complexity
        };
    }
    /**
     * Extract suggested metadata from content
     */
    extractSuggestedMetadata(content, title) {
        const complexity = this.analyzeComplexity(content);
        const classification = this.classifyDocument(content, title, '');
        // Extract keywords from content (simplified)
        const keywords = this.extractKeywords(content);
        // Extract tags from frontmatter or content
        const tags = this.extractTags(content);
        return {
            hierarchyLevel: classification.hierarchyLevel,
            docType: classification.documentType,
            audience: classification.audience,
            keywords,
            tags,
            estimatedReadTime: complexity.estimatedReadingTime
        };
    }
    /**
     * Count words in content
     */
    countWords(content) {
        return content.trim().split(/\s+/).filter(word => word.length > 0).length;
    }
    /**
     * Extract keywords from content (simplified implementation)
     */
    extractKeywords(content) {
        // Remove common words and extract meaningful terms
        const commonWords = new Set(['the', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by', 'from', 'up', 'about', 'into', 'through', 'during', 'before', 'after', 'above', 'below', 'between', 'among', 'this', 'that', 'these', 'those', 'i', 'me', 'my', 'myself', 'we', 'our', 'ours', 'ourselves', 'you', 'your', 'yours', 'yourself', 'yourselves', 'he', 'him', 'his', 'himself', 'she', 'her', 'hers', 'herself', 'it', 'its', 'itself', 'they', 'them', 'their', 'theirs', 'themselves']);
        const words = content.toLowerCase()
            .replace(/[^\w\s]/g, ' ')
            .split(/\s+/)
            .filter(word => word.length > 3 && !commonWords.has(word));
        // Count word frequency
        const wordCount = new Map();
        for (const word of words) {
            wordCount.set(word, (wordCount.get(word) || 0) + 1);
        }
        // Return top keywords
        return Array.from(wordCount.entries())
            .sort((a, b) => b[1] - a[1])
            .slice(0, 10)
            .map(([word]) => word);
    }
    /**
     * Extract tags from content
     */
    extractTags(content) {
        // Look for hashtags or explicit tag markers
        const hashtagMatches = content.match(/#(\w+)/g) || [];
        const tags = hashtagMatches.map(tag => tag.substring(1));
        // Look for frontmatter tags
        const frontmatterMatch = content.match(/^---\s*\n([\s\S]*?)\n---/);
        if (frontmatterMatch) {
            const frontmatter = frontmatterMatch[1];
            const tagMatch = frontmatter.match(/tags:\s*\[(.*?)\]/);
            if (tagMatch) {
                const frontmatterTags = tagMatch[1].split(',').map(tag => tag.trim().replace(/['"]/g, ''));
                tags.push(...frontmatterTags);
            }
        }
        return [...new Set(tags)]; // Remove duplicates
    }
}
//# sourceMappingURL=DocumentClassifier.js.map