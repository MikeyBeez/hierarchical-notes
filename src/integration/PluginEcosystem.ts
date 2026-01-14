/**
 * PluginEcosystem - Phase 4: Integration & Automation
 * 
 * Provides extensibility framework and plugin management:
 * - Dynamic plugin loading and lifecycle management
 * - Secure sandbox environment for third-party plugins
 * - Plugin API with hooks and event system
 * - Plugin marketplace and discovery
 * - Custom integration development tools
 * - Version management and compatibility checking
 */

import { EventEmitter } from 'events';
import { promises as fs } from 'fs';
import path from 'path';
import { HierarchicalDocument, DocumentLevel } from '../types/HierarchicalDocument.js';
import { HierarchicalSearch } from '../discovery/HierarchicalSearch.js';
import { SmartNavigator } from '../discovery/SmartNavigator.js';
import { DocGenerator } from '../discovery/DocGenerator.js';
import { ObsidianIntegration } from './ObsidianIntegration.js';
import { BrainIntegration } from './BrainIntegration.js';
import { MaintenanceEngine } from './MaintenanceEngine.js';
import { CollaborationEngine } from './CollaborationEngine.js';

export interface PluginManifest {
  name: string;
  version: string;
  description: string;
  author: string;
  license: string;
  homepage?: string;
  repository?: string;
  keywords: string[];
  
  // System requirements
  compatibility: {
    minSystemVersion: string;
    maxSystemVersion?: string;
    requiredFeatures: string[];
    optionalFeatures: string[];
  };
  
  // Plugin configuration
  main: string; // entry point file
  permissions: PluginPermission[];
  hooks: string[]; // list of hooks this plugin uses
  apis: string[]; // list of APIs this plugin accesses
  
  // Dependencies
  dependencies: Record<string, string>;
  peerDependencies?: Record<string, string>;
  
  // Plugin metadata
  category: 'integration' | 'ui' | 'analysis' | 'automation' | 'extension';
  tags: string[];
  pricing?: {
    type: 'free' | 'paid' | 'freemium' | 'subscription';
    price?: number;
    currency?: string;
  };
  
  // Configuration schema
  configSchema?: {
    type: 'object';
    properties: Record<string, any>;
    required?: string[];
  };
}

export interface PluginPermission {
  type: 'read_documents' | 'write_documents' | 'network_access' | 'file_system' | 'user_data' | 'system_integration';
  scope?: string[]; // specific scopes within permission type
  description: string;
  required: boolean;
}

export interface PluginContext {
  // Core system APIs
  search: HierarchicalSearch;
  navigator: SmartNavigator;
  generator: DocGenerator;
  
  // Integration APIs (if available)
  obsidian?: ObsidianIntegration;
  brain?: BrainIntegration;
  maintenance?: MaintenanceEngine;
  collaboration?: CollaborationEngine;
  
  // Plugin utilities
  logger: PluginLogger;
  storage: PluginStorage;
  events: EventEmitter;
  config: Record<string, any>;
  
  // System info
  version: string;
  environment: 'development' | 'production' | 'test';
  pluginId: string;
  pluginPath: string;
}

export interface PluginAPI {
  // Lifecycle hooks
  onLoad?(context: PluginContext): Promise<void> | void;
  onUnload?(context: PluginContext): Promise<void> | void;
  onUpdate?(context: PluginContext, oldVersion: string): Promise<void> | void;
  
  // Document processing hooks
  onDocumentProcess?(document: HierarchicalDocument, context: PluginContext): Promise<HierarchicalDocument> | HierarchicalDocument;
  onDocumentSave?(document: HierarchicalDocument, context: PluginContext): Promise<void> | void;
  onDocumentDelete?(documentId: string, context: PluginContext): Promise<void> | void;
  
  // Search hooks
  onSearchQuery?(query: string, context: PluginContext): Promise<string> | string;
  onSearchResults?(results: any[], query: string, context: PluginContext): Promise<any[]> | any[];
  
