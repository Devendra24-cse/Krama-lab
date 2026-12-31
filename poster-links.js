// The catalog lists cast in billing order but has no gender field.
// Limit the actress clue to known performers and verify both credits.
const linkActresses=new Set([
 'Anne Hathaway','Jessica Chastain','Marion Cotillard','Scarlett Johansson','Maggie Gyllenhaal',
 'Helena Bonham Carter','Robin Wright','Uma Thurman','Carrie-Anne Moss','Cate Blanchett','Liv Tyler',
 'Gwyneth Paltrow','Kerry Washington','Katie Holmes','Michelle Williams','Zoe Saldaña','Carrie Fisher',
 'Diane Keaton','Emma Watson','Zendaya','Hayley Atwell','Natalie Portman','Lupita Nyong\'o',
 'Danai Gurira','Kirsten Dunst','Rachel McAdams','Rebecca Ferguson','Marisa Tomei','Margot Robbie',
 'Amy Adams','Evangeline Lilly','Gal Gadot','Emma Stone','Emily Blunt','Morena Baccarin','Judi Dench',
 'Hailee Steinfeld','Jennifer Lawrence','Ana de Armas','Eva Green','Katherine Waterston','Halle Berry',
 'Elizabeth Olsen','Léa Seydoux','Florence Pugh','Rachel Weisz','Naomie Harris','Michelle Rodriguez',
 'Michelle Yeoh','Kajol','Deepika Padukone','Rani Mukerji','Priyanka Chopra Jonas','Preity Zinta',
 'Nicole Kidman','Keira Knightley','Sigourney Weaver','Famke Janssen','Anna Paquin','Rosamund Pike',
 'Samantha Morton','Tilda Swinton','Cobie Smulders','Karen Gillan','Pom Klementieff','Brie Larson',
 'Daisy Ridley','Madeleine Stowe','Sally Field','Kristen Wiig','Bonnie Wright','Maggie Smith'
])

function posterPuzzle(answer,pool){
 const [directors,cast,,genres]=answer.roles
 const actresses=cast.slice(1).filter(name=>linkActresses.has(name))
 if(!actresses.length||!cast[0])return
 const options=pool.filter(m=>m.title!==answer.title)
 const rules=[
  ['Same genre',m=>genres.find(g=>g&&m.roles[3].includes(g))],
  ['Same actress',m=>actresses.find(a=>m.roles[1].includes(a))],
  ['Same director',m=>directors.find(d=>d&&m.roles[0].includes(d))],
  ['Same lead actor',m=>cast[0]===m.roles[1][0]&&cast[0]]
 ]
 const choices=rules.map(([label,match])=>options.flatMap(m=>{
  const value=match(m)
  return value?[{m,label,value}]:[]
 }))
 if(choices.some(list=>!list.length))return
 // Reserve scarce matches first. Prefer hints that don't also give away a later link.
 const order=[3,2,1,0].sort((a,b)=>choices[a].length-choices[b].length)
 const selected=[],used=new Set()
 function assign(n){
  if(n===order.length)return true
  const i=order[n]
  for(const clue of firstShuffle(choices[i]).sort((a,b)=>overlap(a)-overlap(b))){
   if(used.has(clue.m.id))continue
   used.add(clue.m.id)
   selected[i]=clue
   if(assign(n+1))return true
   used.delete(clue.m.id)
  }
  return false
  function overlap({m}){return rules.slice(i+1).filter(([,match])=>match(m)).length}
 }
 if(assign(0))return {answer,clues:selected}
}

