// Each match owns its deck and preferences. Nothing is saved to tvLists.
// Popularity comes from movie vote counts and TVmaze weights. Keep other
// categories in their curated order and never import unrelated titles.
function popularPicks(ids){
 const pool=[...new Set(ids)]
 if(section!=='movies'&&section!=='tv')return pool
 const featured=new Set(groups[section].flatMap(group=>group[1]))
 const score=id=>dataFor(id).pop||0
 const minimum=section==='movies'?100000:95
 pool.sort((a,b)=>score(b)-score(a)||Number(featured.has(b))-Number(featured.has(a)))
 // Include handpicked titles and keep rare genres playable.
 return pool.filter((id,i)=>i<3||score(id)>=minimum||featured.has(id))
}

function playGenre(title,ids){
 playPicks(title,popularPicks(ids),null,'genre')
}

async function genrePicks(title,genres){
 const screen=$('.moviePicker')
 try{
  await bank('tv')
  if(screen.isConnected)playGenre(title,scopeIds({genres},'tv'))
 }catch{if(screen.isConnected)notify('Could not load this genre.')}
}

async function surprisePicks(){
 const screen=$('.moviePicker'),cat=section
 const ids=groups[cat].flatMap(g=>g[1])
 if(cat==='movies'||cat==='tv'){
  try{
   await bank(cat)
   if(!screen.isConnected)return
   ids.push(...banks[cat].keys())
  }catch{if(!screen.isConnected)return} // Bundled collections are still playable.
 }
 playPicks('Surprise Me',popularPicks(ids),null,'surprise')
}

function pickDeck(ids,mode){
 const adaptive=mode==='surprise',endless=adaptive||mode==='genre'
 const pool=[...new Set(ids)]
 const tags=new Map(),likes=new Map()
 if(adaptive){
  for(const id of pool){
   const genre=dataFor(id).genre
   tags.set(id,genre?genre.split(', '):[])
  }
  if(section==='anime'||section==='games'||section==='songs'){
   for(const [name,group] of groups[section].slice(0,8)){
    for(const id of group)if(!tags.get(id).includes(name))tags.get(id).push(name)
   }
  }
 }else if(!endless){
  for(let i=pool.length-1;i>0;i--){
   const j=Math.floor(Math.random()*(i+1))
   ;[pool[i],pool[j]]=[pool[j],pool[i]]
  }
 }
 let remaining=pool.slice(),round=0
 function next(kept,rejected){
  if(!endless)return remaining.pop()
  if(!remaining.length){
   remaining=pool.filter(id=>id!==kept&&id!==rejected)
   if(!remaining.length)return undefined
  }
  // Draw without replacement, favoring the front of the popularity ranking.
  if(!adaptive){
   const windowSize=Math.ceil(Math.sqrt(remaining.length)*3)
   const index=Math.floor(Math.random()**2*Math.min(windowSize,remaining.length))
   return remaining.splice(index,1)[0]
  }
  // Explore every third turn. Otherwise favor shared and recently chosen genres.
  const explore=round%3===0,previous=tags.get(kept)||[]
  let best=-Infinity,index=0
  // Movie and TV catalogs are popularity ordered. Song groups need the full pool.
  const limit=section==='songs'?remaining.length:Math.min(remaining.length,500)
  for(let i=0;i<limit;i++){
   const id=remaining[i],genres=tags.get(id)
   const overlap=genres.filter(g=>previous.includes(g)).length
   const affinity=Math.max(0,...genres.map(g=>likes.get(g)||0))
   const variety=genres.length? -4*overlap-affinity : -5
   const match=overlap*0.8+affinity
   const score=Math.random()*2+(cache.get(id)?.img?1:0)+(kept?(explore?variety:match):genres.length?0:-4)
   if(score>best){index=i;best=score}
  }
  return remaining.splice(index,1)[0]
 }
 function choose(id,rejected){
  if(adaptive){
   round++
   for(const [g,v] of likes)likes.set(g,v*0.7)
   for(const g of tags.get(id))likes.set(g,(likes.get(g)||0)+1)
  }
  return next(id,rejected)
 }
 return {next,choose}
}

