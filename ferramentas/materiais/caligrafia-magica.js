'use strict';
const material=(()=>{
  function font(size){return size+'px '+(value('font')==='script'?'Playwrite':'Arial');}
  async function build(){
    let list=entries();
    if(checked('upper'))list=list.map(s=>s.toLocaleUpperCase('pt-BR'));
    if(value('font')==='script'){
      try{await document.fonts.load('84px Playwrite','Ação');}
      catch{throw Error('A fonte cursiva não carregou. Tente novamente ou escolha bastão.');}
    }
    const requested=+value('size'), copies=number('copies',1,10,'O número de repetições');
    let size=requested,rowHeight,capacity;
    const pages=[];
    let page;
    function next(){page={rows:[],size,rowHeight};pages.push(page);}
    for(const text of list){
      size=requested;
      if(value('layout')==='each'){
        // Pequenos ajustes evitam uma página extra por causa de um sobrenome.
        measure.font=font(requested);
        const fit=Math.floor(1018*requested/measure.measureText(text).width);
        if(fit>=requested*.76)size=Math.min(requested,fit);
      }
      rowHeight=Math.round(size*1.72);
      capacity=Math.floor(1280/rowHeight);
      const lines=wrapWords(text,font(size),1020);
      const group=lines.length*(copies+1)+(checked('free')?1:0);
      if(!page||value('layout')==='each'||(group<=capacity&&page.rows.length+group>capacity))next();
      function add(str,style){
        if(page.rows.length===capacity)next();
        page.rows.push({str,style});
      }
      for(let j=0;j<=copies;j++)for(const str of lines){
        measure.font=font(size);
        requireInput(measure.measureText(str).width<=1040,'Uma palavra ficou longa demais. Escolha letra menor ou separe o texto com espaços.');
        add(str,j===0?'model':value('style'));
      }
      if(checked('free'))add('','free');
    }
    return pages;
  }

  // Afinamento de Zhang-Suen. Pontos seguem o eixo da letra em vez das duas bordas.
  function dots(str,size){
    const stamp=document.createElement('canvas');
    const w=stamp.width=1080,h=stamp.height=Math.ceil(size*1.85), base=Math.round(size*1.29);
    const brush=stamp.getContext('2d');
    brush.font=font(size);
    brush.fillText(str,23,base);
    const raw=brush.getImageData(0,0,w,h).data;
    const mask=new Uint8Array(w*h), active=[];
    for(let i=w+1;i<w*(h-1)-1;i++){
      if(raw[i*4+3]>=90){mask[i]=1;active.push(i);}
    }
    let changed;
    do{
      changed=false;
      for(let pass=0;pass<2;pass++){
        const remove=[];
        for(const i of active){
          if(!mask[i])continue;
          const a=mask[i-w],b=mask[i-w+1],d=mask[i+1],e=mask[i+w+1],
            f=mask[i+w],g=mask[i+w-1],j=mask[i-1],k=mask[i-w-1];
          const n=a+b+d+e+f+g+j+k;
          if(n<2||n>6)continue;
          const runs=(!a&&b)+(!b&&d)+(!d&&e)+(!e&&f)+(!f&&g)+(!g&&j)+(!j&&k)+(!k&&a);
          if(runs!==1)continue;
          if(pass?(a*d*j||a*f*j):(a*d*f||d*f*j))continue;
          remove.push(i);
        }
        if(remove.length)changed=true;
        for(const i of remove)mask[i]=0;
      }
    }while(changed);
    const gap=Math.max(5,Math.round(size*.093)),points=[];
    const taken=new Uint8Array(w*h);
    for(const i of active){
      if(!mask[i]||taken[i])continue;
      points.push([i%w,Math.floor(i/w)-base]);
      for(let y=-gap;y<=gap;y++)for(let x=-gap;x<=gap;x++)
        if(x*x+y*y<gap*gap)taken[i+y*w+x]=1;
    }
    return points;
  }

  function draw(c,{rows,size,rowHeight},index){
    heading(c,'CALIGRAFIA  /  '+(index+1),'Observe o modelo, cubra as letras e pratique a escrita.');
    c.font=font(size);
    const middle=c.measureText('x').actualBoundingBoxAscent;
    const high=c.measureText('H').actualBoundingBoxAscent;
    const patterns=new Map();
    rows.forEach(({str,style},i)=>{
      const y=342+i*rowHeight+Math.round(size*1.24);
      if(checked('guides')){
        line(c,66,y-high,1134,y-high,'#bdc6cf',1.3);
        c.setLineDash([7,8]);
        line(c,66,y-middle,1134,y-middle,'#aab6c2',1.2);
        c.setLineDash([]);
        line(c,66,y,1134,y,'#81909f',1.5);
      }
      c.font=font(size);
      if(style==='dots'){
        if(!patterns.has(str))patterns.set(str,dots(str,size));
        c.beginPath();c.fillStyle='#626e7d';
        const radius=size*.022;
        for(const [dx,dy] of patterns.get(str)){
          c.moveTo(60+dx+radius,y+dy);
          c.arc(60+dx,y+dy,radius,0,Math.PI*2);
        }
        c.fill();
      }else if(style==='outline'){
        c.strokeStyle='#536173';c.lineWidth=1.1;c.strokeText(str,83,y);
      }else{
        c.fillStyle=style==='model'?'#162139':'#b2bac2';
        c.fillText(str,83,y);
      }
    });
  }
  return {build,draw};
})();
