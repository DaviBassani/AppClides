import path from 'path';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, '.', 'SUPABASE_');
    return {
      server: {
        port: 3000,
        host: process.env.DEV_HOST || '127.0.0.1',
      },
      plugins: [react(), tailwindcss()],
      define: {
        'import.meta.env.VITE_SUPABASE_URL': JSON.stringify(env.SUPABASE_URL),
        'import.meta.env.VITE_SUPABASE_ANON_KEY': JSON.stringify(env.SUPABASE_ANON_KEY)
      },
      resolve: {
        alias: {
          '@': path.resolve(__dirname, '.'),
        }
      },
      build: {
        rollupOptions: {
          output: {
            // Keep the eager React runtime and shared icons cache-stable. All
            // feature-specific dependencies stay automatic so Vite can keep
            // chat and realtime code behind their lazy route boundaries.
            manualChunks(id: string) {
              if (!id.includes('node_modules')) return undefined;
              if (id.includes('lucide-react')) return 'icons';
              if (/node_modules\/(react|react-dom|scheduler)\//.test(id)) return 'react-vendor';
              return undefined;
            }
          }
        }
      }
    };
});
