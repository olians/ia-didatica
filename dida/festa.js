// Medalhas derivadas do diário, sem perfil ou armazenamento extra.
const badges=[
 ['📚','Construtor de ideias'],['♻️','Treinador de robôs'],['🔎','Detetive de fontes'],
 ['🚂','Guia da memória'],['🛡️','Guardião dos dados'],['📰','Editor responsável']
];
function collection(){
 return '<h3>Medalhas de '+levels[mode]+'</h3><div class="medals">'+badges.map(([icon,title],i)=>
 '<div class="medal '+(done(i)?'earned':'')+'"><span aria-hidden="true">'+(done(i)?icon:'◇')+'</span><b>'+title+'</b><small>'+(done(i)?'✓ Conquistada':'Complete '+names[i])+'</small></div>').join('')+'</div>'+
 (won().length===6?'<p class="trophy">🏆 Mestre da Festa · '+levels[mode]+'</p>':'');
}
// Tema original "Luzes da praça", sintetizado no aparelho.
const soundtrack=(()=>{
 let ctx, timer, step=0, next=0;
 const melody=[76,79,81,null,79,74,72,null,69,72,76,79,null,76,74,null,
  77,76,72,null,69,72,74,76,74,null,71,67,69,71,72,null];
 function note(n,time,duration,volume,type){
  const osc=ctx.createOscillator(),gain=ctx.createGain();
  osc.type=type;osc.frequency.value=440*2**((n-69)/12);
  gain.gain.setValueAtTime(0,time);
  gain.gain.linearRampToValueAtTime(volume,time+.025);
  gain.gain.exponentialRampToValueAtTime(.0001,time+duration);
  osc.connect(gain).connect(ctx.destination);osc.start(time);osc.stop(time+duration+.02);
 }
 function tick(){
  if(!ctx||ctx.state!=='running')return;
  next=Math.max(next,ctx.currentTime);
  while(next<ctx.currentTime+.15){
   const n=melody[step];
   if(n)note(n+(district?5:0),next,.65,talk?.018:.052,'sine');
   if(step%4===0)note([48,45,41,43][Math.floor(step/8)]+(district?5:0),next,1,.034,'triangle');
   next+=.32;step=(step+1)%melody.length;
  }
 }
 function stop(){
  clearInterval(timer);ctx?.close().catch(()=>{});ctx=null;
  $('music').textContent='♫ Música';$('music').setAttribute('aria-pressed','false');
 }
 async function toggle(){
  if(ctx)return stop();
  try{
   const audio=ctx=new AudioContext();await audio.resume();
   if(ctx!==audio)return;
   next=audio.currentTime;timer=setInterval(tick,80);tick();
   $('music').textContent='♫ Desligar';$('music').setAttribute('aria-pressed','true');
  }catch{stop();$('music').textContent='Áudio indisponível'}
 }
 function award(){
  if(ctx)[72,76,79,84].forEach((n,i)=>note(n,ctx.currentTime+i*.12,.55,.065,'sine'));
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
 window.addEventListener('pagehide',stop);
 return {toggle,stop,award};
})();
