// Build the entire ranking from the saved IDs, including offscreen and compressed cards.
async function renderRanking(list,resolve){
 await document.fonts.ready
 const song=list.category==='songs', cols=song?8:12, width=1632, cell=1440/cols, h=song?cell:cell*1.5
 const rows=grades.map(g=>list.tiers[g].map(resolve))
 const height=144+rows.reduce((a,r)=>a+Math.max(1,Math.ceil(r.length/cols))*h+4,0)
 const scale=Math.min(1.5,12000/height,Math.sqrt(14000000/(width*height)))
 const canvas=document.createElement('canvas')
 canvas.width=Math.ceil(width*scale);canvas.height=Math.ceil(height*scale)
 const ctx=canvas.getContext('2d')
 ctx.scale(scale,scale)
 const rect=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
 const text=(s,x,y,size,color,max)=>{ctx.fillStyle=color;ctx.font=size+'px Inter, Arial, sans-serif';ctx.textBaseline='middle';ctx.fillText(s,x,y,max)}
 rect(0,0,width,height,'#0c0c0c')
 text(list.name,32,60,44,'#fafafa',1270)
 let cursor=1390;for(const [i,c] of [...'KRAMA LAB'].entries()){text(c,cursor,60,31,colors[[0,2,1,3,4][i]]||'#fff',44);cursor+=ctx.measureText(c).width}
 let top=112,missing=0
 const tasks=[]
 rows.forEach((row,i)=>{
  const size=Math.max(1,Math.ceil(row.length/cols))*h
  rect(32,top,124,size,colors[i]);rect(160,top,1440,size,'#1c1c1c')
  ctx.textAlign='center';text(grades[i],94,top+size/2,58,'#151515',108);ctx.textAlign='left'
  row.forEach((m,j)=>tasks.push({m,x:160+j%cols*cell,y:top+Math.floor(j/cols)*h}))
  top+=size+4
 })
 if(list.category==='movies'&&tasks.some(t=>t.m.id>offset&&!t.m.path))await bank('movies').catch(()=>{})
 const deadline=Date.now()+Math.max(24000,Math.ceil(tasks.length/8)*7000)
 async function paint({m,x,y}){
  let image
  try{
   const sources=m.id?coverSources(resolve(m.id)):[m.img]
   for(const src of sources){
    const remaining=deadline-Date.now()
    if(!src||(remaining<=0&&/^(https:|\/poster)/.test(src)))continue
    const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),Math.min(5500,Math.max(1500,remaining)))
    try{
     const response=await fetch(src,{mode:'cors',credentials:'omit',signal:controller.signal})
     if(!response.ok)continue
     image=await createImageBitmap(await response.blob())
     break
    }catch{}finally{clearTimeout(timer)}
   }
   if(!image)throw Error()
   const s=Math.max(cell/image.width,h/image.height),w=cell/s,v=h/s
   ctx.drawImage(image,(image.width-w)/2,(image.height-v)/2,w,v,x,y,cell,h)
  }catch{missing++;rect(x+1,y+1,cell-2,h-2,'#303030')}
  finally{image?.close?.()}
  if(song||!image){
   const lines=[],chars=Array.from(m.title)
   ctx.font='16px Inter, Arial, sans-serif'
   while(chars.length&&lines.length<(image?3:8)){
    let line=chars.shift()
    while(chars.length&&ctx.measureText(line+chars[0]).width<cell-16)line+=chars.shift()
    lines.push(line)
   }
   if(chars.length)lines[lines.length-1]+='…'
   if(image)rect(x,y+h-lines.length*20-12,cell,lines.length*20+12,'#000c')
   lines.forEach((l,i)=>text(l,x+8,y+(image?h-lines.length*20+4:(h-lines.length*20)/2+10)+20*i,16,'white',cell-16))
  }
 }
 let index=0
 await Promise.all(Array.from({length:8},async()=>{while(index<tasks.length)await paint(tasks[index++])}))
 const blob=await new Promise(res=>canvas.toBlob(res,'image/png'))
 if(!blob)throw Error()
 return {blob,missing}
}
async function exportImage(){
 const button=document.querySelector('#png'),list=current
 button.disabled=true
 notify('Preparing PNG…')
 try{
  const {blob,missing}=await renderRanking(list,movie)
  const a=document.createElement('a')
  a.href=URL.createObjectURL(blob);a.download=list.name.replace(/[^\p{L}\p{N} _-]/gu,'_')+'.png'
  a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
  notify(missing?'PNG saved with title cards for '+missing+' unavailable covers.':'PNG ready')
 }catch{notify('PNG export failed. Try a smaller list.')}
 finally{button.disabled=false}
}
