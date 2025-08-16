import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'
import Components from 'unplugin-vue-components/vite'
import { HeadlessUiResolver } from 'unplugin-vue-components/resolvers'
import { FileSystemIconLoader } from 'unplugin-icons/loaders';
import IconsResolver from 'unplugin-icons/resolver';
import Icons from 'unplugin-icons/vite';
import VueRouter from 'unplugin-vue-router/vite'

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// https://vite.dev/config/
export default defineConfig({
  resolve: {
      alias: {
        '@/': `${path.resolve(__dirname, 'src')}/`,
      },
    },
  plugins: [
    VueRouter({}),
    vue(), 
    tailwindcss(), 
    Components({
      dirs: ['src/components'],
      dts: true,
      resolvers: [
        HeadlessUiResolver({
          prefix: '',
        }),
        IconsResolver({
          prefix: 'icon',
          customCollections: ['local'],
        }),
      ],
    }),
    Icons({
      compiler: 'vue3',
      autoInstall: true,
      scale: 2,
      customCollections: {
        local: FileSystemIconLoader('./src/assets/icons'),
      },
    }),],
})
