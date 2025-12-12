// Plugin System Types

export interface Plugin {
  name: string;
  version: string;
  initialize: (context: PluginContext) => Promise<void>;
  hooks: PluginHooks;
}

export interface PluginContext {
  config: Record<string, unknown>;
  logger: Logger;
  hooks: HookRegistry;
}

export interface PluginHooks {
  beforeBuild?: () => Promise<void>;
  afterBuild?: () => Promise<void>;
  beforeRender?: (content: string) => Promise<string>;
  afterRender?: (content: string) => Promise<string>;
  onPostCreate?: (post: unknown) => Promise<void>;
  onPostUpdate?: (post: unknown) => Promise<void>;
}

export interface HookRegistry {
  register: (hookName: string, handler: HookHandler) => void;
  execute: (hookName: string, ...args: unknown[]) => Promise<unknown[]>;
}

export type HookHandler = (...args: unknown[]) => Promise<unknown>;

export interface Logger {
  info: (message: string, meta?: Record<string, unknown>) => void;
  warn: (message: string, meta?: Record<string, unknown>) => void;
  error: (message: string, error?: Error, meta?: Record<string, unknown>) => void;
  debug: (message: string, meta?: Record<string, unknown>) => void;
}