// Keep the fast preview visible until a larger cover has decoded successfully.
async function sharpenPick(preview){
 if(!preview.closest('.duel')||preview.naturalWidth>=preview.clientWidth*devicePixelRatio*1.025)return
 const id=Number(preview.dataset.cover),cat=categoryOf(id)
 const visible=()=>preview.isConnected&&preview.closest('.duel')
 const lookup=async url=>{
  const response=await fetch(url,{credentials:'omit',signal:AbortSignal.timeout(6000)})
  if(!response.ok)throw Error('Artwork unavailable')
  return response.json()
 }
 try{
  if(cat==='movies'||cat==='tv')await bank(cat)
  if(!visible())return
  const m=movie(id),sources=[]
  if(cat==='movies'){
   if(m.path)sources.push('https://image.tmdb.org/t/p/w780'+m.path)
   const num=filmNumber(id)
   if(num)sources.push(posterURL(offset+num).replace('/small/','/medium/'))
  }else if(cat==='tv'||cat==='anime'){
   let cover=cleanImage(banks.tv?.get(id)?.cover||m.cover)
   if(!cover){
    const show=await lookup('https://api.tvmaze.com/shows/'+(id-(cat==='tv'?TV:ANIME)))
    cover=cleanImage(show.image?.original)
   }
   if(cover)sources.push(cover.replace('/medium_portrait/','/original_untouched/'))
  }else if(cat==='games'){
   sources.push(steamImage(id).replace('.jpg','_2x.jpg'),steamImage(id))
  }else{
   let cover=sleeve(m.cover)
   if(!cover){
    const data=await lookup('https://itunes.apple.com/lookup?country=in&id='+(id-SONG))
    cover=sleeve(data.results.find(t=>t.trackId===id-SONG)?.artworkUrl100)
   }
   if(cover)sources.push(cover.replace(/\d+x\d+bb/,'1000x1000bb'))
  }
  for(const url of sources){
   if(!visible())return
   if(preview.src===url)continue
   const large=new Image()
   large.src=url
   try{await large.decode()}catch{continue}
   if(visible()&&large.naturalWidth>preview.naturalWidth){
    preview.src=url
    return
   }
  }
 }catch{ /* Offline or missing metadata. Leave the existing artwork in place. */ }
}

// Sample the small preview, keeping the full-size artwork sharp and stationary.
function colorPick(img){
 const panel=img.closest('.contender')
 if(!panel||img.closest('.pickCard')!==panel.lastElementChild)return
 const wash=document.createElement('canvas')
 wash.className='pickWash'
 wash.setAttribute('aria-hidden','true')
 wash.width=24
 wash.height=32
 const ctx=wash.getContext('2d')
 ctx.drawImage(img,0,0,wash.width,wash.height)
 try{
  // Group similar colors and give saturated pixels more weight than borders or text.
  const pixels=ctx.getImageData(0,0,wash.width,wash.height).data
  const bins=new Map()
  for(let i=0;i<pixels.length;i+=4){
   const r=pixels[i],g=pixels[i+1],b=pixels[i+2]
   const chroma=Math.max(r,g,b)-Math.min(r,g,b)
   const key=(r>>6)*16+(g>>6)*4+(b>>6)
   const bin=bins.get(key)||{weight:0,r:0,g:0,b:0}
   const weight=4+chroma
   bin.weight+=weight
   bin.r+=r*weight;bin.g+=g*weight;bin.b+=b*weight
   bins.set(key,bin)
  }
  const top=[...bins.values()].sort((a,b)=>b.weight-a.weight)[0]
  const scale=155/Math.max(top.r,top.g,top.b,top.weight*65)
  ctx.fillStyle=`rgba(${top.r*scale},${top.g*scale},${top.b*scale},0.68)`
  ctx.fillRect(0,0,wash.width,wash.height)
 }catch{
  // Cross-origin covers can still be displayed as a blurred wash without reading pixels.
 }
 const previous=panel.querySelector('.pickWash:last-of-type')
 panel.querySelector('.pickCard').before(wash)
 if(matchMedia('(prefers-reduced-motion: reduce)').matches){
  previous?.remove()
  return
 }
 wash.animate([{opacity:0},{opacity:1}],{duration:500,easing:'ease-out'})
  .finished.finally(()=>previous?.remove())
}

