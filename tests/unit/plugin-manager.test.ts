import { describe, it, expect, beforeEach } from 'vitest';
import { PluginManager } from '../../src/plugins/plugin-manager';
import type { Plugin } from '../../src/plugins/types';

describe('PluginManager', () => {
  let manager: PluginManager;

  beforeEach(() => {
    manager = new PluginManager();
  });

  describe('registerPlugin', () => {
    it('should register a plugin successfully', async () => {
      const plugin: Plugin = {
        name: 'test-plugin',
        version: '1.0.0',
        initialize: async () => {},
        hooks: {},
      };

      await manager.registerPlugin(plugin);

      expect(manager.hasPlugin('test-plugin')).toBe(true);
      expect(manager.getPlugin('test-plugin')).toEqual(plugin);
    });

    it('should throw error for duplicate plugin', async () => {
      const plugin: Plugin = {
        name: 'duplicate-plugin',
        version: '1.0.0',
        initialize: async () => {},
        hooks: {},
      };

      await manager.registerPlugin(plugin);

      await expect(manager.registerPlugin(plugin)).rejects.toThrow(
        'Plugin "duplicate-plugin" is already registered'
      );
    });

    it('should register plugin hooks', async () => {
      const mockHandler = async (content: string) => content.toUpperCase();
      
      const plugin: Plugin = {
        name: 'hook-plugin',
        version: '1.0.0',
        initialize: async () => {},
        hooks: {
          beforeRender: mockHandler,
        },
      };

      await manager.registerPlugin(plugin);

      expect(manager.getHooks()).toContain('beforeRender');
    });
  });

  describe('unregisterPlugin', () => {
    it('should unregister a plugin', async () => {
      const plugin: Plugin = {
        name: 'removable-plugin',
        version: '1.0.0',
        initialize: async () => {},
        hooks: {},
      };

      await manager.registerPlugin(plugin);
      expect(manager.hasPlugin('removable-plugin')).toBe(true);

      const result = manager.unregisterPlugin('removable-plugin');
      expect(result).toBe(true);
      expect(manager.hasPlugin('removable-plugin')).toBe(false);
    });

    it('should return false for non-existent plugin', () => {
      const result = manager.unregisterPlugin('non-existent');
      expect(result).toBe(false);
    });
  });

  describe('executeHook', () => {
    it('should execute all handlers for a hook', async () => {
      const results: string[] = [];

      const plugin1: Plugin = {
        name: 'plugin1',
        version: '1.0.0',
        initialize: async () => {},
        hooks: {
          beforeBuild: async () => {
            results.push('plugin1');
          },
        },
      };

      const plugin2: Plugin = {
        name: 'plugin2',
        version: '1.0.0',
        initialize: async () => {},
        hooks: {
          beforeBuild: async () => {
            results.push('plugin2');
          },
        },
      };

      await manager.registerPlugin(plugin1);
      await manager.registerPlugin(plugin2);

      await manager.executeHook('beforeBuild');

      expect(results).toHaveLength(2);
      expect(results).toContain('plugin1');
      expect(results).toContain('plugin2');
    });

    it('should return empty array when no handlers exist', async () => {
      const result = await manager.executeHook('nonExistentHook', 'arg1');
      expect(result).toEqual(['arg1']);
    });
  });

  describe('executeHookSequential', () => {
    it('should execute hooks in sequence with transformations', async () => {
      const plugin1: Plugin = {
        name: 'uppercase',
        version: '1.0.0',
        initialize: async () => {},
        hooks: {
          beforeRender: async (content: string) => content.toUpperCase(),
        },
      };

      const plugin2: Plugin = {
        name: 'exclaim',
        version: '1.0.0',
        initialize: async () => {},
        hooks: {
          beforeRender: async (content: string) => content + '!!!',
        },
      };

      await manager.registerPlugin(plugin1);
      await manager.registerPlugin(plugin2);

      const result = await manager.executeHookSequential('beforeRender', 'hello');
      
      expect(result).toBe('HELLO!!!');
    });

    it('should return initial value when no handlers', async () => {
      const result = await manager.executeHookSequential('noHook', 'unchanged');
      expect(result).toBe('unchanged');
    });
  });

  describe('getAllPlugins', () => {
    it('should return all registered plugins', async () => {
      const plugin1: Plugin = {
        name: 'plugin1',
        version: '1.0.0',
        initialize: async () => {},
        hooks: {},
      };

      const plugin2: Plugin = {
        name: 'plugin2',
        version: '1.0.0',
        initialize: async () => {},
        hooks: {},
      };

      await manager.registerPlugin(plugin1);
      await manager.registerPlugin(plugin2);

      const plugins = manager.getAllPlugins();
      expect(plugins).toHaveLength(2);
      expect(plugins.map((p) => p.name)).toContain('plugin1');
      expect(plugins.map((p) => p.name)).toContain('plugin2');
    });

    it('should return empty array when no plugins', () => {
      const plugins = manager.getAllPlugins();
      expect(plugins).toHaveLength(0);
    });
  });
});
