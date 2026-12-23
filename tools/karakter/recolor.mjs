// Warna samping hasil proyeksi (belang) diganti warna halus yang merambat di permukaan dari sisi depan & belakang.
// Segitiga samping memakai COLOR_0 (tekstur menunjuk ke strip putih), sisi depan/belakang tetap memakai tekstur asli.
import sharp from 'sharp';
const lin=c=>{c/=255;return c<=.04045?c/12.92:((c+.055)/1.055)**2.4};
export async function recolor(doc,{t=.56,it=500}={}){
 const root=doc.getRoot(),p=root.listMeshes()[0].listPrimitives()[0],tex=root.listTextures()[0],g=n=>p.getAttribute(n).getArray(),P=g('POSITION'),U=g('TEXCOORD_0'),J=g('JOINTS_0'),W=g('WEIGHTS_0'),ix=p.getIndices().getArray(),T=ix.length/3;
 const {data,info}=await sharp(Buffer.from(tex.getImage())).removeAlpha().raw().toBuffer({resolveWithObject:true}),w=info.width,h=info.height;
 const px=(u,v)=>{const x=Math.min(w-2,Math.max(1,Math.floor(u*w))),y=Math.min(h-2,Math.max(1,Math.floor(v*h))),o=[0,0,0];for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const i=((y+a)*w+x+b)*3;for(let k=0;k<3;k++)o[k]+=lin(data[i+k])/9}return o};
 const map=new Map(),own=new Int32Array(P.length/3);let n=0;for(let i=0;i<own.length;i++){const k=P[i*3].toFixed(5)+','+P[i*3+1].toFixed(5)+','+P[i*3+2].toFixed(5);let q=map.get(k);if(q===undefined)map.set(k,q=n++);own[i]=q}
 const N=new Float64Array(n*3),adj=Array.from({length:n},()=>new Set());
 for(let f=0;f<T;f++){const [a,b,c]=[ix[f*3],ix[f*3+1],ix[f*3+2]],e=k=>P[b*3+k]-P[a*3+k],d=k=>P[c*3+k]-P[a*3+k],m=[e(1)*d(2)-e(2)*d(1),e(2)*d(0)-e(0)*d(2),e(0)*d(1)-e(1)*d(0)],q=[own[a],own[b],own[c]];for(const x of q){for(let k=0;k<3;k++)N[x*3+k]+=m[k];for(const y of q)if(x!==y)adj[x].add(y)}}
 const nz=i=>Math.abs(N[i*3+2])/(Math.hypot(N[i*3],N[i*3+1],N[i*3+2])||1);let z=Float64Array.from({length:n},(_,i)=>nz(i));
 for(let s=0;s<4;s++){const o=z.slice();for(let i=0;i<n;i++){let a=o[i],c=1;for(const j of adj[i]){a+=o[j];c++}z[i]=a/c}} // batas halus, tidak bergerigi
 const good=f=>{for(let k=0;k<3;k++)if(z[own[ix[f*3+k]]]<t)return false;return true};
 const C=new Float64Array(n*3),K=new Uint16Array(n),G=new Uint8Array(T);for(let f=0;f<T;f++)if(good(f)){G[f]=1;for(let k=0;k<3;k++){const i=ix[f*3+k],q=own[i],c=px(U[i*2],U[i*2+1]);for(let a=0;a<3;a++)C[q*3+a]+=c[a];K[q]++}}
 let front=[];const fixed=new Uint8Array(n);for(let i=0;i<n;i++)if(K[i]){for(let a=0;a<3;a++)C[i*3+a]/=K[i];fixed[i]=1;front.push(i)}
 const seen=fixed.slice();while(front.length){const nx=[];for(const i of front)for(const j of adj[i])if(!seen[j]){seen[j]=1;for(let a=0;a<3;a++)C[j*3+a]=C[i*3+a];nx.push(j)}front=nx}
 const free=[];for(let i=0;i<n;i++)if(!fixed[i])free.push([i,[...adj[i]]]);
 for(let s=0;s<it;s++)for(const [i,m] of free)for(let a=0;a<3;a++){let v=0;for(const j of m)v+=C[j*3+a];C[i*3+a]=v/m.length}
 const H=h+16,L=ix.length,nP=new Float32Array(L*3),nU=new Float32Array(L*2),nJ=new J.constructor(L*4),nW=new Float32Array(L*4),nC=new Float32Array(L*4).fill(1);let side=0;
 for(let f=0;f<T;f++){if(!G[f])side++;for(let k=0;k<3;k++){const o=f*3+k,i=ix[o],q=own[i];for(let a=0;a<3;a++)nP[o*3+a]=P[i*3+a];for(let a=0;a<4;a++){nJ[o*4+a]=J[i*4+a];nW[o*4+a]=W[i*4+a]}if(G[f]){nU[o*2]=U[i*2];nU[o*2+1]=U[i*2+1]*h/H}else{nU[o*2]=.5;nU[o*2+1]=(h+10)/H;for(let a=0;a<3;a++)nC[o*4+a]=C[q*3+a]}}}
 const acc=(ty,a)=>doc.createAccessor().setType(ty).setArray(a).setBuffer(root.listBuffers()[0]);
 p.setAttribute('POSITION',acc('VEC3',nP)).setAttribute('TEXCOORD_0',acc('VEC2',nU)).setAttribute('JOINTS_0',acc('VEC4',nJ)).setAttribute('WEIGHTS_0',acc('VEC4',nW)).setAttribute('COLOR_0',acc('VEC4',nC)).setAttribute('NORMAL',null).setIndices(acc('SCALAR',Uint32Array.from({length:L},(_,i)=>i)));
 tex.setImage(await sharp(data,{raw:{width:w,height:h,channels:3}}).extend({bottom:16,background:'#fff'}).png().toBuffer()).setMimeType('image/png');
 return `samping ${(side/T*100).toFixed(0)}%`;
}
