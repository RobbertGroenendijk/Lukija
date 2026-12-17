import { createHash } from 'node:crypto';
import { resolve, sep } from 'node:path';
import type { Plugin } from 'vite';
import { readContent } from './content';
import type { LibraryContent } from './content';
import { serviceWorker } from './serviceWorker';

const INDEX = 'virtual:library';
const TEXT = 'virtual:text/';

/**
 * Turns content/ into modules for the app: a small list of all texts, which
 * loads at startup, and one module per text, which loads when it is opened.
 * Also adds the service worker that keeps the built app available offline.
 */
export function libraryPlugin(): Plugin {
  let dir = '';
  let building = false;
  let content: LibraryContent | undefined;

  const library = () => (content ??= readContent(dir));

  return {
    name: 'lukija-library',

    configResolved(config) {
      dir = resolve(config.root, 'content');
      building = config.command === 'build';
    },

    buildStart() {
      const { errors } = library();
      if (!errors.length) return;
      const message = `Problems in content/:\n  ${errors.join('\n  ')}`;
      if (building) this.error(message);
      else this.warn(message);
    },

    resolveId(id) {
      if (id === INDEX || id.startsWith(TEXT)) return `\0${id}`;
    },

    load(id) {
      if (id === `\0${INDEX}`) {
        const { index } = library();
        const loaders = index.map((t) => `  ${JSON.stringify(t.id)}: () => import(${JSON.stringify(TEXT + t.id)}),`);
        return `export const index = ${JSON.stringify(index)};\nexport const loaders = {\n${loaders.join('\n')}\n};\n`;
      }
      if (id.startsWith(`\0${TEXT}`)) {
        const text = library().texts.get(id.slice(TEXT.length + 1));
        return `export default ${JSON.stringify(text)};\n`;
      }
    },

    // Show edits to the texts straight away during development.
    configureServer(server) {
      server.watcher.add(dir);
      const onChange = (file: string) => {
        if (!resolve(file).startsWith(dir + sep)) return;
        content = undefined;
        for (const [id, module] of server.moduleGraph.idToModuleMap) {
          if (id === `\0${INDEX}` || id.startsWith(`\0${TEXT}`)) server.moduleGraph.invalidateModule(module);
        }
        try {
          for (const e of library().errors) server.config.logger.warn(`content/: ${e}`);
        } catch (e) {
          server.config.logger.error(`content/: ${(e as Error).message}`);
        }
        server.ws.send({ type: 'full-reload' });
      };
      server.watcher.on('add', onChange).on('change', onChange).on('unlink', onChange);
    },

    generateBundle: {
      order: 'post',
      handler(_, bundle) {
        const files = Object.keys(bundle).sort();
        const version = createHash('sha256');
        for (const name of files) {
          const file = bundle[name];
          version.update(name).update(file.type === 'chunk' ? file.code : file.source);
        }
        this.emitFile({
          type: 'asset',
          fileName: 'sw.js',
          source: serviceWorker(version.digest('hex').slice(0, 12), files),
        });
      },
    },
  };
}

