// Conteúdo pedagógico original. IDs e ordem preservam o diário v1.
const missions = [
 {id:'pedido',name:'Casa de leitura',npc:'Tijolinho',role:'Construtor',lesson:'Explique a finalidade do pedido e confira o resultado.',reward:'Os livros já têm um lar.',practice:['Experimentar um prompt','/prompts/']},
 {id:'reciclagem',name:'Reciclagem',npc:'Verdi',role:'Inventor da coleta',lesson:'Exemplos variados ajudam a reconhecer objetos novos.',reward:'A coleta da festa está funcionando.',practice:['Explorar o laboratório','/laboratorio/#competencias']},
 {id:'fontes',name:'O mistério',npc:'Eco',role:'Mensageiro',lesson:'Falta de prova é diferente de uma contradição.',reward:'O aviso da festa foi corrigido.',practice:['Praticar checagem','/conferir/']}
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
