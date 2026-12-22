// O diário guarda exclusivamente IDs públicos de missões por dificuldade.
const didaProgress = (() => {
 const ids=Object.freeze(['pedido','reciclagem','fontes','contexto','privacidade','autoria']);
 const empty=()=>[[],[],[]];
 const valid=value=>Array.isArray(value)&&value.length===3&&value.every(Array.isArray);
 const clean=(value,legacy=false)=>valid(value)?value.map(list=>[...new Set(list.map(id=>legacy?(Number.isInteger(id)&&id>=0&&id<3?ids[id]:null):id).filter(id=>ids.includes(id)))]):empty();
 function read(storage){
  // Uma v2 válida (inclusive vazia após limpeza) tem precedência sobre o snapshot v1.
  const parse=key=>{try{return JSON.parse(storage.getItem(key)||'null')}catch(e){if(e instanceof SyntaxError)return null;throw e}};
  const v2=parse('dida-v2');
  return valid(v2)?clean(v2):clean(parse('dida-v1'),true);
 }
 function write(storage,state){storage.setItem('dida-v2',JSON.stringify(clean(state)))}
 return Object.freeze({ids,read,write,clean,empty,actOne:list=>ids.slice(0,3).every(id=>list.includes(id))});
})();
