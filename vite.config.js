import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'
import { viteSingleFile } from 'vite-plugin-singlefile'

// Hasil build berupa satu index.html yang bisa dibuka langsung tanpa server atau internet.
export default defineConfig({ plugins: [vue(), tailwindcss(), viteSingleFile()] })
