// Conteúdo pedagógico original. Os três primeiros IDs preservam o diário v1.
const missions = [
 {id:'pedido',name:'Casa de leitura',npc:'Tijolinho',role:'Construtor',lesson:'Explique a finalidade do pedido e confira o resultado.',reward:'Os livros já têm um lar.',practice:['Experimentar um prompt','/prompts/']},
 {id:'reciclagem',name:'Reciclagem',npc:'Verdi',role:'Inventor da coleta',lesson:'Exemplos variados ajudam a reconhecer objetos novos.',reward:'A coleta da festa está funcionando.',practice:['Explorar o laboratório','/laboratorio/#competencias']},
 {id:'fontes',name:'O mistério',npc:'Eco',role:'Mensageiro',lesson:'Falta de prova é diferente de uma contradição.',reward:'O aviso da festa foi corrigido.',practice:['Praticar checagem','/conferir/']},
 {id:'contexto',name:'Estação da memória',npc:'Lumi',role:'Maquinista',lesson:'Uma IA pode perder instruções do contexto. Reenvie as restrições que ainda importam.',reward:'O trem de recados voltou a transportar as instruções certas.',practice:['Experimentar contexto','/laboratorio/#contexto']},
 {id:'privacidade',name:'Oficina do escudo',npc:'Nino',role:'Guardião dos dados',lesson:'Envie só as informações necessárias e substitua dados pessoais por exemplos fictícios.',reward:'O portal de recados agora protege as informações dos moradores.',practice:['Praticar com o Escudo','/ferramentas/escudo/']},
 {id:'autoria',name:'Jornal da festa',npc:'Íris',role:'Editora',lesson:'A pessoa revisa fatos, assume responsabilidade, e declara a ajuda de IA conforme as regras.',reward:'O jornal da cidade está pronto, revisado e transparente.',practice:['Preparar um recibo de transparência','/ferramentas/recibo/']}
];
const houseData={
 options:[['🟡 Amarela','🔵 Azul'],['3 janelas','1 janela'],['Sem jardim','🌳 Jardim'],['📚 Leitura','📦 Depósito'],['Escada','Rampa']],
 target:[1,0,1,0,1],
 hints:['Qual cor foi pedida?','Conte as janelas.','Onde vão crescer as flores?','Onde os leitores vão buscar os livros?','Como entrar usando uma cadeira de rodas?']
};
// Dados sintéticos: rigidez e brilho, ambos de 0 a 10. A classe alterna papel/metal.
const items=[['📦 Caixa',3,1],['🥫 Lata',9,9],['📄 Folha',1,1],['📎 Clipe',8,7],['📰 Jornal',2,2],['🥄 Colher',9,8],['📒 Caderno',4,2],['🔑 Chave',8,6],['✉️ Envelope',2,1],['🔩 Parafuso',9,7]];
const testSets=[[6,5],[6,5,8],[6,7,8,9]];
const cases=[
 ['A festa será de manhã. ☀️','🌙 O convite da comissão diz que a festa começa à noite.',2],
 ['A festa será na praça. ⛲','⛲ A reserva oficial confirma a Praça Central.',0],
 ['Vai ter sorvete grátis. 🍦','🍦 O cardápio ainda não foi publicado.',1],
 ['A festa foi cancelada.','A ata de hoje confirma a festa. O cancelamento era do ano passado.',2]
];

// 1-NN: a prediction uses only the labels the player supplied for training examples.
function nearestPrediction(train,index){
 const [,a,b]=items[index];
 const distances=train.map((_,j)=>(a-items[j][1])**2+(b-items[j][2])**2);
 const neighbor=distances.indexOf(Math.min(...distances));
 return {neighbor,label:train[neighbor],distance:Math.sqrt(distances[neighbor]),correct:train[neighbor]===index%2};
}

