import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
const dictionaries=['rus','eng'].map(lang=>({
 fileName:'ocr/'+lang+'.traineddata',
 source:gunzipSync(readFileSync('node_modules/@tesseract.js-data/'+lang+'/4.0.0_best_int/'+lang+'.traineddata.gz'))
}))
const localOCR={
 name:'local-ocr',
 generateBundle(){for(const item of dictionaries)this.emitFile({type:'asset',...item})},
 configureServer(server){server.middlewares.use((req,res,next)=>{
  const item=dictionaries.find(d=>'/'+d.fileName===req.url)
  if(item)res.end(item.source);else next()
 })}
}
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react(),localOCR],
  server: {
    port: 3000,
    proxy: {
      '/api': {
        target: 'http://localhost:4000',
        changeOrigin: true
      }
    }
  }
})