function playPicks(title,ids,items,mode='collection'){
 if(new Set(ids).size<2){notify('Choose a collection with at least two titles.');return}
 const deck=pickDeck(ids,mode),first=deck.next()
 const pair=[first,deck.next(first)]
 function card(id){
  if(items?.[id]&&!cache.has(id))cache.set(id,items[id])
  seed(id)
  const m=movie(id),detail=section==='songs'?m.by:(m.start||m.year||'').slice(0,4)
  return `<span class="pickCard"><span class="pickArt">${art(m)}</span><strong>${esc(m.title)}</strong>${detail?'<small>'+esc(detail)+'</small>':''}</span>`
 }
 app.innerHTML=`<div class="match${section==='songs'?' albums':''}">
  <header>${brand}<span class="clip">Pick Me · ${esc(title)}</span><button class="plain" id="exitPick" aria-label="Close Pick Me">×</button></header>
  <section class="duel" aria-label="Choose your favorite">
   ${pair.map(id=>`<button class="contender" aria-live="polite">${card(id)}</button>`).join('')}
   <span class="versus" aria-hidden="true">VS</span>
  </section></div>`
 window.scrollTo(0,0)
 $('.brand').onclick=home
 $('#exitPick').onclick=picker
 const duel=$('.duel'),buttons=[...duel.querySelectorAll('.contender')]
 // The shared image error handler replaces exhausted covers with a title card.
 const fallbackObserver=new MutationObserver(()=>{
  for(const panel of buttons){
   if(panel.lastElementChild?.querySelector('.pickArt .fallback')){
    panel.querySelectorAll('.pickWash').forEach(layer=>layer.remove())
   }
  }
 })
 fallbackObserver.observe(duel,{childList:true,subtree:true})
 duel.addEventListener('load',({target})=>{
  if(target.matches('img[data-cover]')&&!target.dataset.checked){
   target.dataset.checked='1'
   colorPick(target)
   sharpenPick(target)
  }
 },true)
 let busy=false
 buttons.forEach((button,i)=>button.onclick=async()=>{
  if(busy)return
  busy=true
  const other=buttons[1-i],next=deck.choose(pair[i],pair[1-i])
  if(next===undefined){
   fallbackObserver.disconnect()
   const winner=button.querySelector('.pickCard')
   duel.className='favorite'
   duel.innerHTML='<h1 tabindex="-1">Your all-time favorite</h1><button id="again">Play again</button>'
   $('#again').before(winner)
   busy=false
   duel.querySelector('h1').focus()
   $('#again').onclick=()=>playPicks(title,ids,items)
   return
  }
  pair[1-i]=next
  const old=other.querySelector('.pickCard')
  other.insertAdjacentHTML('beforeend',card(next))
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
   const options={duration:400,easing:'cubic-bezier(.3,0,.2,1)'}
   const mobile=matchMedia('(max-width: 650px)').matches
   const move=mobile?'translateX':'translateY',exit=mobile?110:-110
   const slide=(el,a,b)=>el.animate([a,b].map(n=>({transform:move+'('+n+'%)'})),options).finished
   await Promise.allSettled([slide(old,0,exit),slide(other.lastElementChild,-exit,0)])
  }
  old.remove()
  busy=false
 })
}
