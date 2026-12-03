import {defineConfig} from 'vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';
export default defineConfig({root:path.resolve('local-app'),publicDir:path.resolve('public'),plugins:[react()],build:{outDir:path.resolve('local-dist'),emptyOutDir:false}});
