import path from 'path';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
// @ts-ignore
import postcssImport from 'postcss-import';
import tailwindcss from 'tailwindcss';
import autoprefixer from 'autoprefixer';

export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, '.', '');
    return {
      plugins: [
        react()
      ],
      css: {
        postcss: {
          plugins: [
            postcssImport(),
            tailwindcss,
            autoprefixer
          ],
        },
      },
      define: {
        'process.env.API_KEY': JSON.stringify(env.GEMINI_API_KEY),
        'process.env.GEMINI_API_KEY': JSON.stringify(env.GEMINI_API_KEY)
      },
      resolve: {
        alias: {
          '@': path.resolve(__dirname, '.'),
        }
      },
      envPrefix: ['VITE_', 'REACT_APP_'],
      server: {
        port: 5173, // Force Vite to use port 5173
        strictPort: true, // Don't try another port if 5173 is in use
        host: true, // Expose to all network interfaces
        hmr: {
          protocol: 'ws',
          clientPort: 5173,
          timeout: 30000,
        },
        watch: {
          usePolling: false,
        },
        proxy: {
          '/api': {
            target: 'http://localhost:5001',
            changeOrigin: true,
            secure: false,
          }
        }
      }
    };
});
