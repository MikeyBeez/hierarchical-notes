/**
 * HierarchyNavigator manages document relationships and builds navigation structures
 * for hierarchical documentation systems.
 */
export class HierarchyNavigator {
    documents = new Map();
    navigationTree = null;
    /**
     * Add a document to the navigation system
     */
    addDocument(document) {
        this.documents.set(document.id, document);
        this.navigationTree = null; // Invalidate cached tree
    }
    /**
     * Add multiple documents at once
     */
    addDocuments(documents) {
        for (const doc of documents) {
            this.documents.set(doc.id, doc);
        }
        this.navigationTree = null; // Invalidate cached tree
    }
    /**
     * Remove a document from the navigation system
     */
    removeDocument(documentId) {
        const removed = this.documents.delete(documentId);
        if (removed) {
            this.navigationTree = null; // Invalidate cached tree
            this.updateReferences(documentId, 'remove');
        }
        return removed;
    }
    /**
     * Build complete navigation tree
     */
    buildNavigationTree() {
        if (this.navigationTree) {
            return this.navigationTree;
        }
        // Find root documents (Level 1)
        const rootDocuments = Array.from(this.documents.values())
            .filter(doc => doc.hierarchyLevel === 1)
            .sort((a, b) => a.title.localeCompare(b.title));
        if (rootDocuments.length === 0) {
            // If no Level 1 documents, find the highest-level document
            const allDocs = Array.from(this.documents.values());
            if (allDocs.length === 0) {
                throw new Error('No documents available to build navigation tree');
            }
            const minLevel = Math.min(...allDocs.map(doc => doc.hierarchyLevel));
            const rootCandidates = allDocs.filter(doc => doc.hierarchyLevel === minLevel);
            const primaryRoot = rootCandidates[0];
            console.warn(`⚠️ No Level 1 documents found. Using Level ${minLevel} document "${primaryRoot.title}" as root.`);
            const flatMap = new Map();
            const breadcrumbs = new Map();
            const root = this.buildNodeRecursive(primaryRoot, null, flatMap, breadcrumbs, []);
            this.navigationTree = { root, flatMap, breadcrumbs };
            return this.navigationTree;
        }
        // For simplicity, use the first Level 1 document as the main root
        // In a real system, you might want multiple roots or a synthetic root
        const primaryRoot = rootDocuments[0];
        const flatMap = new Map();
        const breadcrumbs = new Map();
        // Build the tree recursively
        const root = this.buildNodeRecursive(primaryRoot, null, flatMap, breadcrumbs, []);
        this.navigationTree = {
            root,
            flatMap,
            breadcrumbs
        };
        return this.navigationTree;
    }
    /**
     * Build a navigation node recursively
     */
    buildNodeRecursive(document, parent, flatMap, breadcrumbs, currentPath) {
        const path = [...currentPath, document.id];
        const node = {
            id: document.id,
            title: document.title,
            hierarchyLevel: document.hierarchyLevel,
            parent: parent || undefined,
            children: [],
            depth: path.length - 1,
            path,
            isRoot: parent === null,
            isLeaf: false // Will be updated after children are processed
        };
        flatMap.set(document.id, node);
        breadcrumbs.set(document.id, path);
        // Find and add children
        const children = this.findChildren(document.id);
        for (const child of children) {
            const childNode = this.buildNodeRecursive(child, node, flatMap, breadcrumbs, path);
            node.children.push(childNode);
        }
        // Update isLeaf flag
        node.isLeaf = node.children.length === 0;
        return node;
    }
    /**
     * Find direct children of a document
     */
    findChildren(documentId) {
        const parentDoc = this.documents.get(documentId);
        if (!parentDoc) {
            return [];
        }
        // Method 1: Use explicit children list if available
        if (parentDoc.children && parentDoc.children.length > 0) {
            return parentDoc.children
                .map(childId => this.documents.get(childId))
                .filter((doc) => doc !== undefined)
                .sort((a, b) => a.title.localeCompare(b.title));
        }
        // Method 2: Find documents that reference this as parent
        const children = Array.from(this.documents.values())
            .filter(doc => doc.parent === documentId)
            .sort((a, b) => a.title.localeCompare(b.title));
        return children;
    }
    /**
     * Find the parent of a document
     */
    findParent(documentId) {
        const document = this.documents.get(documentId);
        if (!document || !document.parent) {
            return null;
        }
        return this.documents.get(document.parent) || null;
    }
    /**
     * Find all ancestors of a document (path to root)
     */
    findAncestors(documentId) {
        const ancestors = [];
        let currentId = documentId;
        while (currentId) {
            const parent = this.findParent(currentId);
            if (parent) {
                ancestors.unshift(parent); // Add to beginning for root-to-document order
                currentId = parent.id;
            }
            else {
                break;
            }
        }
        return ancestors;
    }
    /**
     * Find all descendants of a document
     */
    findDescendants(documentId) {
        const descendants = [];
        const queue = [documentId];
        const visited = new Set();
        while (queue.length > 0) {
            const currentId = queue.shift();
            if (visited.has(currentId))
                continue;
            visited.add(currentId);
            const children = this.findChildren(currentId);
            for (const child of children) {
                descendants.push(child);
                queue.push(child.id);
            }
        }
        return descendants;
    }
    /**
     * Find sibling documents (same parent)
     */
    findSiblings(documentId) {
        const document = this.documents.get(documentId);
        if (!document)
            return [];
        const parent = this.findParent(documentId);
        if (!parent) {
            // If no parent, find other root documents
            return Array.from(this.documents.values())
                .filter(doc => doc.hierarchyLevel === 1 && doc.id !== documentId)
                .sort((a, b) => a.title.localeCompare(b.title));
        }
        // Find all children of the parent, excluding the current document
        return this.findChildren(parent.id)
            .filter(child => child.id !== documentId);
    }
    /**
     * Find related documents based on cross-references
     */
    findRelatedDocuments(documentId) {
        const document = this.documents.get(documentId);
        if (!document)
            return [];
        const related = [];
        // Add documents from cross-references
        for (const ref of document.crossReferences) {
            const refDoc = this.documents.get(ref.id);
            if (refDoc) {
                related.push(refDoc);
            }
        }
        // Also find documents that reference this one
        for (const [id, doc] of this.documents) {
            if (id !== documentId) {
                const hasReference = doc.crossReferences.some(ref => ref.id === documentId);
                if (hasReference && !related.find(r => r.id === id)) {
                    related.push(doc);
                }
            }
        }
        return related.sort((a, b) => a.title.localeCompare(b.title));
    }
    /**
     * Get breadcrumb path for a document
     */
    getBreadcrumbs(documentId) {
        this.buildNavigationTree(); // Ensure tree is built
        const breadcrumbIds = this.navigationTree.breadcrumbs.get(documentId);
        if (!breadcrumbIds)
            return [];
        return breadcrumbIds
            .map(id => this.documents.get(id))
            .filter((doc) => doc !== undefined);
    }
    /**
     * Find the optimal reading path for a topic
     */
    findReadingPath(targetDocumentId) {
        const targetDoc = this.documents.get(targetDocumentId);
        if (!targetDoc)
            return [];
        const path = [];
        // Start with Level 1 overview if it exists
        const ancestors = this.findAncestors(targetDocumentId);
        const level1Ancestor = ancestors.find(doc => doc.hierarchyLevel === 1);
        if (level1Ancestor && level1Ancestor.id !== targetDocumentId) {
            path.push(level1Ancestor);
        }
        // Add Level 2 implementation guide if it exists
        const level2Ancestor = ancestors.find(doc => doc.hierarchyLevel === 2);
        if (level2Ancestor && level2Ancestor.id !== targetDocumentId) {
            path.push(level2Ancestor);
        }
        // Add the target document
        path.push(targetDoc);
        // If target is high-level, suggest relevant lower-level documents
        if (targetDoc.hierarchyLevel <= 2) {
            const relevantChildren = this.findChildren(targetDocumentId)
                .filter(child => child.hierarchyLevel === targetDoc.hierarchyLevel + 1)
                .slice(0, 3); // Limit to top 3 suggestions
            path.push(...relevantChildren);
        }
        return path;
    }
    /**
     * Suggest next documents to read
     */
    suggestNextDocuments(currentDocumentId) {
        const currentDoc = this.documents.get(currentDocumentId);
        if (!currentDoc)
            return [];
        const suggestions = [];
        // Suggest children (next level down)
        const children = this.findChildren(currentDocumentId);
        suggestions.push(...children.slice(0, 3));
        // Suggest siblings (same level)
        const siblings = this.findSiblings(currentDocumentId);
        suggestions.push(...siblings.slice(0, 2));
        // Suggest related documents
        const related = this.findRelatedDocuments(currentDocumentId);
        suggestions.push(...related.slice(0, 2));
        // Remove duplicates and return
        const uniqueSuggestions = suggestions.filter((doc, index, array) => array.findIndex(d => d.id === doc.id) === index);
        return uniqueSuggestions.slice(0, 5); // Limit total suggestions
    }
    /**
     * Update references when a document is added, removed, or modified
     */
    updateReferences(documentId, operation) {
        if (operation === 'remove') {
            // Remove references to the deleted document
            for (const [id, doc] of this.documents) {
                // Remove from children lists
                doc.children = doc.children.filter(childId => childId !== documentId);
                // Remove from cross-references
                doc.crossReferences = doc.crossReferences.filter(ref => ref.id !== documentId);
                // Clear parent reference if it pointed to deleted document
                if (doc.parent === documentId) {
                    doc.parent = undefined;
                }
            }
        }
    }
    /**
     * Validate hierarchy structure
     */
    validateHierarchy() {
        const issues = [];
        // Check for orphaned documents (no parent and not Level 1)
        for (const [id, doc] of this.documents) {
            if (doc.hierarchyLevel > 1 && !doc.parent) {
                const hasReferenceParent = Array.from(this.documents.values())
                    .some(parentDoc => parentDoc.children.includes(id));
                if (!hasReferenceParent) {
                    issues.push(`Document "${doc.title}" (Level ${doc.hierarchyLevel}) has no parent`);
                }
            }
        }
        // Check for broken parent references
        for (const [id, doc] of this.documents) {
            if (doc.parent && !this.documents.has(doc.parent)) {
                issues.push(`Document "${doc.title}" references non-existent parent: ${doc.parent}`);
            }
        }
        // Check for broken child references
        for (const [id, doc] of this.documents) {
            for (const childId of doc.children) {
                if (!this.documents.has(childId)) {
                    issues.push(`Document "${doc.title}" references non-existent child: ${childId}`);
                }
            }
        }
        // Check for circular references
        for (const [id, doc] of this.documents) {
            if (this.hasCircularReference(id, new Set())) {
                issues.push(`Document "${doc.title}" has circular reference in hierarchy`);
            }
        }
        return {
            isValid: issues.length === 0,
            issues
        };
    }
    /**
     * Check for circular references starting from a document
     */
    hasCircularReference(documentId, visited) {
        if (visited.has(documentId)) {
            return true;
        }
        visited.add(documentId);
        const doc = this.documents.get(documentId);
        if (doc?.parent) {
            return this.hasCircularReference(doc.parent, visited);
        }
        return false;
    }
    /**
     * Get navigation statistics
     */
    getNavigationStats() {
        const stats = {
            totalDocuments: this.documents.size,
            documentsByLevel: { 1: 0, 2: 0, 3: 0, 4: 0 },
            orphanedDocuments: 0,
            maxDepth: 0,
            averageChildren: 0
        };
        let totalChildren = 0;
        let documentsWithChildren = 0;
        for (const [id, doc] of this.documents) {
            stats.documentsByLevel[doc.hierarchyLevel]++;
            // Check for orphaned documents
            if (doc.hierarchyLevel > 1 && !doc.parent && !this.hasReferenceParent(id)) {
                stats.orphanedDocuments++;
            }
            // Count children
            const childrenCount = this.findChildren(id).length;
            if (childrenCount > 0) {
                totalChildren += childrenCount;
                documentsWithChildren++;
            }
            // Track depth
            const ancestors = this.findAncestors(id);
            stats.maxDepth = Math.max(stats.maxDepth, ancestors.length + 1);
        }
        stats.averageChildren = documentsWithChildren > 0 ? totalChildren / documentsWithChildren : 0;
        return stats;
    }
    /**
     * Check if a document has a parent that references it
     */
    hasReferenceParent(documentId) {
        return Array.from(this.documents.values())
            .some(doc => doc.children.includes(documentId));
    }
}
//# sourceMappingURL=HierarchyNavigator.js.map