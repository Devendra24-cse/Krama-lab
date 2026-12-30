// Durations stay in memory, in seconds, keyed by the catalog ID.
const runtimeSeconds=new Map()
async function runtimeDeck(ids,music,signal){
 // Sample across collections for Surprise Me, including the most popular films.
 if(!ids){
  const featured=groups[section].flatMap(([,list])=>list.slice(0,20))
  if(!music){
   try{
    await bank('movies')
    if(signal.aborted)return []
    featured.push(...Array.from(banks.movies.keys()).slice(0,200))
   }catch{} // Curated collections still work without the full index.
  }
  ids=featured
 }else if(!music){
  ids=ids.slice().sort((a,b)=>(dataFor(b).pop||0)-(dataFor(a).pop||0)).slice(0,40)
 }else ids=ids.slice(0,40)
 const today=new Date().toISOString().slice(0,10)
 const pool=[...new Set(ids)].filter(id=>{
  const date=music?cache.get(id)?.start:filmDates[filmNumber(id)]||dataFor(id).start
  return date&&date<=today
 })
 const deck=[],seen=new Set()
 for(let i=pool.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1))
  ;[pool[i],pool[j]]=[pool[j],pool[i]]
 }
 pool.splice(40)
 async function movieTime(id){
  const number=filmNumber(id)
  if(!number||runtimeSeconds.has(id))return
  const url='https://v3-cinemeta.strem.io/meta/movie/tt'+String(number).padStart(7,'0')+'.json'
  try{
   const response=await fetch(url,{signal,referrerPolicy:'no-referrer'})
   if(!response.ok)return
   const {meta}=await response.json()
   const match=/^(?:(\d+)h\s*)?(?:(\d+)\s*(?:min|m))?$/i.exec(String(meta?.runtime).trim())
   const seconds=match&&((+match[1]||0)*3600+(+match[2]||0)*60)
   if(seconds>0)runtimeSeconds.set(id,seconds)
  }catch{} // Missing metadata is skipped.
 }
 if(music){
  const missing=pool.filter(id=>!runtimeSeconds.has(id)).slice(0,25)
  if(missing.length&&pool.slice(0,5).some(id=>!runtimeSeconds.has(id))){
   const tracks=missing.map(id=>id-SONG).join(',')
   const data=await appleLookup('https://itunes.apple.com/lookup?country=in&id='+tracks,signal).catch(()=>null)
   for(const track of data?.results||[]){
    const id=SONG+track.trackId
    if(missing.includes(id)&&track.kind==='song'&&track.trackTimeMillis>0)
     runtimeSeconds.set(id,Math.round(track.trackTimeMillis/1000))
   }
  }
 }
 while(pool.length&&deck.length<5){
  const batch=pool.splice(0,music||signal.aborted?pool.length:5-deck.length)
  if(!music&&!signal.aborted)await Promise.all(batch.map(movieTime))
  for(const id of batch){
   const item=cache.get(id)||banks.movies?.get(id),seconds=runtimeSeconds.get(id)
   if(!item||!seconds||seconds>(music?600:14400)||seen.has(item.title))continue
   seen.add(item.title)
   deck.push({item,seconds,id})
   if(deck.length===5)break
  }
 }
 return deck
}

// One scoring step is 5 minutes at 105 minutes or 10 seconds at 3 minutes.
// Round to a selectable slider increment before calculating the inclusive bands.
function runtimeScore(seconds,guess,music){
 const unit=music?1:60
 const step=unit*Math.max(1,Math.round(seconds/unit/(music?18:21)))
 const error=Math.abs(seconds-guess)/step
 return {points:Math.max(0,Math.min(5,6-Math.ceil(error))),error}
}

function revealRuntime(seconds,guess,error){
 const actual=$('.runtimeActual'),estimate=$('.runtimeGuess')
 const longest=Math.max(seconds,guess)
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 // Map the continuous error to green, orange and red, independent of integer points.
 function color(distance){
  const stops=[[43,210,115],[255,159,48],[246,68,71]]
  const t=Math.min(2,distance/2.5),i=Math.min(1,Math.floor(t))
  return 'rgb('+stops[i].map((v,j)=>Math.round(v+(stops[i+1][j]-v)*(t-i))).join(',')+')'
 }
 actual.style.transform='scaleX('+seconds/longest+')'
 estimate.style.transform='scaleX('+guess/longest+')'
 const guessValue=$('.runtimeGuessValue')
 const accuracyColor=color(error)
 estimate.style.backgroundColor=accuracyColor
 guessValue.style.color=accuracyColor
 if(reduced)return
 const options={duration:1100,easing:'cubic-bezier(.22,.65,.3,1)'}
 actual.animate([{transform:'scaleX(0)'},{transform:actual.style.transform}],options)
 const frames=[{transform:'scaleX(0)',backgroundColor:'#fff'}]
 if(error<2.5)frames.push({backgroundColor:color(2.5),offset:.35})
 frames.push({transform:estimate.style.transform,backgroundColor:accuracyColor})
 estimate.animate(frames,options)
 guessValue.animate(frames.map(({backgroundColor,offset})=>({color:backgroundColor,offset})),options)
}

