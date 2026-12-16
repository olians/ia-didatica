'use strict';
// Mapa inverso do retângulo de saída para o quadrilátero original.
// Recorta cada área apagada nos limites da folha antes de projetá-la.
function clip(poly, corners){
  for(let i=0;i<4;i++){
    const [x,y]=corners[i], [u,v]=corners[(i+1)%4];
    const side=([a,b])=>(u-x)*(b-y)-(v-y)*(a-x);
    const next=[];
    poly.forEach((a,j)=>{
      const b=poly[(j+1)%poly.length], start=side(a), end=side(b);
      if(start>=0) next.push(a);
      if((start>=0)!==(end>=0)){
        const t=start/(start-end);
        next.push(a.map((n,k)=>n+t*(b[k]-n)));
      }
    });
    poly=next;
  }
  return poly;
}
function rectify(src, points, masks) {
  const [a,b,c,d] = points.map(([x,y]) => [x*(src.width-1),y*(src.height-1)]);
  const dist = (p,q) => Math.hypot(p[0]-q[0],p[1]-q[1]);
  const w = Math.min(3000, Math.round(Math.max(dist(a,b),dist(c,d)))+1);
  const h = Math.min(3000, Math.round(Math.max(dist(a,d),dist(b,c)))+1);
  const [x1,y1] = [b[0]-c[0], b[1]-c[1]];
  const [x2,y2] = [d[0]-c[0], d[1]-c[1]];
  const dx = a[0]-b[0]+c[0]-d[0], dy = a[1]-b[1]+c[1]-d[1];
  const det = x1*y2-x2*y1;
  if (!det || w<8 || h<8) throw Error();
  const g=(dx*y2-x2*dy)/det, k=(x1*dy-dx*y1)/det;
  // Inverte a mesma transformação para manter as seleções alinhadas.
  const bx=b[0]-a[0], by=b[1]-a[1], ex=d[0]-a[0], ey=d[1]-a[1];
  const area=bx*ey-by*ex;
  function project([u,v]){
    const x=u*(src.width-1)-a[0], y=v*(src.height-1)-a[1];
    const s=(x*ey-y*ex)/area/(1+g), t=(bx*y-by*x)/area/(1+k);
    const z=1-g*s-k*t;
    return [s/z,t/z];
  }
  const transform=list=>list.map(poly=>clip(poly,points).map(project)).filter(poly=>poly.length>=3);
  masks.done=transform(masks.done);
  masks.redo=transform(masks.redo);
  const result=new ImageData(w,h), data=src.data, stride=4*src.width;
  for(let y=0;y<h;y++) for(let x=0;x<w;x++){
    const u=x/(w-1), v=y/(h-1), z=1+g*u+k*v;
    const r=(1-u-v)/z, s=(1+g)*u/z, t=(1+k)*v/z;
    const X=Math.max(0,Math.min(src.width-1,a[0]*r+b[0]*s+d[0]*t));
    const Y=Math.max(0,Math.min(src.height-1,a[1]*r+b[1]*s+d[1]*t));
    const i=Math.min(X|0,src.width-2), j=Math.min(Y|0,src.height-2);
    const fx=X-i, fy=Y-j, out=4*(y*w+x);
    for(let m=0;m<3;m++){
      const p=j*stride+4*i+m;
      result.data[out+m]=(1-fy)*((1-fx)*data[p]+fx*data[p+4])
        +fy*((1-fx)*data[p+stride]+fx*data[p+stride+4]);
    }
    result.data[out+3]=255;
  }
  return result;
}

// O percentil alto de cada região estima a cor do papel sem pesar as letras.
function prepare({width:w,height:h,data}) {
  const gray=new Uint8Array(w*h), bg=new Uint8Array(w*h);
  for(let i=0;i<gray.length;i++) gray[i]=(77*data[4*i]+150*data[4*i+1]+29*data[4*i+2])>>8;
  const step=Math.max(12,Math.round(Math.max(w,h)/48));
  const cols=Math.ceil(w/step)+1, rows=Math.ceil(h/step)+1;
  const grid=new Uint8Array(cols*rows), hist=new Uint32Array(256);
  for(let j=0;j<rows;j++) for(let i=0;i<cols;i++){
    hist.fill(0);
    let n=0, p=255;
    const cx=Math.min(w-1,i*step), cy=Math.min(h-1,j*step);
    for(let y=Math.max(0,cy-step);y<Math.min(h,cy+step);y+=2)
      for(let x=Math.max(0,cx-step);x<Math.min(w,cx+step);x+=2){
        hist[gray[y*w+x]]++; n++;
      }
    n*=.14;
    while(p>65 && (n-=hist[p])>0) p--;
    grid[j*cols+i]=p;
  }
  for(let y=0;y<h;y++) for(let x=0;x<w;x++){
    const i=Math.floor(y/step)*cols+Math.floor(x/step);
    const u=x%step/step,v=y%step/step;
    bg[y*w+x]=(1-v)*((1-u)*grid[i]+u*grid[i+1])+v*((1-u)*grid[i+cols]+u*grid[i+cols+1]);
  }
  return {w,h,gray,bg};
}

function clean({w,h,gray,bg},{white,sharp,noise,eco}){
  const image=new ImageData(w,h), out=image.data;
  const cutoff=white*.36+noise*.12, contrast=1+white*.024;
  for(let i=0;i<gray.length;i++){
    let val=gray[i];
    if(i>=w && i<gray.length-w && i%w && i%w!==w-1){
      const a=gray[i-1],b=gray[i+1],c=gray[i-w],d=gray[i+w];
      // Preserve linhas contínuas, inclusive diagonais de um pixel.
      let floor=Math.min(a,b,c,d,gray[i-w-1],gray[i-w+1],gray[i+w-1],gray[i+w+1]);
      if(noise>=25 && i>=2*w && i<gray.length-2*w && i%w>=2 && i%w<w-2){
        const ring=Math.min(gray[i-2],gray[i+2],gray[i-2*w],gray[i+2*w],
          gray[i-2*w-2],gray[i-2*w+2],gray[i+2*w-2],gray[i+2*w+2],
          gray[i-2*w-1],gray[i-2*w+1],gray[i+2*w-1],gray[i+2*w+1],
          gray[i-w-2],gray[i-w+2],gray[i+w-2],gray[i+w+2]);
        floor=Math.max(floor,Math.min(ring,val+noise*2));
      }
      const isolated=Math.max(0,floor-val);
      val+=isolated*Math.min(1,noise/35);
      val+=(val-(a+b+c+d)/4)*sharp*.012;
    }
    const ink=Math.min(255,Math.max(0,(255-val*255/bg[i]-cutoff)*contrast));
    out[4*i]=out[4*i+1]=out[4*i+2]=255-ink*(eco ? .70 : 1);
    out[4*i+3]=255;
  }
  return image;
}

let prepared;
onmessage=({data:{image,points,options,id,masks}})=>{
  try{
    const page=points ? rectify(image,points,masks) : null;
    if(image) prepared=prepare(page||image);
    const result=clean(prepared,options);
    postMessage({id,page,result,masks},page?[page.data.buffer,result.data.buffer]:[result.data.buffer]);
  }catch{postMessage({id,error:true});}
};