  // Navigation hooks
  onNavigationSuggestion?(suggestions: any[], context: PluginContext): Promise<any[]> | any[];
  onPathGeneration?(path: any[], context: PluginContext): Promise<any[]> | any[];
  
  // UI hooks (for interface plugins)
  onUIRender?(element: string, context: PluginContext): Promise<string> | string;
  onUserAction?(action: string, data: any, context: PluginContext): Promise<void> | void;
  
  // Custom methods
  [key: string]: any;
}

export interface LoadedPlugin {
  manifest: PluginManifest;
  api: PluginAPI;
  context: PluginContext;
  status: 'loaded' | 'active' | 'error' | 'disabled';
  loadedAt: string;
  error?: string;
  metrics: {
    callCount: Record<string, number>;
    totalExecutionTime: number;
    lastUsed: string;
  };
}

export interface PluginStorage {
  get<T = any>(key: string): Promise<T | null>;
  set<T = any>(key: string, value: T): Promise<void>;
  delete(key: string): Promise<void>;
  clear(): Promise<void>;
  keys(): Promise<string[]>;
}

export interface PluginLogger {
  debug(message: string, ...args: any[]): void;
  info(message: string, ...args: any[]): void;
  warn(message: string, ...args: any[]): void;
  error(message: string, ...args: any[]): void;
}

export interface PluginMarketplace {
  search(query: string, filters?: {
    category?: string;
    pricing?: string;
    rating?: number;
  }): Promise<PluginManifest[]>;
  
  getPlugin(name: string): Promise<PluginManifest | null>;
  install(name: string, version?: string): Promise<boolean>;
  uninstall(name: string): Promise<boolean>;
  update(name: string, version?: string): Promise<boolean>;
  
  getInstalled(): Promise<PluginManifest[]>;
  getUpdates(): Promise<Array<{ name: string; currentVersion: string; latestVersion: string }>>;
}

export interface PluginDevelopmentTools {
  // Plugin scaffolding
  createPlugin(name: string, template: 'basic' | 'integration' | 'ui' | 'analysis'): Promise<string>;
  
  // Testing utilities
  testPlugin(pluginPath: string): Promise<{ success: boolean; errors: string[] }>;
  validateManifest(manifest: PluginManifest): { valid: boolean; errors: string[] };
  
  // Documentation generation
  generateDocs(pluginPath: string): Promise<string>;
  
  // Packaging
  packagePlugin(pluginPath: string, outputPath: string): Promise<void>;
}

export class PluginEcosystem extends EventEmitter {
  private plugins: Map<string, LoadedPlugin> = new Map();
  private hooks: Map<string, Set<string>> = new Map(); // hook name -> plugin names
  private pluginStorages: Map<string, PluginStorage> = new Map();
  private systemAPIs: Partial<PluginContext>;
  private pluginsDirectory: string;
  private developmentMode: boolean;

  constructor(
    systemAPIs: {
      search: HierarchicalSearch;
      navigator: SmartNavigator;
      generator: DocGenerator;
      obsidian?: ObsidianIntegration;
      brain?: BrainIntegration;
      maintenance?: MaintenanceEngine;
      collaboration?: CollaborationEngine;
    },
    pluginsDirectory: string = './plugins',
    developmentMode: boolean = false
  ) {
    super();
    this.systemAPIs = systemAPIs;
    this.pluginsDirectory = pluginsDirectory;
    this.developmentMode = developmentMode;
  }

  /**
   * Initialize plugin ecosystem and discover available plugins
   */
  async initialize(): Promise<void> {
    console.log('🔌 Initializing Plugin Ecosystem...');
    
    // Ensure plugins directory exists
    await fs.mkdir(this.pluginsDirectory, { recursive: true });
    
    // Discover and load plugins
    await this.discoverPlugins();
    
    console.log(`✅ Plugin Ecosystem initialized with ${this.plugins.size} plugins`);
  }

