import { createHash } from 'node:crypto';
import { resolve, sep } from 'node:path';
import type { Plugin } from 'vite';
import { readContent } from './content';
import type { LibraryContent } from './content';
import { serviceWorker } from './serviceWorker';

const INDEX = 'virtual:library';
/** Where the app finds the contents of a text: texts/<id>.json. See src/lib/offlineTexts.ts. */
const TEXTS = 'texts/';

/**
 * Turns content/ into files for the app: a small list of all texts, which is
 * part of the app, and one file per text, which loads when it is opened.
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
      if (id === INDEX) return `\0${id}`;
    },

    load(id) {
      if (id === `\0${INDEX}`) return `export const index = ${JSON.stringify(library().index)};\n`;
    },

    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const id = req.url?.match(/^\/texts\/([^/?]+)\.json(?:\?|$)/)?.[1];
        const text = id && library().texts.get(decodeURIComponent(id));
        if (!text) return next();
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.setHeader('Cache-Control', 'no-cache');
        res.end(JSON.stringify(text));
      });

      // Show edits to the texts straight away.
      server.watcher.add(dir);
      const onChange = (file: string) => {
        if (!resolve(file).startsWith(dir + sep)) return;
        content = undefined;
        const module = server.moduleGraph.getModuleById(`\0${INDEX}`);
        if (module) server.moduleGraph.invalidateModule(module);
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
        // The service worker only saves the app; the reader chooses which texts to download.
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
        for (const [id, text] of library().texts) {
          this.emitFile({ type: 'asset', fileName: `${TEXTS}${id}.json`, source: JSON.stringify(text) });
        }
      },
    },
  };
}

