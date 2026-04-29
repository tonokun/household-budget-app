import { defineConfig } from 'vite';
import { resolve } from 'path';

export default defineConfig({
    base: '/household-budget-app/',
    build: {
        rollupOptions: {
            input: {
                main: resolve(__dirname, 'index.html'),
                oniyome: resolve(__dirname, 'oniyome.html'),
            },
        },
    },
});