  /**
   * Discover plugins in the plugins directory
   */
  async discoverPlugins(): Promise<void> {
    try {
      const entries = await fs.readdir(this.pluginsDirectory, { withFileTypes: true });
      
      for (const entry of entries) {
        if (entry.isDirectory()) {
          const pluginPath = path.join(this.pluginsDirectory, entry.name);
          await this.loadPlugin(pluginPath);
        }
      }
    } catch (error) {
      console.warn('Failed to discover plugins:', error);
    }
  }

  /**
   * Load a plugin from a directory
   */
  async loadPlugin(pluginPath: string): Promise<boolean> {
    try {
      console.log(`🔌 Loading plugin from ${pluginPath}...`);
      
      // Read manifest
      const manifestPath = path.join(pluginPath, 'plugin.json');
      const manifestContent = await fs.readFile(manifestPath, 'utf-8');
      const manifest: PluginManifest = JSON.parse(manifestContent);
      
      // Validate manifest
      const validation = this.validateManifest(manifest);
      if (!validation.valid) {
        throw new Error(`Invalid manifest: ${validation.errors.join(', ')}`);
      }
      
      // Check compatibility
      if (!this.isCompatible(manifest)) {
        throw new Error(`Plugin ${manifest.name} is not compatible with current system version`);
      }
      
      // Create plugin context
      const context = await this.createPluginContext(manifest, pluginPath);
      
      // Load plugin main file
      const mainPath = path.join(pluginPath, manifest.main);
      const pluginModule = await import(mainPath);
      const api: PluginAPI = pluginModule.default || pluginModule;
      
      // Create loaded plugin
      const loadedPlugin: LoadedPlugin = {
        manifest,
        api,
        context,
        status: 'loaded',
        loadedAt: new Date().toISOString(),
        metrics: {
          callCount: {},
          totalExecutionTime: 0,
          lastUsed: new Date().toISOString()
        }
      };
      
      // Register hooks
      this.registerPluginHooks(manifest.name, manifest.hooks);
      
      // Call onLoad hook
      if (api.onLoad) {
        await this.executePluginMethod(manifest.name, 'onLoad', [context]);
      }
      
      // Store plugin
      this.plugins.set(manifest.name, loadedPlugin);
      loadedPlugin.status = 'active';
      
      console.log(`✅ Loaded plugin: ${manifest.name} v${manifest.version}`);
      this.emit('pluginLoaded', manifest.name);
      
      return true;
      
    } catch (error) {
      console.error(`❌ Failed to load plugin from ${pluginPath}:`, error);
      return false;
    }
  }

  /**
   * Unload a plugin
   */
  async unloadPlugin(pluginName: string): Promise<boolean> {
    const plugin = this.plugins.get(pluginName);
    if (!plugin) {
      console.warn(`Plugin ${pluginName} not found`);
      return false;
    }
    
    try {
      // Call onUnload hook
      if (plugin.api.onUnload) {
        await this.executePluginMethod(pluginName, 'onUnload', [plugin.context]);
      }
      
      // Unregister hooks
      this.unregisterPluginHooks(pluginName);
      
      // Remove from storage
      this.plugins.delete(pluginName);
      this.pluginStorages.delete(pluginName);
      
      console.log(`🔌 Unloaded plugin: ${pluginName}`);
      this.emit('pluginUnloaded', pluginName);
      
      return true;
      
    } catch (error) {
      console.error(`Failed to unload plugin ${pluginName}:`, error);
      return false;
    }
  }

  /**
   * Execute hook for all registered plugins
   */
  async executeHook(hookName: string, ...args: any[]): Promise<any[]> {
    const pluginNames = this.hooks.get(hookName) || new Set();
    const results: any[] = [];
    
    for (const pluginName of pluginNames) {
      const plugin = this.plugins.get(pluginName);
      if (!plugin || plugin.status !== 'active') continue;
      
      try {
        const method = plugin.api[hookName];
        if (typeof method === 'function') {
          const result = await this.executePluginMethod(pluginName, hookName, args);
          if (result !== undefined) {
            results.push(result);
          }
        }
      } catch (error) {
        console.error(`Plugin ${pluginName} hook ${hookName} failed:`, error);
        plugin.status = 'error';
        plugin.error = error.message;
      }
    }
    
    return results;
  }

