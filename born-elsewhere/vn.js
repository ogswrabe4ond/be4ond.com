{
const $=i=>document.getElementById(i),LS={get(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}};
const esc=s=>String(s).replace(/[&<>"']/g,c=>`&#${c.charCodeAt()};`);

/* ---------- 台本を命令の並びに変換 ---------- */
const OPS=[],LABEL={};
{
  const stack=[],emit=o=>(OPS.push(o),o);
  for(const raw of SCRIPT.join('\n').split('\n')){
    const s=raw.trim(); if(!s)continue; let m;
    if(s[0]===':'){LABEL[s.slice(1)]=OPS.length;continue}
    if(s[0]==='?'){stack.push({k:'c',op:emit({o:'choice',text:s.slice(1).trim(),list:[]}),ends:[]});continue}
    if(s[0]==='*'){const b=stack.at(-1); if(b.op.list.length)b.ends.push(emit({o:'jump'})); m=s.match(/^\*\s*(?:\[(.+?)\]\s*)?([^|]+)(?:\|(.*))?$/); b.op.list.push({cond:m[1],text:m[2].trim(),fx:(m[3]||'').trim(),pc:OPS.length});continue}
    if(s===';'){const b=stack.pop(); b.ends.forEach(e=>e.to=OPS.length);continue}
    if(s[0]==='@'){const [c,...a]=s.slice(1).split(' ');
      if(c==='if')stack.push({k:'i',op:emit({o:'if',cond:a[0]})});
      else if(c==='else'){const b=stack.at(-1);b.j=emit({o:'jump'});b.op.to=OPS.length}
      else if(c==='end'){const b=stack.pop();(b.j||b.op).to=OPS.length}
      else emit({o:c,a:c==='title'?a.join(' ').split('|'):a}); continue}
    if(m=s.match(/^([nlstmj])\.(\S*) (.*)$/))emit({o:'say',k:m[1],ex:m[2],t:m[3]});
    else if(m=s.match(/^x\.(\S+) (.*)$/))emit({o:'say',who:m[1],t:m[2]});
    else if(m=s.match(/^i (.*)$/))emit({o:'say',k:'i',t:m[1]});
    else emit({o:'say',t:s});
  }
  self.VN={OPS,LABEL,get G(){return G}};
}

/* ---------- 状態 ---------- */
let G=null,hist=[],wait=null,typing=null,auto=false,skip=false,timer=0,drawn={};
const read=new Set(LS.get('vn_read',[])),set=Object.assign({spd:2,auto:2,fs:20,all:0},LS.get('vn_set',{})),book=LS.get('vn_book',{ends:[],tips:[]});
const fresh=(name,me)=>({v:2,pc:LABEL.start,name,me,n:0,l:0,s:0,t:0,free:0,f:[],bg:['black','day'],cg:'',age:'kid',cast:[],mus:'none',amb:'none',ch:''});
const sub=t=>t.replaceAll('{me}',G.me).replaceAll('{n}',G.name).replaceAll('{free}',G.free);
const test=c=>{if(!c)return true;if(c[0]==='!')return !test(c.slice(1));const m=c.match(/^(\w+)(>=|<=)(\d+)$/);return m?(m[2]==='>='?G[m[1]]>=+m[3]:G[m[1]]<=+m[3]):G.f.includes(c)};
const saveRead=()=>LS.set('vn_read',[...read]);

/* ---------- 描画 ---------- */
function stage(){
  const key=G.cg||G.bg.join(); if(drawn.bg===key)return; drawn.bg=key;
  const d=document.createElement('div'); d.innerHTML=G.cg?scenery(G.cg):scenery(...G.bg); const e=d.firstChild; $('stage').append(e);
  setTimeout(()=>{while($('stage').children.length>1&&$('stage').lastChild===e)$('stage').firstChild.remove()},900);
}
const ORDER='njlsmt';
function cast(on){
  const c=$('cast'),want=G.cg?[]:[...G.cast].sort((a,b)=>ORDER.indexOf(a[0])-ORDER.indexOf(b[0]));
  for(const e of [...c.children])if(!want.some(([k])=>k===e.dataset.k))e.remove();
  want.forEach(([k,ex],i)=>{
    let e=[...c.children].find(x=>x.dataset.k===k); if(!e){e=document.createElement('div');e.dataset.k=k}
    const sig=[ex,G.age,G.bg[0]].join(); if(e.dataset.sig!==sig){e.dataset.sig=sig;e.style.setProperty('--k','tmj'.includes(k)?(k==='j'?1.08:.97):FIGH[G.age]);e.innerHTML=sprite(k,ex,G.age,G.bg[0])}
    if(c.children[i]!==e)c.insertBefore(e,c.children[i]||null);
    e.className=k===on?'on':'dim';
  }); c.dataset.n=want.length;
}
function redraw(){drawn={};$('cast').replaceChildren();$('card').hidden=true;stage();cast();Sound.music(G.mus);Sound.ambient(G.amb)}
function toast(t){const p=document.createElement('p');p.textContent=t;$('toast').append(p);setTimeout(()=>p.remove(),3000)}
const CPS=[0,14,30,60,1e9];
function type(text,done){
  const el=$('line'),a=document.createElement('span'),b=document.createElement('span'); b.className='hid'; el.replaceChildren(a,b); b.textContent=text; let t0=0,raf;
  const fin=()=>{cancelAnimationFrame(raf);el.textContent=text;typing=null;document.querySelectorAll('.talk').forEach(e=>e.classList.remove('talk'));done()};
  if(skip||set.spd>=4)return fin(); typing=fin;
  const tick=t=>{t0||=t;const i=Math.floor((t-t0)/1000*CPS[set.spd]);if(i>=text.length)return fin();a.textContent=text.slice(0,i);b.textContent=text.slice(i);raf=requestAnimationFrame(tick)}; raf=requestAnimationFrame(tick);
}

/* ---------- 実行 ---------- */
function effects(fx){for(const x of fx.split(' ').filter(Boolean)){const m=x.match(/^(\w+)\+(\d+)$/);if(m){G[m[1]]+=+m[2];if(CAST[m[1]]&&+m[2]>1)toast(`${CAST[m[1]].name}の心に、残った`)}else if(!G.f.includes(x))G.f.push(x)}}
const isRead=()=>set.all||read.has(G.pc);
function step(){
  clearTimeout(timer); wait=null; $('opts').className=''; $('more').className='';
  for(;;){
    const op=OPS[G.pc]; if(!op)return title();
    switch(op.o){
      case 'jump':G.pc=op.to;continue;
      case 'if':G.pc=test(op.cond)?G.pc+1:op.to;continue;
      case 'go':G.pc=LABEL[op.a[0]];continue;
      case 'bg':if(op.a[0]!==G.bg[0])G.cast=[];G.bg=op.a;G.cg='';break;
      case 'cg':G.cg=op.a[0]==='off'?'':op.a[0];G.cast=[];if(G.cg)$('box').hidden=false;break;
      case 'age':G.age=op.a[0];G.cast=[];break;
      case 'mus':G.mus=op.a[0];Sound.music(G.mus);break;
      case 'amb':G.amb=op.a[0];Sound.ambient(G.amb);break;
      case 'sfx':if(!skip)Sound.sfx(op.a[0]);break;
      case 'clear':G.cast=[];break;
      case 'hide':G.cast=G.cast.filter(([k])=>!op.a.includes(k));break;
      case 'set':G[op.a[0]]=+op.a[1];break;
      case 'add':G[op.a[0]]+=+op.a[1];break;
      case 'chapter':break;
      case 'tip':if(!book.tips.includes(op.a[0])){book.tips.push(op.a[0]);LS.set('vn_book',book);toast(`手帖に「${TIPS[op.a[0]][0]}」を書きとめた`);Sound.sfx('tip')}break;
      case 'title':return card(op);
      case 'choice':return choice(op);
      case 'ending':return ending(op.a[0]);
      case 'say':return say(op);
    }
    G.pc++;
  }
}
function push(){hist.push(JSON.stringify(G));if(hist.length>250)hist.shift()}
function say(op){
  $('card').hidden=true; $('box').hidden=false;
  if(op.k&&op.k!=='i'&&op.ex){const i=G.cast.findIndex(([k])=>k===op.k);if(i>=0)G.cast[i]=[op.k,op.ex];else{if(G.cast.length>=(innerWidth<innerHeight?3:4))G.cast.shift();G.cast.push([op.k,op.ex])}}
  stage(); cast(op.k); push(); LS.set('vn_auto',pack());
  if(skip&&!isRead())setSkip(false); read.add(G.pc); if(read.size%12===0)saveRead();
  const w=$('who'); w.textContent=op.k==='i'?G.name:op.k?CAST[op.k].name:op.who||''; w.style.setProperty('--c',op.k==='i'?'#4a5a94':op.k?CAST[op.k].color:'#66708f');
  const t=sub(op.t); if(op.k&&op.k!=='i')$('cast').querySelector('.on')?.classList.add('talk');
  type(w.textContent?`「${t.replaceAll('「','『').replaceAll('」','』')}」`:t,()=>{ $('more').className='on'; wait=()=>{G.pc++;step()}; if(skip)timer=setTimeout(next,45); else if(auto)timer=setTimeout(next,[2600,1700,1000,500][set.auto-1]+t.length*[110,75,50,30][set.auto-1]); });
}
function card(op){
  stage();cast(); const [a,b]=op.a; $('card').hidden=false; $('card').children[0].textContent=b?a:''; $('card').children[1].textContent=b||a; if(a)G.ch=b?`${a}　${b}`:a; $('box').hidden=true;
  wait=()=>{$('card').hidden=true;$('box').hidden=false;$('who').textContent='';$('line').textContent='';G.pc++;step()}; timer=setTimeout(next,skip?200:2600);
}
function choice(op){
  $('card').hidden=true;$('box').hidden=false;stage();cast();push();LS.set('vn_auto',pack());setSkip(false);
  if(op.list.some(o=>o.fx.startsWith('route_')))LS.set('vn_route',pack());
  $('who').textContent='';$('line').textContent=sub(op.text);$('more').className='';
  const list=op.list.filter(o=>test(o.cond)||!o.cond.startsWith('!'));
  $('opts').innerHTML=list.map((o,i)=>test(o.cond)?`<button data-i="${i}">${esc(sub(o.text))}</button>`:`<button disabled>まだ、会いに行けるほど、この人を知らない</button>`).join(''); $('opts').className='on';
  $('opts').onclick=e=>{e.stopPropagation();const b=e.target.closest('button[data-i]');if(!b)return;const o=list[b.dataset.i];Sound.sfx('pick');read.add(G.pc);saveRead();$('opts').className='';G.last=sub(o.text);effects(o.fx);G.pc=o.pc;step()};
}
function next(){if(typing)return typing();if(wait){const f=wait;wait=null;clearTimeout(timer);f()}}
function restore(s){clearTimeout(timer);typing=null;wait=null;if(typeof s==='string')s=JSON.parse(s);G=s;screen('game');redraw();step()}
function back(){ // いま表示中のものをのぞいて、ひとつ前へ
  if(hist.length<2)return; hist.pop(); setSkip(false); setAuto(false); restore(hist.pop());
}

/* ---------- セーブ。台本が変わっても、同じ文を探して再開する ---------- */
const key=op=>op?op.o==='choice'?'?'+op.text:op.o+(op.t||''):'';
const pack=()=>({g:JSON.parse(JSON.stringify(G)),raw:key(OPS[G.pc]),ch:G.ch,at:Date.now(),txt:sub(OPS[G.pc]?.t||OPS[G.pc]?.text||'')});
function load(s){
  let pc=s.g.pc; if(key(OPS[pc])!==s.raw){let best=-1;OPS.forEach((o,i)=>{if(key(o)===s.raw&&(best<0||Math.abs(i-pc)<Math.abs(best-pc)))best=i});if(best<0){toast('このデータは読みこめませんでした');return}pc=best}
  s.g.pc=pc;hist=[];closeD();restore(s.g);
}
function slots(mode){
  const l=LS.get('vn_slots',{}),fmt=t=>new Date(t).toLocaleString('ja-JP',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'}),a=LS.get('vn_auto',null);
  open(`<h2>${mode==='save'?'セーブ':'ロード'}</h2>${mode==='load'&&a?slotB('a',a,'自動',fmt):''}${[1,2,3,4,5,6].map(i=>slotB(i,l[i],i,fmt,mode==='load')).join('')}<div class="acts"><button data-x>とじる</button></div>`);
  $('dbody').querySelectorAll('.slot').forEach(b=>b.onclick=()=>{const i=b.dataset.i;if(mode==='load')return load(i==='a'?a:l[i]);if(l[i]&&!b.dataset.ok){b.dataset.ok=1;b.querySelector('span').textContent='上書きするなら、もう一度押してください';return}l[i]=pack();LS.set('vn_slots',l);slots('save')});
}
const slotB=(i,s,n,fmt,dis)=>`<button class="slot" data-i="${i}"${!s&&dis?' disabled':''}><b>${n}</b>${s?`<div>${esc(s.ch)}　<small>${fmt(s.at)}</small></div><span>${esc(s.txt)}</span>`:'<div>空き</div><span>　</span>'}</button>`;

/* ---------- 小窓 ---------- */
const dlg=$('dlg');
function open(h){clearTimeout(timer);$('dbody').innerHTML=h;if(!dlg.open)dlg.showModal();dlg.scrollTop=0}
function closeD(){if(dlg.open)dlg.close();if(!$('game').hidden&&auto&&wait)timer=setTimeout(next,900)}
dlg.addEventListener('cancel',e=>{e.preventDefault();closeD()});
dlg.addEventListener('click',e=>{if(e.target===dlg||e.target.closest('[data-x]'))closeD()});
function nameD(){
  const M=['わたし','ぼく','おれ']; let me=M[0]; const chips=()=>M.map(x=>`<button data-m="${x}" aria-pressed="${x===me}">${x}</button>`).join('');
  open(`<h2>名前をつける</h2><p>二〇〇一年の春、海の町の銭湯に、子どもが生まれます。その子が、あなたです。</p><label>名前<input type="text" id="nm" maxlength="8" value="ハル" autocomplete="off"></label><div>自分のことを、なんと呼ぶ？</div><div class="acts" id="mes">${chips()}</div><div class="acts"><button class="go" id="ok">生まれる</button><button data-x>やめる</button></div>`);
  $('mes').onclick=e=>{const b=e.target.closest('button');if(b){me=b.dataset.m;$('mes').innerHTML=chips()}};
  $('ok').onclick=()=>{const n=$('nm').value.trim()||'ハル';Sound.boot();closeD();hist=[];restore(fresh(n,me))};
}
function logD(){
  const L=hist.map((h,i)=>{const g=JSON.parse(h),o=OPS[g.pc],s=G;G=g;const t=sub(o.t||o.text||'');G=s;return `<div><b>${esc(o.k==='i'?g.name:o.k?CAST[o.k].name:o.who||(o.o==='choice'?'選択':''))}</b><p>${esc(t)}</p></div>`});
  open(`<h2>ログ</h2><div class="log">${L.join('')}</div><div class="acts"><button class="go" data-x>とじる</button></div>`);dlg.scrollTop=1e6;
}
function setD(){
  open(`<h2>設定</h2><label>音量<input type="range" id="sV" min="0" max="1" step=".05" value="${Sound.on?Sound.vol:0}"></label><label>文字の速さ<input type="range" id="sS" min="1" max="4" value="${set.spd}"></label><label>自動の速さ<input type="range" id="sA" min="1" max="4" value="${set.auto}"></label><label>文字の大きさ<input type="range" id="sF" min="16" max="26" value="${set.fs}"></label><p id="smp" style="font-size:${set.fs}px">湯かげんは、どうですか。</p><div class="acts"><button id="sR" aria-pressed="${!!set.all}">まだ読んでいない文も早送りする</button><button class="go" data-x>とじる</button></div><p class="muted">キー操作：Space・Enterで進む、1〜3で選ぶ、Aで自動、Sで早送り、Lでログ、Bで戻る、Hで文字を隠す</p>`);
  $('sV').oninput=e=>{Sound.boot();Sound.set(+e.target.value)}; const w=(i,k)=>$(i).oninput=e=>{set[k]=+e.target.value;LS.set('vn_set',set);fs();$('smp').style.fontSize=set.fs+'px'}; w('sS','spd');w('sA','auto');w('sF','fs');
  $('sR').onclick=e=>{set.all=set.all?0:1;LS.set('vn_set',set);e.target.setAttribute('aria-pressed',!!set.all)};
}
const fs=()=>document.documentElement.style.setProperty('--fs',set.fs+'px');
function menuD(){
  open(`<h2>${esc(G.ch||'メニュー')}</h2><div class="acts"><button class="go" data-x>つづける</button><button id="mS">セーブ</button><button id="mL">ロード</button><button id="mN">手帖</button><button id="mE">結末の記録</button><button id="mO">設定</button><button id="mH">文字を隠して絵を見る</button><button id="mT">題名へ</button></div><p class="muted">一行ごとに自動でも保存されています。</p>`);
  $('mS').onclick=()=>slots('save');$('mL').onclick=()=>slots('load');$('mN').onclick=tipsD;$('mE').onclick=endsD;$('mO').onclick=setD;$('mH').onclick=()=>{closeD();$('game').classList.add('clean')};$('mT').onclick=()=>{closeD();title()};
}
function tipsD(){const k=Object.keys(TIPS),g=k.filter(x=>book.tips.includes(x));open(`<h2>手帖</h2><p class="muted">物語に出てきた、この国のこと。${k.length}のうち${g.length}。</p><dl>${g.map(x=>`<div><dt>${TIPS[x][0]}</dt><dd>${TIPS[x][1]}</dd></div>`).join('')}</dl><div class="acts"><button data-x>とじる</button></div>`)}
const endGrid=()=>`<div class="ends">${Object.entries(ENDS).map(([k,[a,b]])=>book.ends.includes(k)?`<div>${b}<small>${a}の章</small></div>`:`<div class="no">？？？<small>${a}の章</small></div>`).join('')}</div>`;
function endsD(){open(`<h2>結末の記録</h2>${endGrid()}<div class="acts"><button data-x>とじる</button></div>`)}

/* ---------- 題名と結末 ---------- */
function screen(id){for(const k of['game','title','end'])$(k).hidden=k!==id}
function title(){
  clearTimeout(timer);typing=wait=null;setAuto(false);setSkip(false);screen('title');saveRead();Sound.music('sea');Sound.ambient('cicada');
  $('tbg').innerHTML=scenery('front','dusk'); $('tcast').innerHTML=[['n','grin'],['l','smile'],['s','normal']].map(([k,e])=>`<div style="--k:1">${sprite(k,e,'teen','front')}</div>`).join('');
  const a=LS.get('vn_auto',null),r=LS.get('vn_route',null); $('tnav').innerHTML=`${a?'<button class="go" id="tC">つづきから</button><button id="tN">はじめから</button>':'<button class="go" id="tN">はじめる</button>'}<button id="tL">ロード</button>${book.ends.length&&r?'<button id="tR">最後の夏の夜から</button>':''}<button id="tT">手帖</button><button id="tE">結末の記録</button><button id="tO">設定</button>`;
  const on=(i,f)=>{if($(i))$(i).onclick=()=>{Sound.boot();f()}}; on('tC',()=>load(a));on('tN',nameD);on('tL',()=>slots('load'));on('tR',()=>load(r));on('tT',tipsD);on('tE',endsD);on('tO',setD);
}
function ending(k){
  if(!book.ends.includes(k))book.ends.push(k);LS.set('vn_book',book);saveRead();setSkip(false);setAuto(false);try{localStorage.removeItem('vn_auto')}catch{}
  const s=ENDS[k],h=[...hist]; screen('end'); const L=k==='n1'?['front','night']:k==='n2'?['front','dusk']:k==='s1'?['tokyo','night']:k==='t1'?['sea','dusk']:['bath','day'];
  $('end').innerHTML=`${scenery(...L)}<div class="in"><p>${s[0]}の章　終わり</p><h2>${s[1]}</h2><p>${esc(G.name)}の、最後の選択<br>${esc(G.last||'')}</p>${endGrid()}<div class="acts"><button class="go" id="eT">題名へ</button><button id="eB">最後の選択へ戻る</button><button id="eR">最後の夏の夜へ戻る</button></div></div>`;
  $('eT').onclick=title;$('eB').onclick=()=>{let i=h.length-1;while(i>=0&&OPS[JSON.parse(h[i]).pc].o!=='choice')i--;if(i<0)return;hist=h.slice(0,i);restore(h[i])};$('eR').onclick=()=>{const r=LS.get('vn_route',null);if(r)load(r)};
}

/* ---------- 操作 ---------- */
function setAuto(v){auto=v;$('bAuto').setAttribute('aria-pressed',v)}
function setSkip(v){skip=v;$('bSkip').setAttribute('aria-pressed',v)}
const togA=()=>{setSkip(false);setAuto(!auto);if(auto)next()},togS=()=>{setAuto(false);setSkip(!skip);if(skip)next()};
$('bBack').onclick=back;$('bLog').onclick=logD;$('bAuto').onclick=togA;$('bSkip').onclick=togS;$('bSave').onclick=()=>slots('save');$('bMenu').onclick=menuD;
$('game').addEventListener('click',e=>{if($('game').classList.contains('clean'))return $('game').classList.remove('clean');if(e.target.closest('button'))return;if(skip)return setSkip(false);next()});
$('game').addEventListener('wheel',e=>{if(e.deltaY<-20&&!dlg.open)logD()},{passive:true});
addEventListener('keydown',e=>{
  if($('game').hidden||dlg.open||e.isComposing||e.ctrlKey||e.metaKey||e.altKey)return;
  const o=[...$('opts').querySelectorAll('button:not(:disabled)')],on=$('opts').className==='on',k=e.key.toLowerCase();
  if($('game').classList.contains('clean')){$('game').classList.remove('clean');return}
  if(on&&o[+k-1])return o[+k-1].click();
  if(on&&(k==='arrowdown'||k==='arrowup')){e.preventDefault();const i=o.indexOf(document.activeElement);return o[(i+(k==='arrowdown'?1:i<0?0:-1)+o.length)%o.length].focus()}
  if((k===' '||k==='enter')&&!e.target.closest?.('button')){e.preventDefault();if(!e.repeat)return skip?setSkip(false):next()}
  if(e.repeat)return; ({a:togA,s:togS,l:logD,b:back,h:()=>$('game').classList.add('clean'),escape:menuD})[k]?.();
});
document.addEventListener('visibilitychange',()=>document.hidden&&saveRead());
fs(); title();
}
