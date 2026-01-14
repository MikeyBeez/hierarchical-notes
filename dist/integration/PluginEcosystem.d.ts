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
import { HierarchicalDocument } from '../types/HierarchicalDocument.js';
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
    compatibility: {
        minSystemVersion: string;
        maxSystemVersion?: string;
        requiredFeatures: string[];
        optionalFeatures: string[];
    };
    main: string;
    permissions: PluginPermission[];
    hooks: string[];
    apis: string[];
    dependencies: Record<string, string>;
    peerDependencies?: Record<string, string>;
    category: 'integration' | 'ui' | 'analysis' | 'automation' | 'extension';
    tags: string[];
    pricing?: {
        type: 'free' | 'paid' | 'freemium' | 'subscription';
        price?: number;
        currency?: string;
    };
    configSchema?: {
        type: 'object';
        properties: Record<string, any>;
        required?: string[];
    };
}
export interface PluginPermission {
    type: 'read_documents' | 'write_documents' | 'network_access' | 'file_system' | 'user_data' | 'system_integration';
    scope?: string[];
    description: string;
    required: boolean;
}
export interface PluginContext {
    search: HierarchicalSearch;
    navigator: SmartNavigator;
    generator: DocGenerator;
    obsidian?: ObsidianIntegration;
    brain?: BrainIntegration;
    maintenance?: MaintenanceEngine;
    collaboration?: CollaborationEngine;
    logger: PluginLogger;
    storage: PluginStorage;
    events: EventEmitter;
    config: Record<string, any>;
    version: string;
    environment: 'development' | 'production' | 'test';
    pluginId: string;
    pluginPath: string;
}
export interface PluginAPI {
    onLoad?(context: PluginContext): Promise<void> | void;
    onUnload?(context: PluginContext): Promise<void> | void;
    onUpdate?(context: PluginContext, oldVersion: string): Promise<void> | void;
    onDocumentProcess?(document: HierarchicalDocument, context: PluginContext): Promise<HierarchicalDocument> | HierarchicalDocument;
    onDocumentSave?(document: HierarchicalDocument, context: PluginContext): Promise<void> | void;
    onDocumentDelete?(documentId: string, context: PluginContext): Promise<void> | void;
    onSearchQuery?(query: string, context: PluginContext): Promise<string> | string;
    onSearchResults?(results: any[], query: string, context: PluginContext): Promise<any[]> | any[];
    onNavigationSuggestion?(suggestions: any[], context: PluginContext): Promise<any[]> | any[];
    onPathGeneration?(path: any[], context: PluginContext): Promise<any[]> | any[];
    onUIRender?(element: string, context: PluginContext): Promise<string> | string;
    onUserAction?(action: string, data: any, context: PluginContext): Promise<void> | void;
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
    getUpdates(): Promise<Array<{
        name: string;
        currentVersion: string;
        latestVersion: string;
    }>>;
}
export interface PluginDevelopmentTools {
    createPlugin(name: string, template: 'basic' | 'integration' | 'ui' | 'analysis'): Promise<string>;
    testPlugin(pluginPath: string): Promise<{
        success: boolean;
        errors: string[];
    }>;
    validateManifest(manifest: PluginManifest): {
        valid: boolean;
        errors: string[];
    };
    generateDocs(pluginPath: string): Promise<string>;
    packagePlugin(pluginPath: string, outputPath: string): Promise<void>;
}
export declare class PluginEcosystem extends EventEmitter {
    private plugins;
    private hooks;
    private pluginStorages;
    private systemAPIs;
    private pluginsDirectory;
    private developmentMode;
    constructor(systemAPIs: {
        search: HierarchicalSearch;
        navigator: SmartNavigator;
        generator: DocGenerator;
        obsidian?: ObsidianIntegration;
        brain?: BrainIntegration;
        maintenance?: MaintenanceEngine;
        collaboration?: CollaborationEngine;
    }, pluginsDirectory?: string, developmentMode?: boolean);
    /**
     * Initialize plugin ecosystem and discover available plugins
     */
    initialize(): Promise<void>;
    /**
     * Discover plugins in the plugins directory
     */
    discoverPlugins(): Promise<void>;
    /**
     * Load a plugin from a directory
     */
    loadPlugin(pluginPath: string): Promise<boolean>;
    /**
     * Unload a plugin
     */
    unloadPlugin(pluginName: string): Promise<boolean>;
    /**
     * Execute hook for all registered plugins
     */
    executeHook(hookName: string, ...args: any[]): Promise<any[]>;
    /**
     * Call a specific method on a plugin
     */
    callPlugin(pluginName: string, methodName: string, ...args: any[]): Promise<any>;
    /**
     * Get plugin information
     */
    getPlugin(pluginName: string): LoadedPlugin | null;
    /**
     * List all loaded plugins
     */
    listPlugins(): Array<{
        name: string;
        version: string;
        status: string;
        category: string;
    }>;
    /**
     * Get plugin ecosystem statistics
     */
    getStatistics(): {
        totalPlugins: number;
        activePlugins: number;
        pluginsByCategory: Record<string, number>;
        totalHooks: number;
        averageExecutionTime: number;
        mostUsedPlugins: Array<{
            name: string;
            callCount: number;
        }>;
    };
    /**
     * Development tools for plugin creation
     */
    getDevelopmentTools(): PluginDevelopmentTools;
    /**
     * Stop plugin ecosystem and unload all plugins
     */
    stop(): Promise<void>;
    private createPluginContext;
    private createPluginStorage;
    private createPluginLogger;
    private validateManifest;
    private isCompatible;
    private registerPluginHooks;
    private unregisterPluginHooks;
    private executePluginMethod;
    private createPluginFromTemplate;
    private testPlugin;
    private generatePluginDocs;
    private packagePlugin;
}
export default PluginEcosystem;
//# sourceMappingURL=PluginEcosystem.d.ts.map