import {defineConfig} from 'vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';
import {writeFileSync,readFileSync} from 'node:fs';
export default defineConfig({root:path.resolve('cloud-client'),base:process.env.PAGES_BASE||'/nashe/',publicDir:path.resolve('public'),plugins:[react(),{name:'relative-manifest',closeBundle(){const file=path.resolve('dist/pages/manifest.webmanifest');const data=JSON.parse(readFileSync(file,'utf8'));data.start_url='./';data.scope='./';data.icons=data.icons.map((i:any)=>({...i,src:i.src.replace(/^\//,'')}));writeFileSync(file,JSON.stringify(data));writeFileSync(path.resolve('dist/pages/.nojekyll'),'');}}],build:{outDir:path.resolve('dist/pages'),emptyOutDir:true}});
