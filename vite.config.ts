import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { libraryPlugin } from './tools/libraryPlugin';

export default defineConfig({
  // Relative addresses, so the app also works in a subfolder, as on GitHub Pages.
  base: './',
  plugins: [react(), libraryPlugin()],
  server: {
    watch: {
      // On Windows the watcher can pick up a file while it is still being
      // written and then miss the final change; wait until writes settle.
      awaitWriteFinish: { stabilityThreshold: 150, pollInterval: 50 },
    },
  },
});
