import { defineConfig } from 'vite';
import postcssImport from 'postcss-import';
import tailwindcss from 'tailwindcss';
import tailwindcssPostcss from '@tailwindcss/postcss';

export default defineConfig({
  plugins: [
    postcssImport(),
    tailwindcss,
    tailwindcssPostcss(),
  ],
});