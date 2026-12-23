import {NodeIO} from '@gltf-transform/core';import {ALL_EXTENSIONS} from '@gltf-transform/extensions';
import {weld,simplify,textureCompress,quantize,prune,dedup,normals} from '@gltf-transform/functions';
import {MeshoptSimplifier,MeshoptEncoder,MeshoptDecoder} from 'meshoptimizer';import {reweight} from './reweight.mjs';import {recolor} from './recolor.mjs';import sharp from 'sharp';import fs from 'fs';
await MeshoptEncoder.ready;await MeshoptSimplifier.ready;
const src='./masukan/',out='../../public/models/';fs.mkdirSync(out,{recursive:true});
const C={zappy:{gx:.3,rc:{t:.7},rU:.12,rF:.12,rH:.13,bs:.05,be:.04,bh:.035,top:.02,smooth:2},magma:{gx:.31,rc:{t:.64},rU:.14,rF:.14,rH:.15,bs:.055,be:.045,bh:.035,top:.02,smooth:2},frosty:{gx:.31,rc:{t:.6},rU:.12,rF:.13,rH:.14,bs:.05,be:.04,bh:.035,top:.02,smooth:2},pyro:{rc:{t:.66},rU:.115,rF:.12,rH:.14,bs:.05,be:.035,bh:.035,top:.02,smooth:2},robot:{rc:{t:.6},rU:.17,rF:.17,rH:.2,bs:.07,be:.05,bh:.04,top:.14,smooth:2},shadow:{rc:{t:.72},gx:.31,rU:.1,rF:.12,rH:.13,bs:.05,be:.045,bh:.035,top:.04,smooth:2}};
for(const n of (process.argv[2]||'pyro,robot,shadow,zappy,magma,frosty').split(',')){
 const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.encoder':MeshoptEncoder,'meshopt.decoder':MeshoptDecoder});
 const d=await io.read(src+n+'-rigged.glb');
 console.log(n,reweight(d,C[n]),await recolor(d,C[n].rc));
 for(const m of d.getRoot().listMeshes())for(const p of m.listPrimitives()){p.setAttribute('NORMAL',null)}
 await d.transform(prune(),dedup(),weld());
 const P=()=>d.getRoot().listMeshes()[0].listPrimitives()[0];
 const v0=P().getAttribute('POSITION').getCount();
 await d.transform(simplify({simplifier:MeshoptSimplifier,ratio:.4,error:.003}));
 // smooth normals shared across texture seams
 const p=P(),pos=p.getAttribute('POSITION').getArray(),ix=p.getIndices().getArray(),N=new Map(),key=i=>pos[i*3].toFixed(5)+','+pos[i*3+1].toFixed(5)+','+pos[i*3+2].toFixed(5);
 for(let t=0;t<ix.length;t+=3){const[a,b,c]=[ix[t]*3,ix[t+1]*3,ix[t+2]*3];const u=[0,1,2].map(k=>pos[b+k]-pos[a+k]),w=[0,1,2].map(k=>pos[c+k]-pos[a+k]);const f=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]];
  for(let k=0;k<3;k++){const q=key(ix[t+k]),e=N.get(q)||[0,0,0];f.forEach((x,j)=>e[j]+=x);N.set(q,e)}}
 const nn=new Float32Array(pos.length);for(let i=0;i<pos.length/3;i++){const e=N.get(key(i))||[0,1,0],l=Math.hypot(...e)||1;for(let k=0;k<3;k++)nn[i*3+k]=e[k]/l}
 p.setAttribute('NORMAL',d.createAccessor().setType('VEC3').setArray(nn).setBuffer(d.getRoot().listBuffers()[0]));
 await d.transform(textureCompress({encoder:sharp,targetFormat:'webp',resize:[2048,2048],quality:86}),quantize({quantizePosition:14,quantizeNormal:8}));
 await io.write(out+n+'.glb',d);console.log(n,v0,'->',P().getAttribute('POSITION').getCount(),'tri',P().getIndices().getCount()/3,(fs.statSync(out+n+'.glb').size/1e6).toFixed(2)+'MB',d.getRoot().listTextures().map(t=>t.getSize()));
}
