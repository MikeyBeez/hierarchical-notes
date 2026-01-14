---
title: API Integration Guide
tags: [implementation, api, guide]
---

# API Integration Guide

## Setup Instructions

### 1. Installation
```bash
npm install hierarchical-notes
```

### 2. Basic Configuration
```javascript
import { HierarchicalNotes } from 'hierarchical-notes';

const notes = new HierarchicalNotes({
  userLevel: 'intermediate'
});
```

### 3. Obsidian Integration
```javascript
import { ObsidianIntegration } from 'hierarchical-notes';

const integration = new ObsidianIntegration({
  vaultPath: '/path/to/vault',
  autoTagging: true,
  generateTemplates: true
});
```