async function playPosterLinks(){
 app.innerHTML=header+'<section class="linkGame"><p role="status">Finding a mystery movie…</p></section>'
 bind();window.scrollTo(0,0)
 const screen=$('.linkGame')
 try{await bank('movies')}catch{
  if(screen.isConnected){chooseMode();notify('Could not load movie credits. Please try again.')}
  return
 }
 if(!screen.isConnected)return
 // Use bundled artwork for every puzzle. Search still includes the full movie catalog.
 const catalog=[...banks.movies.values()]
 const today=new Date().toISOString().slice(0,10)
 const pool=catalog.filter(m=>cache.get(m.id)?.img?.startsWith('assets/')&&/^\d{4}/.test(m.start)&&m.start<=today)
 let deck=[],last
 function nextRound(){
  if(!deck.length)deck=firstShuffle(pool)
  for(let pass=0;pass<2;pass++){
   while(deck.length){
    const m=deck.pop()
    if(m===last)continue
    const puzzle=posterPuzzle(m,pool)
    if(puzzle){last=m;render(puzzle);return}
   }
   deck=firstShuffle(pool)
  }
  chooseMode();notify('No linked posters available.')
 }
 function render({answer,clues}){
  let lives=3,guess=null,finished=false
  const tried=new Set()
  screen.innerHTML=`<div class="linkPlay">
   <div class="linkHeading"><h1>Poster Links</h1><button class="plain" id="linkClose">Close</button></div>
   <div class="linkStats"><span id="linkLives"></span><strong id="linkScore"></strong></div>
   <div class="linkBoard">
    <div class="linkTree" aria-hidden="true"></div>
    <div class="linkCenter">
     <div class="linkSlot"></div>
     <div class="linkCaption"></div>
    </div>
    ${clues.map(({label,m},i)=>`<div class="linkClue clue${i}"><div class="linkArt">${art(movie(m.id))}</div><span>${label}</span><strong></strong></div>`).join('')}
   </div>
   <div id="linkStatus" role="status"></div>
   </div>
    <div class="linkSearch">
     <div class="search">${icon('search')}<input id="linkQuery" type="search" autocomplete="off" placeholder="Search movies" aria-label="Search movies" aria-controls="linkResults"></div>
     <div class="linkResultsHeading"></div>
     <div id="linkResults"></div>
    </div>
    <div class="linkButtons"><button class="primary" id="linkGuess" disabled>Submit guess</button></div>`
  const query=$('#linkQuery'),results=$('#linkResults'),submit=$('#linkGuess'),status=$('#linkStatus')
  $('#linkClose').onclick=chooseMode
  const year=answer.start.slice(0,4)
  const points=()=>[0,100,300,500][lives]
  function update(){
   $('#linkLives').textContent=lives+(lives===1?' chance':' chances')
   $('#linkScore').textContent=points()+' pts'
   const selected=finished?answer:guess
   $('.linkSlot').innerHTML=selected?art(movie(selected.id)):'<b>?</b><span>Your guess</span>'
   const yearLabel=guess&&!finished?'Mystery year · '+year:year
   $('.linkCaption').innerHTML=(selected?esc(selected.title):'')+'<strong>'+yearLabel+'</strong>'
   submit.disabled=!guess
  }
  const desktop=matchMedia('(min-width: 901px)')
  const slot=$('.linkSlot')
  let dragged=null
  function select(m){
   if(tried.has(m.id))return
   seed(m.id)
   guess=m
   if(desktop.matches){
    for(const b of results.children)b.setAttribute('aria-pressed',b.dataset.movie===String(m.id))
   }else{
    query.value=m.title;results.replaceChildren()
   }
   status.textContent=''
   update()
   submit.focus({preventScroll:true})
  }
  function showResults(){
   results.replaceChildren()
   results.scrollTop=0
   const term=norm(query.value)
   const wide=desktop.matches
   if(!term&&!wide)return
   const matches=term?catalog.filter(m=>m.key.includes(term)):pool.slice(0,20)
   if(term)matches.sort((a,b)=>Number(b.key===term)-Number(a.key===term)||Number(b.key.startsWith(term))-Number(a.key.startsWith(term)))
   $('.linkResultsHeading').textContent=term?'Search results':'Top 20 picks'
   for(const m of matches.slice(0,wide?60:8)){
    const option=document.createElement('button')
    const label=m.title+' · '+m.start.slice(0,4)
    option.disabled=tried.has(m.id)
    if(wide){
     seed(m.id)
     option.dataset.movie=m.id
     option.setAttribute('aria-label',label)
     option.setAttribute('aria-pressed',guess===m)
     option.innerHTML=art(movie(m.id))+'<span>'+esc(label)+'</span>'
     option.draggable=!option.disabled
     option.ondragstart=e=>{
      dragged=m
      e.dataTransfer.setData('text/plain',label)
      e.dataTransfer.effectAllowed='copy'
     }
     option.ondragend=()=>{dragged=null;slot.classList.remove('linkOver')}
    }else option.textContent=label
    option.onclick=()=>select(m)
    results.append(option)
   }
   if(!matches.length)results.textContent='No movies found'
  }
  slot.ondragover=e=>{
   if(!dragged||finished)return
   e.preventDefault()
   e.dataTransfer.dropEffect='copy'
   slot.classList.add('linkOver')
  }
  slot.ondragleave=()=>slot.classList.remove('linkOver')
  slot.ondrop=e=>{
   if(!dragged||finished)return
   e.preventDefault()
   select(dragged)
  }
  query.oninput=()=>{
   if(guess){guess=null;update()}
   showResults()
  }
  // Rebuild the results only when crossing between the dropdown and sidebar.
  let wide=desktop.matches
  const resize=new ResizeObserver(()=>{
   if(wide===desktop.matches)return
   wide=desktop.matches
   if(wide||document.activeElement===query)showResults()
   else results.replaceChildren()
  })
  resize.observe(screen)
  query.onkeydown=e=>{
   if(e.key==='Escape'&&!desktop.matches)results.replaceChildren()
   if(e.key==='ArrowDown'||e.key==='Enter'){
    e.preventDefault()
    const option=results.querySelector('button:enabled')
    if(e.key==='ArrowDown')option?.focus()
    else if(desktop.matches&&guess)submit.click()
    else if(option&&norm(query.value))option.click()
    else if(guess)submit.click()
   }
  }
  // Touch browsers may blur the input before a result receives its click.
  screen.onpointerdown=e=>{
   if(!desktop.matches&&!e.target.closest('.linkSearch'))results.replaceChildren()
  }
  $('.linkSearch').onfocusout=e=>{
   if(!desktop.matches&&e.relatedTarget&&!e.currentTarget.contains(e.relatedTarget))results.replaceChildren()
  }
  submit.onclick=()=>{
   if(!guess||finished)return
   const win=guess.id===answer.id
   if(!win){
    lives--;tried.add(guess.id)
    if(lives){
     status.textContent='Incorrect · '+lives+(lives===1?' chance left':' chances left')
     guess=null;query.value='';showResults();update();query.focus({preventScroll:true});return
    }
   }
   finished=true
   resize.disconnect()
   update()
   clues.forEach(({value},i)=>$('.clue'+i+' strong').textContent=value)
   status.textContent=win?'Correct! You earned '+points()+' points.':'Out of chances. The answer was '+answer.title+'.'
   status.className=win?'linkWin':'linkLoss'
   screen.onpointerdown=null
   $('.linkSearch').remove()
   $('.linkButtons').innerHTML='<button class="primary" id="linkAgain">Try Again</button>'
   $('#linkAgain').onclick=nextRound
   window.scrollTo(0,0)
  }
  update()
  showResults()
  window.scrollTo(0,0)
 }
 nextRound()
}
