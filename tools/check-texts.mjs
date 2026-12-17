// Checks everything in content/. Run with: npm run check-texts
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

const root = fileURLToPath(new URL('..', import.meta.url));
const vite = await createServer({
  root,
  configFile: false,
  appType: 'custom',
  logLevel: 'error',
  server: { middlewareMode: true, hmr: false, watch: null },
  optimizeDeps: { noDiscovery: true },
});
try {
  const { readContent } = await vite.ssrLoadModule('/tools/content.ts');
  const { index, errors, warnings } = readContent(`${root}/content`);
  for (const w of warnings) console.log(`tip    ${w}`);
  for (const e of errors) console.log(`ERROR  ${e}`);
  console.log(`\n${index.length} texts: ${errors.length} errors, ${warnings.length} tips.`);
  const counts = {};
  for (const t of index) {
    counts[t.cefr] ??= { story: 0, conversation: 0 };
    counts[t.cefr][t.category]++;
  }
  console.table(counts);
  process.exitCode = errors.length ? 1 : 0;
} finally {
  await vite.close();
}
