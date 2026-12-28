{
const $=i=>document.getElementById(i), store={get(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}},del(k){try{localStorage.removeItem(k)}catch{}}};
const esc=s=>String(s).replace(/[&<>"']/g,c=>`&#${c.charCodeAt()};`);
const IDS=Object.keys(COUNTRIES), STAT={h:'しあわせ',c:'つながり',s:'まなび',m:'おかね',w:'視野',l:'ことば'};
const AGE={birth:0,child:7,tween:12,teen:16,exam:18,fork1:18,work:24,love:30,fork3:33,call:44,mid:46,late:69,end:88};
const ABROAD=['g:fly','g:first','ab1','ab2','ab3','ab4','g:fork2'];
let book=store.get('be_book',{ends:{},notes:{}}), hist=[], log=[], tok=0, advance=null, auto=false, skip=false, timer=0;
var S=null; // 進行中の人生（common.js から参照する）
self.C=id=>COUNTRIES[id]; self.H=()=>COUNTRIES[S.home]; self.R=()=>COUNTRIES[S.res];

/* ---------- 人生の進み方 ---------- */
const clamp=v=>Math.max(0,Math.min(20,v));
function born(home,name){
  S={v:1,home,name,res:home,last:home,age:0,base:0,st:{h:5,c:5,s:3,m:3+Math.floor(Math.random()*4),w:3,l:20},langs:{[home]:20},flags:[],moves:[],chron:[],
     q:[...['birth','child','tween','teen','exam'].map(k=>`${home}:${k}`),'g:fork1']};
  hist=[]; log=[]; step();
}
function apply(fx,cc){
  const diff=[];
  for(const t of (fx||'').split(' ').filter(Boolean)){
    if(t[0]==='+'){const f=t.slice(1);S.flags.push(`${cc}:${f}`);if(f==='partner'||f==='kid')S.flags.push(f);continue}
    const k=t[0],n=+t.slice(1),was=S.st[k]; S.st[k]=clamp(was+n); if(k==='l')S.langs[S.res]=S.st.l;
    if(S.st[k]!==was)diff.push(`${STAT[k]}${n>0?'が増えた':'が減った'}`);
  }
  return diff.join('　');
}
function test(cond,cc){
  if(cond[0]==='!')return !test(cond.slice(1),cc);
  if(cond==='@im')return S.res!==S.home; if(cond==='@na')return S.res===S.home;
  if(cond[0]==='@')return S.home===cond.slice(1);
  if(cond[0]==='#')return S.flags.includes(`${cc}:${cond.slice(1)}`);
  return S.flags.includes(cond==='partner'||cond==='kid'?cond:`${cc}:${cond}`);
}
function moveTo(d){
  const cost=C(d).cost, been=d in S.langs; S.tight=S.st.m<cost; S.st.m=clamp(S.st.m-cost);
  if(!been)S.langs[d]=(LANG0[S.home]?.[d]||2)+(S.st.w>=9?1:0);
  S.last=S.res; S.res=d; S.st.l=S.langs[d]; S.base=S.age; S.moves.push({to:d,age:S.age});
  S.q=ABROAD.map(k=>k[0]==='g'?k:`${d}:${k}`);
}
function goHome(){
  S.last=S.res; S.res=S.home; S.st.l=20; S.moves.push({to:S.home,age:S.age});
  S.q=['g:back',...rest()];
}
const rest=()=>S.age<30?[`${S.res}:work`,`${S.res}:love`,'g:fork3']:[...(S.res!==S.home?['g:call']:[]),`${S.res}:mid`,`${S.res}:late`,'g:end'];
function ending(){
  const abroad=new Set(S.moves.map(m=>m.to).filter(x=>x!==S.home)).size, t=S.st;
  if(abroad>1)return 'world';
  if(S.res!==S.home)return t.c>=13&&t.l>=8?'second':'window';
  if(abroad)return 'wind';
  if(t.h<=8)return 'cloud';
  const v={sun:t.h-13,circle:t.c-14,light:(t.s-9)*1.1,gold:(t.m-7),map:(t.w-6)*1.2};
  return Object.keys(v).sort((a,b)=>v[b]-v[a])[0];
}

/* ---------- 文字送り ---------- */
const wait=()=>new Promise(res=>{advance=res;$('more').className='on';clearTimeout(timer);if(skip)timer=setTimeout(next,40);else if(auto)timer=setTimeout(next,900+($('lines').lastElementChild?.textContent.length||0)*55)});
let finish=null;
function next(){ if(finish)return finish(); if(advance){const f=advance;advance=null;$('more').className='';Sound.page();f()} }
function type(el,text){
  return new Promise(res=>{
    const a=document.createElement('span'),b=document.createElement('span'); b.className='hid'; el.replaceChildren(a,b); let i=0,raf;
    const done=()=>{cancelAnimationFrame(raf);el.textContent=text;finish=null;res()}; if(skip)return done();
    finish=done; let t0=0; const speed=store.get('be_spd',1)?24:46;
    const tick=t=>{t0||=t;i=Math.floor((t-t0)/speed);if(i>=text.length)return done();a.textContent=text.slice(0,i);b.textContent=text.slice(i);raf=requestAnimationFrame(tick)}; b.textContent=text; raf=requestAnimationFrame(tick);
  });
}
async function say(text,cls='',my=tok){
  const box=$('lines'); [...box.children].forEach(e=>e.classList.add('old'));
  // いっぱいになったら改ページ
  if(box.children.length>=3||box.offsetHeight>$('text').clientHeight*.5)box.replaceChildren();
  const el=document.createElement('p'); if(cls)el.className=cls; box.append(el); log.push([cls,text]); if(log.length>300)log.shift();
  await type(el,text); $('text').scrollTop=1e5; await wait(); if(my!==tok)return new Promise(()=>{});
}
function choose(list){
  setSkip(false); $('more').className='';
  return new Promise(res=>{
    $('opts').innerHTML=list.map((c,i)=>`<button data-i="${i}">${esc(c[0])}${c[1]?.k?`<small>${STAT[c[1].k]}がためされる</small>`:''}</button>`).join('');
    // 長い本文が残っていたら、最後の一段だけ残す
    const L=$('lines'); while(L.children.length>1&&$('text').scrollHeight>$('text').clientHeight)L.firstChild.remove(); $('text').scrollTop=0;
    if($('text').scrollHeight>$('text').clientHeight)$('text').scrollTop=1e5;
    $('opts').onclick=e=>{const b=e.target.closest('button');if(!b)return;e.stopPropagation();$('opts').replaceChildren();Sound.pick();res(+b.dataset.i)};
  });
}

/* ---------- 画面 ---------- */
const figs=w=>w.split(' ').filter(Boolean).map(k=>FIG[k].replace('<svg',`<svg class="${k}" aria-hidden="true"`)).join('');
function show(land,b,w){
  const sky=skyOf(S.age),v=document.createElement('div'),near=SKY[sky].near; v.className=`view ${b} ${sky}`; v.style=skyVars(sky,C(S.res).acc);
  v.innerHTML=`<div class="sky">${scene(land,sky,undefined,560+S.age*4)}</div>${b==='street'?'':'<div class="win"></div>'}<div class="who">${figs(w)}</div>`;
  const st=$('stage'); st.append(v); setTimeout(()=>{while(st.children.length>1&&st.lastChild===v)st.firstChild.remove()},1500);
  const g=$('game'); g.style.setProperty('--near',near); g.style.setProperty('--lit',SKY[sky].lit);
}
function screen(id){for(const k of['title','game','end'])$(k).hidden=k!==id;scrollTo(0,0)}

async function step(){
  const my=++tok; finish=null; advance=null; clearTimeout(timer);
  if(!S.q.length)return;
  const id=S.q[0],[g,key]=id.split(':'),snap=JSON.stringify(S);
  if(key==='end')return finale();
  store.set('be_save',S);
  S.age=AGE[key]??({fly:S.base,first:S.base,ab1:S.base,ab2:S.base+1,ab3:S.base+2,ab4:S.base+2,fork2:S.base+(S.base<30?4:3),back:S.age}[key]);
  const cc=g==='g'?S.res:g, sc=g==='g'?COMMON[key]():C(g)[key]; if(sc.a)S.age=sc.a;
  screen('game'); show(sc.b==='plane'?'air':S.res,sc.b,sc.w); Sound.play(S.res);
  $('age').textContent=S.age+'歳'; $('place').textContent=key==='fly'?'空の上':`${C(S.res).city}、${C(S.res).name}`;
  $('sc').textContent=sc.t; $('lines').replaceChildren(); $('opts').replaceChildren(); log.push(['me',`${S.age}歳　${sc.t}`]);
  const fill=t=>t.replaceAll('{n}',S.name);
  for(const l of sc.x){ if(Array.isArray(l)){if(test(l[0],cc))await say(fill(l[1]),'',my)} else await say(fill(l),'',my);
    if(key==='birth'&&l===sc.x[1])await say(S.st.m>=6?'暮らしには、少しゆとりのある家だ。':S.st.m<=3?'暮らしは、ぎりぎりの家だ。生まれる家は、選べない。':'豊かでも貧しくもない、ふつうの家だ。','',my); }
  // 選ぶ。行き先えらびをやめたときは、もう一度ここへ戻る
  let c,d; do{ c=sc.c[await choose(sc.c)]; if(my!==tok)return; d=c[1]==='@go'?await destination():null; if(my!==tok)return }while(c[1]==='@go'&&!d);
  hist.push(snap); if(hist.length>60)hist.shift();
  let res=c[1],fx=c[2]; if(res.k)[res,fx]=S.st[res.k]>=res.v?res.ok:res.ng;
  S.chron.push({a:S.age,cc:key==='fly'?'':S.res,t:sc.t,c:c[0]+(d?`（${C(d).name}へ）`:'')}); log.push(['me','▷ '+c[0]]);
  S.q.shift();
  if(d)d===S.home?goHome():moveTo(d);
  else if(res==='@home')goHome();
  else if(res==='@stay')S.q=rest();
  else{
    $('lines').replaceChildren(); const diff=apply(fx,cc); await say(fill(res),'',my);
    if(key==='fork1'||key==='fork3')S.q=rest();
    if(sc.n){const k=`${g==='g'?'g':cc}:${sc.n[0]}`;book.notes[k]=1;store.set('be_book',book)}
    if(diff||sc.n){
      const box=$('lines'); [...box.children].forEach(e=>e.classList.add('old'));
      if(diff){const e=document.createElement('p');e.className='fx';e.textContent=diff;box.append(e)}
      if(sc.n){const e=document.createElement('p');e.className='note';e.innerHTML=`<b>${esc(sc.n[0])}</b>${esc(sc.n[1])}`;box.append(e);log.push(['',`【${sc.n[0]}】${sc.n[1]}`])}
      $('text').scrollTop=1e5; const s=skip; if(s&&sc.n)setSkip(false); await wait(); if(my!==tok)return;
    }
  }
  step();
}

/* ---------- 小窓 ---------- */
const dlg=$('dlg'); let onClose=null;
function open(html,close){onClose=close||null;$('dbody').innerHTML=html;if(!dlg.open)dlg.showModal();dlg.scrollTop=0}
// close イベントは遅れて届くことがあるので、閉じる処理はここで済ませる
const close=()=>{const f=onClose;onClose=null;if(dlg.open)dlg.close();f?.()};
dlg.addEventListener('cancel',e=>{e.preventDefault();close()});
dlg.addEventListener('close',()=>{if(!dlg.open)close()});
dlg.addEventListener('click',e=>{if(e.target===dlg||e.target.closest('[data-x]'))close()});
const card=(id,extra)=>{const h=hour(id),sky=skyAt(h.h);return `<button class="land" data-c="${id}"><span class="sky ${sky}" style="${skyVars(sky,C(id).acc)}">${scene(id,sky,'400 70 800 630',620)}</span><b>${C(id).name}</b>${extra?extra(id):`<time>${h.t}</time>`}</button>`};
function hour(id){const t=new Date().toLocaleTimeString('en-GB',{timeZone:C(id).tz,hour:'2-digit',minute:'2-digit'});return{t,h:+t.slice(0,2)}}

function destination(){
  return new Promise(res=>{
    let d=null; const list=IDS.filter(i=>i!==S.res);
    const all=()=>{open(`<h2>どの国へ</h2><p class="muted">いまの蓄えは${S.st.m>=8?'、じゅうぶんある':S.st.m>=4?'、まずまず':'、心もとない'}。</p><div class="pick">${list.map(i=>card(i,()=>i===S.home?'<i>母国</i>':'')).join('')}</div><div class="acts"><button data-x>やめる</button></div>`,()=>res(d));
      $('dbody').querySelector('.pick').onclick=e=>{const b=e.target.closest('.land');if(b)one(b.dataset.c)}};
    const one=i=>{const c=C(i),l=S.langs[i]??LANG0[S.home]?.[i]??2;
      open(`<div class="big sky noon" style="${skyVars('noon',c.acc)}">${scene(i,'noon')}</div><h2>${c.name}　${c.city}</h2><p>${c.lure}</p>
      <dl><div><dt>言葉</dt><dd>${c.lang}。${l>=8?'かなり通じる':l>=4?'少しわかる':'ほとんど、ゼロから'}</dd></div>${i===S.home?'':`<div><dt>お金</dt><dd>${S.st.m>=c.cost?'準備はできている':'足りない。奨学金か、借りるか、働きながらになる'}</dd></div><div><dt>知っておくこと</dt><dd>${c.visa}</dd></div>`}</dl>
      <div class="acts"><button class="go" id="ok">${i===S.home?'帰る':'ここへ行く'}</button><button id="bk">ほかの国を見る</button></div>`,()=>res(d));
      $('ok').onclick=()=>{d=i;close()}; $('bk').onclick=all};
    all();
  });
}
function pickCountry(id){
  const c=C(id),sky=skyAt(hour(id).h),sv=store.get('be_save',null); let name=c.names[Math.floor(Math.random()*c.names.length)];
  const chips=()=>c.names.map(n=>`<button data-n="${n}" aria-pressed="${n===name}">${n}</button>`).join('');
  open(`<div class="big sky ${sky}" style="${skyVars(sky,c.acc)}">${scene(id,sky)}</div><h2>${c.as}として生まれる</h2><p>${c.city}。${c.blurb}</p>
   <h3>名前</h3><div class="acts" id="nm">${chips()}</div><input id="own" maxlength="12" value="${name}" aria-label="名前を入力" autocomplete="off">
   ${sv?`<p class="muted">保存中の${esc(sv.name)}（${sv.age}歳）の人生は、新しく始めると上書きされます。</p>`:''}<div class="acts"><button class="go" id="ok">生まれる</button><button data-x>ほかの国を見る</button></div>`);
  $('nm').onclick=e=>{const b=e.target.closest('button');if(b){name=b.dataset.n;$('own').value=name;$('nm').innerHTML=chips()}};
  $('own').oninput=()=>{name=$('own').value.trim();$('nm').innerHTML=chips()};
  $('ok').onclick=()=>{close();born(id,name||c.names[0])};
}
const bars=()=>Object.entries(STAT).filter(([k])=>k!=='l'||S.res!==S.home).map(([k,n])=>`<div class="bar"><span>${n}</span><span><i style="width:${S.st[k]*5}%"></i></span></div>`).join('');
function menu(){
  open(`<h2>${esc(S.name)}　${S.age}歳</h2><p class="muted">${C(S.home).name}生まれ${S.res!==S.home?`、${C(S.res).name}で暮らす`:''}</p>${bars()}
  <div class="acts"><button class="go" data-x>つづける</button><button id="mB"${hist.length?'':' disabled'}>ひとつ前の選択へ戻る</button><button id="mL">読み返す</button><button id="mN">手帖</button><button class="snd"></button><button id="mS"></button><button id="mT">題名へ</button></div><p class="muted">場面ごとに自動で保存されます。</p>`);
  const sp=()=>$('mS').textContent=store.get('be_spd',1)?'文字：はやい':'文字：ゆっくり'; sp(); snd();
  $('mS').onclick=()=>{store.set('be_spd',store.get('be_spd',1)?0:1);sp()};
  $('mB').onclick=()=>{if(!hist.length)return;close();S=JSON.parse(hist.pop());step()};
  $('mL').onclick=()=>{open(`<h2>読み返す</h2><div class="log">${log.map(([c,t])=>`<p class="${c}">${esc(t)}</p>`).join('')}</div><div class="acts"><button data-x>とじる</button></div>`);dlg.scrollTop=1e6};
  $('mN').onclick=notes; $('mT').onclick=()=>{close();title()};
}
function notes(){
  const all=[...IDS.map(i=>[i,C(i).name,Object.values(C(i)).filter(s=>s?.n).map(s=>s.n)]),['g','国をこえて',[['逆カルチャーショック','帰国したあとに感じる、母国への違和感。異国に慣れるのと同じくらい、時間がかかることもある。'],['離れて暮らす親','海外で暮らす人の多くが直面する問題。連絡のしかた、緊急時の渡航費、兄弟との分担を、元気なうちに話しておきたい。']]]];
  const got=all.map(([i,n,l])=>[n,l.length,l.filter(x=>book.notes[`${i}:${x[0]}`])]), sum=got.reduce((a,x)=>a+x[2].length,0), tot=got.reduce((a,x)=>a+x[1],0);
  open(`<h2>手帖</h2><p class="muted">物語の中で知った、国ごとの暮らし。${tot}のうち${sum}。</p>${sum?got.filter(x=>x[2].length).map(([n,t,l])=>`<h3>${n}　${l.length}/${t}</h3><dl>${l.map(x=>`<div><dt>${x[0]}</dt><dd>${x[1]}</dd></div>`).join('')}</dl>`).join(''):'<p>まだ何も書かれていません。誰かの一生を歩くと、ここに増えていきます。</p>'}<div class="acts"><button data-x>とじる</button></div>`);
}
function ends(){
  open(`<h2>結末の記録</h2><dl>${Object.entries(ENDINGS).map(([k,e])=>{const g=IDS.filter(i=>book.ends[`${i}:${k}`]);return `<div><dt>${g.length?e[0]:'まだ知らない結末'}</dt><dd>${g.length?g.map(i=>C(i).as).join('、'):{world:'二つ以上の異国で暮らす',second:'異国に残り、深くなじむ',window:'異国に残る',wind:'異国から帰る'}[k]||'生まれた国で生きる'}</dd></div>`}).join('')}</dl><div class="acts"><button data-x>とじる</button></div>`);
}
function snd(){document.querySelectorAll('.snd').forEach(b=>{b.textContent=Sound.on?'音：あり':'音：なし';b.onclick=()=>{Sound.toggle();snd()}})}
function setSkip(v){skip=v;$('bSkip').setAttribute('aria-pressed',v);if(v)next()}

/* ---------- 題名と結末 ---------- */
function title(){
  tok++; clearTimeout(timer); finish=advance=null; auto=false; $('bAuto').setAttribute('aria-pressed',false); setSkip(false); Sound.stop(); screen('title');
  $('lands').innerHTML=IDS.map(i=>card(i)).join('');
  const sv=store.get('be_save',null); $('resume').innerHTML=sv&&C(sv.home)?`<button class="go" id="cont">つづきから　${esc(sv.name)}、${sv.age}歳</button>`:'';
  if($('cont'))$('cont').onclick=()=>{S=sv;hist=[];log=[];step()}; snd();
}
function finale(){
  const k=ending(),e=ENDINGS[k],h=H(),r=R(); S.age=AGE.end; book.ends[`${S.home}:${k}`]=1; store.set('be_book',book); store.del('be_save');
  screen('end'); const route=[S.home,...S.moves.map(m=>m.to)], close2=S.res===S.home&&!S.moves.length?`${h.as}として生まれ、${h.name}で生きた。`:`${h.as}として生まれ、${route.map(i=>C(i).name).join('、')}と渡り、${r.name}で眠りについた。`;
  $('end').innerHTML=`<div class="big sky night" style="${skyVars('night',r.acc)}">${scene(S.res,'night',undefined,900)}</div><article><h2>${e[0]}</h2><p>${esc(S.name)}。${close2}</p>${e[1].map(x=>`<p>${x}</p>`).join('')}
  <div class="stamps">${route.map((i,n)=>`<div class="stamp" style="--c:${['#b3261e','#1b4f9c','#5b2a86','#0b6b57'][n%4]};--t:${[-8,6,-3,9][n%4]}deg"><b>${C(i).name}</b>${n?S.moves[n-1].age+'歳':'誕生'}</div>`).join('')}</div>
  <div>${bars()}</div><h3>あなたが選んだこと</h3><ol>${S.chron.map(c=>`<li><b>${c.a}歳</b>${esc(c.c)}<span>${esc(c.t)}${c.cc?'、'+C(c.cc).name:''}</span></li>`).join('')}</ol>
  <div class="acts"><button class="go" id="again">別の人生を生きる</button><button id="same">${h.as}として、もう一度</button><button id="undo">最後の選択へ戻る</button><button id="copy">一生を文章でコピー</button><button id="en">手帖</button></div></article>`;
  $('again').onclick=title; $('same').onclick=()=>pickCountry(S.home); $('en').onclick=notes;
  $('undo').onclick=()=>{if(hist.length){S=JSON.parse(hist.pop());step()}}; $('undo').hidden=!hist.length;
  $('copy').onclick=async()=>{const t=`「異国に生まれて」\n${S.name}：${e[0]}\n${close2}\n\n${S.chron.map(c=>`${c.a}歳　${c.c}`).join('\n')}`;try{await navigator.clipboard.writeText(t);$('copy').textContent='コピーしました'}catch{$('copy').textContent='コピーできませんでした'}};
}

/* ---------- 操作 ---------- */
$('lands').onclick=e=>{const b=e.target.closest('.land');if(b)pickCountry(b.dataset.c)};
$('bNotes').onclick=notes; $('bEnds').onclick=ends; $('bMenu').onclick=menu;
$('bAuto').onclick=()=>{auto=!auto;$('bAuto').setAttribute('aria-pressed',auto);if(auto&&!finish)next()};
$('bSkip').onclick=()=>setSkip(!skip);
$('game').addEventListener('click',e=>{if(e.target.closest('button')||e.target.closest('#hud'))return;if(skip)return setSkip(false);next()});
addEventListener('keydown',e=>{
  if($('game').hidden||dlg.open||e.repeat||e.isComposing)return;
  const o=[...$('opts').children],n=+e.key; if(o[n-1]){e.preventDefault();return o[n-1].click()}
  if(['ArrowDown','ArrowUp'].includes(e.key)&&o.length){e.preventDefault();const i=o.indexOf(document.activeElement);return o[(i+(e.key==='ArrowDown'?1:i<0?0:-1)+o.length)%o.length].focus()}
  if((e.key===' '||e.key==='Enter')&&!e.target.closest('button')){e.preventDefault();next()}
});
title();
}
