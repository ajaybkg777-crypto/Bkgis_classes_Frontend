import { defineConfig } from 'vite';
import { clientBuildWarning,clientVendorChunk } from './tooling/clientBuild.js';
import { publicSeo } from './tooling/seo.js';
const proxy={'/api':'http://127.0.0.1:5000','/media':'http://127.0.0.1:5000'};
export default defineConfig({
  plugins:[publicSeo()],
  esbuild:{jsx:'automatic'},
  server:{proxy},preview:{proxy},
  build:{reportCompressedSize:false,rollupOptions:{onwarn:clientBuildWarning,output:{manualChunks:clientVendorChunk}}},
});
