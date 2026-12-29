// 曲も効果音もその場で合成する
const Sound=(()=>{
  const TR={ // [拍の長さ, 和音(根音からの並び), 旋律(0は休み)]
    day:[.27,[[60,64,67,71],[57,60,64,67],[53,57,60,64],[55,59,62,65]],[79,0,76,74,0,72,0,74, 76,0,72,0,69,0,0,0, 72,0,74,76,0,79,0,76, 74,0,0,71,0,74,0,0]],
    warm:[.36,[[53,57,60,64],[55,59,62,67],[52,55,59,64],[57,60,64,67]],[72,0,0,76,0,0,77,0, 79,0,0,74,0,0,0,0, 71,0,0,74,0,0,76,0, 72,0,0,0,0,0,69,0]],
    sad:[.46,[[57,60,64,71],[53,57,60,67],[48,52,55,62],[52,55,59,62]],[76,0,0,0,0,74,0,72, 0,0,69,0,0,0,0,0, 67,0,0,0,72,0,71,0, 0,0,0,0,0,0,0,0]],
    sea:[.4,[[48,55,60,64],[57,60,64,67],[53,57,60,69],[55,59,62,67]],[67,0,72,0,0,74,76,0, 0,0,0,0,72,0,69,0, 0,0,72,0,76,0,74,0, 0,72,0,0,71,0,0,0]],
    fest:[.2,[[57,64,69,72],[55,62,67,71],[53,60,65,69],[52,59,64,68]],[81,0,81,79,76,0,74,76, 79,0,76,74,72,0,74,0, 76,76,0,74,72,0,69,0, 71,0,72,74,76,0,0,0]]
  };
  let ac,out,mg,ag,echo,noiseB,cur='none',amb='none',ambN=[],i=0,t0=0,tm,vol=.6,on=true;
  try{on=localStorage.getItem('be_snd')!=='0';vol=+(localStorage.getItem('vn_vol')??.6)}catch{}
  const lvl=()=>{if(out)out.gain.value=on?vol:0};
  const boot=()=>{if(ac){ac.resume();return}const A=self.AudioContext||self.webkitAudioContext;if(!A)return;ac=new A();out=ac.createGain();out.connect(ac.destination);lvl();mg=ac.createGain();mg.gain.value=.55;mg.connect(out);ag=ac.createGain();ag.gain.value=1;ag.connect(out);
    echo=ac.createDelay(1);echo.delayTime.value=.31;const fb=ac.createGain();fb.gain.value=.32;echo.connect(fb);fb.connect(echo);echo.connect(mg);
    noiseB=ac.createBuffer(1,ac.sampleRate*3,ac.sampleRate);const d=noiseB.getChannelData(0);for(let k=0;k<d.length;k++)d[k]=Math.random()*2-1;const a=amb;amb='none';ambient(a)};
  const tone=(m,t,g,len,dst=mg)=>{for(const [mul,gg,ty] of [[1,1,'triangle'],[2,.22,'sine'],[3,.07,'sine']]){const o=ac.createOscillator(),a=ac.createGain();o.type=ty;o.frequency.value=440*2**((m-69)/12)*mul;a.gain.setValueAtTime(0,t);a.gain.linearRampToValueAtTime(g*gg,t+.008);a.gain.exponentialRampToValueAtTime(.0003,t+len/mul**.5);o.connect(a);a.connect(dst);if(mul===1&&dst===mg)a.connect(echo);o.start(t);o.stop(t+len+.05)}};
  const tick=()=>{if(!ac||cur==='none'||!on)return;const [b,ch,me]=TR[cur];while(t0<ac.currentTime+.5){const c=ch[Math.floor(i/8)%4],s=i%8;if(s===0)tone(c[0]-12,t0,.16,b*8);if(s%2===0||cur==='fest')tone(c[[0,2,1,3,2,1,3,2][s]],t0,.055,b*4);const n=me[i%me.length];if(n&&(Math.floor(i/32)%3!==2))tone(n,t0,.12,b*6);t0+=b;i++}};
  const noise=(f,q,g,type='lowpass')=>{const s=ac.createBufferSource(),fl=ac.createBiquadFilter(),a=ac.createGain();s.buffer=noiseB;s.loop=true;fl.type=type;fl.frequency.value=f;fl.Q.value=q;a.gain.value=g;s.connect(fl);fl.connect(a);a.connect(ag);s.start();ambN.push(s);return a};
  const lfo=(p,f,d)=>{const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=f;g.gain.value=d;o.connect(g);g.connect(p);o.start();ambN.push(o)};
  function ambient(k){if(k===amb)return;amb=k;if(!ac)return;ambN.forEach(n=>{try{n.stop()}catch{}});ambN=[];
    if(k==='sea'){const a=noise(600,.4,.07);lfo(a.gain,.11,.05)}
    if(k==='cicada'){const a=noise(4300,14,.05,'bandpass');lfo(a.gain,17,.03);lfo(a.gain,.15,.02);noise(300,.3,.02)}
    if(k==='crowd'){noise(700,1.2,.05,'bandpass');const a=noise(1500,2,.02,'bandpass');lfo(a.gain,.7,.01)}
    if(k==='water'){const a=noise(900,1,.03,'bandpass');lfo(a.gain,.3,.015)}}
  setInterval(tick,120);
  document.addEventListener('visibilitychange',()=>ac&&(document.hidden?ac.suspend():ac.resume()));
  return{get on(){return on},get vol(){return vol},boot,
    music(k){if(k===cur)return;cur=TR[k]?k:'none';i=0;if(ac)t0=ac.currentTime+.4},ambient,
    sfx(k){if(!ac||!on)return;const t=ac.currentTime;if(k==='bell')[88,93].forEach((m,j)=>tone(m,t+j*.09,.12,1.2,ag));if(k==='chime')[76,72,74,67].forEach((m,j)=>tone(m,t+j*.5,.1,1.4,ag));if(k==='phone')[0,.12,.5,.62].forEach(d=>tone(81,t+d,.07,.12,ag));if(k==='pick')tone(84,t,.07,.4,ag);if(k==='tip')[79,86].forEach((m,j)=>tone(m,t+j*.07,.05,.5,ag));
      if(k==='knock'||k==='boom'){const o=ac.createOscillator(),g=ac.createGain(),L=k==='boom'?1.6:.2;o.frequency.setValueAtTime(k==='boom'?95:190,t);o.frequency.exponentialRampToValueAtTime(32,t+L);g.gain.setValueAtTime(.7,t);g.gain.exponentialRampToValueAtTime(.001,t+L);o.connect(g);g.connect(ag);o.start(t);o.stop(t+L)}},
    set(v){vol=v;on=v>0;try{localStorage.setItem('vn_vol',v);localStorage.setItem('be_snd',on?'1':'0')}catch{}lvl()}};
})();
