function firstShuffle(list){
 const copy=list.slice()
 for(let i=copy.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1))
  ;[copy[i],copy[j]]=[copy[j],copy[i]]
 }
 return copy
}

// Prefer unused titles, then fill small collections without repeating a year.
function firstDraw(pool,previous=[]){
 const used=new Set(previous.map(m=>m.id)),years=new Set(),cards=[]
 for(const m of firstShuffle(pool).sort((a,b)=>used.has(a.id)-used.has(b.id))){
  if(years.has(m.year))continue
  years.add(m.year)
  cards.push(m)
  if(cards.length===5)break
 }
 if(cards.length<5)return null
 const result=firstShuffle(cards)
 if(result.every((m,i)=>!i||result[i-1].year<m.year))result.reverse()
 return result
}

function playFirst(title,ids,items){
 const tv=section==='tv'||section==='anime',today=new Date().toISOString().slice(0,10)
 const pool=[]
 for(const id of new Set(ids)){
  if(items?.[id]&&!cache.has(id))cache.set(id,items[id])
  const m=dataFor(id)
  const date=String((section==='movies'&&filmDates[filmNumber(id)])||m.start||m.year||'')
  if(/^\d{4}(-|$)/.test(date)&&date<=today&&+date.slice(0,4)>0&&m.title)
   pool.push({id,year:+date.slice(0,4)})
 }
 let cards=firstDraw(pool)
 if(!cards)return notify('Choose a collection with at least five different release years.')
 const seasons=new Map()
 function round(){
  const seasonal=!!cards[0].season
  const basis=seasonal?'season premiere':tv?'series premiere':section==='games'?'Steam release':'release'
  app.innerHTML=header+`<section class="firstGame">
   <small>${labels[section]} &middot; ${esc(title)}</small>
   <h1>Who Came First?</h1>
   <p>Order by ${basis} year. Drag or select two to swap.</p>
   <div class="firstBoard">
    <b>Oldest</b><div class="firstCards"></div><b>Newest</b>
   </div>
   <div class="firstActions"><output aria-live="polite"></output>
    <button class="primary" id="firstSubmit">Submit</button>
    ${tv&&!seasonal?'<button id="firstSeasons">Play with seasons</button>':''}
    <button id="firstClose">Close</button>
   </div></section>`
  bind();window.scrollTo(0,0)
  const board=$('.firstCards'),submit=$('#firstSubmit'),extra=$('#firstSeasons'),score=$('.firstGame output')
  $('#firstClose').onclick=picker
  const buttons=cards.map(m=>{
   seed(m.id)
   const item=movie(m.id),button=document.createElement('button')
   const name=item.title+(m.season?' · Season '+m.season:'')
   button.className='firstCard'
   button.setAttribute('aria-label',name)
   button.setAttribute('aria-pressed','false')
   button.innerHTML=art({...item,img:m.img||item.img})+'<span class="firstTitle">'+esc(name)+'</span>'
   board.append(button)
   return button
  })
  const stop=firstSwaps(board,buttons,cards)
  if(extra)extra.onclick=async()=>{
   extra.disabled=true;extra.textContent='Loading seasons…'
   const next=await seasonDraw(board)
   if(!board.isConnected||extra.hidden)return
   if(next){cards=next;round();return}
   extra.disabled=false;extra.textContent='Play with seasons'
   notify('Could not find five distinct season years. You can still play this round.')
  }
  submit.onclick=async()=>{
   stop()
   if(extra)extra.hidden=true
   submit.disabled=true
   buttons.forEach(b=>{b.disabled=true;b.removeAttribute('aria-pressed')})
   const ordered=cards.slice().sort((a,b)=>a.year-b.year)
   const delay=matchMedia('(prefers-reduced-motion: reduce)').matches?0:350
   let correct=0
   for(const [i,b] of buttons.entries()){
    const right=cards[i]===ordered[i]
    if(right)correct++
    b.dataset.year=cards[i].year
    b.classList.add(right?'right':'wrong')
    b.setAttribute('aria-label',b.getAttribute('aria-label')+', '+cards[i].year+(right?', correct':', incorrect'))
    if(delay)await new Promise(resolve=>setTimeout(resolve,delay))
    if(!board.isConnected)return
   }
   score.textContent=correct+' / 5 correct'
   submit.textContent='Try Again'
   submit.disabled=false
   submit.onclick=async()=>{
    submit.disabled=true
    const next=seasonal?await seasonDraw(board):firstDraw(pool,cards)
    if(!board.isConnected)return
    if(next){cards=next;round()}
    else{submit.disabled=false;notify('Season dates unavailable. Please retry.')}
   }
  }
 }
 // Fetch only on request. TV and anime IDs both encode TVmaze show IDs.
 async function seasonDraw(board){
  const choices=[]
  const candidates=firstShuffle(pool).sort((a,b)=>cards.some(m=>m.id===a.id)-cards.some(m=>m.id===b.id))
  for(let i=0;i<Math.min(10,candidates.length);i+=5){
   await Promise.all(candidates.slice(i,i+5).map(async({id})=>{
    if(!seasons.has(id)){
     try{
      const showId=id-(id>=ANIME?ANIME:TV)
      const res=await fetch('https://api.tvmaze.com/shows/'+showId+'/seasons',{signal:AbortSignal.timeout(6000)})
      if(!res.ok)return
      const data=await res.json()
      seasons.set(id,data.filter(s=>s.number>0&&/^\d{4}-/.test(s.premiereDate)&&s.premiereDate<=today)
       .map(s=>({id,season:s.number,year:+s.premiereDate.slice(0,4),img:cleanImage(s.image?.medium)})))
     }catch{return}
    }
    choices.push(seasons.get(id))
   }))
   if(!board.isConnected)return
   for(let attempt=0;attempt<12;attempt++){
    const next=firstDraw(choices.map(list=>firstShuffle(list)[0]).filter(Boolean),cards)
    if(next)return next
   }
  }
  return cards[0].season?firstDraw(cards):null
 }
 round()
}

