'use strict';
const material=(()=>{
  let lastFile,logo;
  async function build(){
    const names=entries();
    requireInput(names.every(s=>s.length<=100),'Use até 100 caracteres por nome.');
    const file=get('logo').files[0];
    get('remove').hidden=!file;
    if(file!==lastFile){
      let img;
      if(file){
        requireInput(['image/jpeg','image/png','image/webp'].includes(file.type)&&file.size<=10*1024*1024,'Use um logotipo JPG, PNG ou WebP de até 10 MB.');
        try{img=await loadPhoto(file);}catch{throw Error('Não consegui abrir o logotipo. Escolha outra imagem.');}
        if(get('logo').files[0]!==file)return [];
      }
      logo=img;lastFile=file;
    }
    return names;
  }
  function star(c,x,y,r,color){
    c.beginPath();
    for(let i=0;i<10;i++){
      const a=i*Math.PI/5-Math.PI/2,rr=i%2?r*.45:r;
      c.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr);
    }
    c.closePath();c.fillStyle=color;c.fill();
  }
  function draw(c,name){
    const theme=value('theme'),fun=theme==='fun',mono=theme==='ink';
    const ink=mono?'#171717':fun?'#233eab':'#142f51',accent=mono?'#494949':fun?'#007e73':'#ae7820';
    const palette=['#f39c24','#3153ce','#d74670','#109382'];
    const family=fun?'Arial':'Georgia, serif';
    const center=(str,y,size,width=1360,color=ink,font=family,weight=400)=>textLine(c,str,849,y,size,width,color,'center',font,weight);
    c.lineWidth=mono?4:10;c.strokeStyle=ink;c.strokeRect(43,43,1612,1114);
    c.lineWidth=3;c.strokeStyle=accent;c.strokeRect(64,64,1570,1072);
    for(let j=0;j<4;j++){
      c.save();c.translate(j%2?1698:0,j>=2?1200:0);c.scale(j%2?-1:1,j>=2?-1:1);
      if(fun){
        for(let k=0;k<14;k++){
          const x=102+(k*53)%265, y=106+(k*37)%118;
          star(c,x,y,8+k%4*3,palette[(k+j)%4]);
        }
      }else{
        for(let k=0;k<3;k++){
          c.beginPath();c.moveTo(78,222-32*k);c.lineTo(78,78);c.lineTo(222-32*k,78);
          c.strokeStyle=accent;c.lineWidth=4;c.stroke();
          c.translate(14,14);
        }
        star(c,116,116,20,accent);
      }
      c.restore();
    }
    if(logo){
      const ratio=Math.min(330/logo.naturalWidth,106/logo.naturalHeight);
      const w=logo.naturalWidth*ratio,h=logo.naturalHeight*ratio;
      c.drawImage(logo,849-w/2,142-h/2,w,h);
    }else{
      for(const radius of [47,38]){
        c.beginPath();c.arc(849,144,radius,0,Math.PI*2);c.strokeStyle=accent;c.lineWidth=3;c.stroke();
      }
      star(c,849,144,29,accent);
      for(const sign of [-1,1])line(c,849+sign*70,144,849+sign*180,144,accent,2);
    }
    center(value('school').toLocaleUpperCase('pt-BR'),241,28,985,ink,'Arial',600);
    center(value('title'),365,101,1390,ink,family,700);
    center('Conferimos este diploma a',455,36,1200,ink,'Arial');
    measure.font='bold 94px '+family;
    const nameSize=Math.min(94,94*1360/Math.max(1,measure.measureText(name).width));
    const lines=nameSize<58?wrapWords(name,'bold 61px '+family,1340):[name];
    if(lines.length>1&&lines.length<=3){
      lines.forEach((s,i)=>center(s,558+(i-(lines.length-1)/2)*60,56,1360,accent,family,700));
    }else center(name,578,Math.max(48,nameSize),1360,accent,family,700);
    line(c,253,644,1445,644,accent,2);
    let size=38,msg;
    do{
      msg=wrapWords(value('message'),size+'px Arial',1260);
      if(msg.length<=4)break;
      size-=2;
    }while(size>24);
    msg.forEach((s,i)=>center(s,764+(i-(msg.length-1)/2)*48,size,1260,ink,'Arial'));
    center(value('date'),924,31,1200,ink,'Arial');
    const signs=[value('sign'),value('second')].filter(Boolean);
    signs.forEach((s,i)=>{
      const x=signs.length===1?849:488+722*i;
      line(c,x-233,1030,x+233,1030,ink,2);
      textLine(c,s,x,1074,28,455,ink,'center','Arial',600);
    });
  }
  return {build,draw,landscape:true};
})();
