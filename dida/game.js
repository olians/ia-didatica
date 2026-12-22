const $=id=>document.getElementById(id),panel=$('panel'),game=$('game'),area=$('body');
const names=missions.map(m=>m.name),mapNames=['Casa de leitura','Reciclagem','O mistério','Memória','Escudo','Jornal'],levels=['Explorador','Inventor','Arquiteto'];
let mode=0,save=didaProgress.empty(),talk=false,current=0,local=true,active3D=false,loadPromise,starting=0,returnFocus,district=0,freePractice=false;
let reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let pendingMission=missions.findIndex(m=>'#'+m.id===location.hash);
try{save=didaProgress.read(localStorage)}catch{local=false}
function won(){return save[mode]}
function done(i){return won().includes(missions[i].id)}
function actOne(){return didaProgress.actOne(won())}
function canVisit(i){return i<3||actOne()||freePractice}
function districtOf(i){return Math.floor(i/3)}
function selectDistrict(i,focus=true){
 if(i===1&&!actOne()&&!freePractice)return;
 district=i;goal=null;clearKeys();
 if(active3D)setDistrictScene(i);
 refresh();
 if(focus)$('district-'+i).focus();
}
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
 soundtrack.stop();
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
 freePractice=$('free-mode').checked || pendingMission>=3;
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
  b.dataset.icon=badges[i][0];b.onclick=()=>visit(i);labels.push(b);$('targets').append(b);
 });
 if(!active3D)labels.forEach(b=>{b.style.left='';b.style.top=''});
 else resize();
 selectDistrict(pendingMission>=0?districtOf(pendingMission):0,false);
 $('progress').focus();say($('guide').textContent);
 if(pendingMission>=0){const next=pendingMission;pendingMission=-1;$('recommended').textContent='';launch(next)}
}
function refresh(){
 const completed=won().length, unlocked=actOne()||freePractice;
 labels.forEach((l,i)=>{
  const finished=done(i);l.hidden=districtOf(i)!==district;
  l.textContent=(finished?'✓ ':(district===0?i+1:i-2)+' · ')+(active3D?mapNames[i]:names[i]);
  l.classList.toggle('done',finished);l.setAttribute('aria-label',names[i]+(finished?', missão concluída':', missão disponível'));
 });
 $('progress').textContent='Diário '+completed+'/'+missions.length;
 $('district-0').setAttribute('aria-pressed',district===0);
 $('district-1').setAttribute('aria-pressed',district===1);
 $('district-1').disabled=!unlocked;
 $('district-1').textContent=unlocked?'Bairro do Amanhã':'🔒 Bairro do Amanhã';
 $('district-note').textContent=freePractice?'Prática livre · todas as missões abertas':!unlocked?'Conclua as três missões da praça para viajar.':district===0?'Bairro do Amanhã disponível':'Bairro do Amanhã · três novas missões';
 $('guide').textContent=completed===missions.length?'A Festa da Pergunta voltou! Veja suas seis conquistas no diário.':district===0?(actOne()?'A praça está pronta! Viaje ao Bairro do Amanhã.':active3D?'Toque no chão para andar, ou escolha um prédio.':'Escolha um prédio para praticar.'):'Lumi, Nino e Íris precisam de você para preparar a festa.';
 $('game').classList.toggle('celebration',completed===missions.length);
 $('game').classList.toggle('future',district===1);
 $('mission-count').textContent=completed+'/'+missions.length+' missões';
 $('world').setAttribute('aria-label',district===0?'Praça Central 3D':'Bairro do Amanhã 3D');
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
 show('Como jogar','<p>Ajude Dida a preparar a Festa da Pergunta em dois bairros. Conclua as três missões da praça para liberar o Bairro do Amanhã. Na prática livre, as seis missões ficam disponíveis desde o começo.</p><ul><li><b>Toque:</b> toque no chão para mover Dida ou em um prédio para entrar.</li><li><b>Teclado:</b> use as setas ou WASD para mover; Tab e Enter permitem abrir todos os prédios.</li><li><b>Modo leve:</b> mesmas missões sem carregar o cenário 3D.</li></ul><label class="motion-setting"><input type="checkbox" '+(reducedMotion?'checked':'')+' onchange="setMotion(this.checked)"> Reduzir movimento decorativo</label><p>As suas missões concluídas ficam apenas no dispositivo; não há conta. Você pode repetir tudo.</p>'+go('Entendi','panel.close()'),'Ajuda da praça')
}
function setMotion(value){reducedMotion=value;document.body.classList.toggle('reduce-motion',value)}
setMotion(reducedMotion);
function journal(){
 show('Diário de descobertas', '<div class="journal-progress"><strong>'+won().length+' de '+missions.length+' descobertas</strong><progress max="'+missions.length+'" value="'+won().length+'" aria-label="Missões concluídas"></progress></div>'+
 collection()+['Praça Central','Bairro do Amanhã'].map((name,d)=>'<h3 class="district-title">'+name+'</h3>'+missions.slice(d*3,d*3+3).map((m,j)=>{
  const i=d*3+j;
  return '<div class="note journal-entry"><b>'+(done(i)?'✓ ':'')+m.name+'</b><small>'+m.npc+' · '+m.role+'</small><p>'+(done(i)?m.lesson:canVisit(i)?'Ainda por descobrir':'Bloqueada na campanha')+'</p>'+(done(i)?'<a class="practice-link" href="'+m.practice[1]+'">'+m.practice[0]+' →</a>':'')+(canVisit(i)?btn(done(i)?'Revisitar':'Jogar missão','journalVisit('+i+')'):'')+'</div>'
 }).join('')).join('')+
 '<p><a class="practice-link" href="/laboratorio/#competencias">Mapa de competências e avaliação inicial →</a></p><small>'+(local?'Progresso neste navegador, separado por modo.':'Progresso só nesta sessão.')+'</small>'+go('Limpar progresso deste modo','clearJournal()'))
}
function journalVisit(i){selectDistrict(districtOf(i),false);launch(i)}
function clearJournal(){
 if(!window.confirm('Apagar somente as missões concluídas no modo '+levels[mode]+'?'))return;
 save[mode]=[];persist();selectDistrict(0,false);journal()
}
function persist(){try{didaProgress.write(localStorage,save)}catch{local=false}}
function travelAfterMission(){panel.close();selectDistrict(1)}
function finish(){
 const wasDone=done(current),wasFirst=actOne();
 if(!wasDone){won().push(missions[current].id);soundtrack.award()}
 persist();refresh();
 const m=missions[current],all=won().length===missions.length,unlocked=!wasFirst&&actOne()&&!all;
 const title=wasDone?'Missão revisitada!':all?'A Festa da Pergunta voltou!':unlocked?'Bairro do Amanhã desbloqueado!':'Missão cumprida!';
 show(title,'<div class="scene victory">🎉 <img src="dida.webp" alt="Dida"> ✨</div><p>'+m.reward+'</p>'+(wasDone?'':'<p class="trophy">'+badges[current].join(' ')+' · Medalha conquistada!</p>')+'<div class="note"><b>O que aprendemos</b>'+m.lesson+'</div>'+
 (unlocked?'<p>Você recuperou as três primeiras habilidades da cidade. Novas descobertas esperando por você!</p>'+go('Viajar ao Bairro do Amanhã','travelAfterMission()'):'')+
 (all&&!wasDone?'<p>Você reuniu as seis descobertas! Celebre com os moradores e continue aprendendo no mapa de competências.</p>':'')+
 go(district?'Voltar ao bairro':'Voltar à praça','panel.close()')+'<a class="practice-link" href="'+m.practice[1]+'">'+m.practice[0]+' →</a>','Diário • '+won().length+' de '+missions.length);
}
let picks,train,opened,caseNo;
function launch(i){
 if(!canVisit(i))return;
 current=i;goal=null;
 if(i===0){picks=[];house()}
 if(i===1){train=[];lab()}
 if(i===2){opened=[];caseNo=0;detect()}
 if(i>=3){newSelection=[];editorialReview=false;editorialDisclosure=false;renderNewMission()}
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

// Três desafios do Bairro do Amanhã. Todos os textos são fictícios, fixos e locais.
let newSelection=[],editorialReview=false,editorialDisclosure=false;
function newCards(cards,kind){
 return '<div class="choice-grid" role="group" aria-label="'+kind+'">'+cards.map(([text],i)=>
 '<button type="button" class="choice-card" data-card="'+i+'" aria-pressed="false" onclick="toggleNew('+i+')"><span class="choice-indicator" aria-hidden="true">+</span><span>'+text+'</span></button>').join('')+'</div>';
}
function renderNewMission(){
 if(current===3){
  const s=contextStages[mode];
  show('Monte a janela de memória',npc(3,'Meu trem leva poucos cartões por viagem. Escolha as instruções importantes para eu montar o convite.')+
   '<div class="note"><b>'+s.task+'</b>'+s.goal+'<p>O tema do convite já está definido na estação.</p></div>'+
   '<p>Escolha até '+s.capacity+' cartões. Os demais ficam fora da janela.</p><div id="selected-count" role="status"></div>'+
   newCards(s.cards,'Cartões de instrução')+'<div class="mini-preview"><b>Janela do trem</b><div id="mission-preview"></div></div>'+
   '<small>Simulação de contexto por cartões. Modelos reais trabalham com tokens e podem resumir mensagens.</small>'+go('Testar a viagem','checkNewMission()'));
 } else if(current===4){
  const s=privacyStages[mode];
  show('Prepare o pacote seguro',npc(4,'O portal vai enviar um pedido à IA. Selecione somente os campos necessários; os outros ficarão protegidos.')+
   '<div class="note"><b>Tarefa</b>'+s.task+'</div><p>Todos os dados são fictícios. Marque apenas o que deve seguir para o pedido.</p><div id="selected-count" role="status"></div>'+
   newCards(s.fields,'Campos disponíveis')+'<div class="mini-preview"><b>Prévia do pacote compartilhado</b><div id="mission-preview"></div></div>'+
   '<small>Nada é enviado de verdade. Mesmo dados sem nome podem identificar pessoas — revise o contexto.</small>'+go('Inspecionar pacote','checkNewMission()'));
 }else{
  const s=editorialStages[mode];
  show('Revise o jornal da festa',npc(5,'A IA preparou manchetes, mas misturou fatos e suposições. Selecione apenas o que a fonte atual confirma e revise antes de publicar.')+
   '<div class="note"><b>Fonte fictícia da comissão</b>'+s.source+'</div><p>Escolha os trechos confirmados.</p><div id="selected-count" role="status"></div>'+newCards(s.claims,'Trechos do rascunho')+
   '<div class="mini-preview"><b>Seu jornal revisado</b><div id="mission-preview"></div></div>'+
   '<div class="editorial-controls"><label class="motion-setting"><input id="editor-review" type="checkbox" onchange="editorialReview=this.checked"> Um responsável humano revisou o conteúdo.</label><label class="motion-setting"><input id="editor-disclosure" type="checkbox" onchange="editorialDisclosure=this.checked"> Informar que a IA ajudou no rascunho, conforme a regra desta atividade.</label></div>'+
   '<small>Publicação simulada, sem rede ou compartilhamento real.</small>'+go('Validar edição','checkNewMission()'));
 }
 updateNewSelection();
}
function activeCards(){
 return current===3?contextStages[mode].cards:current===4?privacyStages[mode].fields:editorialStages[mode].claims;
}
function toggleNew(i){
 if(newSelection.includes(i))newSelection=newSelection.filter(id=>id!==i);
 else {
  if(current===3&&newSelection.length>=contextStages[mode].capacity){message('A janela está cheia. Retire um cartão menos importante para abrir espaço.');return}
  newSelection.push(i);
 }
 $('msg').textContent=''; updateNewSelection();
}
function updateNewSelection(){
 const cards=activeCards();
 area.querySelectorAll('[data-card]').forEach((button,i)=>{
  const selected=newSelection.includes(i);
  button.setAttribute('aria-pressed',selected);button.querySelector('.choice-indicator').textContent=selected?'✓':'+';
 });
 $('selected-count').textContent=newSelection.length+(current===3?' de '+contextStages[mode].capacity+' espaços usados':' campos selecionados');
 const preview=$('mission-preview');preview.replaceChildren();
 if(!newSelection.length){preview.textContent='Nenhum cartão selecionado.';return}
 for(const i of newSelection) {
  const el=document.createElement('span');el.className='preview-chip';el.textContent=cards[i][0];preview.append(el);
 }
}
function checkNewMission(){
 if(current===3){
  const s=contextStages[mode],r=contextResult(s,newSelection);
  if(!r.complete){message(s.fallback+' Confira o pedido e os cartões que cabem.');return}
  return finish();
 }
 const r=selectionResult(activeCards(),newSelection);
 if(current===4){
  if(r.extra.length){message('Seu pacote contém informações desnecessárias ou pessoais. Retire esses campos antes de compartilhar.');return}
  if(r.missing.length){message('O pedido ainda perdeu uma informação necessária para a tarefa. Complete apenas o que importa.');return}
 }else{
  if(r.extra.length){message('Há um trecho que a fonte atual não confirma. Compare cada manchete com o registro.');return}
  if(r.missing.length){message('Você deixou de fora uma informação confirmada pela comissão. Releia a fonte.');return}
  if(!editorialReview||!editorialDisclosure){message('Faltam a revisão humana ou a declaração de ajuda de IA. Confira as duas etapas.');return}
 }
 finish();
}
