
const $=id=>document.getElementById(id),base=[],key='engloop.v1';
const paths={gear:'M3 6h5m4 0h9M3 18h10m4 0h4M10 4a2 2 0 1 0 .01 0M15 16a2 2 0 1 0 .01 0',sound:'M3 9h4l5-4v14l-5-4H3ZM16 8q4 4 0 8M19 5q7 7 0 14',star:'M12 2l3 6.5 7 1-5 5 1 7-6-3.4-6 3.4 1-7-5-5 7-1Z',arrow:'M4 12h16m-6-6 6 6-6 6'};
function icon(n,on=false){return '<svg width="21" height="21" viewBox="0 0 24 24" stroke="'+(on?'#eba527':'currentColor')+'" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" fill="'+(on?'#ffc549':'none')+'"><path d="'+paths[n]+'"/></svg>'}
$('gear').innerHTML=icon('gear')
let state={history:[],fav:[],custom:[],reviews:{}},temp=false
try{state=JSON.parse(localStorage.getItem(key))||state}catch{temp=true}
let cards=[...base,...state.custom],page=0,chosen=null,show=false,q='',cat='',fav=false,timer
function toast(s){$('msg').textContent=s;clearTimeout(timer);timer=setTimeout(()=>$('msg').textContent='',2700)}
function save(){try{localStorage.setItem(key,JSON.stringify(state))}catch{temp=true;toast('저장할 수 없어요. 기록을 백업하세요.')}}
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
function day(t=Date.now(),n=0){let d=new Date(t);d.setDate(d.getDate()+n);return d.toLocaleDateString('sv-SE')}
const by=id=>cards.find(c=>c.id===id),rev=c=>state.reviews[c.id],due=()=>cards.filter(c=>rev(c)?.due<=Date.now()).sort((a,b)=>rev(a).due-rev(b).due),next=()=>due()[0]||cards.find(c=>!rev(c))
function go(i,id=null){page=i;chosen=id;show=false;render();scrollTo(0,0)}
function reviewPlan(c,r){
 const prev=rev(c)
 const monthly=r===3||(r===2&&prev?.monthly===true)
 const level=r<2?0:Math.min((prev?.level||0)+1,5)
 const days=monthly?30:[1,3,7,14,30,60][level]
 return {monthly,level,days,label:r===0?'10분 후':days+'일 후'}
}
function rate(id,r){
 const {level,monthly,days,label}=reviewPlan(by(id),r)
 const t=Date.now(),d=new Date(t)
 if(r===0)d.setMinutes(d.getMinutes()+10)
 else d.setDate(d.getDate()+days)
 state.reviews[id]={level,due:+d,monthly}
 state.history.push({id,r,t});chosen=null;show=false;save();render()
 toast('다음 복습 · '+label+(monthly?' (매달 복습)':''))
}
function ratingButtons(c){
 const active=rev(c)?.monthly===true
 const labels=['몰랐어요','헷갈렸어요',active?'알았어요 · 매달 유지':'알았어요',active?'자동 간격':'매달 복습']
 return '<div class="foot multi" style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr))">'+labels.map((s,i)=>{
  const r=i===3&&active?4:i
  const style=(active?i===2:i===3)?' style="background:#e9e3ff;color:#552bc1;border-color:#c8baff"':''
  return '<button'+style+' onclick="rate('+c.id+','+r+')">'+s+'<small>'+reviewPlan(c,r).label+'</small></button>'
 }).join('')+'</div>'
}
function star(id){state.fav=state.fav.includes(id)?state.fav.filter(v=>v!==id):[...state.fav,id];save();if(page===1)list();else render()}
function say(id){if(!window.speechSynthesis)return toast('이 브라우저는 음성을 지원하지 않아요.');speechSynthesis.cancel();let u=new SpeechSynthesisUtterance(by(id).en);u.lang='en-US';u.rate=.92;u.onerror=e=>{if(!['interrupted','canceled'].includes(e.error))toast('기기의 영어 음성을 확인하세요.')};speechSynthesis.speak(u)}
function btn(c,n){return '<button class="plain" aria-label="'+(n==='star'?'즐겨찾기 전환':'영어 듣기')+'" onclick="'+(n==='star'?'star':'say')+'('+c.id+')">'+icon(n,n==='star'&&state.fav.includes(c.id))+'</button>'}
const wave='<svg class="wave" viewBox="0 0 650 180" preserveAspectRatio="none" fill="none">'+Array.from({length:42},(_,i)=>'<path stroke="'+(i<21?'#9a7aff':'#728bff')+'" stroke-width=".85" opacity=".34" d="M-5 '+(30+i*3.5)+' C170 '+(230-i*4)+' 210 '+(25+i*5)+' 360 '+(110+i*1.9)+' S550 '+(215-i*5)+' 667 '+(16+i*3.5)+'"/>').join('')+'</svg>'
function card(c){if(!c)return '<article>'+wave+'<div class=center><h2>지금 복습할 표현을 모두 마쳤어요.</h2><p>다음 복습 · '+new Date(Math.min(...cards.map(c=>rev(c).due))).toLocaleString('ko')+'</p><button onclick="go(1)">표현 둘러보기</button></div></article>'
return '<article>'+wave+'<div class=row><span class=tag>'+c.category+'</span><div><small>'+(rev(c)?.monthly?'매달 복습':rev(c)?'복습':'새 표현')+' · '+String(c.id).padStart(3,0)+'</small> '+btn(c,'star')+'</div></div><div class=center><small>'+esc(c.situation||'영어로 소리 내어 말해 보세요.')+'</small><div class=phrase>'+esc(c.ko)+'</div>'+(show?'<div class="phrase en">'+esc(c.en)+' '+btn(c,'sound')+'</div>'+(c.note||c.alternative?'<div class=note>'+[c.alternative,c.note].filter(Boolean).map(esc).join('<br>')+'</div>':''):'')+'</div>'+(show?ratingButtons(c):'<div class=foot><button class=primary onclick="chosen='+c.id+';show=true;render()">정답 확인　'+icon('arrow')+'</button></div>')+'</article>'}
function summary(){
 let dates=new Set(state.history.map(x=>day(x.t))),today=new Set(state.history.filter(x=>day(x.t)===day()).map(x=>x.id)).size,streak=0,j=dates.has(day())?0:1
 while(dates.has(day(Date.now(),-j++)))streak++
 return '<aside><div class=row><h2>이번 주 학습</h2><em>'+streak+'일 연속</em></div><div class=week>'+[...'월화수목금토일'].map((s,i)=>{let d=day(Date.now(),i-(new Date().getDay()+6)%7),ok=dates.has(d);return '<div>'+s+'<span class="dot '+(ok?'done ':'')+(d===day()?'today':'')+'">'+(ok?'✓':+d.slice(-2))+'</span></div>'}).join('')+'</div><hr><div class=row><b>오늘의 목표</b><b><em>'+today+'</em> / 15개</b></div><progress value="'+today+'" max=15></progress><small>'+(today>=15?'오늘 목표를 달성했어요!':(15-today)+'개 더 연습하면 목표 달성!')+'</small><hr><div class=stats>'+['전체 표현','학습한 표현','복습 대기'].map((s,i)=>'<div><strong>'+[cards.length,cards.filter(c=>rev(c)).length,due().length][i]+'</strong><small>'+s+'</small></div>').join('')+'</div></aside>'
}
function rows(a){return '<div class=list>'+(a.length?a.map(c=>'<div class="item row"><span class=tag>'+c.category+'</span><div><b>'+esc(c.en)+'</b><small>'+esc(c.ko)+'</small>'+(rev(c)?.monthly?'<small><em>매달 복습 · '+day(rev(c).due)+'</em></small>':'')+'</div>'+btn(c,'sound')+btn(c,'star')+'<button onclick="go(0,'+c.id+')">연습</button></div>').join(''):'<div class=item>표시할 표현이 없어요.</div>')+'</div>'}
function searchKey(value){
 return String(value).normalize('NFKC').toLowerCase().replace(/[\s'’‘]+/gu,'')
}
function list(){
 const query=searchKey(q)
 let a=cards.filter(c=>(!fav||state.fav.includes(c.id))&&(!cat||cat===c.category)&&(!query||Object.values(c).some(value=>searchKey(value).includes(query))));$('results').innerHTML='<p class=muted>'+a.length+'개 표현</p>'+rows(a)}
function render(){
 $('tabs').innerHTML=['오늘의 학습','표현 노트','학습 기록'].map((s,i)=>'<button class="'+(i===page?'active':'')+'" onclick="go('+i+')">'+s+'</button>').join('')
 let h=state.history,latest=[...new Set(h.map(x=>x.id).reverse())].map(by).filter(Boolean),current=by(chosen)||next()
 let html='<div class=row><h1>'+['오늘의 학습','표현 노트','학습 기록'][page]+'</h1>'+(page===1?'<button class=primary onclick="add.showModal()">＋ 표현 추가</button>':'<span class=muted>'+new Date().toLocaleDateString('ko',{month:'long',day:'numeric',weekday:'long'})+'</span>')+'</div>'
 if(!page)html+='<div class=grid>'+card(current)+summary()+'</div><div class=row style="margin-top:30px"><h2>'+(latest.length?'최근 학습한 표현':'다음에 배울 표현')+'</h2><button class=plain onclick="go(1)">전체 보기　›</button></div>'+rows((latest.length?latest:cards.filter(c=>c!==current)).slice(0,3))
 if(page===1)html+='<div class=tools><input type=search placeholder="한국어 또는 영어 검색" value="'+esc(q)+'" id="noteSearch" aria-label="한국어 또는 영어 검색"><select aria-label="분류" onchange="cat=this.value;list()"><option value="">전체 분류</option>'+[...new Set(cards.map(c=>c.category))].map(s=>'<option '+(cat===s?'selected':'')+'>'+s+'</option>').join('')+'</select><button class="'+(fav?'active':'')+'" onclick="fav=!fav;render()">'+icon('star',fav)+' 즐겨찾기</button></div><div id=results></div>'
 if(page===2){let weak=latest.filter(c=>!rev(c).level);html='<div class=row><h1>학습 기록</h1><small>누적 연습 '+h.length+'회</small></div><div class=grid><aside><h2>다음 복습 일정</h2>'+([...latest].sort((a,b)=>rev(a).due-rev(b).due).slice(0,8).map(c=>'<p>'+esc(c.ko)+'<br><small>'+new Date(rev(c).due).toLocaleString('ko')+'</small></p>').join('')||'<p>첫 카드를 평가하면 일정이 생겨요.</p>')+'</aside>'+summary()+'</div><h2 style="margin-top:26px">다시 연습할 표현 · '+weak.length+'</h2>'+rows(weak)}
 $('app').innerHTML=(temp?'<p>브라우저 저장이 제한되어 있어요.</p>':'')+html;if(page===1){
   $('noteSearch').addEventListener('input',event=>{
     q=event.target.value
     list()
   })
   list()
 }
}
$('form').onsubmit=e=>{e.preventDefault();let v=Object.fromEntries(new FormData(e.target));if(!v.ko.trim()||!v.en.trim())return;let c={...v,category:'내 표현',id:Date.now()};state.custom.push(c);cards.push(c);save();e.target.reset();$('add').close();q='';fav=false;cat='';go(0,c.id)}
function download(name,s){let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([s],{type:name.endsWith('html')?'text/html':'application/json'}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)}
$('restore').onchange=async e=>{try{let v=JSON.parse(await e.target.files[0].text()),ids=new Set([...base,...v.custom].map(c=>c.id))
// Retired card 132 may still appear in earlier backups and learning history.
const knownId=id=>id===132||ids.has(id)
if(!v.custom.every((c,i)=>Number.isSafeInteger(c.id)&&c.id>base.length&&c.id!==132&&ids.size===base.length+v.custom.length&&c.category==='내 표현'&&typeof c.ko==='string'&&typeof c.en==='string')||!v.fav.every(i=>knownId(i))||!v.history.every(x=>knownId(x.id)&&Number.isFinite(x.t)&&v.reviews[x.id])||Array.isArray(v.reviews)||!Object.entries(v.reviews).every(([id,r])=>knownId(+id)&&Number.isFinite(r.due)&&Number.isInteger(r.level)&&r.level>=0&&r.level<=5))throw Error()
if(confirm('현재 기록과 추가 표현을 백업 내용으로 교체할까요?')){state=v;save();location.reload()}}catch{alert('올바른 EngLoop 백업 파일을 선택하세요.')}e.target.value=''}
fetch('./expressions.json',{cache:'no-cache'}).then(r=>r.json()).then(data=>{
 base.push(...data);cards=[...base,...state.custom]
 render();setInterval(()=>{if(!page&&!chosen&&!show&&!document.querySelector('dialog[open]'))render()},60000)

}).catch(()=>$('app').textContent='표현 데이터를 읽지 못했어요. 서버 연결과 expressions.json을 확인해 주세요.')