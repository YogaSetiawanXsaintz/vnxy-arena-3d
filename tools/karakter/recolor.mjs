// Warna samping hasil proyeksi (belang) diganti warna halus yang merambat di permukaan dari sisi depan & belakang.
// Segitiga samping memakai COLOR_0 (tekstur menunjuk ke strip putih), sisi depan/belakang tetap memakai tekstur asli.
import sharp from 'sharp';
const lin=c=>{c/=255;return c<=.04045?c/12.92:((c+.055)/1.055)**2.4};
export async function recolor(doc,{t=.56,it=500,vy=1,snap,ear,snapMax=9}={}){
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
 { // tiap titik samping mengambil warna sumber terdekat di permukaan; sumbu tinggi diberi bobot lebih supaya sabuk/sepatu tetap sebaris
  const D=new Float64Array(n).fill(1e9),XYZ=new Float64Array(n*3);for(let i=0;i<own.length;i++)for(let a=0;a<3;a++)XYZ[own[i]*3+a]=P[i*3+a];
  const Q=[],push=(d,i)=>{let k=Q.length;Q.push([d,i]);while(k){const p=(k-1)>>1;if(Q[p][0]<=Q[k][0])break;[Q[p],Q[k]]=[Q[k],Q[p]];k=p}},pop=()=>{const r=Q[0],l=Q.pop();if(Q.length){Q[0]=l;let k=0;for(;;){let c=2*k+1;if(c>=Q.length)break;if(c+1<Q.length&&Q[c+1][0]<Q[c][0])c++;if(Q[c][0]>=Q[k][0])break;[Q[c],Q[k]]=[Q[k],Q[c]];k=c}}return r};
  for(const i of front){D[i]=0;push(0,i)}
  while(Q.length){const [d,i]=pop();if(d>D[i])continue;for(const j of adj[i]){if(fixed[j])continue;const e=Math.hypot(XYZ[i*3]-XYZ[j*3],vy*(XYZ[i*3+1]-XYZ[j*3+1]),XYZ[i*3+2]-XYZ[j*3+2]),q=d+e;if(q<D[j]-1e-9){D[j]=q;for(let a=0;a<3;a++)C[j*3+a]=C[i*3+a];push(q,j)}}}
 }
 const free=[];for(let i=0;i<n;i++)if(!fixed[i])free.push([i,[...adj[i]]]);
 for(let s=0;s<it;s++)for(const [i,m] of free)for(let a=0;a<3;a++){let v=0;for(const j of m)v+=C[j*3+a];C[i*3+a]=v/m.length}
 // kunci ke palet karakter (warna dari gambar asli) supaya tidak ada noda campuran; ear = pelindung telinga [|x| min, y min, y max, warna, pinggiran]
 if(snap||ear){const L=(snap||[]).map(c=>c.map(lin)),sq=v=>Math.sqrt(Math.max(0,v)),X=new Float64Array(n*3);for(let i=0;i<own.length;i++)for(let a=0;a<3;a++)X[own[i]*3+a]=P[i*3+a];
  for(const [i] of free){let c=[C[i*3],C[i*3+1],C[i*3+2]];if(L.length&&X[i*3+1]<snapMax){let b=9,q=c;for(const p of L){const d=(sq(p[0])-sq(c[0]))**2+(sq(p[1])-sq(c[1]))**2+(sq(p[2])-sq(c[2]))**2;if(d<b){b=d;q=p}}c=c.map((v,k)=>v*.15+q[k]*.85)}
   if(ear&&Math.abs(X[i*3])>ear[0]&&X[i*3+1]>ear[1]&&X[i*3+1]<ear[2]){const l=Math.hypot(N[i*3],N[i*3+1],N[i*3+2])||1;c=(Math.abs(N[i*3])/l>.72?ear[3]:ear[4]).map(lin)}
   for(let k=0;k<3;k++)C[i*3+k]=c[k]}
  for(let s=0;s<3;s++)for(const [i,m] of free)for(let k=0;k<3;k++){let v=C[i*3+k]*2;for(const j of m)v+=C[j*3+k];C[i*3+k]=v/(m.length+2)}}
 const H=h+16,L=ix.length,nP=new Float32Array(L*3),nU=new Float32Array(L*2),nJ=new J.constructor(L*4),nW=new Float32Array(L*4),nC=new Float32Array(L*4).fill(1);let side=0;
 for(let f=0;f<T;f++){if(!G[f])side++;for(let k=0;k<3;k++){const o=f*3+k,i=ix[o],q=own[i];for(let a=0;a<3;a++)nP[o*3+a]=P[i*3+a];for(let a=0;a<4;a++){nJ[o*4+a]=J[i*4+a];nW[o*4+a]=W[i*4+a]}if(G[f]){nU[o*2]=U[i*2];nU[o*2+1]=U[i*2+1]*h/H}else{nU[o*2]=.5;nU[o*2+1]=(h+10)/H;for(let a=0;a<3;a++)nC[o*4+a]=C[q*3+a]}}}
 const acc=(ty,a)=>doc.createAccessor().setType(ty).setArray(a).setBuffer(root.listBuffers()[0]);
 p.setAttribute('POSITION',acc('VEC3',nP)).setAttribute('TEXCOORD_0',acc('VEC2',nU)).setAttribute('JOINTS_0',acc('VEC4',nJ)).setAttribute('WEIGHTS_0',acc('VEC4',nW)).setAttribute('COLOR_0',acc('VEC4',nC)).setAttribute('NORMAL',null).setIndices(acc('SCALAR',Uint32Array.from({length:L},(_,i)=>i)));
 tex.setImage(await sharp(data,{raw:{width:w,height:h,channels:3}}).extend({bottom:16,background:'#fff'}).png().toBuffer()).setMimeType('image/png');
 return `samping ${(side/T*100).toFixed(0)}%`;
}
