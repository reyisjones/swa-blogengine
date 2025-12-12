import type { Plugin, PluginContext, HookHandler, Logger } from './types';

export class PluginManager {
  private plugins: Map<string, Plugin> = new Map();
  private hooks: Map<string, HookHandler[]> = new Map();
  private logger: Logger;

  constructor(logger?: Logger) {
    this.logger = logger || this.createDefaultLogger();
  }

  /**
   * Register a plugin
   */
  async registerPlugin(plugin: Plugin): Promise<void> {
    if (this.plugins.has(plugin.name)) {
      throw new Error(`Plugin "${plugin.name}" is already registered`);
    }

    try {
      const context = this.createPluginContext();
      await plugin.initialize(context);

      // Register plugin hooks
      if (plugin.hooks) {
        Object.entries(plugin.hooks).forEach(([hookName, handler]) => {
          if (handler) {
            this.registerHook(hookName, handler as HookHandler);
          }
        });
      }

      this.plugins.set(plugin.name, plugin);
      this.logger.info(`Plugin registered: ${plugin.name} v${plugin.version}`);
    } catch (error) {
      this.logger.error(
        `Failed to register plugin: ${plugin.name}`,
        error as Error
      );
      throw error;
    }
  }

  /**
   * Unregister a plugin
   */
  unregisterPlugin(pluginName: string): boolean {
    const plugin = this.plugins.get(pluginName);
    if (!plugin) {
      return false;
    }

    // Remove plugin hooks
    if (plugin.hooks) {
      Object.keys(plugin.hooks).forEach((hookName) => {
        this.hooks.delete(hookName);
      });
    }

    this.plugins.delete(pluginName);
    this.logger.info(`Plugin unregistered: ${pluginName}`);
    return true;
  }

  /**
   * Register a hook handler
   */
  registerHook(hookName: string, handler: HookHandler): void {
    if (!this.hooks.has(hookName)) {
      this.hooks.set(hookName, []);
    }
    this.hooks.get(hookName)!.push(handler);
  }

  /**
   * Execute all handlers for a hook
   */
  async executeHook(hookName: string, ...args: unknown[]): Promise<unknown[]> {
    const handlers = this.hooks.get(hookName);
    if (!handlers || handlers.length === 0) {
      return args;
    }

    try {
      const results = await Promise.all(
        handlers.map((handler) => handler(...args))
      );
      return results;
    } catch (error) {
      this.logger.error(`Hook execution failed: ${hookName}`, error as Error);
      throw error;
    }
  }

  /**
   * Execute hooks sequentially (for transformations)
   */
  async executeHookSequential(
    hookName: string,
    initialValue: unknown
  ): Promise<unknown> {
    const handlers = this.hooks.get(hookName);
    if (!handlers || handlers.length === 0) {
      return initialValue;
    }

    let result = initialValue;
    for (const handler of handlers) {
      try {
        result = await handler(result);
      } catch (error) {
        this.logger.error(
          `Sequential hook execution failed: ${hookName}`,
          error as Error
        );
        throw error;
      }
    }

    return result;
  }

  /**
   * Get a registered plugin
   */
  getPlugin(name: string): Plugin | undefined {
    return this.plugins.get(name);
  }

  /**
   * Get all registered plugins
   */
  getAllPlugins(): Plugin[] {
    return Array.from(this.plugins.values());
  }

  /**
   * Check if a plugin is registered
   */
  hasPlugin(name: string): boolean {
    return this.plugins.has(name);
  }

  /**
   * Get all registered hooks
   */
  getHooks(): string[] {
    return Array.from(this.hooks.keys());
  }

  /**
   * Create plugin context
   */
  private createPluginContext(): PluginContext {
    return {
      config: {},
      logger: this.logger,
      hooks: {
        register: this.registerHook.bind(this),
        execute: this.executeHook.bind(this),
      },
    };
  }

  /**
   * Create default logger
   */
  private createDefaultLogger(): Logger {
    return {
      info: (message: string, meta?: Record<string, unknown>) => {
        console.log(`[INFO] ${message}`, meta || '');
      },
      warn: (message: string, meta?: Record<string, unknown>) => {
        console.warn(`[WARN] ${message}`, meta || '');
      },
      error: (message: string, error?: Error, meta?: Record<string, unknown>) => {
        console.error(`[ERROR] ${message}`, error, meta || '');
      },
      debug: (message: string, meta?: Record<string, unknown>) => {
        console.debug(`[DEBUG] ${message}`, meta || '');
      },
    };
  }
}

export function createPluginManager(logger?: Logger): PluginManager {
  return new PluginManager(logger);
}
