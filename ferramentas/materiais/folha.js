'use strict';
// Coordenadas em uma folha de 1200 × 1698, com renderização em resolução maior.
const value=id=>get(id).value.trim().normalize('NFC');
const checked=id=>get(id).checked;
function requireInput(test,message){if(!test) throw new Error(message);}
function number(id,min,max,label){
  const n=Number(value(id));
  requireInput(Number.isInteger(n)&&n>=min&&n<=max,label+' deve ser um número inteiro entre '+min+' e '+max+'.');
  return n;
}
function entries(){
  const list=value('entries').split(/\r?\n/).map(s=>s.trim().replace(/\s+/g,' ')).filter(Boolean);
  requireInput(list.length,'Preencha pelo menos uma linha para começar.');
  requireInput(list.length<=100,'Divida a lista em grupos de até 100 entradas.');
  return list;
}
function textLine(c,str,x,y,size,width,color='#15213b',align='left',font='Arial',weight=400){
  c.save();
  c.font=weight+' '+size+'px '+font;
  c.textAlign=align;
  c.fillStyle=color;
  c.fillText(str,x,y,width);
  c.restore();
}
function line(c,x,y,x2,y2,color='#8391a4',width=2){
  c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.lineWidth=width;c.strokeStyle=color;c.stroke();
}
function heading(c,tag,subtitle){
  textLine(c,value('school')||'Escola: __________________________________',66,75,24,790);
  textLine(c,tag,1134,75,21,260,'#344561','right','Arial',700);
  line(c,66,102,1134,102,'#15213b',3);
  textLine(c,value('title'),66,174,54,1068,'#15213b','left','Arial',700);
  textLine(c,'Nome: ____________________________________   Turma: _______   Data: ___/___/____',66,235,26,1068);
  textLine(c,subtitle,66,302,26,1068);
}
const measure=document.createElement('canvas').getContext('2d');
function wrapWords(str,font,width){
  measure.font=font;
  const result=[];
  let current='';
  for(const word of str.trim().split(/\s+/)){
    const next=current?current+' '+word:word;
    if(current&&measure.measureText(next).width>width){result.push(current);current=word;}
    else current=next;
  }
  if(current) result.push(current);
  return result;
}
(() => {
  const canvas=get('preview'), answer=get('answer'), pdf=get('pdf'), key=get('key');
  const buttons=[pdf,key,get('prev'),get('next'),answer].filter(Boolean);
  let pages=[],page=0,answers=false,version=0,timer,saving=false;
  function status(msg,error=false){
    statusText(msg);
    get('status').classList.toggle('error',error);
  }
  function lock(){for(const b of buttons)b.disabled=true;}
  function render(target,index,solution){
    const wide=material.landscape;
    target.width=(wide?1698:1200)*1.5;
    target.height=(wide?1200:1698)*1.5;
    const c=target.getContext('2d');
    c.scale(1.5,1.5);
    c.fillStyle='white';c.fillRect(0,0,1700,1700);
    material.draw(c,pages[index],index,solution);
  }
  function show(){
    render(canvas,page,answers);
    canvas.hidden=false;
    get('count').textContent=(page+1)+' de '+pages.length;
    get('prev').disabled=page===0;
    get('next').disabled=page===pages.length-1;
    if(answer){
      answer.disabled=key.disabled=false;
      answer.textContent=answers?'Ver atividade':'Ver gabarito';
      answer.setAttribute('aria-pressed',String(answers));
    }
    pdf.disabled=false;
    pdf.textContent=(key?'Baixar atividades':'Baixar PDF')+' ('+pages.length+')';
    status(material.note || (pages.length===1?'1 página A4':pages.length+' páginas A4 em um único PDF.'));
  }
  async function update(id){
    try{
      requireInput(value('title'),'Preencha o título.');
      const next=await material.build();
      if(id!==version)return;
      requireInput(next.length>0 && next.length<=100,'Reduza a lista ou as repetições para gerar até 100 páginas de cada vez.');
      pages=next;
      page=Math.min(page,pages.length-1);
      show();
    }catch(e){
      if(id!==version)return;
      lock();canvas.hidden=true;
      get('count').textContent='—';
      status(e.message||'Revise os campos e tente novamente.',true);
    }
  }
  function refresh(){
    if(saving)return;
    lock();clearTimeout(timer);
    const id=++version;
    status('Preparando a prévia…');
    timer=setTimeout(()=>update(id),160);
  }
  get('fields').oninput=refresh;
  get('fields').onsubmit=e=>e.preventDefault();
  get('reset').onclick=()=>{
    get('fields').reset();page=0;answers=false;material.reset?.();refresh();
  };
  get('prev').onclick=()=>{page--;show();};
  get('next').onclick=()=>{page++;show();};
  if(answer){
    answer.onclick=()=>{answers=!answers;show();};
    get('shuffle').onclick=()=>{material.shuffle();refresh();};
  }
  if(get('remove'))get('remove').onclick=()=>{get('logo').value='';refresh();};
  async function save(solution){
    if(saving)return;
    saving=true;lock();get('inputs').disabled=true;
    const temp=document.createElement('canvas'), images=[];
    try{
      for(let i=0;i<pages.length;i++){
        status('Preparando página '+(i+1)+' de '+pages.length+'…');
        render(temp,i,solution);
        // Evita esperar pelo tempo ocioso do navegador a cada página.
        const uri=temp.toDataURL('image/jpeg',.9);
        if(!uri.startsWith('data:image/jpeg;base64,'))throw Error();
        const data=uri.slice(uri.indexOf(',')+1);
        let bytes;
        if(Uint8Array.fromBase64)bytes=Uint8Array.fromBase64(data);
        else{
          const binary=atob(data);
          bytes=new Uint8Array(binary.length);
          for(let j=0;j<binary.length;j++)bytes[j]=binary.charCodeAt(j);
        }
        const blob=new Blob([bytes],{type:'image/jpeg'});
        await new Promise(resolve=>setTimeout(resolve,0));
        images.push({width:temp.width,height:temp.height,blob});
      }
      download(makePDF(images),document.querySelector('main').id+(solution?'-gabaritos':'')+'.pdf');
      status('PDF pronto. Confira seus downloads.');
    }catch{
      window.iaEvent?.('pdf_error');
      status('Falha ao gerar o PDF. Experimente uma lista menor.',true);
    }finally{
      temp.width=temp.height=0;
      saving=false;get('inputs').disabled=false;
      const msg=get('status').textContent, error=get('status').classList.contains('error');
      show();status(msg,error);
    }
  }
  pdf.onclick=()=>save(false);
  if(key)key.onclick=()=>save(true);
  refresh();
})();
