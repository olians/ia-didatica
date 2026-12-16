'use strict';
const material=(()=>{
  let seed=Math.random()*4294967296>>>0, previous='', cache;
  function shuffle(){seed=(seed+135751)>>>0;}
  function generate(words,n,level,index){
    let state=(seed+index*15485863)>>>0;
    const random=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);
    const directions=[[1,0],[0,1]];
    if(level!=='easy')directions.push([1,1],[-1,1]);
    if(level==='hard')directions.push(...directions.map(([x,y])=>[-x,-y]));
    const sorted=[...words].sort((a,b)=>b.length-a.length);
    const candidates=new Map();
    for(const word of sorted){
      if(candidates.has(word.length))continue;
      const list=[];
      for(const [dx,dy] of directions){
        for(let y=0;y<n;y++)for(let x=0;x<n;x++){
          const endX=x+dx*(word.length-1),endY=y+dy*(word.length-1);
          if(endX>=0&&endX<n&&endY>=0&&endY<n)list.push([x+y*n,dx+dy*n]);
        }
      }
      candidates.set(word.length,list);
    }
    for(let attempt=0;attempt<18;attempt++){
      const grid=Array(n*n).fill('');
      let success=true;
      for(const word of sorted){
        let best=-1,choice;
        for(const [start,step] of candidates.get(word.length)){
          let score=0;
          for(let j=0;j<word.length;j++){
            const char=grid[start+step*j];
            if(char&&char!==word[j]){score=-1;break;}
            if(char)score++;
          }
          if(score<0)continue;
          score=score*(attempt%2 ? 1 : .45)+random();
          if(score>best){best=score;choice=[start,step];}
        }
        if(!choice){success=false;break;}
        for(let j=0;j<word.length;j++)grid[choice[0]+choice[1]*j]=word[j];
      }
      if(!success)continue;
      for(let i=0;i<grid.length;i++)if(!grid[i])grid[i]=String.fromCharCode(65+Math.floor(random()*26));
      // Inclui no gabarito também as ocorrências formadas pelas letras de preenchimento.
      const paths=[];
      for(const word of words){
        for(const [start,step] of candidates.get(word.length)){
          let j=0;
          while(j<word.length&&grid[start+step*j]===word[j])j++;
          if(j===word.length)paths.push([start,start+step*(j-1)]);
        }
      }
      return {grid,paths,n,level};
    }
    throw Error('Não couberam todas as palavras. Aumente a grade ou reduza a lista.');
  }
  function build(){
    const n=number('size',8,22,'O lado da grade'), count=number('copies',1,30,'O número de versões');
    const labels=value('entries').split(/[,;\n]+/).map(w=>w.trim().toLocaleUpperCase('pt-BR')).filter(Boolean);
    const words=labels.map(w=>w.normalize('NFD').replace(/[\u0300-\u036f\s’-]/g,''));
    requireInput(words.length&&words.length<=24,'Use de 1 a 24 palavras.');
    words.forEach((w,i)=>{
      requireInput(/^[A-Z]{2,22}$/.test(w)&&labels[i].length<=32,'Revise “'+labels[i].slice(0,32)+'”. Use de 2 a 22 letras.');
      requireInput(w.length<=n,'Aumente o lado da grade para pelo menos '+w.length+' para incluir '+labels[i]+'.');
    });
    requireInput(new Set(words).size===words.length,'Remova as palavras repetidas, inclusive as que diferem apenas pelos acentos.');
    const level=value('level'), signature=JSON.stringify([n,level,labels,seed,count]);
    if(signature!==previous){
      const unique=new Set(), result=[];
      for(let i=0;i<count;i++){
        const puzzle=generate(words,n,level,i);
        const key=puzzle.grid.join('');
        requireInput(!unique.has(key),'Não foi possível criar versões distintas. Aumente a grade.');
        unique.add(key);result.push({...puzzle,labels});
      }
      cache=result;previous=signature;
    }
    return cache;
  }
  function draw(c,{grid,paths,n,level,labels},index,solution){
    const tag=(solution?'GABARITO':'ATIVIDADE')+'  /  '+String(index+1).padStart(2,'0');
    const hint={easy:'Procure na horizontal e na vertical.',medium:'Procure na horizontal, na vertical e nas diagonais.',hard:'Procure também nas diagonais e nos sentidos inversos.'}[level];
    heading(c,tag,value('instruction')||hint);
    textLine(c,'Encontre '+labels.length+(labels.length===1?' palavra':' palavras')+'. Na grade, ignore acentos e espaços.',66,344,24,1068);
    const side=checked('bank')?978:1060,step=side/n,left=(1200-side)/2,top=382;
    const x=i=>left+(i%n+.5)*step,y=i=>top+(Math.floor(i/n)+.5)*step;
    c.strokeStyle='#203457';c.lineWidth=3;c.strokeRect(left,top,side,side);
    if(solution){
      c.save();c.lineCap='round';
      for(const [a,b] of paths)line(c,x(a),y(a),x(b),y(b),'#adc2d8',step*.83);
      c.restore();
    }
    c.textAlign='center';c.textBaseline='middle';c.fillStyle='#101828';c.font='bold '+(step*.56)+'px Arial';
    grid.forEach((letter,i)=>c.fillText(letter,x(i),y(i)+step*.03));
    c.textBaseline='alphabetic';
    if(checked('bank')){
      const cols=labels.length<=12?3:4, rows=Math.ceil(labels.length/cols),w=1068/cols;
      textLine(c,'PALAVRAS',66,1410,22,480,'#324561','left','Arial',700);
      labels.forEach((label,i)=>{
        const px=66+i%cols*w,py=1460+Math.floor(i/cols)*Math.min(52,188/Math.max(1,rows-1));
        c.strokeStyle='#394963';c.lineWidth=2;c.strokeRect(px,py-19,18,18);
        textLine(c,label,px+30,py,24,w-42,'#101828','left','Arial',600);
      });
    }
  }
  return {build,draw,shuffle,note:'Atividades e gabaritos têm a mesma numeração. Baixe os dois antes de embaralhar.'};
})();