// A capacidade representa cartões de instrução, não uma janela de tokens real.
const contextStages=[
 {task:'Convite da Festa da Pergunta',goal:'O convite deve ser para sábado, na praça.',capacity:2,cards:[
  ['Evento: Festa da Pergunta','evento'],['Dia: sábado','dia'],['O mascote gosta de maçã',null],['Lugar: praça','lugar']
 ],required:['dia','lugar'],fallback:'O convite ficou incompleto: o robô não tem todas as instruções.'},
 {task:'Guia para a turma',goal:'Crie um convite para crianças, sábado, na praça, em até duas frases.',capacity:4,cards:[
  ['Público: crianças','publico'],['Dia: sábado','dia'],['Sugira músicas aleatórias',null],['Formato: até duas frases','formato'],['Lugar: praça','lugar'],['Use um texto enorme',null]
 ],required:['publico','dia','formato','lugar'],fallback:'Uma restrição essencial sumiu. Compare o resultado com o pedido.'},
 {task:'Aviso acessível',goal:'O convite é para crianças, sábado, na praça, em texto curto, sem divulgar nomes.',capacity:5,cards:[
  ['Público: crianças','publico'],['Dia: sábado','dia'],['Inclua nomes dos alunos',null],['Formato: texto curto','formato'],['Lugar: praça','lugar'],['Sem divulgar nomes','privacidade'],['A praça tem árvores',null]
 ],required:['publico','dia','formato','lugar','privacidade'],fallback:'A janela perdeu uma condição do pedido. Resuma ou repita o que importa.'}
];
// Dados inteiramente fictícios; true indica informação pertinente ao propósito da tarefa.
const privacyStages=[
 {task:'Peça uma ideia de brincadeira para a festa.',fields:[
  ['Tema: jogos cooperativos',true],['Nome de uma criança: [NOME FICTÍCIO]',false],['Duração: 15 minutos',true],['Endereço da criança: [ENDEREÇO FICTÍCIO]',false]
 ]},
 {task:'Crie uma atividade de matemática sobre o planejamento da festa.',fields:[
  ['Turma: 4º ano',true],['Telefones dos responsáveis: [TELEFONES FICTÍCIOS]',false],['Assunto: dividir 24 objetos em grupos',true],['Lista de notas com nomes: [DADOS FICTÍCIOS]',false],['Tempo: 20 minutos',true],['Foto de aluno: [IMAGEM NÃO INCLUÍDA]',false]
 ]},
 {task:'Peça uma sugestão de material acessível para uma atividade coletiva.',fields:[
  ['Objetivo: leitura com apoio visual',true],['Laudo individual: [DOCUMENTO FICTÍCIO]',false],['Público: turma do 5º ano',true],['Identificador de aluno: [CÓDIGO FICTÍCIO]',false],['Preferência coletiva: letras grandes e contraste',true],['Contato de familiares: [CONTATO FICTÍCIO]',false],['Formato: um cartaz A4',true]
 ]}
];
const editorialStages=[
 {source:'Ata da comissão: a festa será sábado, na praça. A programação ainda não foi publicada.',claims:[
  ['A festa será sábado.',true],['A festa será na praça.',true],['Terá sorvete grátis.',false]]},
 {source:'Ata atual: festa sábado na praça; haverá uma oficina de leitura. O cardápio não foi confirmado.',claims:[
  ['A festa será domingo.',false],['A festa será sábado na praça.',true],['Haverá oficina de leitura.',true],['O cardápio terá sorvete.',false]]},
 {source:'Registro atual: festa sábado às 16h, na praça; oficina de leitura; entrada gratuita. Registro antigo: domingo às 14h (desatualizado). Não há dados sobre o cardápio.',claims:[
  ['Sábado às 16h, na praça.',true],['Domingo às 14h.',false],['Oficina de leitura.',true],['Entrada gratuita.',true],['Sorvete garantido.',false],['O evento foi cancelado.',false]]}
];
function contextResult(stage,selected){
 const kept=selected.map(i=>stage.cards[i]?.[1]).filter(Boolean),missing=stage.required.filter(id=>!kept.includes(id));
 return {missing,complete:selected.length<=stage.capacity&&!missing.length,kept};
}
function selectionResult(fields,selected){
 const actual=new Set(selected),missing=[],extra=[];
 fields.forEach(([,needed],i)=>{if(needed&&!actual.has(i))missing.push(i);if(!needed&&actual.has(i))extra.push(i)});
 return {missing,extra,complete:!missing.length&&!extra.length};
}