function firstSwaps(board,buttons,cards){
 let selected,drag
 function select(b){
  selected?.setAttribute('aria-pressed','false')
  selected=b
  b?.setAttribute('aria-pressed','true')
 }
 function swap(a,b){
  select(null)
  const i=buttons.indexOf(a),j=buttons.indexOf(b)
  ;[cards[i],cards[j]]=[cards[j],cards[i]]
  ;[buttons[i],buttons[j]]=[b,a]
  const marker=document.createComment('')
  a.replaceWith(marker);b.replaceWith(a);marker.replaceWith(b)
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
   b.animate([{transform:'scale(.86)',opacity:.45},{transform:'scale(1.04)',offset:.72},{transform:'scale(1)',opacity:1}],220)
 }
 function cancel(){
  if(!drag)return
  drag.ghost?.remove()
  drag.target?.classList.remove('over')
  drag.source.classList.remove('moving','grabbed')
  drag.source.style.removeProperty('transform-origin')
  drag=null
 }
 function tap(b){
  if(selected&&selected!==b){swap(selected,b);b.focus({preventScroll:true})}
  else select(selected===b?null:b)
 }
 board.onpointerdown=e=>{
  const source=e.target.closest('.firstCard')
  if(!source||e.button!==0||drag)return
  board.setPointerCapture(e.pointerId)
  const rect=source.getBoundingClientRect()
  drag={source,rect,x:e.clientX,y:e.clientY,id:e.pointerId}
  source.style.transformOrigin=(drag.x-rect.left)+'px '+(drag.y-rect.top)+'px'
  source.classList.add('grabbed')
 }
 board.onpointermove=e=>{
  if(drag?.id!==e.pointerId)return
  const {source,x,y,rect}=drag
  if(!drag.ghost){
   if(Math.hypot(e.clientX-x,e.clientY-y)<6)return
   select(null)
   drag.ghost=source.cloneNode(true)
   drag.ghost.classList.add('firstGhost')
   drag.ghost.inert=true
   Object.assign(drag.ghost.style,{width:rect.width+'px',height:rect.height+'px',left:rect.left+'px',top:rect.top+'px'})
   board.parentNode.append(drag.ghost)
   source.classList.replace('grabbed','moving')
  }
  drag.ghost.style.translate=(e.clientX-x)+'px '+(e.clientY-y)+'px'
  drag.target?.classList.remove('over')
  const target=document.elementFromPoint(e.clientX,e.clientY)?.closest('.firstCard')
  drag.target=target!==source&&buttons.includes(target)?target:null
  drag.target?.classList.add('over')
 }
 board.onpointerup=e=>{
  if(drag?.id!==e.pointerId)return
  const {source,target,ghost}=drag
  cancel()
  if(target)swap(source,target)
  else if(!ghost)tap(source)
 }
 board.onlostpointercapture=board.onpointercancel=cancel
 board.onclick=e=>{if(!e.detail&&buttons.includes(e.target))tap(e.target)}
 return ()=>{
  cancel();select(null)
  board.onpointerdown=board.onpointermove=board.onpointerup=board.onclick=null
 }
}
