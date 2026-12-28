// 音はすべてその場で合成する（音源ファイルなし）
const Sound = (()=>{
  const SC={jp:[0,2,3,7,8],us:[0,2,4,7,9],fr:[0,2,3,5,7,8,11],fi:[0,2,3,5,7,10],kr:[0,2,5,7,9],in:[0,1,4,5,7,8,11],br:[0,2,4,5,7,9,10],ke:[0,2,4,7,9]};
  const ROOT={jp:57,us:55,fr:57,fi:52,kr:58,in:50,br:55,ke:60}, WAVE={fr:'triangle',fi:'sine',br:'triangle'}, GAP={fi:1500,jp:1150,br:520,ke:480,in:700,us:850};
  let ac,out,echo,wind,wg,timer,cur='jp',on=true,step=0;
  try{on=localStorage.getItem('be_snd')!=='0'}catch{}
  const boot=()=>{ if(ac) return; const A=self.AudioContext||self.webkitAudioContext; if(!A) return;
    ac=new A(); out=ac.createGain(); out.gain.value=on?.5:0; out.connect(ac.destination);
    echo=ac.createDelay(1); echo.delayTime.value=.38; const fb=ac.createGain(); fb.gain.value=.38; echo.connect(fb); fb.connect(echo); echo.connect(out);
    const n=ac.createBuffer(1,ac.sampleRate*4,ac.sampleRate),d=n.getChannelData(0); let v=0; for(let i=0;i<d.length;i++){v=(v+.02*(Math.random()*2-1))/1.02;d[i]=v*3}
    wind=ac.createBufferSource(); wind.buffer=n; wind.loop=true; const lp=ac.createBiquadFilter(); lp.frequency.value=520; wg=ac.createGain(); wg.gain.value=.05;
    const lfo=ac.createOscillator(),lg=ac.createGain(); lfo.frequency.value=.09; lg.gain.value=.03; lfo.connect(lg); lg.connect(wg.gain); lfo.start(); wind.connect(lp); lp.connect(wg); wg.connect(out); wind.start(); };
  const note=(m,g,len,type='triangle')=>{ if(!ac||!on) return; const o=ac.createOscillator(),a=ac.createGain(),t=ac.currentTime; o.type=type; o.frequency.value=440*2**((m-69)/12);
    a.gain.setValueAtTime(0,t); a.gain.linearRampToValueAtTime(g,t+.012); a.gain.exponentialRampToValueAtTime(.0004,t+len); o.connect(a); a.connect(out); a.connect(echo); o.start(t); o.stop(t+len+.05); };
  const loop=()=>{ const s=SC[cur]||SC.us,b=ROOT[cur]||57; if(step%8===0) note(b-12,.13,3.6,'sine'); if(step%8===4) note(b-12+s[Math.min(3,s.length-1)],.09,3,'sine');
    if(Math.random()<.62){const i=Math.floor(Math.random()*s.length*2); note(b+s[i%s.length]+12*Math.floor(i/s.length),.085,2.4,WAVE[cur]||'triangle')} step++; };
  const run=()=>{ clearInterval(timer); if(on&&ac&&!document.hidden) timer=setInterval(loop,GAP[cur]||900) };
  document.addEventListener('visibilitychange',()=>{ if(!ac) return; document.hidden?(clearInterval(timer),ac.suspend()):(ac.resume(),playing&&run()) });
  let playing=false;
  return { get on(){return on},
    play(c){ try{boot(); if(!ac) return; ac.resume(); if(c!==cur||!playing){cur=c;step=0;playing=true;run()}}catch{} },
    stop(){playing=false;clearInterval(timer)},
    pick(){note((ROOT[cur]||57)+12,.12,.7);note((ROOT[cur]||57)+19,.08,.9)}, page(){note(88,.012,.05,'sine')},
    toggle(){ on=!on; try{localStorage.setItem('be_snd',on?'1':'0')}catch{} if(ac) out.gain.value=on?.5:0; playing&&run(); return on } };
})();
