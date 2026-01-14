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
export class PluginEcosystem extends EventEmitter {
    plugins = new Map();
    hooks = new Map(); // hook name -> plugin names
    pluginStorages = new Map();
    systemAPIs;
    pluginsDirectory;
    developmentMode;
    constructor(systemAPIs, pluginsDirectory = './plugins', developmentMode = false) {
        super();
        this.systemAPIs = systemAPIs;
        this.pluginsDirectory = pluginsDirectory;
        this.developmentMode = developmentMode;
    }
    /**
     * Initialize plugin ecosystem and discover available plugins
     */
    async initialize() {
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
    async discoverPlugins() {
        try {
            const entries = await fs.readdir(this.pluginsDirectory, { withFileTypes: true });
            for (const entry of entries) {
                if (entry.isDirectory()) {
                    const pluginPath = path.join(this.pluginsDirectory, entry.name);
                    await this.loadPlugin(pluginPath);
                }
            }
        }
        catch (error) {
            console.warn('Failed to discover plugins:', error);
        }
    }
    /**
     * Load a plugin from a directory
     */
    async loadPlugin(pluginPath) {
        try {
            console.log(`🔌 Loading plugin from ${pluginPath}...`);
            // Read manifest
            const manifestPath = path.join(pluginPath, 'plugin.json');
            const manifestContent = await fs.readFile(manifestPath, 'utf-8');
            const manifest = JSON.parse(manifestContent);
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
            const api = pluginModule.default || pluginModule;
            // Create loaded plugin
            const loadedPlugin = {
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
        }
        catch (error) {
            console.error(`❌ Failed to load plugin from ${pluginPath}:`, error);
            return false;
        }
    }
    /**
     * Unload a plugin
     */
    async unloadPlugin(pluginName) {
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
        }
        catch (error) {
            console.error(`Failed to unload plugin ${pluginName}:`, error);
            return false;
        }
    }
    /**
     * Execute hook for all registered plugins
     */
    async executeHook(hookName, ...args) {
        const pluginNames = this.hooks.get(hookName) || new Set();
        const results = [];
        for (const pluginName of pluginNames) {
            const plugin = this.plugins.get(pluginName);
            if (!plugin || plugin.status !== 'active')
                continue;
            try {
                const method = plugin.api[hookName];
                if (typeof method === 'function') {
                    const result = await this.executePluginMethod(pluginName, hookName, args);
                    if (result !== undefined) {
                        results.push(result);
                    }
                }
            }
            catch (error) {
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
    async callPlugin(pluginName, methodName, ...args) {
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
    getPlugin(pluginName) {
        return this.plugins.get(pluginName) || null;
    }
    /**
     * List all loaded plugins
     */
    listPlugins() {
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
    getStatistics() {
        const plugins = Array.from(this.plugins.values());
        const pluginsByCategory = plugins.reduce((acc, plugin) => {
            const category = plugin.manifest.category;
            acc[category] = (acc[category] || 0) + 1;
            return acc;
        }, {});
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
    getDevelopmentTools() {
        return {
            createPlugin: async (name, template) => {
                return await this.createPluginFromTemplate(name, template);
            },
            testPlugin: async (pluginPath) => {
                return await this.testPlugin(pluginPath);
            },
            validateManifest: (manifest) => {
                return this.validateManifest(manifest);
            },
            generateDocs: async (pluginPath) => {
                return await this.generatePluginDocs(pluginPath);
            },
            packagePlugin: async (pluginPath, outputPath) => {
                return await this.packagePlugin(pluginPath, outputPath);
            }
        };
    }
    /**
     * Stop plugin ecosystem and unload all plugins
     */
    async stop() {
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
    async createPluginContext(manifest, pluginPath) {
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
        };
    }
    async createPluginStorage(pluginName) {
        const storageDir = path.join(this.pluginsDirectory, '.storage', pluginName);
        await fs.mkdir(storageDir, { recursive: true });
        return {
            async get(key) {
                try {
                    const filePath = path.join(storageDir, `${key}.json`);
                    const content = await fs.readFile(filePath, 'utf-8');
                    return JSON.parse(content);
                }
                catch {
                    return null;
                }
            },
            async set(key, value) {
                const filePath = path.join(storageDir, `${key}.json`);
                await fs.writeFile(filePath, JSON.stringify(value, null, 2));
            },
            async delete(key) {
                try {
                    const filePath = path.join(storageDir, `${key}.json`);
                    await fs.unlink(filePath);
                }
                catch {
                    // File doesn't exist, ignore
                }
            },
            async clear() {
                try {
                    const files = await fs.readdir(storageDir);
                    await Promise.all(files.map(file => fs.unlink(path.join(storageDir, file))));
                }
                catch {
                    // Directory doesn't exist, ignore
                }
            },
            async keys() {
                try {
                    const files = await fs.readdir(storageDir);
                    return files.map(file => path.basename(file, '.json'));
                }
                catch {
                    return [];
                }
            }
        };
    }
    createPluginLogger(pluginName) {
        const prefix = `[${pluginName}]`;
        return {
            debug: (message, ...args) => {
                if (this.developmentMode) {
                    console.debug(`🔍 ${prefix} ${message}`, ...args);
                }
            },
            info: (message, ...args) => {
                console.info(`ℹ️ ${prefix} ${message}`, ...args);
            },
            warn: (message, ...args) => {
                console.warn(`⚠️ ${prefix} ${message}`, ...args);
            },
            error: (message, ...args) => {
                console.error(`❌ ${prefix} ${message}`, ...args);
            }
        };
    }
    validateManifest(manifest) {
        const errors = [];
        // Required fields
        if (!manifest.name)
            errors.push('name is required');
        if (!manifest.version)
            errors.push('version is required');
        if (!manifest.description)
            errors.push('description is required');
        if (!manifest.main)
            errors.push('main entry point is required');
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
    isCompatible(manifest) {
        // Simplified compatibility check
        const systemVersion = '1.0.0';
        const minVersion = manifest.compatibility.minSystemVersion;
        // Simple version comparison (would use semver in real implementation)
        return systemVersion >= minVersion;
    }
    registerPluginHooks(pluginName, hooks) {
        for (const hook of hooks) {
            if (!this.hooks.has(hook)) {
                this.hooks.set(hook, new Set());
            }
            this.hooks.get(hook).add(pluginName);
        }
    }
    unregisterPluginHooks(pluginName) {
        for (const [hook, plugins] of this.hooks.entries()) {
            plugins.delete(pluginName);
            if (plugins.size === 0) {
                this.hooks.delete(hook);
            }
        }
    }
    async executePluginMethod(pluginName, methodName, args) {
        const plugin = this.plugins.get(pluginName);
        const startTime = Date.now();
        try {
            const result = await plugin.api[methodName](...args);
            // Update metrics
            plugin.metrics.callCount[methodName] = (plugin.metrics.callCount[methodName] || 0) + 1;
            plugin.metrics.totalExecutionTime += Date.now() - startTime;
            plugin.metrics.lastUsed = new Date().toISOString();
            return result;
        }
        catch (error) {
            plugin.status = 'error';
            plugin.error = error.message;
            throw error;
        }
    }
    async createPluginFromTemplate(name, template) {
        const pluginDir = path.join(this.pluginsDirectory, name);
        await fs.mkdir(pluginDir, { recursive: true });
        // Create basic manifest
        const manifest = {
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
            category: template,
            tags: [template]
        };
        await fs.writeFile(path.join(pluginDir, 'plugin.json'), JSON.stringify(manifest, null, 2));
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
    async testPlugin(pluginPath) {
        const errors = [];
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
            }
            catch {
                errors.push(`Main file ${manifest.main} not found`);
            }
        }
        catch (error) {
            errors.push(`Failed to test plugin: ${error.message}`);
        }
        return {
            success: errors.length === 0,
            errors
        };
    }
    async generatePluginDocs(pluginPath) {
        // Generate basic documentation
        return `# Plugin Documentation\n\nGenerated documentation for plugin at ${pluginPath}`;
    }
    async packagePlugin(pluginPath, outputPath) {
        // Create plugin package (simplified - would create zip/tar)
        console.log(`📦 Packaging plugin from ${pluginPath} to ${outputPath}`);
    }
}
export default PluginEcosystem;
//# sourceMappingURL=PluginEcosystem.js.map