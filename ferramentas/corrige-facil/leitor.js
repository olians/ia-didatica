
'use strict';
const $=id=>document.getElementById(id), letters='ABCDE', paper=$('paper'), photo=$('photo');
const ctx=paper.getContext('2d'), pc=photo.getContext('2d',{willReadFrequently:true});
let key=[],answers=[],records=[],n,total,title,demo=false,backup,source,points=[],adjusting=false,version=0;
const fmt=x=>x.toFixed(2).replace('.',',');
function config(){
 n=+$('qty').value; total=+$('valueField').value; title=$('titleField').value.trim()||'Avaliação';
 const valid=$('qty').checkValidity()&&n>=1&&$('valueField').checkValidity()&&total>0;
 $('start').disabled=!valid||Array.from({length:valid?n:0},(_,i)=>key[i]).includes(undefined);
 $('print').disabled=!valid; $('paper').hidden=!valid;
 if(!valid){$('progress').textContent='Revise os valores';return}
 $('progress').textContent=key.slice(0,n).filter(Boolean).length+' de '+n;
 draw();
}
function setup(){
 config(); $('keyRows').textContent='';
 if($('print').disabled)return;
 for(let i=0;i<n;i++){
 const row=document.createElement('div');row.className='line';row.innerHTML='<strong>'+(i+1)+'</strong>';
 for(const a of letters){
 const b=document.createElement('button');b.className='bubble';b.textContent=a;b.setAttribute('aria-label','Questão '+(i+1)+', '+a);
 b.setAttribute('aria-pressed',key[i]===a);
 b.onclick=()=>{key[i]=a;for(const el of row.querySelectorAll('button'))el.setAttribute('aria-pressed',el===b);config()};
 row.append(b)}
 $('keyRows').append(row)}
}
const corners=[[60,60],[940,60],[940,1340],[60,1340]];
const pos=(i,j)=>[245+135*j,365+i*47];
// A 16-bit print identifier helps reject foreign or upside-down cards.
function signature(value=total){
 let h=417;
 for(const c of title+'|'+n+'|'+value)h=(h*31+c.charCodeAt(0))&65535;
 return '101'+h.toString(2).padStart(16,'0')+'00';
}
function draw(marks=[]){
 const c=ctx;c.fillStyle='white';c.fillRect(0,0,1000,1400);c.fillStyle='black';
 for(const [x,y] of corners)c.fillRect(x-25,y-25,50,50);
 function text(s,x,y,size,bold=false,w=850){c.font=(bold?'bold ':'')+size+'px Arial';c.fillText(s,x,y,w)}
 text('IA DIDÁTICA    /    CORRIGE FÁCIL',120,70,24,true);
 text(n+' questões   •   '+fmt(total)+' pts',650,70,21,false,250);
 text(title,85,145,38,true,830);text('Nome ou número: __________________    Turma: ________',85,208,29);
 text('Pinte todo o círculo com caneta preta ou azul escura. Marque só uma opção.',85,260,23);
 for(let j=0;j<5;j++)text(letters[j],pos(0,j)[0]-10,320,27,true);
 c.lineWidth=2;c.strokeStyle='#222';
 for(let i=0;i<n;i++){
 text(String(i+1).padStart(2,'0'),103,pos(i,0)[1]+8,24,true);
 for(let j=0;j<5;j++){
 let [x,y]=pos(i,j);c.beginPath();c.arc(x,y,16,0,Math.PI*2);c.stroke();
 if(marks[i]?.includes(letters[j]))c.fill();
 }}
 [...signature()].forEach((v,i)=>{if(v==='1')c.fillRect(190+30*i,1328,20,24)});
}
function printCard(){draw();$('printable').src=paper.toDataURL();$('printable').decode().then(()=>{
 window.iaEvent?.('print_requested');window.print();
}).catch(()=>alert('Não foi possível preparar o cartão. Tente novamente em outro navegador.'))}
$('print').onclick=$('reprint').onclick=printCard;
for(const id of ['qty','valueField'])$(id).oninput=setup;
$('titleField').oninput=config;
setup();
// Map the printed rectangle to a perspective quadrilateral.
function project([[x0,y0],[x1,y1],[x2,y2],[x3,y3]]){
 const a=x1-x2,b=x3-x2,c=x0-x1+x2-x3,d=y1-y2,e=y3-y2,f=y0-y1+y2-y3;
 const det=a*e-b*d,g=(c*e-b*f)/det,h=(a*f-c*d)/det;
 return (x,y)=>{
 const u=(x-60)/880,v=(y-60)/1280,z=1+g*u+h*v;
 return [(x0+((1+g)*x1-x0)*u+((1+h)*x3-x0)*v)/z,(y0+((1+g)*y1-y0)*u+((1+h)*y3-y0)*v)/z];
 };
}
let otherCode='',centers=[];
function problem(){
 const possible=[];
 if(otherCode)for(let i=1;i<=200;i++)if(signature(i)===otherCode)possible.push(i);
 const hint=possible.length===1?' Confira se o valor impresso é '+fmt(possible[0])+' pontos.':'';
 $('message').textContent=(otherCode?'O código lido difere da configuração.':'Não consegui validar o código na base do cartão.')+
 ' Configuração atual • '+title+' • '+n+' questões • '+fmt(total)+' pontos.'+hint+
 ' Confira o nome, a quantidade e o valor na folha. Se estiverem certos, ajuste os quatro cantos ou fotografe novamente.'+
 (records.length?' Exporte os resultados antes de mudar de prova.':'');
 $('retry').hidden=demo||records.length>0;
 $('retryTitle').value=title;$('retryPoints').value=total;
}
$('again').onclick=()=>{
 if(!source||records.length||demo)return;
 const name=$('retryTitle').value.trim(),value=$('retryPoints');
 if(!name||!value.checkValidity()){ $('message').textContent='Preencha o título e um valor positivo com até duas casas decimais.';return }
 title=name;total=+value.value;
 $('titleField').value=title;$('valueField').value=total;
 $('exam').textContent=title+' • '+n+' questões • '+fmt(total)+' pontos';
 persist();clearEntry();analyze();
};
function analyze(){
 otherCode='';centers=[]; $('retry').hidden=true;
 const {width:w,height:h,data}=source;
 const gray=new Uint8Array(w*h),seen=new Uint8Array(w*h),queue=new Int32Array(w*h);
 for(let i=0;i<w*h;i++)gray[i]=(data[4*i]+2*data[4*i+1]+data[4*i+2])/4;
 source.gray=gray;
 const candidates=[];
 // Locate solid, approximately square components at several exposures.
 for(const cutoff of [85,135,180]){
 seen.fill(0);
 for(let i=0;i<w*h;i++){
 if(seen[i]||gray[i]>=cutoff)continue;
 let k=0,end=1,l=w,r=0,t=h,b=0,sx=0,sy=0;queue[0]=i;seen[i]=1;
 while(k<end){
 const p=queue[k++],x=p%w,y=(p/w)|0;
 sx+=x;sy+=y;l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);
 for(const q of [p-1,p+1,p-w,p+w])if(!seen[q]&&gray[q]<cutoff){seen[q]=1;queue[end++]=q}
 }
 const dx=r-l+1,dy=b-t+1;
 if(dx>w*.018&&dx<w*.105&&dy/h>.013&&dy/h<.082&&dx/dy>.64&&dx/dy<1.56&&end>dx*dy*.60)
 candidates.push([sx/end,sy/end,end]);
 }
 centers=candidates;
 const pts=corners.map(([x,y])=>candidates.filter(([u,v])=>(x<500?u<w*.4:u>w*.6)&&(y<700?v<h*.33:v>h*.67)).sort((a,b)=>b[2]-a[2])[0]);
 if(pts.every(Boolean)&&read(pts))return;
 }
 align();problem();
}
function paint(){
 pc.putImageData(source,0,0);
 pc.lineWidth=photo.width/230;pc.strokeStyle='#198cff';
 for(const [x,y] of points){pc.beginPath();pc.arc(x,y,photo.width*.033,0,7);pc.stroke()}
}
function align(){
 clearEntry();adjusting=true;points=[];paint();
 $('message').textContent='Toque no centro dos quadrados pretos, começando no alto à esquerda e seguindo em sentido horário.';
 $('guide').textContent='1 de 4 • Superior esquerdo';
}
function read(pts){
 const xy=project(pts),{gray,width:w,height:h}=source;
 function mean(x,y,r){
 let sum=0,count=0;
 for(let a=-r;a<=r;a+=2)for(let b=-r;b<=r;b+=2){
 if(a*a+b*b>r*r)continue;
 let [u,v]=xy(x+a,y+b);u=Math.round(u);v=Math.round(v);
 if(!(u>=0&&u<w&&v>=0&&v<h))return NaN;
 sum+=gray[v*w+u];count++;
 }
 return sum/count;
 }
 const code=Array.from({length:21},(_,i)=>{
 const x=200+30*i,white=mean(x,1309,6),dark=mean(x,1340,6);
 return white>75&&dark<white*.59?'1':white>75&&dark>white*.8?'0':'?';
 }).join('');
 if(code!==signature()){
 if(/^101[01]{16}00$/.test(code))otherCode=code;
 return false;
 }
 $('retry').hidden=true;
 const picks=[],status=[];
 for(let i=0;i<n;i++){
 let hits='',weak=false;
 for(let j=0;j<5;j++){
 const [x,y]=pos(i,j),white=(mean(x-34,y,7)+mean(x+34,y,7))/2;
 // Require both an overall mark and a dark center to exclude an offset outline.
 const center=1-mean(x,y,5)/white;
 const darkness=1-mean(x,y,10)/white;
 if(!Number.isFinite(darkness)||white<85) return false;
 if(darkness>.5||(darkness>.30&&center>.30))hits+=letters[j];else if(darkness>.14)weak=true;
 }
 picks.push(!weak&&hits.length===1?hits:'?');
 status.push(weak?'Marca fraca':hits.length>1?'Dupla '+hits:hits.length?'':'Em branco?');
 }
 points=pts;adjusting=false;paint();
 for(let i=0;i<n;i++)if(picks[i]!=='?'){
 const [x,y]=xy(...pos(i,letters.indexOf(picks[i])));
 pc.beginPath();pc.arc(x,y,w*.021,0,7);pc.stroke();
 }
 $('guide').textContent='Os anéis azuis indicam as alternativas lidas. Confira o alinhamento.';
 $('message').textContent='Leitura preliminar • '+picks.filter(x=>x==='?').length+' de '+n+' para resolver.';
 entry(picks,status);return true;
}
photo.onclick=event=>{
 if(!adjusting)return;
 const rect=photo.getBoundingClientRect();
 const x=(event.clientX-rect.left)*photo.width/rect.width,y=(event.clientY-rect.top)*photo.height/rect.height;
 const distance=p=>Math.hypot(p[0]-x,p[1]-y);
 const nearest=centers.filter(p=>distance(p)<photo.width*.04).sort((a,b)=>distance(a)-distance(b))[0];
 points.push(nearest||[x,y]);paint();
 if(points.length===4){
 if(!read(points)){align();problem()}
 }else $('guide').textContent=(points.length+1)+' de 4 • '+['','Superior direito','Inferior direito','Inferior esquerdo'][points.length];
};
$('align').onclick=align;
function clearEntry(){
 answers=[];$('entry').hidden=true;$('empty').hidden=false;$('checked').checked=false;$('review').textContent='';$('save').disabled=true;
}
function reset(){
 version++;centers=[];otherCode="";$("retry").hidden=true;clearEntry();source=null;adjusting=false;photo.hidden=$('align').hidden=true;
 photo.width=1;$('message').textContent=$('guide').textContent=$('student').value='';
}
function loadImage(img){
 const scale=Math.min(1,1600/Math.max(img.width,img.height));
 photo.width=img.width*scale;photo.height=img.height*scale;
 pc.fillStyle='#fff';pc.fillRect(0,0,photo.width,photo.height);pc.drawImage(img,0,0,photo.width,photo.height);
 source=pc.getImageData(0,0,photo.width,photo.height);
 photo.hidden=$('align').hidden=false;analyze();
}
for(const [button,input] of [['camera','cam'],['choose','upload']]){
 $(button).onclick=()=>$(input).click();
 $(input).onchange=async e=>{
 const file=e.target.files[0];if(!file)return;e.target.value='';
 if(file.size>30*1024*1024 || (file.type && !file.type.startsWith('image/'))){
   $('message').textContent='Use uma imagem de até 30 MB. Se necessário, reduza a resolução da câmera.';
   window.iaEvent?.('image_error');return;
 }
 reset();const stamp=version,url=URL.createObjectURL(file);
 try{
 const img=new Image();img.src=url;await img.decode();if(stamp===version)loadImage(img);
 }catch{if(stamp===version){window.iaEvent?.('image_error');$('message').textContent='Não consegui abrir a imagem. Tente JPG ou PNG.'}}
 finally{URL.revokeObjectURL(url)}
 };
}
$('manual').onclick=()=>{reset();entry(Array(n).fill('?'),[])};
// Sample the original image along the printed row, including perspective.
function strip(i){
 const map=project(points), canvas=document.createElement('canvas');
 canvas.width=660;canvas.height=44;canvas.className='strip';
 canvas.setAttribute('aria-label','Marcas da questão '+(i+1)+' de A até E');
 const c=canvas.getContext('2d'), pixels=c.createImageData(660,44);
 for(let y=0;y<44;y++)for(let x=0;x<660;x++){
   const [u,v]=map(185+x,pos(i,0)[1]+y-22);
   const k=(Math.round(v)*source.width+Math.round(u))*4;
   pixels.data.set(source.data.subarray(k,k+4),(y*660+x)*4);
 }
 c.putImageData(pixels,0,0);
 return canvas;
}
let lastDoubt=-1;
$('doubt').onclick=()=>{
 for(let step=1;step<=n;step++){
   const i=(lastDoubt+step)%n;
   if(answers[i]!=='?')continue;
   lastDoubt=i;
   const row=$('review').children[i];
   row.querySelector('select').focus({preventScroll:true});
   row.scrollIntoView({block:'center'});break;
 }
};
$('seeCard').onclick=()=>{
 const canvas=$('magnified');
 canvas.width=photo.width;canvas.height=photo.height;
 canvas.getContext('2d').drawImage(photo,0,0);
 $('cardView').showModal();
};
$('cardView').onclose=()=>{$('magnified').width=1};
function entry(picks,status){
 lastDoubt=-1;$('seeCard').hidden=!source;
 clearEntry();answers=picks;$('entry').hidden=false;$('empty').hidden=true;
 picks.forEach((a,i)=>{
 const row=document.createElement('div');row.className='line';
 row.innerHTML='<strong>'+(i+1)+'</strong><select aria-label="Questão '+(i+1)+'"></select><small>Gabarito '+key[i]+'</small><span class="badge"></span>';
 const sel=row.querySelector('select');
 for(const value of ['?',...letters,'-','*'])sel.add(new Option(({'?':status[i]||'Escolher','-':'Branco','*':'Dupla'})[value]||value,value));
 sel.value=a;sel.onchange=()=>{answers[i]=sel.value;$('checked').checked=false;update()};
 if(source && a==='?')row.append(strip(i));
 $('review').append(row);
 });
 update();
}
function grade(a){
 const correct=a.reduce((s,x,i)=>s+Number(key[i]===x),0);
 return {correct,score:Math.round((total*100)*correct/n+1e-8)/100};
}
function update(){
 const missing=answers.filter(a=>a==='?').length;
 $('doubt').hidden=!missing||!source; $('reviewTools').hidden=!source;
 $('review').querySelectorAll('span').forEach((el,i)=>{
 const a=answers[i];el.textContent=a==='?'?'Revisar':a===key[i]?'Acerto':'Zero';el.className='badge'+(a===key[i]?'':' warn');
 });
 const g=grade(answers);
 $('score').textContent=missing?missing+' pendente(s)':g.correct+'/'+n+' acertos • Nota '+fmt(g.score);
 $('save').disabled=!!missing||!$('checked').checked||!$('student').value.trim()||answers.length!==n;
}
$('student').oninput=$('checked').onchange=update;
const sessionKey='ia-correcao';
function persist(){
 if(demo)return;
 try{
  if(!$('sharedMode').checked && $('remember').checked){
   sessionStorage.setItem(sessionKey,JSON.stringify({title,n,total,key:key.slice(0,n),records:records.map(({id,a})=>({id,a}))}));
   $('memoryNote').textContent='Cópia nesta aba com gabarito, identificação e respostas registradas. Sem fotos. Desmarque para apagar.';
  }else{
   sessionStorage.removeItem(sessionKey);
   $('memoryNote').textContent=$('sharedMode').checked ? 'Modo compartilhado. Sem cópia para recuperação. Baixe o CSV e use “Encerrar e limpar” ao terminar.' : 'Opção para uso pessoal. Prefira códigos e exporte antes de sair.';
  }
 }catch{
   $('remember').checked=false;
   $('memoryNote').textContent='Não foi possível atualizar a cópia. Exporte o CSV e limpe os dados do site ao terminar.';
 }
}
$('remember').onchange=persist;
function report(){
 persist();
 $('results').textContent='';$('csv').disabled=!records.length;
 $('followResult').hidden=!records.length;
 $('summary').textContent=records.length?records.length+' cartão(ões) • Média '+fmt(records.reduce((s,r)=>s+r.score,0)/records.length):'Nenhum cartão registrado.';
 records.forEach((r,i)=>{
 const tr=$('results').insertRow();
 for(const v of [r.id,r.correct,n-r.correct,fmt(r.score),r.a.join(' ')])tr.insertCell().textContent=v;
 const remove=document.createElement('button');remove.textContent='Excluir';remove.onclick=()=>{if(confirm('Excluir o registro de '+r.id+'?')){records.splice(i,1);report()}};
 tr.insertCell().append(remove);
 });
 $('stats').textContent=records.length?'Acertos por questão • '+key.slice(0,n).map((a,i)=>'Q'+(i+1)+' '+Math.round(100*records.filter(r=>r.a[i]===a).length/records.length)+'%').join(' · '):'';
}
$('save').onclick=()=>{
 const id=$('student').value.trim();
 if(records.some(r=>r.id.toUpperCase()===id.toUpperCase()))return alert('Aluno já registrado. Verifique o aluno.');
 if(!demo)window.iaEvent?.('correction_saved');
 records.push({id,a:answers.slice(),...grade(answers)});report();reset();$('message').textContent='Registro salvo nesta sessão. Próximo cartão!';$('work').scrollIntoView();
};
$('csv').onclick=()=>{
 const rows=[['Avaliação','Aluno','Acertos','Erros','Nota','Total',...Array.from({length:n},(_,i)=>'Q'+(i+1))],...records.map(r=>[title,r.id,r.correct,n-r.correct,fmt(r.score),fmt(total),...r.a])];
 const quote=v=>'"'+String(v).replace(/^[\s]*[=+@-]/,m=>"'"+m).replace(/"/g,'""')+'"';
 const url=URL.createObjectURL(new Blob(['\ufeff'+rows.map(r=>r.map(quote).join(';')).join('\r\n')],{type:'text/csv;charset=utf-8'}));
 const link=document.createElement('a');link.href=url;link.download='corrige-facil.csv';link.click();if(!demo)window.iaEvent?.("csv_download");setTimeout(()=>URL.revokeObjectURL(url),5000);
};
function begin(restoring=false){
 if(!demo&&!restoring&&!$('recovery').hidden&&!confirm('Uma nova avaliação apaga a cópia anterior desta aba. Continuar?'))return;
 if(!demo)$('recovery').hidden=true;
 $('rememberBox').hidden=$('memoryNote').hidden=demo;
 if(restoring)$('sharedMode').checked=false;
 $('remember').disabled=$('sharedMode').checked;
 $('endSession').hidden=demo;
 $('remember').checked=restoring;
 reset();records=[];report();$('work').hidden=false;$('setup').hidden=true;
 $('exam').textContent=(demo?'DEMONSTRAÇÃO • ':'')+title+' • '+n+' questões • '+fmt(total)+' pontos';
 $('work').scrollIntoView();
}
$('start').onclick=()=>{
 begin();
 if(!$('work').hidden)window.iaEvent?.('exam_start');
};
$('watchTutorial').addEventListener('click',()=>window.iaEvent?.('tutorial_click'));
$('sharedMode').onchange=()=>{ $('resume').disabled=$('sharedMode').checked; };
$('endSession').onclick=()=>{
 if(demo || !confirm('Apagar esta avaliação, o gabarito e os resultados desta aba? Exporte o CSV antes de confirmar. Arquivos baixados continuarão no aparelho.'))return;
 try { sessionStorage.removeItem(sessionKey); }
 catch { alert('Não foi possível confirmar a remoção da cópia. Limpe os dados do site antes de sair.'); }
 records=[];key=[];backup=null;reset();
 $('results').textContent='';
 $('titleField').value=$('retryTitle').value='';
 $('magnified').width=paper.width=1;
 location.replace('/ferramentas/corrige-facil/');
};
try{
 const stored=JSON.parse(sessionStorage.getItem(sessionKey));
 if(stored){
  $('recovery').hidden=false;
  $('discard').onclick=()=>{
    if(confirm('Apagar a cópia desta aba?')){sessionStorage.removeItem(sessionKey);$('recovery').hidden=true}
  };
  $('resume').onclick=()=>{
    if(typeof stored.title!=='string'||stored.title.length>42||typeof stored.total!=='number'||!Number.isInteger(stored.n)||stored.n<1||stored.n>20||!(stored.total>0&&stored.total<=10000)||
      !Array.isArray(stored.key)||stored.key.length!==stored.n||!stored.key.every(x=>/^[A-E]$/.test(x))||
      !Array.isArray(stored.records)||!stored.records.every(r=>r&&typeof r.id==='string'&&r.id.length<=40&&Array.isArray(r.a)&&r.a.length===stored.n&&r.a.every(x=>/^[A-E*-]$/.test(x)))){
      alert('Cópia inválida.');return;
    }
    $('qty').value=stored.n;$('titleField').value=stored.title;$('valueField').value=stored.total;
    key=stored.key;setup();if($('start').disabled)return;
    begin(true);records=stored.records.map(({id,a})=>({id,a,...grade(a)}));report();
    $('message').textContent='Avaliação recuperada. Confira os resultados da turma.';
  };
 }
}catch{}
$('sample').onclick=()=>{
 window.iaEvent?.('demo_start');
 backup=key;demo=true;key=[...'ABCDEABCDE'];n=10;total=10;title='Exemplo • Ciências';begin();
 draw([... 'ABCDAABC','DE','']);loadImage(paper);$('student').value='Teste 01';update();
};
$('back').onclick=()=>{
 if((records.length||answers.length)&&!confirm('Voltar apaga a leitura e os resultados desta sessão. Já exportou o que precisa?'))return;
 if(demo)key=backup; $('remember').checked=false;reset();records=[];report();demo=false;$('work').hidden=true;$('setup').hidden=false;setup();window.scrollTo(0,0);
};
window.addEventListener('beforeunload',e=>{if(records.length){e.preventDefault();e.returnValue=''}});

// Carrega o player somente a pedido do visitante. A foto e o gabarito ficam intactos.
(() => {
 const link = document.getElementById('watchTutorial');
 const dialog = document.getElementById('tutorial');
 const slot = document.getElementById('videoSlot');
 if (!link || !dialog || !dialog.showModal) return;
 link.setAttribute('aria-haspopup', 'dialog');
 link.addEventListener('click', event => {
   if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
   event.preventDefault();
   const player = document.createElement('iframe');
   player.title = 'Como corrigir provas pelo celular com o Corrige Fácil';
   player.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
   player.allowFullscreen = true;
   player.referrerPolicy = 'strict-origin-when-cross-origin';
   player.src = 'https://www.youtube-nocookie.com/embed/eRkh47Qz6Xc?autoplay=1&playsinline=1&rel=0';
   dialog.showModal();
   slot.textContent='';slot.append(player);
 });
 document.getElementById('closeTutorial').addEventListener('click', () => dialog.close());
 dialog.addEventListener('click', event => {
   if (event.target !== dialog) return;
   const rect = dialog.getBoundingClientRect();
   if (event.clientX < rect.left || event.clientX > rect.right ||
       event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
 });
 dialog.addEventListener('close', () => {
   slot.textContent='';
   link.focus({preventScroll:true});
 });
})();
