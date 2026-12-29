// 立ち絵。頭・髪・目・口・服を部品で組み、年齢と表情を差し替える。
const LINE='#2e1f33';
const CAST={
  n:{name:'凪',color:'#e4573d',skin:'#f2bf98',sh:'#d99470',hair:'#6b3d2b',hl:'#a4633f',iris:['#7a3d12','#f0a63c']},
  l:{name:'ルアナ',color:'#d9890a',skin:'#c98a5e',sh:'#a5663f',hair:'#38211f',hl:'#704038',iris:['#2f4a22','#9cc25a']},
  s:{name:'朔',color:'#3f7fb5',skin:'#f8dfcf',sh:'#dfb3a3',hair:'#23263a',hl:'#4c5578',iris:['#26395c','#86b4dc']},
  t:{name:'トキ',color:'#8a5aa5',skin:'#f3d3b8',sh:'#d6a688',hair:'#c9c6cf',hl:'#f1eff4',iris:['#3a2a2a','#8a6a58'],old:1},
  m:{name:'由紀',color:'#3f8f78',skin:'#f7d6bf',sh:'#dba78e',hair:'#4a2f2c',hl:'#7d5146',iris:['#4a2a1c','#b57a50'],lady:1},
  j:{name:'ジョルジ',color:'#6b7f3a',skin:'#b97c52',sh:'#935a36',hair:'#2b1c1c',hl:'#54393a',iris:['#2a1a14','#8a5a34'],man:1}
};
// 表情: 目, 眉, 口, ほお, なみだ
const FACE={
  normal:['o','n','flat'],smile:['o','n','smile',1],laugh:['^','u','open',1],grin:['o','a','grin',1],sad:['h','s','frown'],angry:['o','a','frown'],
  surprise:['w','u','o'],shy:['h','s','wob',2],cry:['h','s','wob',2,1],think:['side','n','flat']
};
let uid=0;
const st=(w=2.5,c=LINE)=>`stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
function eye(x,y,k,c,id,m){
  const g=s=>`<g transform="translate(${x} ${y}) scale(${m} 1)">${s}</g>`;
  if(k==='^')return g(`<path d="M-20 7Q0-21 20 7" fill="none" ${st(5)}/>`);
  const w=k==='w',hh=k==='h'; const ry=w?14:17, look=k==='side'?6*m:0, id2=`e${id}${m>0?'r':'l'}`;
  const top=hh?-9:-22, shape=`M-20 3Q-14 ${top} 2 ${top}Q19 ${top+2} 19 6Q10 20-4 20Q-17 16-20 3z`;
  return g(`<clipPath id="${id2}"><path d="${shape}"/></clipPath><path d="${shape}" fill="#fff"/><g clip-path="url(#${id2})"><g class="iris"><ellipse cx="${look}" cy="0" rx="${w?10:13.5}" ry="${ry}" fill="url(#i${id})"/><ellipse cx="${look}" cy="-1" rx="${w?4:6}" ry="${w?6:9}" fill="#1a1020"/><ellipse cx="${look-5*m}" cy="-8" rx="4.6" ry="5.4" fill="#fff"/><circle cx="${look+5*m}" cy="8" r="2.6" fill="#fff" opacity=".85"/></g><path d="M-24-26H24V${top+9}Q0 ${top+3}-24 ${top+12}z" fill="#2e1f33" opacity=".22"/></g><path d="M-22 5Q-15 ${top-4} 2 ${top-3}Q20 ${top-1} 23 6L19 3Q14 ${top+4} 2 ${top+3}Q-11 ${top+3}-22 5z" fill="${LINE}" ${st(1.5)}/>${c.man||c.old?'':`<path d="M20 0L27-6" ${st(3)}/>`}<path d="M-6 21Q4 22 12 17" fill="none" ${st(1.8)}/>`);
}
function face(c,ex,id){
  const [e,b,mo,bl,tear]=FACE[ex]||FACE.normal, y=184, L=166,R=234;
  let s='';
  if(bl)s+=[L-10,R+10].map(x=>`<ellipse cx="${x}" cy="214" rx="17" ry="8" fill="#ef5a4a" opacity="${bl>1?.42:.2}"/>`).join('')+(bl>1?[L-16,L-8,L,R,R+8,R+16].map(x=>`<path d="M${x+3} 209l-5 9" fill="none" ${st(1.6,'#c23f3a')} opacity=".6"/>`).join(''):'');
  const oldEye=c.old&&(e==='o'||e==='side')?'h':e;
  s+=`<g class="eyes">${eye(L,y,oldEye,c,id,-1)}${eye(R,y,oldEye,c,id,1)}</g>`;
  const br={n:[0,0],u:[-7,-2],a:[7,-3],s:[-6,5]}[b];
  s+=[[L,1],[R,-1]].map(([x,d])=>`<path d="M${x-19*d} ${148+br[1]*(b==='a'?1:1)+(b==='s'?4:0)}Q${x} ${140+br[1]} ${x+17*d} ${148+br[0]}" fill="none" ${st(c.man?7:c.old?3:4,c.old?'#a9a3ad':c.hair)}/>`).join('');
  s+=`<path d="M200 206l-4 9 5 2" fill="none" ${st(2,c.sh)}/>`;
  const M={flat:`<path d="M190 232Q200 235 211 232" fill="none" ${st(3)}/>`,smile:`<path d="M184 229Q200 243 216 229" fill="none" ${st(3)}/>`,
    open:`<path d="M179 225Q200 231 221 225Q219 251 200 251Q181 251 179 225z" fill="#8c2a33" ${st(2.5)}/><path d="M187 244Q200 236 213 244Q207 250 200 250Q192 250 187 244z" fill="#ef8278"/><path d="M182 227Q200 233 218 227L216 232Q200 237 184 232z" fill="#fff"/>`,
    grin:`<path d="M181 225Q200 233 220 223Q218 243 202 243Q186 243 181 225z" fill="#fff" ${st(2.5)}/><path d="M184 234Q201 238 217 233" fill="none" ${st(1.3)}/>`,
    frown:`<path d="M189 236Q200 228 212 236" fill="none" ${st(3)}/>`,o:`<ellipse cx="200" cy="235" rx="8" ry="10" fill="#8c2a33" ${st(2.5)}/>`,wob:`<path d="M187 234Q193 228 199 233T213 232" fill="none" ${st(3)}/>`};
  s+=`<g class="mouth">${M[mo]}</g>`;
  if(tear)s+=[L-6,R+6].map((x,i)=>`<path d="M${x-5} 204Q${x-9} 226 ${x-4} 240Q${x+4} 242 ${x+5} 230Q${x+3} 216 ${x+4} 204z" fill="#bfe6fb" opacity=".9"/>`).join('');
  if(c.old)s+=`<path d="M148 210q6 8 16 9M252 210q-6 8-16 9M176 222q-6 8-5 18M224 222q6 8 5 18" fill="none" ${st(1.8,c.sh)}/>`;
  return s;
}
const HAIR={ // [うしろ, 前, つや]
  n:['M112 150C98 60 302 60 290 150C300 200 296 236 280 262L262 240L252 272L236 246H164L148 272L138 240L120 262C104 236 100 200 112 150z','M116 212C98 108 136 56 200 56C264 56 302 108 284 212Q272 196 270 168Q264 190 256 200Q250 166 240 144Q236 162 226 172Q220 146 210 130Q204 154 190 172Q186 150 178 142Q170 164 152 180Q150 164 150 154Q138 176 134 206Q128 194 126 180Q118 196 116 212z','M140 116Q200 72 262 118Q200 92 140 116z'],
  l:['M200 50C292 44 326 120 318 190C350 220 340 262 326 280C352 310 340 352 318 366C330 398 306 424 284 414C270 436 250 420 246 404H154C150 420 130 436 116 414C94 424 70 398 82 366C60 352 48 310 74 280C60 262 50 220 82 190C74 120 108 44 200 50z','M110 226C90 104 138 50 202 50C266 50 310 104 290 226Q292 190 276 172Q276 148 252 142Q242 118 208 108Q176 118 160 138Q136 146 130 170Q112 190 110 226z','M136 118Q160 84 196 76Q160 104 136 118z'],
  s:['M112 150C100 60 300 60 288 150C294 190 290 222 278 244L262 226H138L122 244C110 222 106 190 112 150z','M112 206C96 104 138 54 204 54C270 54 304 108 286 206Q278 184 272 162Q268 184 258 196Q256 160 246 140Q242 170 226 190Q226 154 216 134Q210 172 186 192Q190 160 184 140Q174 172 152 188Q154 164 150 152Q140 182 130 200Q128 176 126 164Q116 186 112 206zM196 58Q190 36 170 34Q190 30 206 50Q212 36 230 36Q216 44 214 58z','M142 112Q202 72 260 112Q202 90 142 112z'],
  t:['M116 160C104 70 296 70 284 160C286 190 280 210 272 222H128C120 210 114 190 116 160z','M118 190C106 104 144 64 200 64C256 64 294 104 282 190Q276 148 250 130Q226 116 200 114Q174 116 150 130Q124 148 118 190zM200 76C166 76 160 24 200 22C240 24 234 76 200 76z','M150 106Q200 78 250 106Q200 92 150 106z'],
  m:['M112 150C100 60 300 60 288 150C294 190 292 220 280 246H120C108 220 106 190 112 150zM262 220C310 240 316 320 296 392Q286 414 276 396C284 330 270 280 244 252z','M114 214C98 106 138 54 200 54C264 54 304 108 286 214Q284 168 262 142Q246 122 236 108Q214 142 166 154Q136 162 128 184Q120 198 114 214z','M138 118Q196 72 254 108Q196 90 138 118z'],
  j:['M118 150C108 74 292 74 282 150C288 176 284 196 276 206H124C116 196 112 176 118 150z','M116 176C108 150 112 130 124 124C118 100 138 84 152 90C156 68 184 62 196 74C210 60 238 66 244 86C264 80 284 98 278 122C292 132 292 152 284 176Q276 146 262 138Q230 124 200 126Q170 124 138 138Q124 146 116 176z','M150 104Q200 84 250 104Q200 96 150 104z']
};
const BODY='M170 262C160 292 122 292 104 312C88 334 84 440 82 700H318C316 440 312 334 296 312C278 292 240 292 230 262z';
const arms=c=>`<path d="M126 372Q116 480 122 700M274 372Q284 480 278 700" fill="none" ${st(2.5)}/><path d="M104 312C88 334 84 440 82 700H122Q116 480 126 372Q122 336 104 312z" fill="#241433" opacity=".13"/>`;
const WEAR={
  sailor:c=>`<path d="${BODY}" fill="#fbfaf6" ${st()}/>${arms()}<path d="M84 440Q104 452 122 446M316 440Q296 452 278 446" fill="none" ${st(9,'#27406e')}/><path d="M160 270Q136 292 122 304L132 346L200 392L268 346L278 304Q264 292 240 270L200 352z" fill="#27406e" ${st()}/><path d="M138 338L200 380L262 338" fill="none" ${st(3,'#fff')}/><path d="M200 366L172 392L186 452L200 412L214 452L228 392z" fill="#d9483b" ${st()}/><path d="M188 372h24v24h-24z" fill="#b8362b" ${st()}/>`,
  shirt:c=>`<path d="${BODY}" fill="#f7f8fb" ${st()}/>${arms()}<path d="M172 262L200 318L228 262L250 284L222 340L200 316L178 340L150 284z" fill="#fff" ${st()}/><path d="M200 320V700" ${st(2)}/><path d="M192 318L200 330L208 318L206 420L200 432L194 420z" fill="#2d4470" ${st(2)}/>`,
  tank:c=>`<path d="${BODY}" fill="${c.skin}" ${st()}/>${arms()}<path d="M150 284Q146 340 132 372Q128 480 130 700H270Q272 480 268 372Q254 340 250 284L232 278Q230 326 200 328Q170 326 168 278z" fill="#2d9aa0" ${st()}/><path d="M130 470H270M130 492H270" ${st(6,'#eafaf6')}/>`,
  tee:(c,k='#f4bf2f')=>`<path d="${BODY}" fill="${k}" ${st()}/>${arms()}<path d="M84 442Q104 454 122 448L122 700H82zM316 442Q296 454 278 448L278 700H318z" fill="${c.skin}" ${st()}/><path d="M160 280Q200 326 240 280" fill="none" ${st(5)}/>`,
  apron:c=>WEAR.tee(c,'#e9eef0')+`<path d="M148 290L160 372H240L252 290" fill="none" ${st(9,'#22406a')}/><path d="M152 366H248Q256 440 286 470V700H114V470Q144 440 152 366z" fill="#22406a" ${st()}/><path d="M168 470H232V520H168z" fill="none" ${st(2,'#8fb1d8')}/>`,
  jacket:c=>`<path d="${BODY}" fill="#f0e4cf" ${st()}/>${arms()}<path d="M166 270L200 420L234 270z" fill="#ec6a50" ${st()}/><path d="M164 268L132 300L160 372L146 386L198 470L200 420zM236 268L268 300L240 372L254 386L202 470L200 420z" fill="#e6d5b8" ${st()}/><path d="M200 470V700" ${st(2)}/>`,
  dark:c=>`<path d="${BODY}" fill="#39445f" ${st()}/>${arms()}<path d="M172 266L200 350L228 266z" fill="#f2f2f0" ${st()}/><path d="M168 264L144 290L176 354L200 344zM232 264L256 290L224 354L200 344z" fill="#465476" ${st()}/><path d="M200 346V700" ${st(2)}/>`,
  kappogi:c=>`<path d="${BODY}" fill="#fffdf8" ${st()}/>${arms()}<path d="M164 268Q160 330 172 344H228Q240 330 236 268L200 312z" fill="#7a5a94" ${st()}/><path d="M168 266L200 316L232 266" fill="none" ${st(7,'#fff')}/><path d="M150 288V346H250V288" fill="none" ${st(3)}/><path d="M96 470q14 8 28 2M304 470q-14 8-28 2" fill="none" ${st(3)}/>`,
  kimono:(c,k='#5d4a7c',o='#d8a94a',d='')=>`<path d="${BODY}" fill="${k}" ${st()}/>${d}${arms()}<path d="M166 266L206 372L186 420L134 290zM234 266L186 392L200 440L268 290z" fill="${k}" ${st()}/><path d="M168 268L204 364M232 268L190 380" fill="none" ${st(8,'#fff')}/><path d="M120 430H280V520H120z" fill="${o}" ${st()}/><path d="M120 470H280" ${st(4,'#fff')} opacity=".6"/>`,
  gown:c=>WEAR.kimono(c,'#c9dce8','#c9dce8'),
  cardigan:c=>`<path d="${BODY}" fill="#5f9b86" ${st()}/>${arms()}<path d="M160 276Q168 420 172 700H228Q232 420 240 276Q200 330 160 276z" fill="#fbf4e6" ${st()}/><path d="M176 282Q200 300 224 282" fill="none" ${st(2.5)}/>`,
  work:c=>`<path d="${BODY}" fill="#7d8a93" ${st()}/>${arms()}<path d="M170 268L200 340L230 268z" fill="${c.skin}" ${st()}/><path d="M156 274Q140 300 150 420L178 420Q176 340 184 300zM244 274Q260 300 250 420L222 420Q224 340 216 300z" fill="#fff" ${st()}/><path d="M152 394H178M222 394H250" ${st(5,'#3b74b8')}/>`
};
const flowers=(a,b)=>[[110,360],[150,560],[290,380],[250,600],[170,640],[100,520],[300,540]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="13" fill="${a}"/><circle cx="${x}" cy="${y}" r="5" fill="${b}"/>`).join('');
function wear(k,age,bg){
  if(bg==='fest'&&k==='n')return c=>WEAR.kimono(c,'#24406f','#e4573d',flowers('#dfeaf5','#7aa7d6'));
  if(bg==='fest'&&k==='l')return c=>WEAR.kimono(c,'#f1b930','#2d8f8a',flowers('#fff4d2','#e4573d'));
  if(k==='t')return bg==='hosp'?WEAR.gown:bg==='room'?WEAR.kimono:WEAR.kappogi;
  if(k==='m')return WEAR.cardigan; if(k==='j')return WEAR.work;
  if(age==='kid')return k==='n'?WEAR.tank:WEAR.tee;
  if(age==='adult')return{n:WEAR.apron,l:WEAR.jacket,s:WEAR.dark}[k];
  return k==='s'?WEAR.shirt:WEAR.sailor;
}
function sprite(k,ex,age,bg){
  const c=CAST[k],id=++uid,grown='tmj'.includes(k),a=grown?'adult':age;
  const bs={kid:.66,kid2:.8,teen:.92,adult:1}[a]*(k==='j'?1.16:k==='t'?.9:1), h=258+402*bs, H=HAIR[k];
  const long=k==='l'&&a==='kid'?.86:1;
  let extra='',front='';
  if(k==='l')front+=`<path d="M124 122Q200 58 276 122L282 142Q200 78 118 142z" fill="#ffd23c" ${st()}/>`+[128,272].map(x=>a==='kid'?'':`<circle cx="${x}" cy="226" r="7" fill="none" ${st(3.5,'#ffcf4a')}/>`).join('');
  if(k==='n')front+=a==='adult'?`<path d="M112 128Q200 72 288 128L286 104Q200 48 114 104z" fill="#eef3f5" ${st()}/><path d="M120 112Q200 62 280 112" fill="none" ${st(4,'#3b74b8')}/>`:`<path d="M206 58Q214 30 240 30Q224 42 222 60z" fill="${c.hair}" ${st()}/>`;
  if(k==='s'){front+=`<g fill="#ffffff22" ${st(3.5,'#3a4260')}><rect x="142" y="162" width="48" height="44" rx="15"/><rect x="210" y="162" width="48" height="44" rx="15"/><path d="M190 180q10-6 20 0M142 178l-16-4M258 178l16-4" fill="none"/></g>`;
    extra=`<path d="M152 288Q160 420 180 470M248 288Q240 420 220 470" fill="none" ${st(6,'#5b3a2a')}/><rect x="158" y="462" width="84" height="54" rx="7" fill="#25252d" ${st()}/><path d="M158 476H242" ${st(8,'#b9bcc4')}/><circle cx="200" cy="492" r="19" fill="#45485a" ${st()}/><circle cx="200" cy="492" r="10" fill="#8fb8dc"/>`}
  if(k==='j')front+=`<path d="M138 196Q134 262 200 272Q266 262 262 196Q256 222 226 220Q200 210 174 220Q144 222 138 196z" fill="${c.hair}" ${st()}/>`;
  const ear=[126,274].map(x=>`<ellipse cx="${x}" cy="192" rx="12" ry="17" fill="${c.skin}" ${st()}/>`).join('');
  const jaw=c.man?'M130 140C128 206 146 256 200 270C254 256 272 206 270 140C268 92 132 92 130 140z':c.old||a==='kid'?'M132 140C124 206 148 252 200 260C252 252 276 206 268 140C266 92 134 92 132 140z':'M134 140C130 204 154 244 200 266C246 244 270 204 266 140C264 92 136 92 134 140z';
  const f=face(c,ex,id);
  return `<svg class="sp ${k}" viewBox="40 10 320 ${Math.round(h-10)}" aria-hidden="true"><defs><linearGradient id="i${id}" x1="0" y1="0" x2="0" y2="1"><stop offset=".1" stop-color="${c.iris[0]}"/><stop offset="1" stop-color="${c.iris[1]}"/></linearGradient><linearGradient id="h${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c.hl}"/><stop offset=".35" stop-color="${c.hair}"/></linearGradient><clipPath id="f${id}"><path d="${jaw}"/></clipPath></defs>
  <path d="${H[0]}" fill="${c.hair}" ${st()}/><g transform="translate(200 256) scale(${bs}) translate(-200 -262)"><path d="M174 232V282Q200 330 226 282V232z" fill="${c.sh}" ${st()}/>${wear(k,a,bg)(c)}<path d="M174 240V280Q200 312 226 280V240z" fill="${c.sh}"/>${extra}</g>
  <g class="head">${ear}<path d="${jaw}" fill="${c.skin}" ${st()}/><path clip-path="url(#f${id})" d="M120 90H280V150Q262 172 232 158Q210 176 186 160Q160 180 120 168z" fill="${c.sh}" opacity=".55"/>${k==='j'?front+f:f}<path d="${H[1]}" fill="url(#h${id})" ${st()}/><path d="${H[2]}" fill="#fff" opacity=".2"/>${k==='j'?'':front}</g></svg>`;
}
const FIGH={kid:.6,kid2:.76,teen:.9,adult:1};