async function playRuntime(ids){
 const music=section==='songs'
 const ctrl=new AbortController()
 app.innerHTML=header+'<section class="runtime"><p role="status">Checking runtimes...</p><button id="leave">Cancel</button></section>'
 bind()
 const panel=$('.runtime')
 function leave(){ctrl.abort();picker()}
 $('.brand').onclick=()=>{ctrl.abort();home()}
 $('#leave').onclick=leave
 window.scrollTo(0,0)
 const timeout=setTimeout(()=>ctrl.abort(),15000)
 let deck
 try{deck=await runtimeDeck(ids,music,ctrl.signal)}catch{}finally{clearTimeout(timeout)}
 if(!panel.isConnected)return
 if(deck?.length!==5){
  panel.querySelector('p').textContent='Could not confirm five runtimes. Try again or choose another collection.'
  $('#leave').insertAdjacentHTML('afterend',' <button class="primary" id="retry">Try again</button>')
  $('#retry').onclick=()=>playRuntime(ids)
  return
 }
 const format=s=>new Date(s*1000).toISOString().slice(music?14:11,19)
 let index=0,total=0
 function finish(){
  panel.innerHTML=`<div class="runtimeFinal"><h1>Final score</h1><strong>${total} / 25</strong>
   <button class="primary" id="again">Play Again</button> <button id="leave">Cancel</button></div>`
  $('#again').onclick=()=>playRuntime(ids)
  $('#leave').onclick=leave
  window.scrollTo(0,0)
 }
 function round(){
  const {item,seconds,id}=deck[index]
  if(!music)seed(id)
  const date=music?item.start:filmDates[filmNumber(id)]||item.start
  const released=formatDay(date)
  const max=music?600:14400
  panel.innerHTML=`<div class="flex"><b>Round ${index+1} / 5</b><button class="plain push" id="leave">Cancel</button></div>
   <div class="runtimeArt ${music?'album':''}">${art(movie(id))}</div>
   <h1>${esc(item.title)} <span class="runtimeDate">(${esc(released)})</span></h1>
   ${music?`<div class="runtimeDate">${esc(item.by)}</div>`:''}
   <div id="runtimeControls">
    <label for="duration">Your guess</label><output for="duration"></output>
    <input type="range" id="duration" min="0" max="${max}" step="${music?1:60}" value="${music?180:7200}">
    <div class="flex"><span>${format(0)}</span><span class="push">${format(max)}</span></div>
    <button class="primary" id="submitTime">Submit</button>
   </div>`
  $('#leave').onclick=leave
  const slider=$('#duration')
  function update(){
   const value=format(+slider.value)
   panel.querySelector('output').value=value
   slider.setAttribute('aria-valuetext',value)
  }
  slider.oninput=update
  slider.addEventListener('wheel',e=>{
   e.preventDefault()
   if(e.deltaY<0)slider.stepUp()
   if(e.deltaY>0)slider.stepDown()
   update()
  },{passive:false})
  update()
  $('#submitTime').onclick=()=>{
   const guess=+slider.value
   const {points,error}=runtimeScore(seconds,guess,music)
   total+=points
   $('#runtimeControls').innerHTML=`<div class="runtimeBars" aria-hidden="true">
    <div class="runtimeGuess"></div><div class="runtimeActual"></div>
   </div><div class="runtimeResult" role="status">
    <div>Correct runtime<strong>${format(seconds)}</strong></div>
    <div>Your guess<strong class="runtimeGuessValue">${format(guess)}</strong></div>
    <b>Round score &nbsp; ${points} / 5</b></div>
    <button class="primary" id="nextTime">${index===4?'Final Score':'Next Round'}</button>`
   revealRuntime(seconds,guess,error)
   $('#nextTime').onclick=()=>++index===5?finish():round()
  }
  window.scrollTo(0,0)
 }
 round()
}
