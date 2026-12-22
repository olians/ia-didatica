const $=id=>document.getElementById(id),panel=$('panel'),game=$('game'),area=$('body');
const names=missions.map(m=>m.name),levels=['Explorador','Inventor','Arquiteto'];
let mode=0,save=[[],[],[]],talk=false,current=0,local=true,active3D=false,loadPromise,starting=0,returnFocus;
let reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let pendingMission=missions.findIndex(m=>'#'+m.id===location.hash);
try{
 const v=JSON.parse(localStorage.getItem('dida-v1'));
 if(Array.isArray(v)&&v.length===3&&v.every(Array.isArray))
  save=v.map(list=>[...new Set(list.filter(id=>Number.isInteger(id)&&id>=0&&id<missions.length))]);
}catch{local=false}
function won(){return save[mode]}
function btn(text,action,active){return '<button type="button" onclick="'+action+'" '+(active==null?'':'aria-pressed="'+active+'"')+'>'+text+'</button>'}
function selectMode(i){
 const focused=$('modes').contains(document.activeElement);
 mode=i;
 $('modes').innerHTML=levels.map((l,n)=>btn(l,'selectMode('+n+')',n===i)).join('');
 $('desc').textContent=['Pistas visuais e passos curtos','Experimentos e desafios de lógica','Análise de dados e revisão de fontes'][i];
 $('play').textContent=won().length?'▶ Continuar na praça':'▶ Entrar na praça';
 $('mode-summary').textContent=won().length+' de '+missions.length+' missões neste modo';
 if(focused)$('modes').children[i].focus();
}
selectMode(0);
if(pendingMission>=0)$('recommended').textContent='Missão indicada: '+missions[pendingMission].name+'. Escolha o modo e entre para começar.';
function say(text){
 if(!talk)return;
 if(!window.speechSynthesis){talk=false;$('sound').textContent='Sem voz local';$('sound').setAttribute('aria-pressed','false');return}
 speechSynthesis.cancel();
 const u=new SpeechSynthesisUtterance(text);u.lang='pt-BR';u.rate=.95;
 const v=speechSynthesis.getVoices().find(v=>v.localService&&v.lang.replace('_','-')==='pt-BR');
 if(!v){talk=false;$('sound').textContent='Sem voz local';$('sound').setAttribute('aria-pressed','false');return}
 u.voice=v;speechSynthesis.speak(u);
}
function voice(){talk=!talk;$('sound').textContent=talk?'Voz ligada':'Voz desligada';$('sound').setAttribute('aria-pressed',talk);if(talk)say($('guide').textContent);else window.speechSynthesis?.cancel()}
function home(){
 starting++;game.hidden=true;$('menu').hidden=false;goal=null;clearKeys();
 window.speechSynthesis?.cancel();selectMode(mode);$('play').disabled=false;$('loading').textContent='';$('play').focus();
}
function load3D(){
 if(window.THREE)return Promise.resolve();
 if(!loadPromise)loadPromise=new Promise((resolve,reject)=>{
  const script=document.createElement('script');
  script.src='three.min.js';script.onload=resolve;script.onerror=()=>{script.remove();loadPromise=null;reject(Error('3D indisponível'))};
  document.head.append(script);
 });
 return loadPromise;
}
async function start(lite=false){
 const request=++starting;
 $('play').disabled=true;
 $('loading').textContent=lite?'':'Carregando a praça 3D… O modo leve já está disponível.';
 active3D=false;
 if(!lite){
  try{await load3D();if(request!==starting)return;active3D=!!renderer||build()}catch{active3D=false}
 }
 if(request!==starting)return;
 $('play').disabled=false;$('loading').textContent='';
 $('menu').hidden=true;game.hidden=false;game.classList.toggle('lite',!active3D);
 $('world').hidden=!active3D;
 if(!labels.length)missions.forEach((mission,i)=>{
  const b=document.createElement('button');
  b.onclick=()=>visit(i);labels.push(b);$('targets').append(b);
 });
 if(!active3D)labels.forEach(b=>{b.style.left='';b.style.top=''});
 else resize();
 refresh();
 $('progress').focus();say($('guide').textContent);
 if(pendingMission>=0){const next=pendingMission;pendingMission=-1;$('recommended').textContent='';launch(next)}
}
function refresh(){
 labels.forEach((l,i)=>{const done=won().includes(i);l.textContent=(done?'✓ ':i+1+' · ')+names[i];l.classList.toggle('done',done);l.setAttribute('aria-label',names[i]+(done?', missão concluída':', missão disponível'))});
 $('progress').textContent='Diário '+won().length+'/3';
 $('guide').textContent=won().length===3?'A Festa da Pergunta voltou! Abra o diário para rever suas descobertas.':active3D?'Toque no chão para andar, ou escolha um prédio para conversar.':'Modo leve: escolha um prédio para jogar a mesma missão.';
 $('game').classList.toggle('celebration',won().length===3);
 $('mission-count').textContent=won().length+'/3 missões';
}
function show(title,html,tag=levels[mode]){
 const open=panel.open;
 if(!open)returnFocus=document.activeElement;
 area.innerHTML='<div class="tag">'+tag+'</div><h2 id="mission-title" tabindex="-1">'+title+'</h2>'+html+'<p id="msg" role="status"></p>';
 if(!open){clearKeys();panel.showModal()}
 panel.scrollTop=0;$('mission-title').focus({preventScroll:true});say(area.innerText);
}
panel.onclose=()=>{window.speechSynthesis?.cancel();if(returnFocus?.isConnected&&!returnFocus.closest('[hidden]'))returnFocus.focus()};
function message(t){$('msg').textContent=t;$('msg').scrollIntoView({block:'nearest'});say(t)}
function go(label,action){return '<button type="button" class="go full" onclick="'+action+'">'+label+'</button>'}
function tutorial(){
 show('Como jogar','<p>Ajude Dida e os moradores a preparar a Festa da Pergunta. Escolha qualquer prédio. Cada missão ensina uma habilidade diferente.</p><ul><li><b>Toque:</b> toque no chão para mover Dida ou em um prédio para entrar.</li><li><b>Teclado:</b> use as setas ou WASD para mover; Tab e Enter permitem abrir todos os prédios.</li><li><b>Modo leve:</b> mesmas missões sem carregar o cenário 3D.</li></ul><label class="motion-setting"><input type="checkbox" '+(reducedMotion?'checked':'')+' onchange="setMotion(this.checked)"> Reduzir movimento decorativo</label><p>As suas missões concluídas ficam apenas no dispositivo; não há conta. Você pode repetir tudo.</p>'+go('Entendi','panel.close()'),'Ajuda da praça')
}
function setMotion(value){reducedMotion=value;document.body.classList.toggle('reduce-motion',value)}
setMotion(reducedMotion);
function journal(){
 show('Diário da praça',missions.map((m,i)=>'<div class="note"><b>'+(won().includes(i)?'✓ ':'')+m.name+'</b>'+(won().includes(i)?m.lesson:'Ainda por descobrir')+(won().includes(i)?'<a class="practice-link" href="'+m.practice[1]+'">'+m.practice[0]+' →</a>':'')+'</div>').join('')+
 '<p><a class="practice-link" href="/laboratorio/#competencias">Mapa de competências e avaliação inicial →</a></p><small>'+(local?'Progresso neste navegador, separado por modo.':'Progresso só nesta sessão.')+'</small>'+go('Limpar progresso deste modo','clearJournal()'))
}
function clearJournal(){
 if(!window.confirm('Apagar somente as missões concluídas no modo '+levels[mode]+'?'))return;
 save[mode]=[];persist();refresh();journal()
}
function persist(){try{localStorage.setItem('dida-v1',JSON.stringify(save))}catch{local=false}}
function finish(){
 if(!won().includes(current))won().push(current);
 persist();refresh();
 const m=missions[current];
 show(won().length===3?'A Festa da Pergunta voltou!':'Missão cumprida!', '<div class="scene victory">🎉 <img src="dida.webp" alt="Dida"> ✨</div><p>'+m.reward+'</p><div class="note"><b>O que aprendemos</b>'+m.lesson+'</div>'+go('Voltar à praça','panel.close()')+'<a class="practice-link" href="'+m.practice[1]+'">'+m.practice[0]+' →</a>','Diário • '+won().length+' de 3');
}
let picks,train,opened,caseNo;
function launch(i){
 current=i;goal=null;
 if(i===0){picks=[];house()}
 if(i===1){train=[];lab()}
 if(i===2){opened=[];caseNo=0;detect()}
}
function npc(i,words){const m=missions[i];return '<div class="npc"><b>'+m.npc+' · '+m.role+'</b><p>'+words+'</p></div>'}
function house(){
 const {options,target}=houseData;
 show('Uma casa legal?',npc(0,'Pus a porta no telhado! Preciso que você me explique como construir a casa de leitura.')+'<div class="note"><b>🔵 Casa azul • 3 janelas • 🌳 Jardim</b>'+(mode?'Para guardar livros. ':'')+(mode===2?'O acesso precisa atender cadeirantes.':'')+'</div><div id="house" aria-hidden="true"></div>'+target.slice(0,mode+3).map((v,i)=>'<div class="row">'+options[i].map((o,j)=>btn(o,'pick('+i+','+j+')',picks[i]===j)).join('')+'</div>').join('')+'<small>Simulação de prompt por cartões</small>'+go('Construir e conferir','checkHouse()'));
 preview();
}
function preview(){
 $('house').innerHTML=(picks[2]?'<span>🌳</span>':'')+'<div style="background:'+(picks[0]===1?'#4774e9':picks[0]===0?'#ffd873':'white')+'">'+(picks[1]===0?'🪟🪟🪟':picks[1]===1?'🪟':'?')+'<br>🚪'+(picks[3]===0?'📚':picks[3]?'📦':'')+(picks[4]?'◢':'')+'</div>';
}
function pick(i,j){picks[i]=j;const row=area.querySelectorAll('.row')[i];Array.from(row.children).forEach((b,n)=>b.setAttribute('aria-pressed',n===j));preview();say(row.children[j].innerText)}
function checkHouse(){
 const i=houseData.target.slice(0,mode+3).findIndex((v,i)=>v!==picks[i]);
 if(i<0)return finish();message(houseData.hints[i])
}
const types=['Papel','Metal'];
function lab(){
 const n=2+mode*2,i=train.length;
 show('Treine o robô',npc(1,'Mostre exemplos para mim! Vou usar o objeto mais parecido para separar o material.')+'<div class="scene">'+items[i][0]+'<b>Exemplo '+(i+1)+' de '+n+'</b></div>'+(mode?'<p>Rigidez '+items[i][1]+'/10 • Brilho '+items[i][2]+'/10</p>':'')+'<div class="row">'+btn('📄 Papel','teach(0)')+btn('🥫 Metal','teach(1)')+'</div>'+(i?btn('Desfazer','train.pop();lab()'):'')+'<small>Aprendizado local por semelhança • 1-NN</small>')
}
function teach(v){
 train.push(v);
 if(train.length<2+2*mode)return lab();
 const results=testSets[mode].map(index=>{
  const [name]=items[index], prediction=nearestPrediction(train,index), {neighbor:j,correct:ok}=prediction;
  return {ok,html:'<p>'+name+' → '+types[prediction.label]+(ok?' ✓':' ✗')+(mode?'<small>Mais parecido com '+items[j][0]+(mode===2?' • distância '+prediction.distance.toFixed(1):'')+'</small>':'')+'</p>'}
 });
 const passed=results.every(r=>r.ok)&&train.every((v,i)=>v===i%2);
 show('Teste com objetos novos',results.map(r=>r.html).join('')+'<div class="note"><b>Exemplos de treino (toque para corrigir)</b>'+train.map((v,i)=>btn(items[i][0]+' → '+types[v],'fix('+i+')')).join(' ')+'</div><p>'+(passed?'Tudo certo neste teste! Outros objetos ainda podem confundir o robô.':'Confira os exemplos. Toque em um rótulo errado para trocá-lo e testar de novo.')+'</p>'+(passed?go('Liberar a coleta','finish()'):''))
}
function fix(i){train[i]=1-train[i];teach(train.pop())}
function detect(){
 const [claim]=cases[caseNo];
 show('Confira o aviso',npc(2,'Publiquei um aviso sobre a festa. Você pode conferir o que dizem os documentos?')+'<div class="note"><b>'+claim+'</b></div>'+go('🔍 Abrir registro da comissão','reveal(0)')+(mode?go('💬 Ler mensagem sem assinatura','reveal(1)'):'')+'<div id="evidence" aria-live="polite"></div><div class="row">'+['✓ Confere','⬡ Sem prova','△ Não confere'].map((s,i)=>btn(s,'judge('+i+')')).join('')+'</div>','Pista '+(caseNo+1)+' de '+(mode+2))
}
function reveal(i){opened[i]=true;const t=i?'Alguém escreveu “É isso mesmo!” sem citar nenhuma fonte.':cases[caseNo][1];$('evidence').innerHTML='<p>'+t+'</p>';say(t)}
function judge(v){
 if(!opened[0])return message('Abra o registro da comissão para buscar uma pista.');
 if(v!==cases[caseNo][2])return message('O registro confirma, contradiz ou deixa a pergunta em aberto?');
 opened=[];caseNo++;
 if(caseNo===mode+2)finish();else detect();
}
