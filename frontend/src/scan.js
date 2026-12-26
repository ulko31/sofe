import workerUrl from 'pdfjs-dist/legacy/build/pdf.worker.min.mjs?url'
import workerPath from 'tesseract.js/dist/worker.min.js?url'
import core from 'tesseract.js-core/tesseract-core-lstm.wasm.js?url'
async function ocr(canvas){
 const {createWorker}=await import('tesseract.js')
 const absolute=p=>new URL(p,location.href).href
 const worker=await createWorker(['rus','eng'],1,{workerPath:absolute(workerPath),corePath:absolute(core),langPath:absolute('/ocr'),cacheMethod:'none',workerBlobURL:false,gzip:false})
 try{return (await worker.recognize(canvas)).data.text}
 finally{await worker.terminate()}
}
export async function scan(file,number){
 const canvas=document.createElement('canvas')
 const ctx=canvas.getContext('2d')
 if(file.type==='application/pdf'||/\.pdf$/i.test(file.name)){
  const pdf=await import('pdfjs-dist/legacy/build/pdf.mjs')
  pdf.GlobalWorkerOptions.workerSrc=workerUrl
  const task=pdf.getDocument({data:await file.arrayBuffer(),isEvalSupported:false,enableXfa:false})
  try{
   const doc=await task.promise
   if(number>doc.numPages)return 'В файле страниц: '+doc.numPages
   const page=await doc.getPage(number)
   const lines=(await page.getTextContent()).items.map(t=>(t.str||'')+(t.hasEOL?'\n':' ')).join('')
   if(lines.trim().length>20&&/\d/.test(lines))return lines
   const box=page.getViewport({scale:1})
   const viewport=page.getViewport({scale:2000/Math.max(box.width,box.height)})
   canvas.width=viewport.width;canvas.height=viewport.height
   await page.render({canvasContext:ctx,viewport}).promise
  }finally{await task.destroy()}
 }else{
  const img=await createImageBitmap(file)
  const scale=Math.min(1,2000/Math.max(img.width,img.height))
  canvas.width=img.width*scale;canvas.height=img.height*scale
  ctx.drawImage(img,0,0,canvas.width,canvas.height);img.close()
 }
 return ocr(canvas)
}
