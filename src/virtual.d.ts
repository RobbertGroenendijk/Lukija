/** Generated from content/ by tools/libraryPlugin.ts. */
declare module 'virtual:library' {
  import type { TextContent, TextMeta } from './types';
  export const index: TextMeta[];
  export const loaders: Record<string, (() => Promise<{ default: TextContent }>) | undefined>;
}
