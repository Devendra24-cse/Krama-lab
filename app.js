

const $=s=>document.querySelector(s),app=$('#app'),modal=$('#modal'),file=$('#file'),grades='SABCF'.split(''),colors=['#ff8889','#ffbd80','#ffed88','#83eaa2','#9495ff'];
const icons={image:'M3 3h18v18H3zM3 17l5-5 4 4 3-3 6 6M16 8a2 2 0 1 0-4 0 2 2 0 1 0 4 0',add:'M12 5v14M5 12h14',folder:'M3 19V5h7l2 3h9v11zM3 11h18',save:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',share:'M8 11l8-5M8 13l8 5M8 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0M22 5a3 3 0 1 1-6 0 3 3 0 1 1 6 0M22 19a3 3 0 1 1-6 0 3 3 0 1 1 6 0',full:'M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6',search:'M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0m-2 6 6 6',settings:'M9 4l1-2h4l1 2 2 1 3 .1 2 4-2 2v2l2 2-2 4-3-.1-2 1-1 2h-4l-1-2-2-1-3 .1-2-4 2-2v-2L2 9l2-4 3 .1z M15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0',film:'M3 3h18v18H3zM7 3v18M17 3v18M3 12h18M3 7h4m10 0h4M3 17h4m10 0h4',bin:'M5 7l1 14h12l1-14M10 10v7m4-7v7',close:'M6 6l12 12M6 18 18 6'};
function icon(k){return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="${icons[k]}"/>${k=='bin'?'<g><path d="M3 6h18M9 6V3h6v3"/></g>':''}</svg>`}
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const btn=(id,k,t,c='')=>`<button id="${id}" title="${t}" aria-label="${t}" class="${c}">${icon(k)}${c.includes('square')?'':'<span>'+t+'</span>'}</button>`;
const brand='<button class="brand plain" aria-label="Krama Lab home"><strong aria-hidden="true">'+[...('KRAMA')].map((c,i)=>'<i style="color:'+colors[[0,2,1,3,4][i]]+'">'+c+'</i>').join('')+' LAB</strong></button>';
// Match starter films to their IMDb identities to keep old rankings compatible.
const imdbNumbers=[111161,68646,468569,71562,50083,108052,167260,110912,120737,60196,109830,137523,167261,1375666,80684,133093,99685,816692,73486,114369,1160419,15239678,246578,1853728,1431045,145487,316654,413300,948470,1872181,2250912,6320628,10872600,4633694,9362722,245429,6751668,2015381,1187043,15398776,1856101,848228]
const aliases=new Map(starterIds.map((id,i)=>[imdbNumbers[i],id]))
const offset=10000000000, queries=new Map()
function posterURL(id){return 'https://images.metahub.space/poster/small/tt'+String(id-offset).padStart(7,'0')+'/img'}
icons.shuffle='M3 6h3c5 0 7 12 12 12h3m-3-3 3 3-3 3M3 18h3q2 0 4-3m4-6q2-3 4-3h3m-3-3 3 3-3 3'
icons.about='M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM12 11v6M12 7.4v.2'
const settings=btn('settings','about','About','plain'),header='<header>'+brand+'<div class="push"></div>'+settings+'</header>';
let lists=[],current,results=[],timer,delay,request,drag,cache=new Map();
let large=false,pinned=false
try{large=localStorage.tvLarge==='yes';pinned=localStorage.tvBin==='yes'}catch{}
function view(){
 const gridEl=$('.grid');if(!gridEl)return
 gridEl.classList.toggle('large',large)
 $('aside').classList.toggle('pinned',pinned)
 const toggle=$('#source')
 if(!toggle.children.length)toggle.innerHTML='<span></span><span><em></em></span>'
 toggle.classList.toggle('two',large)
 toggle.setAttribute('aria-label',large?'Switch to three columns':'Switch to two columns')
 $('#source').title=large?'Show smaller posters':'Show larger posters'
 try{localStorage.tvLarge=large?'yes':'no';localStorage.tvBin=pinned?'yes':'no'}catch{}
}
try{lists=JSON.parse(localStorage.tvLists||'[]');}catch{}
function notify(t){let n=$('.toast');n.textContent=t;n.hidden=false;clearTimeout(timer);timer=setTimeout(()=>n.hidden=true,3200)}
function popup(title,body,action,fn){modal.innerHTML='<h2>'+esc(title)+'</h2>'+body+'<div class="actions"><button id="cancel">Close</button>'+(action?'<button class="primary" id="ok">'+action+'</button>':'')+'</div>';modal.showModal();$('#cancel').onclick=()=>modal.close();if(action)$('#ok').onclick=fn}
function preferences(){
popup('Krama Lab',`<p>Drag posters into a tier or click a poster to choose a rank. Drag a ranked poster onto the bin at the bottom of the sidebar to remove it.</p><p>Rankings are stored in this browser. Use Save file to keep a portable backup.</p><label><input id="pin" type="checkbox"> Always show the remove area</label>
<details class="about"><summary>Privacy</summary><p>Recent lists and preferences stay in this browser. Delete a list in Recent lists or clear site data to remove local copies. Save a JSON backup first.</p><p>Search terms, title IDs and artwork requests may go to the providers below. They and the site host may receive your IP address. Apple searches use a script from iTunes that runs on this page. This app has no account or analytics service.</p><p>Shared links contain the ranking in the URL fragment. Anyone with the link or a saved file can read it. PNGs include the list name and ranked items.</p></details>
<details class="about"><summary>Credits and sources</summary><small>Krama Lab uses Inter and a DejaVu Sans symbol subset. Font licenses are included in assets/fonts. Posters and covers belong to their respective rights holders.</small><small>Movie collections use a <a href="https://huggingface.co/datasets/HenryWaltson/TMDB-IMDB-Movies-Dataset" target="_blank" rel="noopener">TMDB / IMDb dataset snapshot</a>. Credits may be incomplete. Popularity uses vote counts for movies, TVmaze weight for shows and catalog order for songs.</small><small>Games · Steam catalog snapshot from <a href="https://github.com/NewbieIndieGameDev/steam-insights" target="_blank" rel="noopener">Steam Insights</a>, with additional Steam titles. Some releases and dates are missing. Developer credits via SteamCMD. Songs · iTunes Search, India storefront. Dates refer to the listed edition.</small><small>Movie search · Cinemeta by Stremio · Posters via MetaHub. Release years can vary by country.</small><small>TV and anime data adapted from <a href="https://www.tvmaze.com/" target="_blank" rel="noopener">TVmaze</a> under <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener">CC BY-SA</a>. Anime covers Japanese animated series.</small><small><a href="https://www.themoviedb.org/" target="_blank" rel="noopener">TMDB</a> · This product uses the TMDB API but is not endorsed or certified by TMDB.</small></details>`);$('#pin').checked=pinned;$('#pin').onchange=e=>{pinned=e.target.checked;view()}}
function bind(){ $('.brand').onclick=home;$('#settings').onclick=preferences }
let fanIds,libraryTab=0,visibleSongs=36
function featured(){
 if(fanIds)return fanIds
 const pick=arr=>arr[Math.floor(Math.random()*arr.length)]
 const used=new Set(),categories=Object.keys(labels)
 const order=[...categories,...categories.slice().sort(()=>Math.random()-.5).slice(0,2)]
 for(let i=order.length-1;i;i--){const j=Math.floor(Math.random()*(i+1));[order[i],order[j]]=[order[j],order[i]]}
 fanIds=order.map(cat=>{
  const id=pick(samples[cat].filter(path=>!used.has(path)))
  used.add(id);return id
 })
 return fanIds
}
const artistKeys={'The Weeknd':479756766,'Taylor Swift':159260351,'Arijit Singh':484568188,'Coldplay':471744,'Eminem':111051,'Billie Eilish':1065981054,'Linkin Park':148662,'Diljit Dosanjh':423087540}
const artistPages=new Map()
const songKey=t=>norm(t.split(/\s*\(from |\s*\[from |\s*\(feat\./i)[0])
async function moreAlbums(button){
 const list=current,artist=list.collection,artistId=artistKeys[artist]
 if(!artistId||button.disabled)return
 button.disabled=true;button.textContent='Checking albums…'
 const controller=new AbortController(),signal=controller.signal
 request=controller
 const lookup=async(ids,entity)=>{
  const timeout=setTimeout(()=>controller.abort(),15000)
  try{return (await appleLookup('https://itunes.apple.com/lookup?id='+ids+'&entity='+entity+'&country='+(artistId===484568188?'us':'in')+'&limit=200',signal)).results}finally{clearTimeout(timeout)}
 }
 try{
  if(!artistPages.has(artist)){
   const albums=await lookup(artistId,'album')
   artistPages.set(artist,[...new Set(albums.map(x=>x.collectionId).filter(Number.isSafeInteger))])
  }
  const queue=artistPages.get(artist),group=groups.songs.find(x=>x[0]===artist),known=new Set(group[1].map(id=>songKey(cache.get(id).title)))
  let added=0
  for(let n=0;n<3&&queue.length&&!added;n++){
   const batch=queue.slice(0,20)
   const data=await lookup(batch.join(','),'song')
   if(signal.aborted||current!==list)return
   queue.splice(0,batch.length)
   for(const m of data){
    if(!m.trackName||!norm(m.artistName||'').includes(norm(artist)))continue
    const key=songKey(m.trackName)
    if(!key||known.has(key))continue
    const id=songEntry(m)
    if(id){known.add(key);group[1].push(id);added++}
   }
  }
  if(signal.aborted||current!==list)return
  results=group[1].slice();visibleSongs+=36;grid()
  notify(added?added+' more songs added':queue.length?'No new tracks in this batch. Try more albums.':'All available albums checked.')
 }catch{if(button.isConnected){button.disabled=false;button.textContent='Retry album search';notify('Could not load albums. Check your connection.')}}
}
function extendGrid(el){
 el.querySelector('.moreTracks')?.remove()
 const artist=current.collection
 if(visibleSongs<results.length){
  const b=document.createElement('button');b.className='moreTracks'
  b.textContent='Show more · '+(results.length-visibleSongs)+' left'
  b.onclick=()=>{
   const first=visibleSongs;visibleSongs+=36;b.remove()
   el.insertAdjacentHTML('beforeend',results.slice(first,visibleSongs).map(id=>poster(id)).join(''))
   extendGrid(el)
  }
  el.append(b)
 }else if(!$('#query').value.trim()&&artistKeys[artist]&&artistPages.get(artist)?.length!==0){
  const b=document.createElement('button');b.className='moreTracks';b.textContent='Check more albums';b.onclick=()=>moreAlbums(b);el.append(b)
 }
}

function home(){cancelLoad();closeSort();document.body?.classList.remove("songs");window.scrollTo(0,0);
request?.abort();clearTimeout(delay);current=null;hidePeek()
app.innerHTML=header+`<section class="home"><div class="fan">${featured().map((id,i)=>`<img loading="lazy" alt="" style="--n:${i-3};--a:${Math.abs(i-3)}" src="${id}">`).join('')}</div>
<h1>Rank your <span>favorites.</span></h1><p>Build, save, and share your tier lists.</p>
<div class="actions">${btn('create','add','Start','primary')}${btn('open','folder','Open File')}</div></section>`
bind();$('#create').onclick=chooseMode;$('#open').onclick=()=>file.click()
}

function recentLists(){
 cancelLoad()
 popup('Recent lists',`<div class="history">${lists.length?lists.map((l,i)=>`<div class="list flex"><button class="plain" data-list="${i}">${symbolFor(l.category)}<span class="clip">${esc(l.name)}</span><small class="push">${Object.keys(l.movies).length-(l.tiers.review?.length||l.tiers.D?.length||0)} ranked</small></button>${btn('remove'+i,'bin','Delete list','plain square')}</div>`).join(''):'<div class="empty flex">'+icon('folder')+' Your saved lists will appear here.</div>'}</div>`)
 lists.forEach((l,i)=>{
  $('[data-list="'+i+'"]').onclick=()=>{
   modal.close()
   enter(l.category,()=>board(l))
  }
  $('#remove'+i).onclick=()=>{
   popup('Delete list?', '<p>'+esc(l.name)+' will be removed from this browser.</p>','Delete',()=>{
    lists.splice(i,1)
    persist()
    recentLists()
   })
   $('#cancel').textContent='Cancel'
   $('#cancel').onclick=recentLists
  }
 })
}
const labels={movies:'Movies',tv:'TV Shows',anime:'Anime',games:'Games',songs:'Songs'}
const groups=Object.create(null),payloads={},loading=new Map()
let navigation=0
function registerCategory(k,data){
 if(!Object.hasOwn(labels,k)||groups[k])return
 for(const [id,m] of data.items)cache.set(id,{id,...m})
 groups[k]=data.groups
 payloads[k]=data.payload
}
function loadCategory(k){
 if(!Object.hasOwn(labels,k))return Promise.reject(Error('Unknown category'))
 if(groups[k])return Promise.resolve()
 if(!loading.has(k)){
  const job=new Promise((resolve,reject)=>{
   const script=document.createElement('script')
   script.src='data/'+k+'.js'
   script.onload=()=>groups[k]?resolve():reject(Error('Incomplete database'))
   script.onerror=()=>reject(Error('Database unavailable'))
   document.head.appendChild(script)
  }).finally(()=>loading.delete(k))
  loading.set(k,job)
 }
 return loading.get(k)
}
function enter(k,next){
 const ticket=++navigation
 const clear=()=>{document.body.removeAttribute('aria-busy');document.querySelector('#loading')?.remove()}
 clear()
 if(groups[k])return next()
 document.body.setAttribute('aria-busy','true')
 document.body.insertAdjacentHTML('beforeend','<div id="loading" role="status">Loading collection…</div>')
 return loadCategory(k).then(()=>{
  if(ticket!==navigation)return
  clear();next()
 },()=>{if(ticket===navigation){clear();notify('Could not load the collection. Check the data folder and try again.')}})
}
function cancelLoad(){
 navigation++
 document.body.removeAttribute('aria-busy')
 document.querySelector('#loading')?.remove()
}
const TV=30000000000,ANIME=40000000000
const GAME=50000000000,SONG=60000000000
const shortText=x=>typeof x==='string'?x.slice(0,300):''
const sleeve=u=>typeof u==='string'&&/^https:\/\/is[0-9]+(?:-ssl)?\.mzstatic\.com\/image\/[\w%.,+~!@()/:=-]+$/.test(u)?u:''
const steamImage=id=>'https://cdn.cloudflare.steamstatic.com/steam/apps/'+(id-GAME)+'/library_600x900.jpg'
function songEntry(m){
 const cover=sleeve(m.artworkUrl100)
 if(m.kind!=='song'||!Number.isSafeInteger(m.trackId)||!m.trackName||!cover)return
 const id=SONG+m.trackId
 if(!cache.has(id))cache.set(id,{title:m.trackName,by:m.artistName,album:m.collectionName,store:m.collectionId,genre:m.primaryGenreName,start:cleanDate(m.releaseDate?.slice(0,10)),cover:cover.replace('100x100bb','300x300bb')})
 return id
}
let gameIndex
async function readGames(){
 const raw=atob(payloads.games),bin=new Uint8Array(raw.length)
 for(let i=0;i<raw.length;i++)bin[i]=raw.charCodeAt(i)
 const stream=new Blob([bin]).stream().pipeThrough(new DecompressionStream('gzip'))
 const rows=await new Response(stream).json()
 return rows.map(([n,title,start,genre])=>[n,title,start,genre,norm(title)])
}
async function gameSearch(q,signal){
 const games=await (gameIndex??=readGames())
 if(signal.aborted)return []
 const n=norm(q),prefix=[],more=[],exact=[]
 if(!n)return []
 for(const [num,title,start,genre,key] of games){
  if(!key.includes(n))continue
  const id=GAME+num,arr=key===n?exact:key.startsWith(n)?prefix:more
  if(arr.length>=36)continue
  if(!cache.has(id))cache.set(id,{title,start,genre})
  arr.push(id)
 }
 return [...exact,...prefix,...more].slice(0,36)
}
function longDate(x){
 if(cleanDate(x).length!==10)return formatDay(x)
 const d=new Date(x+'T00:00:00Z')
 return isNaN(d)?'':d.toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'})
}
function mediaInfo(m,box){
 const song=m.id>=SONG
 const link=song?'https://music.apple.com/us/album/'+Number(m.store)+'?i='+(m.id-SONG):'https://store.steampowered.com/app/'+(m.id-GAME)+'/'
 function paint(){
 const field=(name,x)=>x?'<div><label>'+name+'</label>'+esc(x)+'</div>':''
 box.innerHTML=field(song?'Artist':'Developer',m.by)+field(song?'Released':'Steam release',longDate(m.start)||'Unavailable')+field('Genre',m.genre)+field(song?'Album':'Publisher',m.album)+(song&&!m.store?'':'<a class="storeLink" target="_blank" rel="noopener noreferrer" href="'+link+'">'+(song?'Download on iTunes':'View on Steam')+' ↗</a>')
 }
 paint()
 if(song||m.by)return
 const ctrl=new AbortController()
 modal.addEventListener('close',()=>ctrl.abort(),{once:true})
 const n=m.id-GAME
 fetch('https://api.steamcmd.net/v1/info/'+n,{signal:ctrl.signal,referrerPolicy:'no-referrer'}).then(r=>r.json()).then(v=>{
  const c=v.data?.[n]?.common
  if(!c||!box.isConnected||!modal.open)return
  const names=type=>Object.values(c.associations||{}).filter(a=>a.type===type).map(a=>a.name).join(', ')
  m.by=names('developer');m.album=names('publisher')
  if(!m.start&&Number(c.steam_release_date)>0)m.start=new Date(Number(c.steam_release_date)*1000).toISOString().slice(0,10)
  Object.assign(cache.get(m.id),record(m))
  paint()
 }).catch(()=>{})
}
let musicSerial=0
function appleLookup(url,signal){
 return new Promise((resolve,reject)=>{
  const script=document.createElement('script'),name='tierVaultMusic'+(++musicSerial)
  const cleanup=()=>{script.remove();delete window[name];signal.removeEventListener('abort',cancel)}
  function cancel(){cleanup();reject(Error('Search interrupted'))}
  window[name]=data=>{cleanup();resolve(data)}
  script.referrerPolicy='no-referrer';script.onerror=cancel
  signal.addEventListener('abort',cancel,{once:true})
  script.src=url+'&callback='+name
  document.head.appendChild(script)
 })
}

const categoryOf=id=>id>=SONG?'songs':id>=GAME?'games':id>=ANIME?'anime':id>=TV?'tv':'movies'
const imdbIds=new Map([...aliases].map(([num,id])=>[id,num]))
const filmDates={"111161": "1994-10-14", "68646": "1972-03-24", "468569": "2008-07-18", "71562": "1974-12-18", "50083": "1957-04-10", "108052": "1994-02-04", "167260": "2003-12-17", "110912": "1994-10-14", "120737": "2001-12-19", "60196": "1967-12-29", "109830": "1994-07-06", "137523": "1999-10-15", "167261": "2002-12-18", "1375666": "2010-07-16", "80684": "1980-06-18", "133093": "1999-03-31", "99685": "1990-09-21", "816692": "2014-11-07", "73486": "1975-11-21", "114369": "1995-09-22", "1160419": "2021-10-22", "15239678": "2024-03-01", "246578": "2001-01-19", "1853728": "2012-12-25", "1431045": "2016-02-12", "145487": "2002-05-03", "316654": "2004-06-30", "413300": "2007-05-04", "1872181": "2014-05-02", "2250912": "2017-07-07", "6320628": "2019-07-02", "10872600": "2021-12-17", "4633694": "2018-12-14", "9362722": "2023-06-02", "6751668": "2019-11-08", "2015381": "2014-08-01", "1187043": "2009-12-25", "15398776": "2023-07-21", "1856101": "2017-10-06", "848228": "2012-05-04", "371746": "2008-05-02", "800080": "2008-06-13", "1228705": "2010-05-07", "800369": "2011-05-06", "458339": "2011-07-22", "1300854": "2013-05-03", "1981115": "2013-11-08", "1843866": "2014-04-04", "2395427": "2015-05-01", "478970": "2015-07-17", "3498820": "2016-05-06", "1211837": "2016-11-04", "3896198": "2017-05-05", "3501632": "2017-11-03", "1825683": "2018-02-16", "4154756": "2018-04-27", "5095030": "2018-07-06", "4154664": "2019-03-08", "4154796": "2019-04-26", "3480822": "2021-07-09", "9376612": "2021-09-03", "9032400": "2021-11-05", "9419884": "2022-05-06", "10648342": "2022-07-08", "9114286": "2022-11-11", "10954600": "2023-02-17", "6791350": "2023-05-05", "10676048": "2023-11-10", "6263850": "2024-07-26", "14513804": "2025-02-14", "20969586": "2025-05-02", "10676052": "2025-07-25", "22084616": "2026-07-31", "770828": "2013-06-14", "2975590": "2016-03-25", "1386697": "2016-08-05", "451279": "2017-06-02", "974015": "2017-11-17", "1477834": "2018-12-21", "448115": "2019-04-05", "7713068": "2020-02-07", "7126948": "2020-12-25", "6334354": "2021-08-05", "6443346": "2022-10-21", "10151854": "2023-03-17", "439572": "2023-06-16", "9362930": "2023-08-18", "9663764": "2023-12-22", "12361974": "2021-03-18", "289043": "2003-06-27", "372784": "2005-06-15", "1345836": "2012-07-20", "5013056": "2017-07-21", "448134": "2007-07-27", "421239": "2005-08-19", "8332922": "2021-05-28", "441761": "2006-04-07", "2872732": "2014-07-25", "1798709": "2014-01-10", "335266": "2003-10-03", "2584384": "2019-11-08", "7653254": "2019-12-06", "1441395": "2014-04-18", "1219827": "2017-03-31", "482571": "2006-10-20", "15354916": "2023-09-07", "12844910": "2023-01-25", "172684": "1998-10-16", "112870": "2025-11-01", "164538": "1998-08-21", "871510": "2025-11-01", "347304": "2003-11-28", "248126": "2001-12-14", "1188996": "2010-02-12", "461936": "2006-10-20", "1024943": "2007-11-09", "15428134": "2023-12-21", "241527": "2001-11-16", "295297": "2002-11-15", "304141": "2004-06-04", "330373": "2005-11-18", "373889": "2007-07-11", "417741": "2009-07-15", "926084": "2010-11-19", "1201607": "2011-07-15", "3183660": "2016-11-18", "4123430": "2018-11-16", "4123432": "2022-04-15", "120903": "2000-07-14", "290334": "2003-05-02", "376994": "2006-05-26", "458525": "2009-05-01", "1270798": "2011-06-03", "1430132": "2013-07-26", "1877832": "2014-05-23", "3385516": "2016-05-27", "3315342": "2017-03-03", "5463162": "2018-05-18", "6565702": "2019-06-07", "4682266": "2020-08-28", "232500": "2001-06-22", "322259": "2003-06-06", "463985": "2006-06-16", "1013752": "2009-04-03", "1596343": "2011-04-29", "1905041": "2013-05-24", "2820852": "2015-04-03", "4630562": "2017-04-14", "6806448": "2019-08-02", "5433138": "2021-06-25", "5433140": "2023-05-19", "55928": "1962-10-10", "57076": "1964-05-27", "58150": "1965-01-09", "59800": "1965-12-22", "62512": "1967-06-13", "64757": "1969-12-19", "66995": "1971-12-17", "70328": "1973-06-27", "71807": "1974-12-20", "76752": "1977-08-03", "79574": "1979-06-29", "82398": "1981-06-26", "86034": "1983-06-10", "90264": "1985-05-24", "93428": "1987-07-31", "97742": "1989-07-14", "113189": "1995-11-17", "120347": "1997-12-19", "143145": "1999-11-19", "246460": "2002-11-22", "381061": "2006-11-17", "830515": "2008-11-14", "1074638": "2012-11-09", "2379713": "2015-11-06", "2382320": "2021-10-08", "21357150": "2026-12-18", "120852": "1999-04-16", "159365": "2003-12-25", "2494384": "2015-01-23", "1748179": "2012-03-02", "1441940": "2013-03-08", "1188113": "2010-05-28", "6164762": "2018-11-09", "4158096": "2017-04-21", "4190530": "2016-09-09", "2209764": "2014-04-18", "32985279": "2025-09-19", "32141377": "2026-01-16", "332658": "2004-04-16", "221559": "2001-09-21", "161010": "2020-01-06", "236157": "2001-10-12", "411195": "2006-01-06", "335119": "2004-01-30", "472205": "2008-09-11", "1003034": "2010-03-26", "1202056": "2009-04-03", "460989": "2007-03-23", "1637688": "2011-10-28", "1104001": "2010-12-17", "1410051": "2012-04-26", "7456310": "2019-06-21", "1390411": "2015-12-11", "5814592": "2018-02-16", "15574124": "2026-03-20", "27196021": "2024-11-08", "948470": "2012-07-03", "245429": "2001-07-20", "256084": "2001", "168199": "1999-09-15", "5674658": "2024-08-02", "819714": "2008-06-20"}
const filmNumber=id=>imdbIds.get(id)||(id>offset&&id<TV?id-offset:0)
let section='movies'
const cleanDate=d=>typeof d==='string'&&/^(?:\d{4}(?:-\d{2}-\d{2})?|Present|TBA)$/.test(d)?d:''
const cleanImage=url=>typeof url==='string'&&/^https:\/\/static\.tvmaze\.com\/uploads\/images\/[a-z_]+\/\d+\/\d+\.(jpg|png|webp)$/.test(url)?url:''
function record(m){return {lang:shortText(m.lang),pop:Number(m.pop)||0,title:String(m.title).slice(0,250),path:validPath(m.path),start:cleanDate(m.start),end:cleanDate(m.end),cover:cleanImage(m.cover)||sleeve(m.cover),...(m.by||m.genre||m.store||m.album?{by:shortText(m.by),album:shortText(m.album),genre:shortText(m.genre),store:Number.isSafeInteger(m.store)?m.store:0}:{}),year:cleanDate(m.year)}}
const facts={"411195": [["Neil Jordan"], ["Cillian Murphy", "Morgan Jones", "Eva Birthistle"], "7.2", ["Comedy", "Drama"]], "2395427": [["Joss Whedon"], ["Robert Downey Jr.", "Chris Evans", "Mark Ruffalo"], "7.3", ["Action", "Adventure", "Sci-Fi"]], "57076": [["Terence Young"], ["Sean Connery", "Robert Shaw", "Lotte Lenya"], "7.3", ["Action", "Adventure", "Thriller"]], "70328": [["Guy Hamilton"], ["Roger Moore", "Yaphet Kotto", "Jane Seymour"], "6.7", ["Action", "Adventure", "Thriller"]], "232500": [["Rob Cohen"], ["Vin Diesel", "Paul Walker", "Michelle Rodriguez"], "6.8", ["Action", "Crime", "Thriller"]], "32141377": [["Nia DaCosta"], ["Jack O&apos;Connell", "Alfie Williams", "Connor Newall"], "7.2", ["Horror", "Sci-Fi", "Thriller"]], "848228": [["Joss Whedon"], ["Robert Downey Jr.", "Chris Evans", "Scarlett Johansson"], "8.0", ["Action", "Sci-Fi"]], "137523": [["David Fincher"], ["Brad Pitt", "Edward Norton", "Meat Loaf"], "8.8", ["Crime", "Drama", "Thriller"]], "5674658": [["Kirk Hendry", "Neil Boyle"], ["Sally Hawkins", "Cillian Murphy", "Raffey Cassidy"], "6.9", ["Animation", "Adventure", "Drama"]], "4123432": [["David Yates"], ["Eddie Redmayne", "Jude Law", "Ezra Miller"], "6.2", ["Adventure", "Fantasy"]], "161010": [["William Boyd"], ["Paul Nicholls", "Daniel Craig", "Julian Rhind-Tutt"], "5.9", ["Drama", "History", "War"]], "27196021": [["Tim Mielants"], ["Cillian Murphy", "Eileen Walsh", "Emily Watson"], "6.7", ["Drama"]], "236157": [["Kirsten Sheridan"], ["Elaine Cassidy", "Cillian Murphy", "Sarah Gallagher"], "6.5", ["Crime", "Drama", "Romance"]], "58150": [["Guy Hamilton"], ["Sean Connery", "Gert Fröbe", "Honor Blackman"], "7.7", ["Action", "Adventure", "Thriller"]], "376994": [["Brett Ratner"], ["Patrick Stewart", "Hugh Jackman", "Halle Berry"], "6.6", ["Action", "Adventure", "Sci-Fi"]], "164538": [["Mani Ratnam"], ["Shah Rukh Khan", "Manisha Koirala", "Preity G Zinta"], "7.5", ["Drama", "Romance"]], "93428": [["John Glen"], ["Timothy Dalton", "Maryam d&apos;Abo", "Jeroen Krabbé"], "6.7", ["Action", "Adventure", "Thriller"]], "10954600": [["Peyton Reed"], ["Paul Rudd", "Evangeline Lilly", "Michael Douglas"], "6.0", ["Action", "Adventure", "Comedy"]], "1856101": [["Denis Villeneuve"], ["Harrison Ford", "Ryan Gosling", "Ana de Armas"], "8.0", ["Action", "Drama", "Mystery"]], "830515": [["Marc Forster"], ["Daniel Craig", "Olga Kurylenko", "Mathieu Amalric"], "6.5", ["Action", "Adventure", "Mystery"]], "6806448": [["David Leitch"], ["Dwayne Johnson", "Jason Statham", "Idris Elba"], "6.4", ["Action", "Adventure", "Comedy"]], "172684": [["Karan Johar"], ["Shah Rukh Khan", "Kajol", "Rani Mukerji"], "7.5", ["Comedy", "Drama", "Musical"]], "50083": [["Sidney Lumet"], ["Henry Fonda", "Lee J. Cobb", "Martin Balsam"], "9.0", ["Crime", "Drama"]], "145487": [["Sam Raimi"], ["Tobey Maguire", "Kirsten Dunst", "Willem Dafoe"], "7.4", ["Action", "Adventure", "Sci-Fi"]], "246460": [["Lee Tamahori"], ["Pierce Brosnan", "Halle Berry", "Rosamund Pike"], "6.1", ["Action", "Adventure", "Thriller"]], "316654": [["Sam Raimi"], ["Tobey Maguire", "Kirsten Dunst", "Alfred Molina"], "7.5", ["Action", "Adventure", "Sci-Fi"]], "120852": [["Stephen Bradley"], ["Brendan O'Carroll", "Brendan Gleeson", "Tony Rohr"], "6.2", ["Crime", "Drama"]], "1228705": [["Jon Favreau"], ["Robert Downey Jr.", "Mickey Rourke", "Gwyneth Paltrow"], "6.9", ["Action", "Sci-Fi"]], "4154664": [["Anna Boden", "Ryan Fleck"], ["Brie Larson", "Samuel L. Jackson", "Ben Mendelsohn"], "6.7", ["Action", "Adventure", "Sci-Fi"]], "770828": [["Zack Snyder"], ["Henry Cavill", "Amy Adams", "Michael Shannon"], "7.1", ["Action", "Adventure", "Sci-Fi"]], "1270798": [["Matthew Vaughn"], ["James McAvoy", "Michael Fassbender", "Jennifer Lawrence"], "7.7", ["Action", "Sci-Fi"]], "21357150": [["Anthony Russo", "Joe Russo"], ["Robert Downey Jr.", "Chris Evans", "Chris Hemsworth"], "6.9", ["Action", "Adventure", "Sci-Fi"]], "10676052": [["Matt Shakman"], ["Pedro Pascal", "Vanessa Kirby", "Ebon Moss-Bachrach"], "6.8", ["Action", "Adventure", "Sci-Fi"]], "71562": [["Francis Ford Coppola"], ["Al Pacino", "Robert De Niro", "Robert Duvall"], "9.0", ["Crime", "Drama"]], "9032400": [["Chloé Zhao"], ["Gemma Chan", "Richard Madden", "Angelina Jolie"], "6.2", ["Action", "Adventure", "Fantasy"]], "76752": [["Lewis Gilbert"], ["Roger Moore", "Barbara Bach", "Curd Jürgens"], "7.0", ["Action", "Adventure", "Thriller"]], "5433138": [["Justin Lin"], ["Vin Diesel", "Michelle Rodriguez", "Jordana Brewster"], "5.2", ["Action", "Crime", "Thriller"]], "167260": [["Peter Jackson"], ["Elijah Wood", "Viggo Mortensen", "Ian McKellen"], "9.0", ["Adventure", "Drama", "Fantasy"]], "461936": [["Farhan Akhtar"], ["Shah Rukh Khan", "Priyanka Chopra Jonas", "Arjun Rampal"], "7.2", ["Action", "Crime", "Thriller"]], "472205": [["Paul Soter"], ["Cillian Murphy", "Lucy Liu", "Jason Sudeikis"], "6.2", ["Comedy", "Romance"]], "168199": [["Nelson Hume"], ["Paloma Baeza", "Cillian Murphy", "Barry Ward"], "6.4", ["Comedy", "Drama", "Romance"]], "60196": [["Sergio Leone"], ["Clint Eastwood", "Eli Wallach", "Lee Van Cleef"], "8.8", ["Adventure", "Drama", "Western"]], "2494384": [["Claudia Llosa"], ["Jennifer Connelly", "Cillian Murphy", "Mélanie Laurent"], "5.3", ["Drama"]], "143145": [["Michael Apted"], ["Pierce Brosnan", "Sophie Marceau", "Robert Carlyle"], "6.4", ["Action", "Adventure", "Thriller"]], "1853728": [["Quentin Tarantino"], ["Jamie Foxx", "Christoph Waltz", "Leonardo DiCaprio"], "8.5", ["Drama", "Western"]], "439572": [["Andy Muschietti"], ["Ezra Miller", "Michael Keaton", "Sasha Calle"], "6.6", ["Action", "Adventure", "Fantasy"]], "421239": [["Wes Craven"], ["Rachel McAdams", "Cillian Murphy", "Brian Cox"], "6.4", ["Thriller"]], "1825683": [["Ryan Coogler"], ["Chadwick Boseman", "Michael B. Jordan", "Lupita Nyong&apos;o"], "7.3", ["Action", "Adventure", "Sci-Fi"]], "5463162": [["David Leitch"], ["Ryan Reynolds", "Josh Brolin", "Morena Baccarin"], "7.6", ["Action", "Adventure", "Comedy"]], "322259": [["John Singleton"], ["Paul Walker", "Tyrese Gibson", "Cole Hauser"], "6.0", ["Action", "Crime", "Thriller"]], "1798709": [["Spike Jonze"], ["Joaquin Phoenix", "Amy Adams", "Scarlett Johansson"], "7.9", ["Drama", "Romance", "Sci-Fi"]], "1188996": [["Karan Johar"], ["Shah Rukh Khan", "Kajol", "Sheetal Menon"], "7.9", ["Drama", "Romance"]], "6751668": [["Bong Joon Ho"], ["Song Kang-ho", "Lee Sun-kyun", "Cho Yeo-jeong"], "8.5", ["Drama", "Thriller"]], "10151854": [["David F. Sandberg"], ["Zachary Levi", "Asher Angel", "Jack Dylan Grazer"], "5.9", ["Action", "Adventure", "Comedy"]], "9376612": [["Destin Daniel Cretton"], ["Simu Liu", "Awkwafina", "Tony Leung Chiu-wai"], "7.3", ["Action", "Adventure", "Fantasy"]], "3501632": [["Taika Waititi"], ["Chris Hemsworth", "Tom Hiddleston", "Cate Blanchett"], "7.9", ["Action", "Adventure", "Comedy"]], "6164762": [["Mark O'Rowe"], ["Laoise Murray", "Catherine Walker", "Nora Cooper"], "6.4", ["Drama", "Romance"]], "1390411": [["Ron Howard"], ["Chris Hemsworth", "Cillian Murphy", "Brendan Gleeson"], "6.9", ["Action", "Adventure", "Biography"]], "335119": [["Peter Webber"], ["Scarlett Johansson", "Colin Firth", "Tom Wilkinson"], "6.9", ["Biography", "Drama", "Romance"]], "97742": [["John Glen"], ["Timothy Dalton", "Robert Davi", "Carey Lowell"], "6.7", ["Action", "Adventure", "Thriller"]], "64757": [["Peter R. Hunt"], ["George Lazenby", "Diana Rigg", "Telly Savalas"], "6.7", ["Action", "Adventure", "Thriller"]], "246578": [["Richard Kelly"], ["Jake Gyllenhaal", "Jena Malone", "Mary McDonnell"], "8.0", ["Drama", "Mystery", "Sci-Fi"]], "330373": [["Mike Newell"], ["Daniel Radcliffe", "Emma Watson", "Rupert Grint"], "7.7", ["Adventure", "Family", "Fantasy"]], "1430132": [["James Mangold"], ["Hugh Jackman", "Will Yun Lee", "Tao Okamoto"], "6.7", ["Action", "Sci-Fi", "Thriller"]], "816692": [["Christopher Nolan"], ["Matthew McConaughey", "Anne Hathaway", "Jessica Chastain"], "8.7", ["Adventure", "Sci-Fi"]], "1104001": [["Joseph Kosinski"], ["Jeff Bridges", "Garrett Hedlund", "Olivia Wilde"], "6.8", ["Action", "Adventure", "Sci-Fi"]], "1748179": [["Rodrigo Cortés"], ["Sigourney Weaver", "Robert De Niro", "Cillian Murphy"], "6.1", ["Drama", "Fantasy", "Mystery"]], "458339": [["Joe Johnston"], ["Chris Evans", "Hugo Weaving", "Samuel L. Jackson"], "6.9", ["Action", "Adventure", "Sci-Fi"]], "2820852": [["James Wan"], ["Vin Diesel", "Paul Walker", "Dwayne Johnson"], "7.1", ["Action", "Adventure", "Thriller"]], "1872181": [["Marc Webb"], ["Andrew Garfield", "Emma Stone", "Jamie Foxx"], "6.6", ["Action", "Adventure", "Sci-Fi"]], "66995": [["Guy Hamilton"], ["Sean Connery", "Jill St. John", "Charles Gray"], "6.5", ["Action", "Adventure", "Thriller"]], "4630562": [["F. Gary Gray"], ["Vin Diesel", "Jason Statham", "Dwayne Johnson"], "6.6", ["Action", "Crime", "Thriller"]], "2872732": [["Luc Besson"], ["Scarlett Johansson", "Morgan Freeman", "Choi Min-sik"], "6.4", ["Action", "Sci-Fi", "Thriller"]], "2975590": [["Zack Snyder"], ["Ben Affleck", "Henry Cavill", "Amy Adams"], "6.4", ["Sci-Fi"]], "15239678": [["Denis Villeneuve"], ["Timothée Chalamet", "Zendaya", "Rebecca Ferguson"], "8.4", ["Action", "Adventure", "Drama"]], "460989": [["Ken Loach"], ["Cillian Murphy", "Pádraic Delaney", "Liam Cunningham"], "7.5", ["Drama", "War"]], "3480822": [["Cate Shortland"], ["Scarlett Johansson", "Florence Pugh", "David Harbour"], "6.6", ["Action", "Adventure", "Sci-Fi"]], "32985279": [["Tim Mielants"], ["Cillian Murphy", "Tracey Ullman", "Jay Lycurgo"], "6.4", ["Drama"]], "4154756": [["Anthony Russo", "Joe Russo"], ["Robert Downey Jr.", "Chris Hemsworth", "Mark Ruffalo"], "8.4", ["Action", "Adventure", "Sci-Fi"]], "1201607": [["David Yates"], ["Daniel Radcliffe", "Emma Watson", "Rupert Grint"], "8.1", ["Adventure", "Family", "Fantasy"]], "2382320": [["Cary Joji Fukunaga"], ["Daniel Craig", "Ana de Armas", "Rami Malek"], "7.3", ["Action", "Adventure", "Thriller"]], "468569": [["Christopher Nolan"], ["Christian Bale", "Heath Ledger", "Aaron Eckhart"], "9.1", ["Crime", "Thriller"]], "1386697": [["David Ayer"], ["Will Smith", "Jared Leto", "Margot Robbie"], "5.9", ["Action", "Adventure", "Fantasy"]], "448134": [["Danny Boyle"], ["Cillian Murphy", "Rose Byrne", "Chris Evans"], "7.2", ["Sci-Fi", "Thriller"]], "22084616": [["Destin Daniel Cretton"], ["Tom Holland", "Zendaya", "Mark Ruffalo"], "8.0", ["Action", "Adventure"]], "86034": [["John Glen"], ["Roger Moore", "Maud Adams", "Louis Jourdan"], "6.5", ["Action", "Adventure", "Thriller"]], "2250912": [["Jon Watts"], ["Tom Holland", "Michael Keaton", "Robert Downey Jr."], "7.4", ["Action", "Adventure", "Sci-Fi"]], "6791350": [["James Gunn"], ["Chris Pratt", "Chukwudi Iwuji", "Bradley Cooper"], "7.9", ["Action", "Adventure", "Comedy"]], "120903": [["Bryan Singer"], ["Patrick Stewart", "Hugh Jackman", "Ian McKellen"], "7.3", ["Action", "Adventure", "Sci-Fi"]], "3385516": [["Bryan Singer"], ["James McAvoy", "Michael Fassbender", "Jennifer Lawrence"], "6.8", ["Action", "Adventure", "Sci-Fi"]], "15398776": [["Christopher Nolan"], ["Cillian Murphy", "Emily Blunt", "Matt Damon"], "8.2", ["Biography", "Drama", "History"]], "113189": [["Martin Campbell"], ["Pierce Brosnan", "Sean Bean", "Izabella Scorupco"], "7.2", ["Action", "Adventure", "Thriller"]], "4158096": [["Ben Wheatley"], ["Sharlto Copley", "Brie Larson", "Armie Hammer"], "6.3", ["Action", "Comedy", "Crime"]], "4154796": [["Anthony Russo", "Joe Russo"], ["Robert Downey Jr.", "Chris Evans", "Mark Ruffalo"], "8.4", ["Action", "Adventure", "Sci-Fi"]], "3896198": [["James Gunn"], ["Chris Pratt", "Zoe Saldaña", "Dave Bautista"], "7.6", ["Action", "Adventure", "Comedy"]], "1160419": [["Denis Villeneuve"], ["Timothée Chalamet", "Rebecca Ferguson", "Zendaya"], "8.0", ["Action", "Adventure", "Drama"]], "9362722": [["Joaquim Dos Santos", "Kemp Powers", "Justin K. Thompson"], ["Shameik Moore", "Hailee Steinfeld", "Brian Tyree Henry"], "8.5", ["Animation", "Action", "Adventure"]], "15574124": [["Tom Harper"], ["Cillian Murphy", "Rebecca Ferguson", "Tim Roth"], "6.5", ["Crime", "Drama", "History"]], "167261": [["Peter Jackson"], ["Elijah Wood", "Ian McKellen", "Viggo Mortensen"], "8.8", ["Adventure", "Drama", "Fantasy"]], "371746": [["Jon Favreau"], ["Robert Downey Jr.", "Gwyneth Paltrow", "Terrence Howard"], "7.9", ["Action", "Adventure", "Sci-Fi"]], "2015381": [["James Gunn"], ["Chris Pratt", "Vin Diesel", "Bradley Cooper"], "8.0", ["Action", "Adventure", "Comedy"]], "6320628": [["Jon Watts"], ["Tom Holland", "Samuel L. Jackson", "Jake Gyllenhaal"], "7.3", ["Action", "Adventure", "Comedy"]], "14513804": [["Julius Onah"], ["Anthony Mackie", "Harrison Ford", "Danny Ramirez"], "5.6", ["Action", "Adventure", "Sci-Fi"]], "4190530": [["Sean Ellis"], ["Jamie Dornan", "Cillian Murphy", "Brian Caspe"], "7.2", ["Action", "Drama", "History"]], "2379713": [["Sam Mendes"], ["Daniel Craig", "Christoph Waltz", "Léa Seydoux"], "6.8", ["Action", "Adventure", "Thriller"]], "6443346": [["Jaume Collet-Serra"], ["Dwayne Johnson", "Aldis Hodge", "Pierce Brosnan"], "6.1", ["Action", "Adventure", "Fantasy"]], "458525": [["Gavin Hood"], ["Hugh Jackman", "Liev Schreiber", "Ryan Reynolds"], "6.5", ["Action", "Sci-Fi"]], "1219827": [["Rupert Sanders"], ["Scarlett Johansson", "Pilou Asbæk", "Takeshi Kitano"], "6.3", ["Action", "Crime", "Drama"]], "256084": [["Goran Paskaljević"], ["Colm Meaney", "Adrian Dunbar", "Cillian Murphy"], "6.6", ["Drama"]], "108052": [["Steven Spielberg"], ["Liam Neeson", "Ralph Fiennes", "Ben Kingsley"], "9.0", ["Biography", "Drama", "History"]], "1477834": [["James Wan"], ["Jason Momoa", "Amber Heard", "Willem Dafoe"], "6.8", ["Action", "Adventure", "Fantasy"]], "1345836": [["Christopher Nolan"], ["Christian Bale", "Tom Hardy", "Anne Hathaway"], "8.4", ["Crime", "Thriller"]], "71807": [["Guy Hamilton"], ["Roger Moore", "Christopher Lee", "Britt Ekland"], "6.7", ["Action", "Adventure", "Thriller"]], "7126948": [["Patty Jenkins"], ["Gal Gadot", "Chris Pine", "Kristen Wiig"], "5.3", ["Action", "Adventure", "Fantasy"]], "4123430": [["David Yates"], ["Eddie Redmayne", "Katherine Waterston", "Dan Fogler"], "6.5", ["Adventure", "Family", "Fantasy"]], "4633694": [["Bob Persichetti", "Peter Ramsey", "Rodney Rothman"], ["Shameik Moore", "Jake Johnson", "Hailee Steinfeld"], "8.4", ["Animation", "Action", "Adventure"]], "332658": [["John Crowley"], ["Cillian Murphy", "Kelly Macdonald", "Colin Farrell"], "6.8", ["Comedy", "Crime", "Drama"]], "6565702": [["Simon Kinberg"], ["James McAvoy", "Michael Fassbender", "Jennifer Lawrence"], "5.7", ["Action", "Adventure", "Sci-Fi"]], "5013056": [["Christopher Nolan"], ["Fionn Whitehead", "Barry Keoghan", "Mark Rylance"], "7.8", ["Action", "Drama", "History"]], "5814592": [["Sally Potter"], ["Timothy Spall", "Kristin Scott Thomas", "Patricia Clarkson"], "6.6", ["Comedy", "Drama"]], "55928": [["Terence Young"], ["Sean Connery", "Ursula Andress", "Bernard Lee"], "7.2", ["Action", "Adventure", "Thriller"]], "1024943": [["Farah Khan"], ["Shah Rukh Khan", "Deepika Padukone", "Arjun Rampal"], "6.8", ["Action", "Comedy", "Drama"]], "1637688": [["Andrew Niccol"], ["Justin Timberlake", "Amanda Seyfried", "Cillian Murphy"], "6.7", ["Action", "Sci-Fi", "Thriller"]], "1074638": [["Sam Mendes"], ["Daniel Craig", "Javier Bardem", "Naomie Harris"], "7.8", ["Action", "Adventure", "Thriller"]], "120347": [["Roger Spottiswoode"], ["Pierce Brosnan", "Jonathan Pryce", "Michelle Yeoh"], "6.5", ["Action", "Adventure", "Thriller"]], "12844910": [["Siddharth Anand"], ["Shah Rukh Khan", "Deepika Padukone", "John Abraham"], "5.8", ["Action", "Adventure", "Thriller"]], "59800": [["Terence Young"], ["Sean Connery", "Claudine Auger", "Adolfo Celi"], "6.9", ["Action", "Adventure", "Thriller"]], "112870": [["Aditya Chopra"], ["Shah Rukh Khan", "Kajol", "Amrish Puri"], "8.0", ["Drama", "Romance"]], "3315342": [["James Mangold"], ["Hugh Jackman", "Patrick Stewart", "Dafne Keen"], "8.1", ["Action", "Drama", "Sci-Fi"]], "62512": [["Lewis Gilbert"], ["Sean Connery", "Akiko Wakabayashi", "Mie Hama"], "6.8", ["Action", "Adventure", "Thriller"]], "800369": [["Kenneth Branagh"], ["Chris Hemsworth", "Anthony Hopkins", "Natalie Portman"], "7.0", ["Action", "Fantasy"]], "6334354": [["James Gunn"], ["Margot Robbie", "Idris Elba", "John Cena"], "7.2", ["Action", "Adventure", "Comedy"]], "372784": [["Christopher Nolan"], ["Christian Bale", "Michael Caine", "Ken Watanabe"], "8.2", ["Crime"]], "79574": [["Lewis Gilbert"], ["Roger Moore", "Lois Chiles", "Michael Lonsdale"], "6.3", ["Action", "Adventure", "Sci-Fi"]], "9362930": [["Ángel Manuel Soto"], ["Xolo Maridueña", "Bruna Marquezine", "Becky G"], "5.9", ["Action", "Adventure", "Sci-Fi"]], "335266": [["Sofia Coppola"], ["Bill Murray", "Scarlett Johansson", "Giovanni Ribisi"], "7.7", ["Comedy", "Drama"]], "1013752": [["Justin Lin"], ["Vin Diesel", "Paul Walker", "Michelle Rodriguez"], "6.5", ["Action", "Thriller"]], "1187043": [["Rajkumar Hirani"], ["Aamir Khan", "Madhavan", "Mona Singh"], "8.4", ["Comedy", "Drama"]], "373889": [["David Yates"], ["Daniel Radcliffe", "Emma Watson", "Rupert Grint"], "7.5", ["Adventure", "Family", "Fantasy"]], "1981115": [["Alan Taylor"], ["Chris Hemsworth", "Natalie Portman", "Tom Hiddleston"], "6.7", ["Action", "Adventure", "Fantasy"]], "82398": [["John Glen"], ["Roger Moore", "Carole Bouquet", "Topol"], "6.7", ["Action", "Adventure", "Thriller"]], "90264": [["John Glen"], ["Roger Moore", "Christopher Walken", "Tanya Roberts"], "6.3", ["Action", "Adventure", "Thriller"]], "80684": [["Irvin Kershner"], ["Mark Hamill", "Harrison Ford", "Carrie Fisher"], "8.7", ["Adventure", "Fantasy", "Sci-Fi"]], "1905041": [["Justin Lin"], ["Vin Diesel", "Paul Walker", "Dwayne Johnson"], "7.0", ["Action", "Thriller"]], "289043": [["Danny Boyle"], ["Cillian Murphy", "Naomie Harris", "Christopher Eccleston"], "7.5", ["Drama", "Horror", "Sci-Fi"]], "304141": [["Alfonso Cuarón"], ["Daniel Radcliffe", "Emma Watson", "Rupert Grint"], "7.9", ["Adventure", "Family", "Fantasy"]], "5095030": [["Peyton Reed"], ["Paul Rudd", "Evangeline Lilly", "Michael Peña"], "7.0", ["Action", "Adventure", "Comedy"]], "413300": [["Sam Raimi"], ["Tobey Maguire", "Kirsten Dunst", "Topher Grace"], "6.3", ["Action", "Adventure", "Sci-Fi"]], "451279": [["Patty Jenkins"], ["Gal Gadot", "Chris Pine", "Robin Wright"], "7.3", ["Action", "Adventure", "Fantasy"]], "20969586": [["Jake Schreier"], ["Florence Pugh", "Sebastian Stan", "Julia Louis-Dreyfus"], "7.1", ["Action", "Adventure", "Crime"]], "1375666": [["Christopher Nolan"], ["Leonardo DiCaprio", "Joseph Gordon-Levitt", "Elliot Page"], "8.8", ["Adventure", "Sci-Fi", "Thriller"]], "2209764": [["Wally Pfister"], ["Johnny Depp", "Rebecca Hall", "Morgan Freeman"], "6.2", ["Drama", "Sci-Fi", "Thriller"]], "1202056": [["Joel Conroy"], ["Cillian Murphy", "Kelly Slater", "Richie Fitzgerald"], "6.8", ["Documentary", "Adventure", "Biography"]], "114369": [["David Fincher"], ["Morgan Freeman", "Brad Pitt", "Kevin Spacey"], "8.6", ["Crime", "Drama", "Mystery"]], "800080": [["Louis Leterrier"], ["Edward Norton", "Liv Tyler", "Tim Roth"], "6.6", ["Action", "Sci-Fi"]], "10872600": [["Jon Watts"], ["Tom Holland", "Zendaya", "Benedict Cumberbatch"], "8.1", ["Action", "Adventure", "Fantasy"]], "974015": [["Zack Snyder"], ["Ben Affleck", "Gal Gadot", "Jason Momoa"], "6.0", ["Sci-Fi"]], "5433140": [["Louis Leterrier"], ["Vin Diesel", "Michelle Rodriguez", "Jason Statham"], "5.7", ["Action", "Adventure", "Crime"]], "417741": [["David Yates"], ["Daniel Radcliffe", "Emma Watson", "Rupert Grint"], "7.6", ["Adventure", "Family", "Fantasy"]], "871510": [["Shimit Amin"], ["Shah Rukh Khan", "Vidya Malvade", "Sagarika Ghatge"], "8.1", ["Drama", "Family", "Sport"]], "7713068": [["Cathy Yan"], ["Margot Robbie", "Rosie Perez", "Mary Elizabeth Winstead"], "6.0", ["Action", "Comedy", "Crime"]], "478970": [["Peyton Reed"], ["Paul Rudd", "Michael Douglas", "Corey Stoll"], "7.2", ["Action", "Comedy", "Sci-Fi"]], "10648342": [["Taika Waititi"], ["Chris Hemsworth", "Natalie Portman", "Christian Bale"], "6.1", ["Action", "Adventure", "Comedy"]], "10676048": [["Nia DaCosta"], ["Brie Larson", "Teyonah Parris", "Iman Vellani"], "5.4", ["Action", "Adventure", "Sci-Fi"]], "441761": [["Amos Gitai"], ["Natalie Portman", "Hana Laslo", "Hiam Abbass"], "5.7", ["Comedy", "Drama"]], "8332922": [["John Krasinski"], ["Emily Blunt", "Millicent Simmonds", "Cillian Murphy"], "7.2", ["Drama", "Horror", "Sci-Fi"]], "15354916": [["Atlee"], ["Shah Rukh Khan", "Nayanthara", "Vijay Sethupathi"], "6.9", ["Action", "Crime", "Drama"]], "2584384": [["Taika Waititi"], ["Roman Griffin Davis", "Thomasin McKenzie", "Scarlett Johansson"], "7.9", ["Comedy", "Drama", "War"]], "99685": [["Martin Scorsese"], ["Robert De Niro", "Ray Liotta", "Joe Pesci"], "8.7", ["Biography", "Crime", "Drama"]], "248126": [["Karan Johar"], ["Shah Rukh Khan", "Kajol", "Amitabh Bachchan"], "7.5", ["Drama", "Musical", "Romance"]], "347304": [["Nikkhil Advani"], ["Preity G Zinta", "Shah Rukh Khan", "Saif Ali Khan"], "7.9", ["Comedy", "Drama", "Musical"]], "1431045": [["Tim Miller"], ["Ryan Reynolds", "Morena Baccarin", "T.J. Miller"], "8.0", ["Action", "Comedy", "Sci-Fi"]], "1211837": [["Scott Derrickson"], ["Benedict Cumberbatch", "Chiwetel Ejiofor", "Rachel McAdams"], "7.5", ["Action", "Adventure", "Fantasy"]], "3183660": [["David Yates"], ["Eddie Redmayne", "Katherine Waterston", "Alison Sudol"], "7.2", ["Adventure", "Family", "Fantasy"]], "1300854": [["Shane Black"], ["Robert Downey Jr.", "Guy Pearce", "Gwyneth Paltrow"], "7.1", ["Action", "Adventure"]], "159365": [["Anthony Minghella"], ["Jude Law", "Nicole Kidman", "Renée Zellweger"], "7.2", ["Adventure", "Drama", "Romance"]], "110912": [["Quentin Tarantino"], ["John Travolta", "Uma Thurman", "Samuel L. Jackson"], "8.8", ["Crime", "Drama"]], "1441940": [["Rufus Norris"], ["Charlie Booty", "Lily James", "Tim Roth"], "7.2", ["Drama", "Romance"]], "1188113": [["Michael Lander"], ["Cillian Murphy", "Elliot Page", "Susan Sarandon"], "6.2", ["Drama", "Mystery", "Thriller"]], "6263850": [["Shawn Levy"], ["Ryan Reynolds", "Hugh Jackman", "Emma Corrin"], "7.5", ["Action", "Adventure", "Comedy"]], "7653254": [["Noah Baumbach"], ["Adam Driver", "Scarlett Johansson", "Julia Greer"], "7.9", ["Drama", "Romance"]], "73486": [["Miloš Forman"], ["Jack Nicholson", "Louise Fletcher", "Michael Berryman"], "8.6", ["Drama"]], "3498820": [["Anthony Russo", "Joe Russo"], ["Chris Evans", "Robert Downey Jr.", "Scarlett Johansson"], "7.8", ["Action", "Sci-Fi"]], "1441395": [["Jonathan Glazer"], ["Scarlett Johansson", "Jeremy McWilliams", "Lynsey Taylor Mackay"], "6.3", ["Drama", "Horror", "Mystery"]], "9663764": [["James Wan"], ["Jason Momoa", "Patrick Wilson", "Yahya Abdul-Mateen II"], "5.6", ["Action", "Adventure", "Fantasy"]], "9419884": [["Sam Raimi"], ["Benedict Cumberbatch", "Elizabeth Olsen", "Chiwetel Ejiofor"], "6.8", ["Action", "Adventure", "Fantasy"]], "120737": [["Peter Jackson"], ["Elijah Wood", "Ian McKellen", "Orlando Bloom"], "8.9", ["Adventure", "Drama", "Fantasy"]], "1596343": [["Justin Lin"], ["Vin Diesel", "Paul Walker", "Dwayne Johnson"], "7.3", ["Action", "Crime", "Thriller"]], "221559": [["John Carney"], ["Cillian Murphy", "Tricia Vessey", "Martin Carney"], "6.9", ["Drama"]], "109830": [["Robert Zemeckis"], ["Tom Hanks", "Robin Wright", "Gary Sinise"], "8.8", ["Drama", "Romance"]], "133093": [["Lana Wachowski", "Lilly Wachowski"], ["Keanu Reeves", "Laurence Fishburne", "Carrie-Anne Moss"], "8.7", ["Action", "Sci-Fi"]], "12361974": [["Zack Snyder"], ["Henry Cavill", "Ben Affleck", "Gal Gadot"], "7.9", ["Adventure", "Fantasy", "Sci-Fi"]], "290334": [["Bryan Singer"], ["Patrick Stewart", "Hugh Jackman", "Halle Berry"], "7.4", ["Action", "Sci-Fi", "Thriller"]], "448115": [["David F. Sandberg"], ["Zachary Levi", "Mark Strong", "Asher Angel"], "7.0", ["Action", "Adventure", "Comedy"]], "9114286": [["Ryan Coogler"], ["Letitia Wright", "Lupita Nyong&apos;o", "Danai Gurira"], "6.6", ["Action", "Adventure", "Drama"]], "68646": [["Francis Ford Coppola"], ["Marlon Brando", "Al Pacino", "James Caan"], "9.2", ["Crime", "Drama"]], "1003034": [["Ian Fitzgibbon"], ["Gabriel Byrne", "Cillian Murphy", "Michael McElhatton"], "6.3", ["Action", "Comedy", "Crime"]], "1843866": [["Anthony Russo", "Joe Russo"], ["Chris Evans", "Samuel L. Jackson", "Scarlett Johansson"], "7.7", ["Action", "Adventure", "Sci-Fi"]], "111161": [["Frank Darabont"], ["Tim Robbins", "Morgan Freeman", "Bob Gunton"], "9.3", ["Drama"]], "1410051": [["Carl Tibbetts"], ["Thandiwe Newton", "Cillian Murphy", "Jamie Bell"], "5.8", ["Drama", "Horror", "Thriller"]], "1877832": [["Bryan Singer"], ["Patrick Stewart", "Ian McKellen", "Hugh Jackman"], "7.9", ["Action", "Adventure", "Sci-Fi"]], "463985": [["Justin Lin"], ["Lucas Black", "Zachery Ty Bryan", "Shad Moss"], "6.1", ["Action", "Crime", "Thriller"]], "926084": [["David Yates"], ["Daniel Radcliffe", "Emma Watson", "Rupert Grint"], "7.7", ["Adventure", "Family", "Fantasy"]], "241527": [["Chris Columbus"], ["Daniel Radcliffe", "Rupert Grint", "Emma Watson"], "7.7", ["Adventure", "Family", "Fantasy"]], "15428134": [["Rajkumar Hirani"], ["Taapsee Pannu", "Ryan Cretney", "Priya Sindher"], "6.5", ["Action", "Adventure", "Comedy"]], "295297": [["Chris Columbus"], ["Daniel Radcliffe", "Rupert Grint", "Emma Watson"], "7.5", ["Adventure", "Family", "Fantasy"]], "482571": [["Christopher Nolan"], ["Christian Bale", "Hugh Jackman", "Scarlett Johansson"], "8.5", ["Drama", "Mystery", "Sci-Fi"]], "381061": [["Martin Campbell"], ["Daniel Craig", "Eva Green", "Judi Dench"], "8.0", ["Action", "Adventure", "Thriller"]], "7456310": [["Luc Besson"], ["Sasha Luss", "Helen Mirren", "Luke Evans"], "6.7", ["Action", "Adventure", "Thriller"]], "4682266": [["Josh Boone"], ["Maisie Williams", "Anya Taylor-Joy", "Charlie Heaton"], "5.3", ["Action", "Horror", "Mystery"]], "245429": [["Hayao Miyazaki"], ["Rumi Hiiragi", "Miyu Irino", "Mari Natsuki"], null, ["Animation", "Fantasy"]], "948470": [["Marc Webb"], ["Andrew Garfield", "Emma Stone", "Rhys Ifans"], null, ["Action", "Adventure"]], "819714": [["John Maybury"], ["Keira Knightley", "Sienna Miller", "Cillian Murphy"], null, ["Drama", "Romance"]], "s1905": [[], [], 7.9, ["Action", "Anime", "Fantasy"]], "s716": [[], [], 8.5, ["Drama", "Action", "History"]], "s1536": [[], [], 8.6, ["Action", "Adventure", "Anime", "Fantasy"]], "s54723": [[], [], 7.8, ["Drama", "Horror", "Science-Fiction"]], "s7061": [[], [], null, ["Comedy", "Anime"]], "s13417": [[], [], 8.2, ["Drama", "Crime", "Thriller"]], "s1121": [[], [], 8.3, ["Action", "Adventure", "Anime", "Science-Fiction"]], "s25": [[], [], 7.3, ["Anime", "Horror", "Supernatural"]], "s429": [[], [], 8.6, ["Action", "Adventure", "Science-Fiction"]], "s164": [[], [], 8.6, ["Drama", "Action", "Crime"]], "s38963": [[], [], 8.5, ["Action", "Adventure", "Science-Fiction"]], "s396": [[], [], 8.8, ["Adventure", "Mystery", "Supernatural"]], "s695": [[], [], 6.5, ["Drama", "Action", "Anime", "Fantasy"]], "s526": [[], [], 8.5, ["Comedy"]], "s64": [[], [], 8.4, ["Drama", "Science-Fiction", "Thriller"]], "s2790": [[], [], 7.6, ["Comedy", "Fantasy", "Supernatural"]], "s2": [[], [], 8.8, ["Action", "Crime", "Science-Fiction"]], "s31396": [[], [], 7.3, ["Action", "Anime", "Fantasy"]], "s541": [[], [], 8.2, ["Drama", "Crime", "Thriller"]], "s38": [[], [], 7.2, ["Action", "Horror", "Science-Fiction"]], "s55138": [[], [], 8.5, ["Action", "Adventure", "Fantasy"]], "s431": [[], [], 8.5, ["Comedy", "Romance"]], "s538": [[], [], 8.6, ["Comedy", "Adventure", "Science-Fiction"]], "s42372": [[], [], 7, ["Adventure", "Anime", "Science-Fiction"]], "s194": [[], [], 8.2, ["Drama", "Crime", "Horror"]], "s51394": [[], [], 7, ["Drama", "Comedy"]], "s6873": [[], [], 7.6, ["Anime", "Sports"]], "s5429": [[], [], 6.5, ["Anime", "Crime", "Science-Fiction", "Mystery"]], "s6562": [[], [], 6.9, ["Drama", "Anime", "Family", "Fantasy"]], "s48450": [[], [], 7.6, ["Action", "Anime", "Horror", "Supernatural"]], "s169": [[], [], 9.2, ["Drama", "Crime", "Thriller"]], "s2103": [[], [], 8, ["Action", "Adventure", "Anime", "Fantasy"]], "s10772": [[], [], 7.1, ["Comedy", "Anime", "Fantasy"]], "s143": [[], [], 8.4, ["Comedy"]], "s2759": [[], [], 8.2, ["Drama", "Action", "History"]], "s64632": [[], [], 8, ["Action", "Anime", "Fantasy"]], "s1925": [[], [], 7.9, ["Drama", "Action", "Anime", "Science-Fiction"]], "s27393": [[], [], 7, ["Action", "Anime", "Fantasy"]], "s44458": [[], [], 8.1, ["Drama", "Comedy", "Sports"]], "s430": [[], [], 8.6, ["Drama", "Crime", "Science-Fiction"]], "s754": [[], [], 6.9, ["Action", "Adventure", "Anime", "Fantasy"]], "s590": [[], [], 7.4, ["Adventure", "Anime", "Fantasy"]], "s26": [[], [], 7.3, ["Drama", "Action", "Anime", "Horror"]], "s1371": [[], [], 8.2, ["Drama", "Science-Fiction", "Western"]], "s10": [[], [], 8.4, ["Drama", "Crime", "Supernatural"]], "s2102": [[], [], 7.6, ["Action", "Adventure", "Anime", "Fantasy"]], "s63451": [[], [], 7.8, ["Anime", "Horror", "Supernatural"]], "s3952": [[], [], 7.6, ["Drama", "Anime", "Romance"]], "s748": [[], [], 8.7, ["Drama", "Crime"]], "s37336": [[], [], 8.5, ["Drama", "Adventure", "History"]], "s527": [[], [], 8.8, ["Drama", "Crime"]], "s58166": [[], [], 7.3, ["Drama", "Horror"]], "s2051": [[], [], 8.3, ["Drama", "Anime", "Fantasy", "Science-Fiction"]], "s61": [[], [], 8.6, ["Drama", "Science-Fiction", "Thriller"]], "s4270": [[], [], 7.6, ["Action", "Anime", "Fantasy"]], "s269": [[], [], 8.5, ["Drama", "Crime", "History"]], "s5896": [[], [], 7.4, ["Comedy", "Action", "Anime", "Supernatural"]], "s251": [[], [], 8.7, ["Drama", "Family", "Romance"]], "s23470": [[], [], 7.5, ["Drama", "Family"]], "s555": [[], [], 8.8, ["Action", "Adventure", "Fantasy"]], "s42155": [[], [], 8, ["Action", "Adventure", "Anime"]], "s44778": [[], [], 7.6, ["Drama", "Action", "Fantasy"]], "s44933": [[], [], 7.7, ["Drama", "Science-Fiction", "Mystery"]], "s4297": [[], [], 7.5, ["Action", "Adventure", "Anime"]], "s41472": [[], [], 6.9, ["Comedy", "Anime", "Fantasy", "Romance"]], "s427": [[], [], 8.5, ["Drama", "Action", "Supernatural"]], "s49": [[], [], 8, ["Comedy", "Action", "Crime"]], "s6306": [[], [], 6.5, ["Comedy", "Action", "Anime", "Fantasy"]], "s2069": [[], [], 7.7, ["Action", "Adventure", "Anime", "Fantasy"]], "s60920": [[], [], 8.1, ["Drama", "Crime"]], "s80": [[], [], 7.8, ["Comedy", "Family"]], "s19": [[], [], 8.4, ["Drama", "Action", "Supernatural"]], "s34013": [[], [], 7.7, ["Anime"]], "s8244": [[], [], 8, ["Drama", "Anime", "Crime", "Horror"]], "s27": [[], [], 8.1, ["Anime", "Fantasy", "Horror"]], "s539": [[], [], 8.7, ["Comedy"]], "s29": [[], [], 8.6, ["Drama", "Action", "History"]], "s1750": [[], [], 7.3, ["Drama", "Action", "Anime", "Fantasy"]], "s46562": [[], [], 7.9, ["Drama", "Action", "Horror"]], "s32": [[], [], 8.6, ["Drama", "Comedy", "Crime"]], "s28675": [[], [], 7, ["Adventure", "Anime", "Fantasy"]], "s305": [[], [], 8.4, ["Drama", "Science-Fiction", "Thriller"]], "s41428": [[], [], 8.5, ["Drama"]], "s353": [[], [], 8.5, ["Drama", "Crime", "Thriller"]], "s14157": [[], [], 8.4, ["Drama", "Crime", "Legal"]], "s5": [[], [], 8.1, ["Drama", "Crime", "Thriller"]], "s206": [[], [], 8.8, ["Action", "Adventure", "Science-Fiction"]], "s10822": [[], [], 8.4, ["Drama", "Crime", "Thriller"]], "s180": [[], [], 9, ["Drama", "Adventure", "Science-Fiction"]], "s157": [[], [], 8.5, ["Drama", "Espionage"]], "s919": [[], [], 8.9, ["Action", "Anime", "Fantasy", "Horror"]], "s488": [[], [], 8.2, ["Action", "Adventure", "Anime", "Fantasy"]], "s2037": [[], [], 7.5, ["Action", "Anime", "Fantasy"]], "s40": [[], [], 8.8, ["Anime", "Fantasy", "Thriller"]], "s59698": [[], [], 7.4, ["Comedy", "Action", "Anime", "Espionage"]], "s1939": [[], [], 6.8, ["Action", "Anime", "Crime", "Science-Fiction"]], "s13687": [[], [], 6.9, ["Action", "Anime", "Crime", "Supernatural"]], "s37673": [[], [], 6.7, ["Action", "Anime", "Science-Fiction"]], "s10773": [[], [], 7.4, ["Anime", "Fantasy", "Thriller", "Mystery"]], "s204": [[], [], 8.8, ["Action", "Adventure", "Science-Fiction"]], "s59307": [[], [], 6.6, ["Drama", "Crime", "Thriller"]], "s216": [[], [], 8.7, ["Comedy", "Adventure", "Science-Fiction"]], "s171": [[], [], 7.8, ["Drama", "Comedy", "Romance"]], "s4201": [[], [], 8, ["Comedy", "Action", "Anime"]], "s335": [[], [], 8.9, ["Drama", "Crime", "Mystery"]], "s48945": [[], [], 7.4, ["Action", "Anime", "Science-Fiction"]], "s1440": [[], [], 7.4, ["Drama", "Anime", "Horror", "Supernatural"]], "s175": [[], [], 8.2, ["Drama", "Thriller"]], "s52279": [[], [], 7.3, ["Adventure", "Anime", "Fantasy", "Romance"]], "s150": [[], [], 8.4, ["Drama", "Comedy", "Family"]], "s20": [[], [], 7.4, ["Drama", "Horror", "Thriller"]], "s30": [[], [], 7.4, ["Drama", "Horror", "Thriller"]], "s787": [[], [], 8.9, ["Science-Fiction", "Mystery", "Supernatural"]], "s577": [[], [], 8.5, ["Comedy"]], "s4150": [[], [], 7.9, ["Comedy", "Action", "Anime"]], "s663": [[], [], 8.6, ["Drama", "Crime"]], "s195": [[], [], 8, ["Drama", "Horror", "Thriller"]], "s10292": [[], [], 7.8, ["Comedy", "Action", "Anime", "Sports"]], "s12309": [[], [], 6.9, ["Drama", "Comedy", "Anime"]], "s20409": [[], [], 7.4, ["Drama", "Anime", "Sports"]], "s1964": [[], [], 8, ["Action", "Anime", "Horror"]], "s5276": [[], [], 7.7, ["Drama", "Action", "Anime", "Science-Fiction"]], "s9740": [[], [], 7.2, ["Comedy", "Action", "Anime"]], "s16": [[], [], 8.2, ["Horror", "Thriller", "Supernatural"]], "s40147": [[], [], 7.5, ["Anime", "Horror", "Science-Fiction", "Mystery"]], "s28276": [[], [], 7.8, ["Drama", "Action", "Fantasy"]], "s5193": [[], [], 7.5, ["Comedy", "Anime", "Sports"]], "s82": [[], [], 8.9, ["Drama", "Adventure", "Fantasy"]], "s53647": [[], [], 7.9, ["Comedy", "Mystery", "Supernatural"]], "s73": [[], [], 7.9, ["Drama", "Action", "Horror"]], "s54198": [[], [], 7.3, ["Drama", "Comedy", "Food"]], "s17861": [[], [], 8.2, ["Drama", "Science-Fiction", "Supernatural"]], "s2993": [[], [], 8.4, ["Drama", "Horror", "Science-Fiction"]], "s1915": [[], [], 7.3, ["Anime", "Fantasy", "Horror"]], "s491": [[], [], 8.8, ["Action", "Adventure", "Science-Fiction"]], "s166": [[], [], 8.7, ["Drama", "Science-Fiction", "War"]], "s69956": [[], [], 7.7, ["Anime"]], "s7557": [[], [], 7.8, ["Drama", "Comedy", "Anime", "Romance"]], "s6605": [[], [], 7.5, ["Drama", "Anime", "Music", "Romance"]], "s67017": [[], [], 7.8, ["Anime", "Romance", "Mystery", "History"]], "s757": [[], [], 8.5, ["Action", "Adventure", "Science-Fiction"]], "s4907": [[], [], 7.7, ["Comedy", "Anime", "Horror"]], "s5460": [[], [], 7, ["Comedy", "Anime", "Music"]], "s565": [[], [], 8.7, ["Drama", "Crime", "Western"]], "s66": [[], [], 8, ["Comedy"]], "s158": [[], [], 8.6, ["Drama", "Action", "Science-Fiction"]], "s2059": [[], [], 7.6, ["Action", "Adventure", "Anime", "Fantasy"]], "s8232": [[], [], 7.5, ["Action", "Adventure", "Anime", "Crime"]], "s5901": [[], [], 7.5, ["Drama", "Anime", "Mystery"]], "s40143": [[], [], 7.6, ["Comedy", "Anime", "Romance"]], "s106": [[], [], 8.7, ["Drama", "Crime", "Western"]], "s13615": [[], [], 7.5, ["Comedy", "Action", "Adventure", "Anime"]], "s123": [[], [], 8.2, ["Drama", "Adventure", "Supernatural"]], "s60383": [[], [], 7.2, ["Anime", "Sports"]], "s118": [[], [], 8.7, ["Drama", "Mystery", "Medical"]], "s161": [[], [], 8.4, ["Drama", "Crime", "Mystery"]], "s14459": [[], [], 7.6, ["Drama", "Action", "Anime", "Fantasy"]], "s30770": [[], [], 8.9, ["Drama", "History"]], "s523": [[], [], 8.6, ["Drama"]], "s2368": [[], [], 7.8, ["Action", "Adventure", "Anime", "Fantasy"]], "s495": [[], [], 7.7, ["Action", "Adventure", "Anime", "Fantasy"]], "s3594": [[], [], 8.4, ["Drama", "History"]], "s15357": [[], [], 6.9, ["Drama", "Action", "Anime", "Fantasy"]], "s151": [[], [], 8.4, ["Drama"]], "s59412": [[], [], 7.4, ["Comedy", "Anime", "Romance"]], "s4254": [[], [], 7.9, ["Drama", "Comedy", "Action", "Anime"]], "s41469": [[], [], 7.9, ["Action", "Anime", "Fantasy", "Horror"]], "s29191": [[], [], 8.3, ["Drama", "Horror", "Mystery"]], "s43687": [[], [], 7.9, ["Drama", "Thriller", "Mystery"]], "s4306": [[], [], 7.5, ["Action", "Adventure", "Anime", "Crime"]], "s665": [[], [], 8.5, ["Comedy", "War", "Medical"]], "s618": [[], [], 8.6, ["Drama", "Crime", "Legal"]], "s179": [[], [], 8.9, ["Drama", "Crime"]], "s15299": [[], [], 8.3, ["Action", "Fantasy", "Adult"]], "s52001": [[], [], 7, ["Comedy", "Anime", "Romance"]], "s45663": [[], [], null, ["Drama", "Comedy", "Anime", "Supernatural"]], "s1505": [[], [], 8.7, ["Action", "Adventure", "Anime", "Fantasy"]], "s385": [[], [], 8.1, ["Drama"]], "s8287": [[], [], 7.8, ["Action", "Adventure", "Anime"]], "s64321": [[], [], null, []], "s18260": [[], [], 7.6, ["Comedy", "Action", "Anime", "Horror"]]}
const formatDay=v=>{
 const d=cleanDate(v)
 return d.length===10?d.slice(0,4):d
}
function dateLabel(id){
 const local=cache.get(id)||{},m=current?.movies[id]||{}
 if(id>=GAME)return formatDay(local.start||m.start)||"Year unavailable"
 if(id>=TV){
  const start=formatDay(local.start||m.start),end=formatDay(local.end||m.end)
  return start&&end&&start!==end?start+'–'+end:start||end||'Years unavailable'
 }
 return formatDay(filmDates[filmNumber(id)]||local.start||m.start||local.year||m.year)||'Year unavailable'
}
const fetching=new Set()
async function enrich(id){
 const num=filmNumber(id)
 if(!num||banks.movies?.has(id)||filmDates[num]||fetching.has(id))return
 fetching.add(id)
 try{
  const r=await fetch('https://v3-cinemeta.strem.io/meta/movie/tt'+String(num).padStart(7,'0')+'.json',{referrerPolicy:'no-referrer'})
  if(!r.ok)return
  const {meta}=await r.json()
  const date=cleanDate(meta?.released?.slice(0,10))||cleanDate(meta?.releaseInfo?.slice(0,4))
  if(!date)return
  filmDates[num]=date
  if(cache.has(id))cache.get(id).start=date
  if(current?.movies[id]){current.movies[id].start=date;persist()}
  document.querySelectorAll('[data-id="'+id+'"]').forEach(el=>{el.dataset.date=dateLabel(id);const label=el.querySelector('.when');if(label)label.textContent=dateLabel(id)})
 }catch{}finally{fetching.delete(id)}
}
for(const evt of ['pointerover','focusin'])document.addEventListener(evt,e=>{
 const b=e.target.closest('.poster[data-id]');if(b)enrich(+b.dataset.id)
})
icons.tv='M4 6h16q2 0 2 2v10q0 2-2 2H4q-2 0-2-2V8q0-2 2-2ZM8 2l4 4 4-4M8 22h8'
icons.anime='M10 4Q11 12 18 13Q11 14 10 22Q9 14 2 13Q9 12 10 4ZM19 1Q19.5 5 23 6Q19.5 6.5 19 10Q18.5 6.5 15 6Q18.5 5 19 1Z'
icons.games='M7 6h10c3 0 4 4 5 11 0 3-2 4-4 2l-3-3H9l-3 3c-2 2-4 1-4-2C3 10 4 6 7 6ZM5 11h5M7.5 8.5v5M15 12h.3M18 10h.3'
icons.songs='M9 17V5l12-3v13M9 9l12-3M9 17a3.5 3 0 1 1-7 0 3.5 3 0 1 1 7 0M21 15a3.5 3 0 1 1-7 0 3.5 3 0 1 1 7 0'
const symbolFor=k=>icon(['tv','anime','games','songs'].includes(k)?k:'film')
let picking=false,timing=false,ordering=false
function chooseMode(){
 timing=ordering=picking=false
 cancelLoad()
 app.innerHTML=header+`<section class="catalog moviePicker modes">
  <div class="flex"><h1>Choose a mode</h1><button id="back" class="plain push">Cancel</button></div>
  <div class="collections">
   <button class="collection" id="tierMode"><span class="modeTiers" aria-hidden="true">${grades.map((g,i)=>`<i style="--c:${colors[i]}">${g}</i>`).join('')}</span><strong>Tier List</strong><small>Rank your favorites</small></button>
   <button class="collection" id="pickMode"><span class="modePair" aria-hidden="true">VS</span><strong>Pick Me</strong><small>Pick one of two favorites</small></button>
   <button class="collection" id="runtimeMode"><svg viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="34" fill="none" stroke="#83eaa2" stroke-width="5"/><path d="M40 17V40L56 50" fill="none" stroke="currentColor" stroke-width="5"/></svg><strong>Runtime</strong><small>Guess the length in five rounds</small></button>
   <button class="collection" id="firstMode"><svg viewBox="0 0 80 80" aria-hidden="true" fill="none" stroke="#fdc873" stroke-width="5"><path d="M7 50V37M23 50V26M39 50V15M55 50V4M5 64H73M62 53L73 64L62 75"/></svg><strong>Who Came First?</strong><small>Sort five by release year</small></button>
   <button class="collection" id="linksMode"><svg viewBox="0 0 80 80" aria-hidden="true" fill="none" stroke="#9495ff" stroke-width="4"><path d="M29 4h22v32H29zM40 36v12M12 56v-8h56v8M40 48v8"/><path stroke="currentColor" d="M5 56h14v20H5zM33 56h14v20H33zM61 56h14v20H61z"/></svg><strong>Poster Links</strong><small>Guess the movie from linked posters</small></button>
  </div></section>`
 bind();$('#back').onclick=home
 $('#linksMode').onclick=()=>setup('links')
 $('#firstMode').onclick=()=>{ordering=true;setup()}
 $('#runtimeMode').onclick=()=>{picking=false;timing=true;setup()}
 $('#tierMode').onclick=()=>{picking=false;setup()}
 $('#pickMode').onclick=()=>{picking=true;setup()}
}
function setup(mode){cancelLoad();
 const categories=mode==='links'?['movies']:timing?['movies','songs']:Object.keys(labels).filter(k=>!ordering||k!=='songs')
 request?.abort();clearTimeout(delay);current=null;hidePeek()
 app.innerHTML=header+`<section class="catalog pick"><div class="flex"><h1>Choose a category</h1>
 <button id="recentLists" class="plain square push" aria-label="Recent lists" title="Recent lists" aria-haspopup="dialog">
  <svg viewBox="0 0 200 200" aria-hidden="true">
   <path d="M39 46A84 84 0 1 1 19 114M103 50V100L130 115" fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/>
   <path fill="currentColor" d="M15 23Q17 16 23 21L62 60Q68 67 59 68L11 78Q4 80 5 72Z"/>
  </svg>
 </button><button id="back" class="plain">Cancel</button></div>
 <div class="types">${categories.map(k=>`<button class="type" id="${k}">${strip(categoryCovers[k])}<span class="categoryName">${symbolFor(k)}${labels[k]}</span></button>`).join('')}</div></section>`
  bind();$('#recentLists').onclick=recentLists;$('#back').onclick=chooseMode
  for(const k of categories)$('#'+k).onclick=()=>enter(k,()=>{
   section=k;libraryTab=0
   if(mode==='links')playPosterLinks()
   else picker()
  })
  window.scrollTo(0,0)
}
function strip(ids){return '<span class="covers">'+ids.map(id=>'<img loading="lazy" alt="" src="'+(typeof id==='string'?id:cache.get(id).img)+'">').join('')+'</span>'}
const supported=k=>['movies','tv','songs'].includes(k)
icons.people='M15 21v-2a6 6 0 0 0-12 0v2M13 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M16 4q6 3 0 7M17 14q5 1 5 7'
icons.genres='M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z'
icons.filter='M2 6h5m4 0h11M2 17h11m4 0h5M11 6a2 2 0 1 1-4 0 2 2 0 1 1 4 0M17 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0'
const banks={},ready={},actorIndex=new Map(),directorIndex=new Map()
const fold=s=>norm(String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,''))
const languages=new Intl.DisplayNames(['en'],{type:'language'})
function bank(cat){
 if(!groups[cat])return loadCategory(cat).then(()=>bank(cat))
 if(cat==='songs')return Promise.resolve()
 return ready[cat]??=(async()=>{
  const raw=atob(payloads[cat]),bin=new Uint8Array(raw.length)
  for(let i=0;i<raw.length;i++)bin[i]=raw.charCodeAt(i)
  const data=await new Response(new Blob([bin]).stream().pipeThrough(new DecompressionStream('gzip'))).json()
  const map=new Map(),tv=cat==='tv'
  for(const [num,title,date,genre,language,pop,a,b,rating,path] of data){
   const id=tv?TV+num:aliases.get(num)||offset+num
   let lang=language||''
   if(!tv&&/^[a-z]{2}$/.test(lang))lang=languages.of(lang)
   const m={title,start:date,genre,lang,pop,id}
   if(tv){m.end=a;m.cover=b}
   else{
    m.path=path;m.key=norm(title)
    m.roles=[b?b.split(', '):[],a?a.split(', '):[],rating,genre.split(', ')]
    for(const [index,names] of [[actorIndex,m.roles[1]],[directorIndex,m.roles[0]]]){
     for(const name of names){
      if(!index.has(name))index.set(name,[])
      index.get(name).push(id)
     }
    }
   }
   map.set(id,m)
  }
  banks[cat]=map
 })()
}
function seed(id){
 const m=banks[section]?.get(id)
 if(!m)return
 const old=cache.get(id)
 if(!old)cache.set(id,m)
 else if(old!==m)Object.assign(old,{lang:m.lang,pop:m.pop,genre:m.genre,path:m.path||old.path,start:old.start||m.start})
 if(m.roles)facts[filmNumber(id)]??=m.roles
}
function matchesGenres(m,scope){
 const list=m.genre?.split(', ')||[]
 return scope.genres[scope.any?'some':'every'](g=>list.includes(g))
}
function showPanel(title,html,action,fn){
 popup(title,'<div class="discover">'+html+'<div class="hint" id="notice" role="status"></div></div>',action,fn)
}
function launch(title,scope){
 modal.close()
 if(picking||timing||ordering){
  const ids=scopeIds(scope,section)
  if(ordering)return playFirst(title,ids,scope.items)
  if(timing)return playRuntime(ids)
  if(scope.genres)return playGenre(title,ids)
  return playPicks(title,ids,scope.items)
 }
 board({name:title,category:section,collection:'',scope,tiers:{S:[],A:[],B:[],C:[],F:[],review:[]},movies:{}})
}
const genreSymbols={"Comedy": "☺", "Horror": "☠", "Documentary": "◉", "Drama": "◐", "Action": "ϟ", "Adventure": "✧", "Animation": "✎", "Crime": "⊙", "Family": "⌂", "Fantasy": "✦", "History": "☷", "Music": "♫", "Mystery": "?", "Romance": "♡", "Science Fiction": "⚛", "Science-Fiction": "⚛", "Thriller": "⚠", "War": "⚔", "Western": "★", "TV Movie": "▣", "Children": "☆", "Food": "♨", "Travel": "✈", "Nature": "♧", "Sports": "◍", "Medical": "✚", "Supernatural": "☾", "Legal": "⚖", "DIY": "⚒", "Espionage": "♟", "Bollywood": "✯", "Pop": "♪", "Hip-Hop & Rap": "♬", "Rock": "♯", "Punjabi & Indian Pop": "♩", "R&B & Soul": "♭", "Dance & Electronic": "∿", "Alternative": "♮"}
function genrePanel(){
 const cat=section
 let selected=''
 showPanel('Choose a genre','<div id="genres" role="radiogroup" aria-label="Genres"></div>','Next',()=>{
  if(selected)launch(selected,{genres:[selected],any:false})
 })
 const area=$('#genres'),next=$('#ok'),note=$('#notice')
 next.disabled=true;note.textContent='Loading genres…'
 bank(cat).then(()=>{
  if(!area.isConnected)return
  const covers=new Map()
  if(cat==='songs')for(const [name,ids,arts] of groups.songs.slice(0,8))covers.set(name,arts)
  else{
   const all=[...banks[cat].values()]
   for(const m of [...all.filter(m=>cache.get(m.id)?.img),...all]){
    for(const genre of m.genre.split(', ')){
     if(!covers.has(genre))covers.set(genre,[])
     const ids=covers.get(genre)
     if(ids.length<3&&!ids.includes(m.id))ids.push(m.id)
    }
   }
  }
  const names=[...covers.keys()].sort((a,b)=>a.localeCompare(b))
  note.textContent=''
  area.innerHTML=names.map((name,i)=>{
   const arts=covers.get(name).map(id=>{seed(id);return '<img loading="lazy" alt="" src="'+esc(movie(id).img)+'">'}).join('')
   return '<button role="radio" aria-checked="false" data-genre="'+i+'"><span class="covers">'+arts+'</span><span class="genreText"><span aria-hidden="true">'+(genreSymbols[name]||'◈')+'</span>'+esc(name)+'</span></button>'
  }).join('')
  for(const b of area.querySelectorAll('button'))b.onclick=()=>{
   area.querySelector('[aria-checked=true]')?.setAttribute('aria-checked','false')
   b.setAttribute('aria-checked','true')
   selected=names[+b.dataset.genre];next.disabled=false
  }
 }).catch(()=>note.textContent='Please open Krama Lab in a current version of Chrome or Edge.')
}
function combinedCredits(name){return [...new Set([...(actorIndex.get(name)||[]),...(directorIndex.get(name)||[])])]}

function scopeIds(s,cat){
 if(s.items)return Object.keys(s.items).map(Number)
 if(s.person&&s.role==='all')return combinedCredits(s.person)
 if(s.person)return (s.role==='director'?directorIndex:actorIndex).get(s.person)||[]
 if(cat==='songs'){
  const sets=s.genres.map(name=>groups.songs.find(g=>g[0]===name)?.[1]||[])
  return s.any?[...new Set(sets.flat())]:sets[0].filter(id=>sets.every(a=>a.includes(id)))
 }
 return [...banks[cat].values()].filter(m=>matchesGenres(m,s)).map(m=>m.id)
}
function personPanel(){
 const cat=section,songs=cat==='songs'
 showPanel(songs?'Find an artist':'Find a person',`<input type="search" id="lookup" autocomplete="off" aria-label="Search by name" placeholder="${songs?'Search artists':'Search actors and directors'}"><div class="people"></div>`,'')
 const input=$('#lookup'),box=$('.people'),note=$('#notice')
 let timer,serial=0
 const active=n=>modal.open&&box.isConnected&&serial===n
 input.focus()
 function change(){
  clearTimeout(timer)
  const n=++serial,q=input.value.trim(),role=songs?'artist':'all'
  box.innerHTML='';note.textContent=q.length<2?'Enter at least two letters.':'Searching…'
  if(q.length<2)return
  timer=setTimeout(async()=>{
   try{
    const local=cat==='movies',list=[]
    const url='https://api.tvmaze.com/search/people?q='+encodeURIComponent(q)
    if(local){
     await bank(cat)
     const idx=new Set([...actorIndex.keys(),...directorIndex.keys()]),term=fold(q)
     if(!term){note.textContent="Type a name.";return}
     for(const name of idx){
      const key=fold(name)
      if(key.includes(term))list.push({name,ids:combinedCredits(name),score:key===term?3:key.startsWith(term)?2:1})
     }
     list.sort((a,b)=>b.score-a.score||b.ids.length-a.ids.length)
     list.splice(12)
     for(const p of list)p.sub=p.ids.slice(0,3).map(i=>banks.movies.get(i).title).join(' · ')
    }else if(songs){
     for(const [name] of groups.songs.slice(8))if(fold(name).includes(fold(q)))list.push({name,pre:true,sub:'Artist collection',pic:cache.get(groups.songs.find(g=>g[0]===name)[2][0]).img})
     const ctrl=new AbortController(),tm=setTimeout(()=>ctrl.abort(),9000)
     try{
      const data=await appleLookup('https://itunes.apple.com/search?country=in&entity=musicArtist&limit=12&term='+encodeURIComponent(q),ctrl.signal)
      for(const p of data.results)if(p.artistName&&!list.some(a=>a.name===p.artistName))list.push({name:p.artistName,sub:p.primaryGenreName||'Artist',aid:p.artistId})
     }catch(e){if(!list.length)throw e}finally{clearTimeout(tm)}
    }else{
     const people=await fetch(url,{signal:AbortSignal.timeout(9000)}).then(r=>r.json())
     for(const {person:p} of people)list.push({name:p.name,tid:p.id,pic:cleanImage(p.image?.medium),sub:[p.country?.name,p.birthday?.slice(0,4)].filter(Boolean).join(' · ')})
    }
    if(!active(n))return
    note.textContent=list.length?'':'No matching names. Try a different spelling.'
    box.innerHTML=list.map((p,i)=>'<button data-index="'+i+'"><span class="face">'+esc(p.name[0])+'</span><span>'+esc(p.name)+'<small>'+esc(p.sub)+'</small></span></button>').join('')
    const buttons=[...box.querySelectorAll('button')]
    function photo(i,url){
     if(!url||!active(n))return
     const img=new Image();img.loading="lazy";img.alt='';img.onerror=()=>img.remove();buttons[i].firstElementChild.append(img);img.src=url
    }
    if((local||songs)&&list.length)fetch(url).then(r=>r.json()).then(rows=>list.forEach((p,i)=>{
     const hits=rows.filter(x=>fold(x.person.name)===fold(p.name))
     if(hits.length===1)photo(i,cleanImage(hits[0].person.image?.medium))
    })).catch(()=>{})
    buttons.forEach((b,i)=>{
     const p=list[i];photo(i,p.pic)
     b.onclick=async()=>{
      if(local){launch(p.name,{person:p.name,role});return}
      if(p.pre){modal.close();if(picking||timing||ordering)return start(p.name);board({category:'songs',collection:p.name,name:p.name,tiers:{S:[],A:[],B:[],C:[],F:[],review:[]},movies:{}});return}
      buttons.forEach(x=>x.disabled=true);note.textContent='Finding titles…'
      try{
       const items={}
       if(songs){
        const ctrl=new AbortController(),tm=setTimeout(()=>ctrl.abort(),12000)
        const data=await appleLookup('https://itunes.apple.com/lookup?id='+Number(p.aid)+'&country=in&entity=song&limit=200',ctrl.signal).finally(()=>clearTimeout(tm))
        for(const m of data.results){
         if(!m.artistName||!fold(m.artistName).includes(fold(p.name)))continue
         const id=songEntry(m)
         if(id){
          items[id]=record(cache.get(id))
          if(timing&&m.trackTimeMillis>0)runtimeSeconds.set(id,Math.round(m.trackTimeMillis/1000))
         }
        }
       }else{
        const pair=await Promise.allSettled(['cast','crew'].map(async k=>{
         const response=await fetch('https://api.tvmaze.com/people/'+p.tid+'/'+k+'credits?embed=show',{signal:AbortSignal.timeout(12000)})
         if(!response.ok)throw Error()
         return response.json()
        }))
        if(pair.every(x=>x.status==='rejected'))throw Error()
        const data=[...(pair[0].value||[]),...(pair[1].value||[]).filter(c=>c.type==='Director')]
        for(const credit of data){
         const s=credit._embedded?.show
         if(!s||!cleanImage(s.image?.medium)||s.type==='Animation'&&s.language==='Japanese')continue
         items[TV+s.id]=record({title:s.name,cover:s.image.medium,lang:s.language,pop:s.weight,genre:s.genres.join(', '),start:s.premiered,end:s.ended||(s.status==='Running'?'Present':'TBA')})
        }
       }
       if(!active(n))return
       if(!Object.keys(items).length)throw Error('none')
       launch(p.name,{items,role})
      }catch(e){if(active(n)){note.textContent=e.message==='none'?'No matching credits with artwork.':'Could not load credits. Please retry.';buttons.forEach(x=>x.disabled=false)}}
     }
    })
   }catch{if(active(n))note.textContent='Search unavailable. Check your connection and try again.'}
  },300)
 }
 input.oninput=change
}
let songOrderSource,songBase=[],filters={},pageSize=36,sessionPool=null
function dataFor(id){return banks[section]?.get(id)||cache.get(id)||{}}
function yearOf(id){const m=dataFor(id);return parseInt(m.start||m.year||filmDates[filmNumber(id)])||0}
function releaseValue(id){
 const m=dataFor(id)
 return Number(String(filmDates[filmNumber(id)]||m.start||m.year||'').replaceAll('-','').padEnd(8,'0'))||0
}
function filtered(ids){
 const order=filters.order
 if(!order)return ids
 const date=order==='new'||order==='old',dir=order==='new'||order==='pop'?-1:1
 const scores=new Map(ids.map((id,i)=>[id,date?releaseValue(id):section==='songs'?ids.length-i:dataFor(id).pop||0]))
 return ids.slice().sort((a,b)=>{
  const x=scores.get(a),y=scores.get(b)
  if(!x||!y)return Number(!x)-Number(!y)
  return dir*(x-y)
 })
}
function closeSort(){
 $('#sortMenu')?.remove()
 $('#filterBtn')?.setAttribute('aria-expanded','false')
}
function filterPanel(){
 if($('#sortMenu')){closeSort();return}
 const anchor=$('#filterBtn'),panel=document.createElement('div')
 panel.id='sortMenu';panel.setAttribute('role','group');panel.setAttribute('aria-label','Sort results')
 panel.innerHTML='<button data-sort="pop">Popularity<span></span></button><button data-sort="old">Release date<span></span></button>'
 document.body.append(panel)
 const r=anchor.getBoundingClientRect()
 panel.style.left=Math.max(6,Math.min(innerWidth-panel.offsetWidth-6,r.right-panel.offsetWidth))+'px'
 panel.style.top=(r.bottom+panel.offsetHeight+8>innerHeight?r.top-panel.offsetHeight-6:r.bottom+6)+'px'
 anchor.setAttribute('aria-expanded','true')
 function update(){
  for(const b of panel.children){
   const first=b.dataset.sort,second=first==='old'?'new':'least',order=filters.order
   const on=order===first||order===second
   b.setAttribute('aria-pressed',String(on))
   b.lastElementChild.textContent=on?(order==='old'||order==='least'?'↑':'↓'):''
   b.title=first==='old'?(order==='old'?'Newest first':'Oldest first'):(order==='pop'?'Least popular first':'Most popular first')
   b.onclick=()=>{
    filters={order:order===first?second:first}
    anchor.classList.add('on');update()
    $('.grid').scrollTop=0;visibleSongs=36
    grid()
   }
  }
 }
 update();panel.firstElementChild.focus({preventScroll:true})
}
document.addEventListener('pointerdown',e=>{if(!e.target.closest('#sortMenu,#filterBtn'))closeSort()})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('#sortMenu')){closeSort();$('#filterBtn')?.focus()}})
document.addEventListener('focusin',e=>{if($('#sortMenu')&&!e.target.closest('#sortMenu,#filterBtn'))closeSort()})
window.addEventListener('resize',closeSort)

function screenSearch(q){
 const f=filters,locked=!!(current.scope||current.collection)
 if(!locked)return false
 const cat=section,list=current,term=fold(q)
 
 const render=()=>{
  if(current!==list||cat!==section||$('#query')?.value.trim()!==q)return
  if(locked&&!sessionPool)sessionPool=current.scope?scopeIds(current.scope,cat):groups[cat].find(g=>g[0]===list.collection)?.[1]||[]
  let ids=sessionPool||(cat==='songs'?[...cache.keys()].filter(id=>id>=SONG):[...banks[cat].keys()])
  if(term)ids=ids.filter(id=>{const m=dataFor(id);return fold(m.title).includes(term)||cat==='songs'&&fold(m.by||'').includes(term)})
  results=ids
  msg=results.length?'':locked?'No matches in this collection.':'No matches for these filters.'
  grid()
 }
 if(cat==='songs'||banks[cat])render()
 else{
  results=[];msg='Loading collection…';grid()
  bank(cat).then(render).catch(()=>{if(current===list){msg='Could not open the catalog. Try the latest Chrome or Edge.';grid()}})
 }
 return true
}
function extendScreen(el,ids){
 const list=current
 let index=0
 function append(){
  if(list!==current)return
  const batch=ids.slice(index,index+pageSize);index+=batch.length
  el.insertAdjacentHTML('beforeend',batch.map(id=>{seed(id);return poster(id)}).join(''))
  if(index<ids.length){
   const b=document.createElement('button');b.className='moreTracks';b.textContent='Show more';b.onclick=()=>{b.remove();append()};el.append(b)
  }
 }
 append()
}
function restoreScope(s,cat){
 if(!supported(cat))throw Error()
 if(s.items){
  const items={}
  for(const [id,m] of Object.entries(s.items)){
   if(!Number.isSafeInteger(+id)||categoryOf(+id)!==cat||!['tv','songs'].includes(cat))throw Error()
   items[+id]=record(m)
  }
  return {items,role:shortText(s.role)}
 }
 if(cat==='movies'&&typeof s.person==='string')return {person:shortText(s.person),role:s.role==='all'?'all':s.role==='director'?'director':'cast'}
 if(Array.isArray(s.genres)&&s.genres.length)return {genres:s.genres.map(shortText),any:!!s.any}
 throw Error()
}

function picker(){
 request?.abort();clearTimeout(delay)
 const enhanced=supported(section),music=section==='songs',first=music?libraryTab*8:0
 const game=picking||timing||ordering,actionIcon=icon(game?'shuffle':'add'),actionLabel=game?'Surprise Me':'Create your own'
 app.innerHTML=header+`<section class="catalog moviePicker">
 <div class="flex"><h1 class="categoryName">${symbolFor(section)}${ordering?'Who Came First? &middot; ':timing?'Runtime &middot; ':picking?'Pick Me · ':''}${labels[section]}</h1><button class="plain push" id="back">Change category</button></div>
 ${enhanced?`<div class="chooseMode"><button id="blank">${actionIcon}${actionLabel}</button><button id="byPerson">${icon('people')}${music?'Find an artist':'Find a person'}</button><button id="byGenre">${icon('genres')}Browse genres</button></div><h2 class="popular">Popular collections</h2>`:''}
 ${music?`<div class="musicTabs" role="group" aria-label="Browse song collections"><button data-tab="0" aria-pressed="${!libraryTab}">Genres</button><button data-tab="1" aria-pressed="${!!libraryTab}">Artists</button></div>`:enhanced?'':ordering?'<p>Choose a collection or try a random round.</p>':picking?'<p>Try a surprise matchup or choose a collection.</p>':'<p>Create your own list or start with a popular collection.</p>'}
 <div class="collections"><button class="collection newList" id="${enhanced?'mobileBlank':'blank'}">${actionIcon}<strong>${actionLabel}</strong></button>
 ${groups[section].slice(first,first+8).map(([name,ids,covers],i)=>`<button class="collection" data-set="${first+i}">${strip(covers)}<span class="info"><strong>${esc(name)}</strong><small>${section==='tv'||music&&!libraryTab?'':ids.length+' '}${section==='tv'||music&&!libraryTab?'':section==='movies'?'films':section==='games'?'games':section==='songs'?'songs':'shows'}</small></span></button>`).join('')}</div></section>`
 for(const b of document.querySelectorAll('[data-tab]'))b.onclick=()=>{libraryTab=+b.dataset.tab;picker();$('[data-tab="'+libraryTab+'"]').focus({preventScroll:true})}
 if(enhanced){$('#byPerson').onclick=personPanel;$('#byGenre').onclick=genrePanel;if(!music)bank(section).catch(()=>{})}
 bind();$('#back').onclick=setup;for(const b of document.querySelectorAll('#blank,#mobileBlank'))b.onclick=()=>start('')
 for(const b of document.querySelectorAll('.collection[data-set]'))b.onclick=()=>start(groups[section][+b.dataset.set][0])
 window.scrollTo(0,0)
}
function start(collection){
 if(ordering){
  const ids=collection?groups[section].find(g=>g[0]===collection)[1]:groups[section].flatMap(g=>g[1])
  return playFirst(collection||'Surprise Me',ids)
 }
 if(timing)return playRuntime(collection?groups[section].find(g=>g[0]===collection)[1]:null)
 if(picking){
  if(!collection)return surprisePicks()
  if(section!=='tv'){
   const group=groups[section].find(g=>g[0]===collection)
   const genre=section==='anime'||section==='games'||(section==='songs'&&groups.songs.indexOf(group)<8)
   return genre?playGenre(collection,group[1]):playPicks(collection,group[1])
  }
 }
 if(section==='tv'&&collection){
  const genres=[collection==='Sci-Fi'?'Science-Fiction':collection]
  if(picking)return genrePicks(collection,genres)
  board({name:collection,collection:'',scope:{genres,any:false},category:section,tiers:{S:[],A:[],B:[],C:[],F:[],review:[]},movies:{}},true)
  namePrompt(true);return
 }
 board({name:collection||('My '+labels[section]+' list'),collection,category:section,tiers:Object.fromEntries(grades.map(g=>[g,[]])),movies:{}},true)
 namePrompt(true)
}
function namePrompt(fresh){
 const list=current
 modal.innerHTML=`<form><h2>${fresh?'Name your list':'Rename list'}</h2><label for="title">${esc(list.collection||list.scope?.genres?.join(' + ')||labels[section])}</label><input id="title" maxlength="80" autocomplete="off"><div class="actions"><button type="button" id="cancel">Cancel</button><button class="primary" type="submit">${fresh?'Start ranking':'Save name'}</button></div></form>`
 const input=$('#title');input.value=list.name
 modal.showModal();input.select()
 function cancel(){modal.close();if(fresh)picker()}
 $('#cancel').onclick=cancel
 modal.oncancel=e=>{e.preventDefault();cancel()}
 modal.addEventListener('close',()=>modal.oncancel=null,{once:true})
 modal.querySelector('form').onsubmit=e=>{e.preventDefault();list.name=input.value.trim()||list.name;$('.name span').textContent=list.name;save();modal.close()}
}
function persist(){try{localStorage.tvLists=JSON.stringify(lists);return true}catch{notify('Autosave unavailable. Download a file to keep changes.');return false}}
function save(){lists=[current,...lists.filter(l=>l!==current)];$('.status').textContent=persist()?'Saved locally':'Unsaved'}
function download(){let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(current)],{type:'application/json'}));a.download=current.name+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500)}
function restore(data){
try{if(!Object.hasOwn(labels,data.category)||typeof data.name!=='string')throw Error()
if(!groups[data.category])return enter(data.category,()=>restore(data))
const l={...(data.scope?{scope:restoreScope(data.scope,data.category)}:{}),collection:groups[data.category].find(c=>c[0]===data.collection)?.[0]||'',category:data.category,name:data.name.slice(0,80),tiers:{},movies:{}}
for(const g of [...grades,'review']){
if(g==='review')data.tiers.review=data.tiers.review||data.tiers.D||[]
if(!Array.isArray(data.tiers[g]))throw Error();l.tiers[g]=data.tiers[g].map(id=>{
if(!Number.isSafeInteger(id)||id<1||categoryOf(id)!==data.category||l.movies[id])throw Error()
let m=data.movies?.[id]||cache.get(id);if(!m||typeof m.title!=='string')throw Error()
l.movies[id]=record(m);return id})}
board(l)
}catch{notify('Could not open this Krama Lab file.')}}
file.onchange=async()=>{try{restore(JSON.parse(await file.files[0].text()))}catch{notify('Choose a valid Krama Lab JSON file.')}file.value=''}
function share(){let hosted=location.protocol.startsWith('http')&&!['localhost','127.0.0.1','[::1]'].includes(location.hostname),link=location.href.split('#')[0]+'#list='+encodeURIComponent(JSON.stringify({...current,movies:Object.fromEntries(Object.entries(current.movies).filter(([id])=>!cache.get(+id)?.img))}))
popup('Share ranking','<p>Send a ranking file to anyone with Krama Lab. They can use Open File to edit their own copy.</p>'+(hosted?'<input readonly id="url"><small>Anyone with the link and site access can open a copy. For long lists, use a file.</small>':'<small>Use a file for local sharing. Public links require hosting.</small>'),'Save file',download)
if(hosted){$('#url').insertAdjacentHTML('afterend','<button id="copyLink" style="margin-top:10px">Copy link</button>');$('#copyLink').onclick=async()=>{try{await navigator.clipboard.writeText(link);$('#copyLink').textContent='Copied'}catch{$('#url').select();$('#copyLink').textContent='Press Ctrl+C'}};$('#url').value=link;$('#url').select();$('#url').onclick=e=>e.target.select()}}
function board(l,fresh=false){
filters={};songOrderSource=null;sessionPool=null;request?.abort();clearTimeout(delay)
for(const [id,m] of Object.entries(l.scope?.items||{}))if(!cache.has(+id))cache.set(+id,m)
section=l.category;broken.clear();if(section==="movies")bank(section).then(()=>{if(current!==l)return;for(const node of document.querySelectorAll(".shelf .fallback")){const b=node.closest("[data-id]");if(b)b.innerHTML=displayArt(movie(+b.dataset.id))}}).catch(()=>{});document.body.classList.toggle('songs',section==='songs');
l.tiers.review=l.tiers.review||l.tiers.D||[]
delete l.tiers.D
for(let [id,m] of Object.entries(l.movies))if(!cache.has(+id))cache.set(+id,m)
current=l;app.innerHTML=`<header class="bar">${brand}<button class="name plain" title="Rename list" aria-label="Rename list"><span class="clip">${esc(l.name)}</span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M4 16 17 3l4 4L8 20l-5 1zM14 6l4 4"/></svg></button><small class="status push"></small><div class="push flex" style="gap:6px">${btn('download','save','Save file')}${btn('png','image','Download as image')}${btn('share','share','Share','primary')}${btn('full','full','Fullscreen','square plain')}${btn('settings','about','About','square plain')}</div></header>
<main><section class="tiers">${grades.map((g,i)=>`<div class="row" data-grade="${g}" style="--c:${colors[i]}"><div class="grade">${g}</div><div class="shelf"></div></div>`).join('')}</section>
<aside><div class="search">${icon('search')}<input type="search" id="query" placeholder="Search ${labels[section].toLowerCase()}" aria-label="Search ${labels[section].toLowerCase()}" autocomplete="off"></div><div class="caption flex"><b id="caption">Top 20 picks</b>${supported(section)?btn('filterBtn','filter','Sort results','plain square'):''}<button class="plain push" style="height:24px;padding:0;font-size:13px" id="source"></button></div><div class="grid"></div><button class="bin">${icon('bin')}Drop to remove</button></aside></main>`
if(supported(section))$('#filterBtn').onclick=filterPanel;bind();$('.name').onclick=()=>namePrompt(false);$('#source').onclick=()=>{const panel=$('.grid'),anchor=[...panel.children].find(b=>b.offsetTop>=panel.scrollTop+panel.offsetTop-1)
 large=!large;view()
 if(anchor)panel.scrollTop=anchor.offsetTop-panel.offsetTop
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)panel.animate([{opacity:.62,transform:'scale(.98)'},{opacity:1,transform:'scale(1)'}],200)};$('#download').onclick=download;$('#png').onclick=exportImage;$('#share').onclick=share;$('#full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{notify('Use F11 for browser fullscreen.')}};$('#query').oninput=search;$('.bin').onclick=preferences;if(!fresh)save();window.scrollTo(0,0);view();draw();search()}
function validPath(p){return typeof p=='string'&&/^\/[\w.-]+\.(jpg|png|webp)$/i.test(p)?p:''}
function movie(id){
 const cached=cache.get(id),m=current?.movies[id]||cached||{}
 const path=validPath(banks.movies?.get(id)?.path)||validPath(cached?.path)||validPath(m.path)
 const img=cached?.img||(id>=SONG?sleeve(m.cover):id>=GAME?steamImage(id):id>=TV?cleanImage(m.cover):path?'https://image.tmdb.org/t/p/w342'+path:id>offset?posterURL(id):'')
 return {...m,id,path,img}
}
function coverSources(m){
 const urls=new Set(),add=url=>{if(url)urls.add(url)}
 add(m.img)
 if(m.id<TV){
  const path=validPath(m.path)
  if(path)add('https://image.tmdb.org/t/p/w342'+path)
  const num=filmNumber(m.id)
  if(num){
   const url=posterURL(offset+num)
   add(url);add(url.replace('/small/','/medium/'))
  }
  if(path)add('https://image.tmdb.org/t/p/w500'+path)
 }else if(m.id>=GAME&&m.id<SONG){
  add(steamImage(m.id).replace('cdn.cloudflare.steamstatic.com/steam/','shared.fastly.steamstatic.com/store_item_assets/steam/'))
 }else if(sleeve(m.img))add(m.img.replace('300x300bb','100x100bb'))
 else if(cleanImage(m.img))add(m.img.replace('/medium_portrait/','/original/'))
 return [...urls]
}
function displayArt(m){return art(m)+(m.id>=SONG?'<span class="songName"><span>'+esc(m.title)+'</span><small>'+esc(m.by||'')+'</small></span>':'')}
function art(m){return m.img?'<img loading="lazy" decoding="async" data-cover="'+m.id+'" draggable="false" alt="'+esc(m.title)+'" src="'+m.img+'">':'<span class="fallback">'+esc(m.title)+'</span>'}
document.addEventListener('error',e=>{if(e.target.tagName==='IMG'){
let img=e.target
if(img.closest('#genres')){
 const wrap=img.parentNode;img.remove()
 for(const node of wrap.children)node.style.width=100/wrap.children.length+'%'
 return
}
if(img.dataset.cover){
 const id=Number(img.dataset.cover)
 const tried=img.triedUrls??=new Set()
 tried.add(img.getAttribute('src'))
 const next=coverSources(movie(id)).find(url=>!tried.has(url))
 if(next){img.src=next;return}
}
let item=img.closest('.poster'),year=cache.get(+item?.dataset.id)?.year
if(item?.parentElement?.matches('.grid')){
 const el=item.parentElement;broken.add(+item.dataset.id);item.remove()
 if(!el.querySelector('.poster,.wide'))el.insertAdjacentHTML('beforeend','<small class="wide">No posters available.</small>')
 return
}
let s=document.createElement('span');s.className='fallback';s.textContent=e.target.alt+(year?' ('+year+')':'');e.target.replaceWith(s)}},true)
const norm=t=>t.toLowerCase().replace(/[^\p{L}\p{N}]/gu,'')
const broken=new Set()
document.addEventListener('load',e=>{if(e.target.matches?.('.grid .poster img'))e.target.classList.add('loaded')},true)
let msg=''
function search(){
broken.clear()
visibleSongs=36
clearTimeout(delay);request?.abort();let q=$('#query').value.trim(),n=norm(q)
$('#caption').textContent=current.scope?(current.scope.person||current.scope.genres?.join(current.scope.any?' or ':' + ')||current.name):current.collection||(q?'Results':'Top 20 picks')
if(supported(section)&&screenSearch(q))return
results=[...cache.keys()].filter(id=>{if(categoryOf(id)!==section)return false;const m=cache.get(id);return [m.title,m.alias||'',...(section==='songs'?[m.by||'',m.album||'']:[])].some(t=>n.length===1?norm(t).startsWith(n):norm(t).includes(n))}).slice(0,!q?20:n.length===1?5:Infinity)
if(!q&&section!=='movies')results=[...new Set(groups[section].flatMap(c=>c[1].slice(0,3)))].slice(0,20);if(!q&&section==='games')results=[...new Set([...results,...groups.games.flatMap(c=>c[1])])].slice(0,20);if(!q&&current.collection)results=groups[section].find(c=>c[0]===current.collection)?.[1]||results;msg=q?'Searching…':'';grid()
if(section==='movies'&&n.length>=3&&banks.movies){
 const found=new Set(results)
 for(const [id,m] of banks.movies){
  if(m.key.includes(n)){seed(id);found.add(id)}
  if(found.size>=60)break
 }
 results=[...found];grid()
}
if(q&&queries.has(section+':'+q.toLowerCase()))remote(q);else if(q)delay=setTimeout(()=>remote(q),section==='songs'?550:section==='games'?80:170)}
async function remote(q){
 request=new AbortController()
 const active=request,signal=request.signal,timeout=setTimeout(()=>active.abort('timeout'),10000)
 try{
  const cat=section,term=cat+':'+q.toLowerCase()
  let matches=queries.get(term)
  if(!matches&&cat==='games'){
   matches=await gameSearch(q,signal)
   if(signal.aborted)return
  }
  if(!matches){
   const isMovie=cat==='movies'
   const url=cat==='songs'?'https://itunes.apple.com/search?term='+encodeURIComponent(q)+'&entity=song&limit=36&country=in':isMovie?'https://v3-cinemeta.strem.io/catalog/movie/top/search='+encodeURIComponent(q)+'.json':'https://api.tvmaze.com/search/shows?q='+encodeURIComponent(q)
   let data;if(cat==='songs')data=await appleLookup(url,signal);else{const response=await fetch(url,{signal,credentials:'omit',referrerPolicy:'no-referrer'})
   if(!response.ok)throw Error()
   data=await response.json()}
   if(signal.aborted)return
   matches=[]
   if(cat==='songs'){
    matches=data.results.map(songEntry).filter(Boolean)
   }else if(isMovie){
    for(const m of data.metas){
     if(m.type!=='movie'||!/^tt[0-9]{7,10}$/.test(m.id)||!m.name)continue
     const num=Number(m.id.slice(2)),id=aliases.get(num)||offset+num
     if(!cache.get(id)?.img&&!m.poster&&!banks.movies?.get(id)?.path)continue
     if(!cache.has(id))cache.set(id,{title:m.name,pop:Number(m.popularity)||0,path:validPath(banks.movies?.get(id)?.path),start:cleanDate(m.released?.slice(0,10)),year:cleanDate(m.releaseInfo?.slice(0,4))})
     matches.push(id)
    }
   }else{
    for(const {show:s} of data){
     if(!s?.name||!Number.isSafeInteger(s.id))continue
     const anime=s.type==='Animation'&&s.language==='Japanese'
     if((cat==='anime')!==anime)continue
     const id=(anime?ANIME:TV)+s.id
     if(!cache.get(id)?.img&&!cleanImage(s.image?.medium))continue
     if(!cache.get(id)?.img)cache.set(id,{title:s.name,pop:s.weight,cover:cleanImage(s.image?.medium),start:cleanDate(s.premiered),end:cleanDate(s.ended)||(s.status==='Running'?'Present':s.status==='Ended'?'':'TBA')})
     matches.push(id)
    }
   }
   if(queries.size>=100)queries.delete(queries.keys().next().value)
   queries.set(term,matches)
  }
  const n=norm(q)
  results=[...new Set([...matches,...results])]
  if(cat==='songs'){
   const seen=new Set()
   results=results.filter(id=>{const m=cache.get(id),k=norm(m.title)+'/'+norm(m.by||'');if(seen.has(k))return false;seen.add(k);return true})
   const priority=id=>{const m=cache.get(id);return norm(m.by||'')===n?0:norm(m.title)===n?1:norm(m.title).startsWith(n)?2:3};results.sort((a,b)=>priority(a)-priority(b))
  }
  if(n.length===1&&cat!=='songs')results=results.filter(id=>norm(cache.get(id).title).startsWith(n)).slice(0,5)
  msg='';grid()
 }catch(e){
  if(!signal.aborted||signal.reason==='timeout'){msg='Live search unavailable. Showing saved and built-in matches.';grid()}
 }finally{clearTimeout(timeout)}
}
function poster(id,ranked=false){
let m=movie(id),g=!ranked&&grades.find(g=>current.tiers[g].includes(id))
return `<button data-id="${id}" data-date="${esc(dateLabel(id))}" class="poster" aria-label="${esc(m.title)}" ${g?'data-placed':''}>${displayArt(m)}${g?'<b>✓ Ranked · '+g+'</b>':''}</button>`}
function grid(){let el=$('.grid'),scroll=el.scrollTop

if(['movies','tv'].includes(section)&&(current.scope||current.collection||Object.values(filters).some(Boolean))){
 el.innerHTML=''
 const ids=filtered(results.filter(id=>!broken.has(id)))
 if(ids.length)extendScreen(el,ids)
 else el.innerHTML='<small class="wide">'+esc(msg||'No titles available.')+'</small>'
 el.scrollTop=scroll;return
}
if(section==='songs'){if(songOrderSource!==results){songBase=results.slice()}results=filtered(songBase.filter(id=>!broken.has(id)));songOrderSource=results}
results=results.filter(id=>!broken.has(id)&&movie(id).img)
let pending=$('#query').value.trim()?[]:current.tiers.review
el.innerHTML=(pending.length?'<div class="pending">Previously in D · choose a new tier</div>'+pending.map(id=>poster(id)).join('')+'<div class="pending">Titles</div>':'')+(section==="songs"?results.slice(0,visibleSongs):results).filter(id=>!pending.includes(id)).map(id=>poster(id)).join('')+(msg||!results.length?'<small class="wide">'+esc(msg||'No matches found.')+'</small>':'');if(section==="songs")extendGrid(el);el.scrollTop=scroll}
function draw(focus){
for(let row of document.querySelectorAll('.row')){
let g=row.dataset.grade,s=row.lastElementChild,ids=current.tiers[g],old=s.scrollLeft
let existing=new Map([...s.children].map(b=>[+b.dataset.id,b]))
for(let [id,b] of existing)if(!ids.includes(id))b.remove()
let w=Math.max(30,Math.floor(s.clientHeight*(section==="songs"?1:2/3))),count=Math.min(Math.max(0,ids.length-1),Math.max(0,Math.ceil(((w+1)*ids.length-s.clientWidth)/(w-25))))
s.style.setProperty('--w',w+'px')
ids.forEach((id,i)=>{
let b=existing.get(id);if(!b){s.insertAdjacentHTML('beforeend',poster(id,true));b=s.lastElementChild}
if(s.children[i]!==b)s.insertBefore(b,s.children[i])
if(b.classList.toggle('spine',i<count))b.innerHTML='<span class="clip">'+esc(movie(id).title)+'</span>'
else if(!b.querySelector('img,.fallback'))b.innerHTML=displayArt(movie(id))
if(id===focus){b.animate([{transform:'scale(.7)'},{transform:'scale(1.08)'},{transform:'scale(1)'}],230);requestAnimationFrame(()=>b.scrollIntoView({block:'nearest',inline:'nearest'}))}
});s.scrollLeft=old
}}
window.onresize=()=>{if(current)draw()}
function place(id,g,before){
let wasPending=current.tiers.review?.includes(id)
let m=movie(id)
for(let a of Object.values(current.tiers)){let i=a.indexOf(id);if(i!==-1)a.splice(i,1)}
if(g){let a=current.tiers[g],i=a.indexOf(before);a.splice(i<0?a.length:i,0,id);current.movies[id]=record(m)}
else delete current.movies[id]
save();draw(id);if(wasPending){grid();return}let card=$('.grid [data-id="'+id+'"]');if(card)card.outerHTML=poster(id)
}
function detailsFor(id){
 const m=movie(id),series=id>=TV,num=series?id%10000000000:filmNumber(id),key=series?'s'+num:num
 const choices=grades.map((g,i)=>'<button style="background:'+colors[i]+'" data-choice="'+g+'">'+g+'</button>').join('')
 modal.innerHTML='<div class="profile">'+art(m)+'<div><h2>'+esc(m.title)+'</h2><span class="years">'+esc(dateLabel(id))+'</span><div class="credits"></div></div></div><div class="ranklabel">Add to tier</div><div class="choices">'+choices+'</div><div class="actions"><button id="cancel">Close</button></div>'
 const placed=grades.find(g=>current.tiers[g].includes(id))
 if(placed){modal.querySelector('.ranklabel').textContent='Already ranked · '+placed;modal.querySelector('.choices').remove()}
 const box=modal.querySelector('.credits')
 function render(values=[],loading=false){
  const [directors,cast,rating,genres]=values
  const row=(label,arr)=>arr?.length?'<div><label>'+label+'</label>'+esc(Array.isArray(arr)?arr.slice(0,5).join(', '):String(arr))+'</div>':''
  box.innerHTML=(rating&&Number(rating)>0?'<div style="color:#ffda82">★ '+esc(String(rating))+' / 10 · '+(series?'TVmaze':'IMDb')+'</div>':'')+row(series?'Created by':'Director',directors)+row('Cast',cast)+row('Genres',genres)+(loading?'<div>Loading credits…</div>':'')
  if(!box.textContent)box.textContent='Credits unavailable.'
 }
 const need=id<GAME&&num&&(!facts[key]||series&&!facts[key][1].length)
 if(id>=GAME)mediaInfo(m,box);else render(facts[key],!!need)
 modal.showModal()
 $('#cancel').onclick=()=>modal.close()
 modal.querySelectorAll('[data-choice]').forEach(b=>b.onclick=()=>{place(id,b.dataset.choice);modal.close()})
 if(!need)return
 const url=series?'https://api.tvmaze.com/shows/'+num+'?embed[]=cast&embed[]=crew':'https://v3-cinemeta.strem.io/meta/movie/tt'+String(num).padStart(7,'0')+'.json'
 const ctrl=new AbortController(),timeout=setTimeout(()=>ctrl.abort(),8000)
 modal.addEventListener('close',()=>ctrl.abort(),{once:true})
 fetch(url,{signal:ctrl.signal,referrerPolicy:'no-referrer'}).then(r=>r.json()).then(d=>{
  if(series&&d.id===num){
   const team=d._embedded||{}
   facts[key]=[(team.crew||[]).filter(c=>c.type==='Creator').map(c=>c.person.name),[...new Set((team.cast||[]).map(c=>c.person.name))].slice(0,5),d.rating?.average,d.genres]
  }else if(!series&&d.meta){
   const v=d.meta
   facts[key]=[v.director,v.cast,v.imdbRating,v.genres]
  }
  if(box.isConnected)modal.querySelector('.years').textContent=dateLabel(id)
 }).catch(()=>{}).finally(()=>{clearTimeout(timeout);render(facts[key])})
}

function choose(id,search=false){
if(search)return detailsFor(id)
let m=movie(id);popup(m.title,'<small>'+esc(dateLabel(id))+'</small><div class="choices">' +grades.map((g,i)=>'<button style="background:'+colors[i]+'" data-choice="'+g+'">'+g+'</button>').join('')+'</div>',current.movies[id]?'Remove':'',()=>{place(id);modal.close()})
modal.querySelectorAll('[data-choice]').forEach(b=>b.onclick=()=>{place(id,b.dataset.choice);modal.close()})
}
function hidePeek(){$('.peek')?.remove()}
document.addEventListener('pointermove',e=>{
let b=e.target.closest('.shelf .poster');if(!b||drag||e.pointerType==='touch'){hidePeek();return}if($('.peek')?.dataset.id===b.dataset.id)return
hidePeek();let r=b.getBoundingClientRect(),m=movie(+b.dataset.id)
document.body.insertAdjacentHTML('beforeend','<div class="peek"><span class="frame">'+art(m)+'<span class="when">'+esc(dateLabel(m.id))+'</span></span>'+esc(m.title)+'</div>')
let p=$('.peek');p.dataset.id=b.dataset.id;p.style.left=Math.min(innerWidth-190,r.right+5)+'px';p.style.top=Math.max(4,Math.min(innerHeight-p.offsetHeight-6,r.top))+'px'
})
document.addEventListener('pointerout',e=>{if(!e.relatedTarget?.closest?.('.shelf .poster'))hidePeek()})
document.addEventListener('click',e=>{let b=e.target.closest('.poster:not(:disabled)');if(b&&(e.detail===0||b.hasAttribute("data-placed")))choose(+b.dataset.id,!!b.closest(".grid"))})
document.addEventListener('pointerdown',e=>{
let b=e.target.closest('.poster:not(:disabled)');if(!b||b.hasAttribute("data-placed")||e.button!==0||drag)return
hidePeek();let id=+b.dataset.id;b.classList.add('held');document.body.setPointerCapture(e.pointerId)
drag={b,id,x:e.clientX,y:e.clientY,p:e.pointerId,ranked:!!current.movies[id]&&!current.tiers.review.includes(id)}
})
document.addEventListener('pointermove',e=>{
if(!drag||e.pointerId!==drag.p)return
let x=e.clientX,y=e.clientY
if(!drag.ghost){
if(Math.hypot(x-drag.x,y-drag.y)<5)return
if(drag.ranked)$('aside').classList.add('removing')
document.body.insertAdjacentHTML('beforeend','<div class="poster ghost">'+art(movie(drag.id))+'</div>');drag.ghost=$('.ghost')}
Object.assign(drag.ghost.style,{left:x+'px',top:y+'px'})
let target=document.elementFromPoint(x,y)?.closest('.row,.bin')
$('.over')?.classList.remove('over')
if(target&&(drag.ranked||target.matches('.row')))target.classList.add('over')
})
function end(e){
if(!drag||e.pointerId!=null&&drag.p!==e.pointerId)return
let binHit=e.type==='pointerup'&&document.elementFromPoint(e.clientX,e.clientY)?.closest('.bin')
$('aside').classList.remove('removing')
let {b,id,ghost,ranked}=drag;drag=null;b.classList.remove('held');$('.over')?.classList.remove('over')
if(e.type!=='pointerup'){ghost?.remove();return}
if(!ghost){choose(id,!ranked);return}
let hit=document.elementFromPoint(e.clientX,e.clientY),row=hit?.closest('.row')
if(row){let other=hit.closest('.poster');if(other!==b){let next=other&&(e.clientX>other.getBoundingClientRect().left+other.offsetWidth/2?other.nextElementSibling:other)
if(next!==b)place(id,row.dataset.grade,+next?.dataset.id)}}
else if(ranked&&binHit){place(id);ghost.animate([{opacity:1},{opacity:0,transform:'translate(-50%,-50%) scale(.05)'}],200).onfinish=()=>ghost.remove();return}
ghost.remove()
}
document.addEventListener('pointerup',end);document.addEventListener('pointercancel',end);window.addEventListener('blur',end)
document.addEventListener('keydown',e=>{if(e.key==='Escape')end(e)})
document.addEventListener('input',e=>{if(e.target.id==='query')$('.grid').scrollTop=0})
home()
if(location.hash.startsWith('#list=')){try{restore(JSON.parse(decodeURIComponent(location.hash.slice(6))));history.replaceState(null,'',location.href.split('#')[0])}catch{notify('Invalid ranking link.')}}