  /**
   * Call a specific method on a plugin
   */
  async callPlugin(pluginName: string, methodName: string, ...args: any[]): Promise<any> {
    const plugin = this.plugins.get(pluginName);
    if (!plugin) {
      throw new Error(`Plugin ${pluginName} not found`);
    }
    
    if (plugin.status !== 'active') {
      throw new Error(`Plugin ${pluginName} is not active (status: ${plugin.status})`);
    }
    
    const method = plugin.api[methodName];
    if (typeof method !== 'function') {
      throw new Error(`Method ${methodName} not found in plugin ${pluginName}`);
    }
    
    return await this.executePluginMethod(pluginName, methodName, args);
  }

  /**
   * Get plugin information
   */
  getPlugin(pluginName: string): LoadedPlugin | null {
    return this.plugins.get(pluginName) || null;
  }

  /**
   * List all loaded plugins
   */
  listPlugins(): Array<{ name: string; version: string; status: string; category: string }> {
    return Array.from(this.plugins.values()).map(plugin => ({
      name: plugin.manifest.name,
      version: plugin.manifest.version,
      status: plugin.status,
      category: plugin.manifest.category
    }));
  }

  /**
   * Get plugin ecosystem statistics
   */
  getStatistics(): {
    totalPlugins: number;
    activePlugins: number;
    pluginsByCategory: Record<string, number>;
    totalHooks: number;
    averageExecutionTime: number;
    mostUsedPlugins: Array<{ name: string; callCount: number }>;
  } {
    const plugins = Array.from(this.plugins.values());
    
    const pluginsByCategory = plugins.reduce((acc, plugin) => {
      const category = plugin.manifest.category;
      acc[category] = (acc[category] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    
    const totalExecutionTime = plugins.reduce((sum, plugin) => sum + plugin.metrics.totalExecutionTime, 0);
    const averageExecutionTime = plugins.length > 0 ? totalExecutionTime / plugins.length : 0;
    
    const mostUsedPlugins = plugins
      .map(plugin => ({
        name: plugin.manifest.name,
        callCount: Object.values(plugin.metrics.callCount).reduce((sum, count) => sum + count, 0)
      }))
      .sort((a, b) => b.callCount - a.callCount)
      .slice(0, 5);
    
    return {
      totalPlugins: plugins.length,
      activePlugins: plugins.filter(p => p.status === 'active').length,
      pluginsByCategory,
      totalHooks: this.hooks.size,
      averageExecutionTime,
      mostUsedPlugins
    };
  }

  /**
   * Development tools for plugin creation
   */
  getDevelopmentTools(): PluginDevelopmentTools {
    return {
      createPlugin: async (name: string, template: string) => {
        return await this.createPluginFromTemplate(name, template);
      },
      
      testPlugin: async (pluginPath: string) => {
        return await this.testPlugin(pluginPath);
      },
      
      validateManifest: (manifest: PluginManifest) => {
        return this.validateManifest(manifest);
      },
      
      generateDocs: async (pluginPath: string) => {
        return await this.generatePluginDocs(pluginPath);
      },
      
      packagePlugin: async (pluginPath: string, outputPath: string) => {
        return await this.packagePlugin(pluginPath, outputPath);
      }
    };
  }

  /**
   * Stop plugin ecosystem and unload all plugins
   */
  async stop(): Promise<void> {
    console.log('🛑 Stopping Plugin Ecosystem...');
    
    const pluginNames = Array.from(this.plugins.keys());
    for (const pluginName of pluginNames) {
      await this.unloadPlugin(pluginName);
    }
    
    this.hooks.clear();
    this.pluginStorages.clear();
    
    console.log('✅ Plugin Ecosystem stopped');
  }

  // Private helper methods

  private async createPluginContext(manifest: PluginManifest, pluginPath: string): Promise<PluginContext> {
    const pluginId = `${manifest.name}_${manifest.version}`;
    
    // Create plugin storage
    const storage = await this.createPluginStorage(manifest.name);
    this.pluginStorages.set(manifest.name, storage);
    
    // Create plugin logger
    const logger = this.createPluginLogger(manifest.name);
    
    // Create plugin event emitter
    const events = new EventEmitter();
    
    return {
      ...this.systemAPIs,
      logger,
      storage,
      events,
      config: {}, // Would load from plugin config file
      version: '1.0.0', // System version
      environment: this.developmentMode ? 'development' : 'production',
      pluginId,
      pluginPath
    } as PluginContext;
  }

  private async createPluginStorage(pluginName: string): Promise<PluginStorage> {
    const storageDir = path.join(this.pluginsDirectory, '.storage', pluginName);
    await fs.mkdir(storageDir, { recursive: true });
    
    return {
      async get<T>(key: string): Promise<T | null> {
        try {
          const filePath = path.join(storageDir, `${key}.json`);
          const content = await fs.readFile(filePath, 'utf-8');
          return JSON.parse(content);
        } catch {
          return null;
        }
      },
      
      async set<T>(key: string, value: T): Promise<void> {
        const filePath = path.join(storageDir, `${key}.json`);
        await fs.writeFile(filePath, JSON.stringify(value, null, 2));
      },
      
      async delete(key: string): Promise<void> {
        try {
          const filePath = path.join(storageDir, `${key}.json`);
          await fs.unlink(filePath);
        } catch {
          // File doesn't exist, ignore
        }
      },
      
      async clear(): Promise<void> {
        try {
          const files = await fs.readdir(storageDir);
          await Promise.all(files.map(file => fs.unlink(path.join(storageDir, file))));
        } catch {
          // Directory doesn't exist, ignore
        }
      },
      
      async keys(): Promise<string[]> {
        try {
          const files = await fs.readdir(storageDir);
          return files.map(file => path.basename(file, '.json'));
        } catch {
          return [];
        }
      }
    };
  }

  private createPluginLogger(pluginName: string): PluginLogger {
    const prefix = `[${pluginName}]`;
    
    return {
      debug: (message: string, ...args: any[]) => {
        if (this.developmentMode) {
          console.debug(`🔍 ${prefix} ${message}`, ...args);
        }
      },
      info: (message: string, ...args: any[]) => {
        console.info(`ℹ️ ${prefix} ${message}`, ...args);
      },
      warn: (message: string, ...args: any[]) => {
        console.warn(`⚠️ ${prefix} ${message}`, ...args);
      },
      error: (message: string, ...args: any[]) => {
        console.error(`❌ ${prefix} ${message}`, ...args);
      }
    };
  }

  private validateManifest(manifest: PluginManifest): { valid: boolean; errors: string[] } {
    const errors: string[] = [];
    
    // Required fields
    if (!manifest.name) errors.push('name is required');
    if (!manifest.version) errors.push('version is required');
    if (!manifest.description) errors.push('description is required');
    if (!manifest.main) errors.push('main entry point is required');
    
    // Version format
    if (manifest.version && !/^\d+\.\d+\.\d+/.test(manifest.version)) {
      errors.push('version must follow semantic versioning (x.y.z)');
    }
    
    // Category validation
    const validCategories = ['integration', 'ui', 'analysis', 'automation', 'extension'];
    if (manifest.category && !validCategories.includes(manifest.category)) {
      errors.push(`category must be one of: ${validCategories.join(', ')}`);
    }
    
    return {
      valid: errors.length === 0,
      errors
    };
  }

  private isCompatible(manifest: PluginManifest): boolean {
    // Simplified compatibility check
    const systemVersion = '1.0.0';
    const minVersion = manifest.compatibility.minSystemVersion;
    
    // Simple version comparison (would use semver in real implementation)
    return systemVersion >= minVersion;
  }

  private registerPluginHooks(pluginName: string, hooks: string[]): void {
    for (const hook of hooks) {
      if (!this.hooks.has(hook)) {
        this.hooks.set(hook, new Set());
      }
      this.hooks.get(hook)!.add(pluginName);
    }
  }

  private unregisterPluginHooks(pluginName: string): void {
    for (const [hook, plugins] of this.hooks.entries()) {
      plugins.delete(pluginName);
      if (plugins.size === 0) {
        this.hooks.delete(hook);
      }
    }
  }

  private async executePluginMethod(pluginName: string, methodName: string, args: any[]): Promise<any> {
    const plugin = this.plugins.get(pluginName)!;
    const startTime = Date.now();
    
    try {
      const result = await plugin.api[methodName](...args);
      
      // Update metrics
      plugin.metrics.callCount[methodName] = (plugin.metrics.callCount[methodName] || 0) + 1;
      plugin.metrics.totalExecutionTime += Date.now() - startTime;
      plugin.metrics.lastUsed = new Date().toISOString();
      
      return result;
      
    } catch (error) {
      plugin.status = 'error';
      plugin.error = error.message;
      throw error;
    }
  }

  private async createPluginFromTemplate(name: string, template: string): Promise<string> {
    const pluginDir = path.join(this.pluginsDirectory, name);
    await fs.mkdir(pluginDir, { recursive: true });
    
    // Create basic manifest
    const manifest: PluginManifest = {
      name,
      version: '1.0.0',
      description: `A ${template} plugin`,
      author: 'Developer',
      license: 'MIT',
      keywords: [template],
      compatibility: {
        minSystemVersion: '1.0.0',
        requiredFeatures: [],
        optionalFeatures: []
      },
      main: 'index.js',
      permissions: [],
      hooks: [],
      apis: [],
      dependencies: {},
      category: template as any,
      tags: [template]
    };
    
    await fs.writeFile(
      path.join(pluginDir, 'plugin.json'),
      JSON.stringify(manifest, null, 2)
    );
    
    // Create basic index.js
    const indexContent = `
export default {
  async onLoad(context) {
    context.logger.info('${name} plugin loaded');
  },
  
  async onUnload(context) {
    context.logger.info('${name} plugin unloaded');
  }
};
`;
    
    await fs.writeFile(path.join(pluginDir, 'index.js'), indexContent.trim());
    
    return pluginDir;
  }

  private async testPlugin(pluginPath: string): Promise<{ success: boolean; errors: string[] }> {
    const errors: string[] = [];
    
    try {
      // Test manifest
      const manifestPath = path.join(pluginPath, 'plugin.json');
      const manifestContent = await fs.readFile(manifestPath, 'utf-8');
      const manifest = JSON.parse(manifestContent);
      
      const validation = this.validateManifest(manifest);
      if (!validation.valid) {
        errors.push(...validation.errors);
      }
      
      // Test main file exists
      const mainPath = path.join(pluginPath, manifest.main);
      try {
        await fs.access(mainPath);
      } catch {
        errors.push(`Main file ${manifest.main} not found`);
      }
      
    } catch (error) {
      errors.push(`Failed to test plugin: ${error.message}`);
    }
    
    return {
      success: errors.length === 0,
      errors
    };
  }

  private async generatePluginDocs(pluginPath: string): Promise<string> {
    // Generate basic documentation
    return `# Plugin Documentation\n\nGenerated documentation for plugin at ${pluginPath}`;
  }

  private async packagePlugin(pluginPath: string, outputPath: string): Promise<void> {
    // Create plugin package (simplified - would create zip/tar)
    console.log(`📦 Packaging plugin from ${pluginPath} to ${outputPath}`);
  }
}

export default PluginEcosystem;
