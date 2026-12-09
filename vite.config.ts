import { defineConfig } from 'vite';

export default defineConfig({
  // Relative asset paths, so the build works from a sub-path such as
  // https://<user>.github.io/<repo>/ as well as from a domain root.
  base: './',
});
