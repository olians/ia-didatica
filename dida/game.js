const $=id=>document.getElementById(id),panel=$('panel'),game=$('game'),area=$('body')
const names=['Casa de leitura','Reciclagem','O mistério'],levels=['Explorador','Inventor','Arquiteto']
let mode=0,save=[[],[],[]],built=false,talk=false,current=0,local=true
try{const v=JSON.parse(localStorage.getItem('dida-v1'));if(v&&v.length===3&&v.every(Array.isArray))save=v}catch{local=false}
function won(){return save[mode]}
function btn(text,action,active){return '<button onclick="'+action+'" '+(active==null?'':'aria-pressed="'+active+'"')+'>'+text+'</button>'}
function selectMode(i){
 mode=i
 $('modes').innerHTML=levels.map((l,n)=>btn(l,'selectMode('+n+')',n===i)).join('')
 $('desc').textContent=['Pistas visuais e passos curtos','Experimentos e desafios de lógica','Análise de dados e revisão de fontes'][i]
 $('play').textContent=won().length?'▶ Continuar na praça':'▶ Entrar na praça'
}
selectMode(0)
function say(text){
 if(!talk)return;if(!window.speechSynthesis){talk=false;$('sound').textContent='Sem voz local';return}
 speechSynthesis.cancel()
 const u=new SpeechSynthesisUtterance(text);u.lang='pt-BR';u.rate=.95
 const v=speechSynthesis.getVoices().find(v=>v.localService&&v.lang.replace('_','-')==='pt-BR')
 if(!v){talk=false;$('sound').textContent='Sem voz local';return}
 u.voice=v;speechSynthesis.speak(u)
}
function voice(){talk=!talk;$('sound').textContent=talk?'Voz ligada':'Voz desligada';if(talk)say($('guide').textContent);else window.speechSynthesis?.cancel()}
function home(){game.hidden=true;$('menu').hidden=false;goal=null;window.speechSynthesis?.cancel();selectMode(mode)}
function start(){
 $('menu').hidden=true;game.hidden=false
 if(!built){
  built=true;try{build()}catch(e){renderer=null;console.warn(e)}
  names.forEach((name,i)=>{
   const b=document.createElement('button');b.onclick=()=>visit(i);labels.push(b);$('targets').append(b)
   if(!renderer){b.style.left='50%';b.style.top=(36+i*16)+'%'}
  })
  if(!renderer)game.style.background='linear-gradient(#d9f3ff99,#abdeffbb),url(praca.webp) center/cover'
 }
 refresh();say($('guide').textContent)
}
function refresh(){
 labels.forEach((l,i)=>{const done=won().includes(i);l.textContent=(done?'✓ ':i+1+' · ')+names[i];l.classList.toggle('done',done)})
 $('progress').textContent='Diário  '+won().length+'/3'
 $('guide').textContent=won().length===3?'A Festa da Pergunta voltou! Abra o diário para rever suas descobertas.':renderer?'Toque no chão para andar ou escolha um prédio. Vamos preparar a Festa da Pergunta!':'Modo leve. Escolha uma missão para preparar a Festa da Pergunta!'
}
function show(title,html,tag=levels[mode]){
 area.innerHTML='<div class="tag">'+tag+'</div><h2>'+title+'</h2>'+html+'<p id="msg" role="status"></p>'
 if(!panel.open)panel.showModal()
 panel.scrollTop=0;say(area.innerText)
}
panel.onclose=()=>window.speechSynthesis?.cancel()
function message(t){$('msg').textContent=t;$('msg').scrollIntoView({block:'nearest'});say(t)}
function go(label,action){return '<button class="go full" onclick="'+action+'">'+label+'</button>'}
const lessons=['Explique a finalidade do pedido e confira o resultado.','Exemplos variados ajudam a reconhecer objetos novos.','Falta de prova é diferente de uma contradição.']
function journal(){show('Diário da praça',names.map((n,i)=>'<div class="note"><b>'+n+'</b>'+(won().includes(i)?lessons[i]:'Ainda por descobrir')+'</div>').join('')+'<small>'+(local?'Progresso neste navegador, separado por modo.':'Progresso só nesta sessão.')+'</small>')}
function finish(){
 if(!won().includes(current))won().push(current)
 try{localStorage.setItem('dida-v1',JSON.stringify(save))}catch{local=false}
 refresh()
 show(won().length===3?'A Festa da Pergunta voltou!':'Missão cumprida!', '<div class="scene">🎉 <img src="dida.webp" alt="Dida"> ✨</div><p>'+['Os livros já têm um lar.','A coleta da festa está funcionando.','O aviso da festa foi corrigido.'][current]+'</p><div class="note">'+lessons[current]+'</div>'+go('Voltar à praça','panel.close()'),'Diário • '+won().length+' de 3')
}
let picks,train,opened,caseNo
function launch(i){
 current=i;goal=null
 if(i===0){picks=[];house()}
 if(i===1){train=[];lab()}
 if(i===2){opened=[];caseNo=0;detect()}
}
function house(){
 const options=[['🟡 Amarela','🔵 Azul'],['3 janelas','1 janela'],['Sem jardim','🌳 Jardim'],['📚 Leitura','📦 Depósito'],['Escada','Rampa']]
 const target=[1,0,1,0,1].slice(0,mode+3)
 show('Uma casa legal?','<p>Tijolinho pôs a porta no telhado! Ajude o Dida a explicar o pedido.</p><div class="note"><b>🔵 Casa azul • 3 janelas • 🌳 Jardim</b>'+(mode?'Para guardar livros. ':'')+(mode===2?'O acesso precisa atender cadeirantes.':'')+'</div><div id="house"></div>'+target.map((v,i)=>'<div class="row">'+options[i].map((o,j)=>btn(o,'pick('+i+','+j+')',picks[i]===j)).join('')+'</div>').join('')+'<small>Simulação de prompt por cartões</small>'+go('Construir e conferir','checkHouse()'))
 preview()
}
function preview(){
 $('house').innerHTML=(picks[2]?'<span>🌳</span>':'')+'<div style="background:'+(picks[0]===1?'#4774e9':picks[0]===0?'#ffd873':'white')+'">'+(picks[1]===0?'🪟🪟🪟':picks[1]===1?'🪟':'?')+'<br>🚪'+(picks[3]===0?'📚':picks[3]?'📦':'')+(picks[4]?'◢':'')+'</div>'
}
function pick(i,j){picks[i]=j;const row=area.querySelectorAll('.row')[i];Array.from(row.children).forEach((b,n)=>b.setAttribute('aria-pressed',n===j));preview();say(row.children[j].innerText)}
function checkHouse(){
 const i=[1,0,1,0,1].slice(0,mode+3).findIndex((v,i)=>v!==picks[i])
 if(i<0)return finish()
 message(['Qual cor foi pedida?','Conte as janelas.','Onde vão crescer as flores?','Onde os leitores vão buscar os livros?','Como entrar usando uma cadeira de rodas?'][i])
}
// Classificador 1-NN. Os pares representam rigidez e brilho, de 0 a 10.
const items=[['📦 Caixa',3,1],['🥫 Lata',9,9],['📄 Folha',1,1],['📎 Clipe',8,7],['📰 Jornal',2,2],['🥄 Colher',9,8],['📒 Caderno',4,2],['🔑 Chave',8,6],['✉️ Envelope',2,1],['🔩 Parafuso',9,7]]
const types=['Papel','Metal']
function lab(){
 const n=2+mode*2,i=train.length
 show('Treine o robô','<p>Mostre exemplos ao robô da coleta. Ele usará o exemplo mais parecido para separar novos objetos.</p><div class="scene">'+items[i][0]+'<b>Exemplo '+(i+1)+' de '+n+'</b></div>'+(mode?'<p>Rigidez '+items[i][1]+'/10 • Brilho '+items[i][2]+'/10</p>':'')+'<div class="row">'+btn('📄 Papel','teach(0)')+btn('🥫 Metal','teach(1)')+'</div>'+(i?btn('Desfazer','train.pop();lab()'):'')+'<small>Aprendizado local por semelhança • 1-NN</small>')
}
function teach(v){
 train.push(v)
 if(train.length<2+2*mode)return lab()
 const results=items.slice(6,8+mode).map(([name,a,b],i)=>{
  const d=train.map((_,j)=>(a-items[j][1])**2+(b-items[j][2])**2)
  const j=d.indexOf(Math.min(...d))
  return {ok:train[j]===i%2,html:'<p>'+name+' → '+types[train[j]]+(train[j]===i%2?' ✓':' ✗')+(mode?'<small>Mais parecido com '+items[j][0]+(mode===2?' • distância '+Math.sqrt(d[j]).toFixed(1):'')+'</small>':'')+'</p>'}
 })
 const passed=results.every(r=>r.ok)&&train.every((v,i)=>v===i%2)
 show('Teste com objetos novos',results.map(r=>r.html).join('')+'<div class="note">'+train.map((v,i)=>btn(items[i][0]+' → '+types[v],'fix('+i+')')).join(' ')+'</div><p>'+(passed?'Tudo certo neste teste! Outros objetos ainda podem confundir o robô.':'Confira os exemplos. Toque em um rótulo errado para trocá-lo e testar de novo.')+'</p>'+(passed?go('Liberar a coleta','finish()'):''))
}
function fix(i){train[i]=1-train[i];teach(train.pop())}
const cases=[
 ['A festa será de manhã. ☀️','🌙 O convite da comissão diz que a festa começa à noite.',2],
 ['A festa será na praça. ⛲','⛲ A reserva oficial confirma a Praça Central.',0],
 ['Vai ter sorvete grátis. 🍦','🍦 O cardápio ainda não foi publicado.',1],
 ['A festa foi cancelada.','A ata de hoje confirma a festa. O cancelamento era do ano passado.',2]]
function detect(){
 const [claim,proof,answer]=cases[caseNo]
 show('Confira o aviso','<p>O robô Eco publicou esta informação. O que as fontes mostram?</p><div class="note"><b>'+claim+'</b></div>'+go('🔍 Abrir registro da comissão','reveal(0)')+(mode?go('💬 Ler mensagem sem assinatura','reveal(1)'):'')+'<div id="evidence"></div><div class="row">'+['✓ Confere','⬡ Sem prova','△ Não confere'].map((s,i)=>btn(s,'judge('+i+')')).join('')+'</div>','Pista '+(caseNo+1)+' de '+(mode?mode+2:2))
}
function reveal(i){opened[i]=true;const t=i?'Alguém escreveu “É isso mesmo!” sem citar nenhuma fonte.':cases[caseNo][1];$('evidence').innerHTML='<p>'+t+'</p>';say(t)}
function judge(v){
 if(!opened[0])return message('Abra o registro da comissão para buscar uma pista.')
 if(v!==cases[caseNo][2])return message('O registro confirma, contradiz ou deixa a pergunta em aberto?')
 opened=[];caseNo++
 if(caseNo===mode+2)finish();else detect()
}
