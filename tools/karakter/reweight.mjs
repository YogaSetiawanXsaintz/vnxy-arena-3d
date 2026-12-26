// Hitung ulang bobot lengan & kepala: bagian hampir kaku, campuran sempit hanya di sendi (cocok utk karakter bersendi seperti mainan).
const sub=(a,b)=>a.map((v,i)=>v-b[i]),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],len=a=>Math.hypot(...a),nrm=a=>{const l=len(a)||1;return a.map(v=>v/l)},ss=(a,b,x)=>{const k=Math.min(1,Math.max(0,(x-a)/(b-a)));return k*k*(3-2*k)};
const segd=(p,a,b)=>{const ab=sub(b,a),t=Math.min(1,Math.max(0,dot(sub(p,a),ab)/dot(ab,ab)));return len(sub(p,a.map((v,i)=>v+ab[i]*t)))};
export function reweight(doc,cfg){
 const r=doc.getRoot(),J=r.listSkins()[0].listJoints(),p=r.listMeshes()[0].listPrimitives()[0],P=p.getAttribute('POSITION'),Q=p.getAttribute('JOINTS_0'),V=p.getAttribute('WEIGHTS_0'),ix0=p.getIndices().getArray();let ix=ix0;const lepas=[]; // lepas = segitiga sambungan yang diputus tanpa dibuang (cfg.utuh)

 const id=n=>J.findIndex(j=>j.getName()==='mixamorig'+n),abs=n=>{let a=[0,0,0],x=J[id(n)];while(x&&x.getTranslation){a=a.map((v,i)=>v+x.getTranslation()[i]);x=x.getParentNode()}return a};
 const map=new Map(),pos=[],own=new Int32Array(P.getCount());for(let i=0;i<P.getCount();i++){const c=P.getElement(i,[]),k=c.map(v=>v.toFixed(5)).join();let q=map.get(k);if(q===undefined){q=pos.length;pos.push(c);map.set(k,q)}own[i]=q}
 const N=pos.length,adj=Array.from({length:N},()=>[]);for(let t=0;t<ix.length;t+=3){const a=own[ix[t]],b=own[ix[t+1]],c=own[ix[t+2]];adj[a].push(b,c);adj[b].push(a,c);adj[c].push(a,b)}
 // hair = bagian gerak kepala yang diikuti ujung rambut panjang (sisanya ikut punggung); rambut ditandai _HAIR oleh rigsaja.py
 const HA=cfg.hair!=null?p.getAttribute('_HAIR'):null,hf=new Uint8Array(N);if(HA){for(let i=0;i<own.length;i++){const v=HA.getElement(i,[])[0];if(v>.5)hf[own[i]]=Math.round(v)}p.setAttribute('_HAIR',null)}
 if(cfg.utuh&&hf.some(v=>v===3||v===5)){const sj=i=>hf[i]===3||hf[i]===5?hf[i]:0,k=[];for(let t=0;t<ix.length;t+=3){const q=[0,1,2].map(j=>sj(own[ix[t+j]]));if(q[0]===q[1]&&q[1]===q[2])k.push(ix[t],ix[t+1],ix[t+2]);else{const v=[0,1,2].map(j=>pos[own[ix[t+j]]]),L=Math.max(len(sub(v[0],v[1])),len(sub(v[1],v[2])),len(sub(v[2],v[0]))),m=L>.07?q.find(x=>x):q[0]===q[1]||q[0]===q[2]?q[0]:q[1];lepas.push([ix[t],ix[t+1],ix[t+2],...q.map(v=>v===m?1:0)])}}ix=new Uint32Array(k);p.setIndices(doc.createAccessor().setType('SCALAR').setArray(ix).setBuffer(r.listBuffers()[0]));for(const m of adj)m.length=0;for(let t=0;t<ix.length;t+=3){const a=own[ix[t]],b=own[ix[t+1]],c=own[ix[t+2]];adj[a].push(b,c);adj[b].push(a,c);adj[c].push(a,b)}}
 const W=Array.from({length:N},()=>null);for(let i=0;i<own.length;i++)if(!W[own[i]]){const w=new Map(),q=Q.getElement(i,[]),v=V.getElement(i,[]);for(let k=0;k<4;k++)if(v[k]>0){let n=J[q[k]].getName().replace('mixamorig','');if(/Arm|Hand|Shoulder|Head|Neck/.test(n))n='Spine2';w.set(n,(w.get(n)||0)+v[k])}W[own[i]]=w}
 // batas tangan-badan: sempit (gi) di pinggang, melebar ke gx di bagian bawah rok; gy = [y pinggang, y ujung rok]
 const gxAt=(y,e)=>{const g=cfg.gx||Math.abs(e[0])-cfg.rF*1.15;if(!cfg.gi)return g;const k=Math.min(1,Math.max(0,(cfg.gy[0]-y)/(cfg.gy[0]-cfg.gy[1])));return cfg.gi+(g-cfg.gi)*k};
 const info={};
 for(const S of ['Left','Right']){
  const s=abs(S+'Arm'),e=abs(S+'ForeArm'),h=abs(S+'Hand'),t0=abs(S+'HandTip'),tip=t0.map((v,i)=>v+(t0[i]-h[i])*1.2),u=nrm(sub(e,s)),f=nrm(sub(h,e)),bis=nrm(u.map((v,i)=>v+f[i]));
  const fl=Math.hypot(f[0],f[1]),sg=S==='Left'?1:-1,inner=c=>((c[1]-e[1])*f[0]*sg-(c[0]-e[0])*sg*f[1])/fl*-1,dist=c=>cfg.gi&&dot(sub(c,s),u)>.3*len(sub(e,s))&&c[0]*sg>gxAt(c[1],e)+.015?-1:dot(sub(c,e),bis)>0&&Math.abs(c[0])>gxAt(c[1],e)?-1:Math.min(segd(c,s,e)-cfg.rU,segd(c,e,h)-cfg.rF,segd(c,h,tip)-cfg.rH);
  let seed=0,bd=9;pos.forEach((c,i)=>{if(hf[i]===3||hf[i]===5)return;const d=len(sub(c,t0));if(d<bd){bd=d;seed=i}});
  const inA=new Uint8Array(N),st=[seed];inA[seed]=1;if(cfg.genggam)pos.forEach((c,i)=>{if(hf[i]!==3&&!inA[i]&&segd(c,h,t0)<cfg.genggam){inA[i]=1;st.push(i)}}); // tangan menggenggam senjata: permukaannya bisa terpotong-potong
  while(st.length){const i=st.pop();for(const j of adj[i])if(!inA[j]&&!hf[j]&&dist(pos[j])<0&&dot(sub(pos[j],s),u)>-cfg.bs&&pos[j][1]<cfg.top){inA[j]=1;st.push(j)}}
  let n=0;for(let i=0;i<N;i++)if(inA[i]){n++;const c=pos[i],a=ss(-cfg.bs,cfg.bs*.6,dot(sub(c,s),u)),k=ss(-cfg.be,cfg.be,dot(sub(c,e),bis));const w=new Map();for(const [q,v] of W[i])w.set(q,v*(1-a));w.set(S+'Arm',a*(1-k));w.set(S+'ForeArm',a*k);W[i]=w}
  info[S]=n;info[S+'A']=inA}
 // haluskan batas lengan-badan yang tidak memotong sendi (kulit menyatu)
 // lengan yang menyatu dengan badan/rok (hasil AI): buang segitiga penyambungnya supaya tidak jadi selaput saat lengan diangkat
 {const al=(i,S)=>dot(sub(pos[i],abs(S+'Arm')),nrm(sub(abs(S+'ForeArm'),abs(S+'Arm')))),L={},cutAt=cfg.cut??cfg.bs*1.7;for(const S of ['Left','Right'])L[S]=[abs(S+'Arm'),nrm(sub(abs(S+'ForeArm'),abs(S+'Arm')))];
  let keep=[],cut=0;const tepi=[];const near=new Set();for(let t=0;t<ix.length;t+=3){const q=[own[ix[t]],own[ix[t+1]],own[ix[t+2]]];let bad=false;for(const S of ['Left','Right']){const f=q.map(i=>info[S+'A'][i]);const n=f[0]+f[1]+f[2];if(n&&n<3&&q.some((i,k)=>f[k]&&dot(sub(pos[i],L[S][0]),L[S][1])>cutAt))bad=true}if(bad){if(cfg.tambal)for(let k=0;k<3;k++){const m=(k+1)%3,ar=i=>info.LeftA[i]||info.RightA[i];if(!ar(q[k])&&!ar(q[m]))tepi.push([q[k],q[m],ix[t+k]])}if(cfg.utuh){const f=q.map(i=>info.LeftA[i]?1:info.RightA[i]?2:0),m=f[0]===f[1]||f[0]===f[2]?f[0]:f[1];lepas.push([ix[t],ix[t+1],ix[t+2],...f.map(v=>v===m?1:0)])}cut++;q.forEach(i=>near.add(i))}else keep.push(ix[t],ix[t+1],ix[t+2])}
  if(cut&&cfg.gi){ // serpihan kecil bekas potongan dibuang
   const up=Int32Array.from({length:N},(_,i)=>i),fd=i=>{while(up[i]!==i)i=up[i]=up[up[i]];return i};for(let t=0;t<keep.length;t+=3){const a=fd(own[keep[t]]);up[fd(own[keep[t+1]])]=a;up[fd(own[keep[t+2]])]=a}const sz=new Map(),bad=new Set();for(let i=0;i<N;i++){const r=fd(i);sz.set(r,(sz.get(r)||0)+1)}for(const i of near)if(sz.get(fd(i))<400)bad.add(fd(i));
   if(cfg.utuh){ // serpihan di antara lengan dan badan ikut lengan di sebelahnya, tidak dibuang
    for(const l of lepas){const q=[0,1,2].map(k=>own[l[k]]),a=q.find(i=>(info.LeftA[i]||info.RightA[i])&&!bad.has(fd(i)));if(a===undefined)continue;for(const i of q)if(bad.has(fd(i))){const rt=fd(i);bad.delete(rt);for(let j=0;j<N;j++)if(fd(j)===rt){W[j]=new Map(W[a]);info.LeftA[j]=info.LeftA[a];info.RightA[j]=info.RightA[a]}}}bad.clear()}

   const k2=[];for(let t=0;t<keep.length;t+=3)if(!bad.has(fd(own[keep[t]])))k2.push(keep[t],keep[t+1],keep[t+2]);keep=k2}
  if(cut){for(const m of adj)m.length=0;for(let t=0;t<keep.length;t+=3){const [a,b,c]=[own[keep[t]],own[keep[t+1]],own[keep[t+2]]];adj[a].push(b,c);adj[b].push(a,c);adj[c].push(a,b)}p.setIndices(doc.createAccessor().setType('SCALAR').setArray(new Uint32Array(keep)).setBuffer(r.listBuffers()[0]));if(!cfg.utuh)for(const m of r.listMaterials())m.setDoubleSided(true)}
  info.cut=cut;info.tepi=tepi}
 const hy=abs('Head')[1]+(cfg.hoff||0);
 // rambut/telinga yang menggantung di bawah leher tetap ikut kepala: telusuri permukaan dari puncak, tidak lewat leher
 const hx=abs('Head'),hang=new Uint8Array(N);if(cfg.hang){const st=[];for(let i=0;i<N;i++)if(pos[i][1]>hy+.05){hang[i]=1;st.push(i)}const ok=c=>c[1]>hy-cfg.hang&&Math.hypot(c[0]-hx[0],c[2]-hx[2])>(cfg.rn||.24);while(st.length){const i=st.pop();for(const j of adj[i])if(!hang[j]&&!info.LeftA[j]&&!info.RightA[j]&&ok(pos[j])){hang[j]=1;st.push(j)}}}
 let nh=0;for(let i=0;i<N;i++)if(hang[i]&&pos[i][1]<hy-cfg.bh){nh++;W[i]=new Map([['Head',1]])}for(let i=0;i<N;i++)if(hf[i]===1){hang[i]=1;if(pos[i][1]<hy){nh++;const k=1-(1-cfg.hair)*Math.min(1,(hy-pos[i][1])/.4);W[i]=new Map([['Head',k],['Spine2',1-k]])}}info.nh=nh;for(let i=0;i<N;i++)if(hf[i]===3||hf[i]===5){hang[i]=1;W[i]=new Map([[hf[i]===3?'LeftHandTip':'RightHandTip',1]])} // 3 / 5 = senjata di tangan kiri / kanan

 for(let i=0;i<N;i++){if(info.LeftA[i]||info.RightA[i]||hf[i]===3||hf[i]===5||(hang[i]&&pos[i][1]<hy))continue;const k=hf[i]===2?.6*ss(hy-.06,hy+.4,pos[i][1]):ss(hy-cfg.bh,hy+cfg.bh,pos[i][1]); // 2 = kerah jubah: hanya sebagian ikut kepala
  if(k>0){const w=new Map();for(const [q,v] of W[i])w.set(q,v*(1-k));w.set('Head',k);W[i]=w}}
 for(let it=0;it<cfg.smooth;it++){const O=W.map(w=>w);for(let i=0;i<N;i++){const w=new Map(),m=adj[i];for(const [q,v] of O[i])w.set(q,v*.5);for(const j of m)for(const [q,v] of O[j])w.set(q,(w.get(q)||0)+v*.5/m.length);if(m.length)W[i]=w}}
 const jn=Object.fromEntries(J.map((j,i)=>[j.getName().replace('mixamorig',''),i]));
 for(let i=0;i<own.length;i++){const a=[...W[own[i]]].sort((x,y)=>y[1]-x[1]).slice(0,4),t=a.reduce((s,x)=>s+x[1],0);while(a.length<4)a.push(['Hips',0]);Q.setElement(i,a.map(x=>jn[x[0]]));V.setElement(i,a.map(x=>x[1]/t))}
 // sambungan yang diputus: tiap segitiga ikut sisi yang titiknya terbanyak; titik sisi lain digandakan dengan bobot sisi itu, jadi tidak ada lubang dan tidak ada selaput
 if(lepas.length){
  const sem=['POSITION','TEXCOORD_0','JOINTS_0','WEIGHTS_0'],A=sem.map(n=>p.getAttribute(n)),D=A.map(a=>Array.from(a.getArray())),nx=Array.from(p.getIndices().getArray()),bf=r.listBuffers()[0];let n=A[0].getCount();
  for(const l of lepas){const w=l[[3,4,5].find(k=>l[k])-3];for(let k=0;k<3;k++){if(l[k+3]){nx.push(l[k]);continue}A.forEach((a,q)=>D[q].push(...a.getElement(q<2?l[k]:w,[])));nx.push(n++)}}
  sem.forEach((nm,k)=>{const a=A[k],C=a.getArray().constructor;p.setAttribute(nm,doc.createAccessor().setType(a.getType()).setArray(new C(D[k])).setBuffer(bf))});p.setIndices(doc.createAccessor().setType('SCALAR').setArray(new Uint32Array(nx)).setBuffer(bf));info.lepas=lepas.length}
 // tambal: lubang di jubah/rok bekas potongan ditutup kipas segitiga sewarna tepinya
 if(cfg.tambal&&info.tepi.length){
  const cur=p.getIndices().getArray(),ed=new Set();for(let t=0;t<cur.length;t+=3)for(let k=0;k<3;k++)ed.add(own[cur[t+k]]+'_'+own[cur[t+(k+1)%3]]);
  const E=info.tepi.filter(([a,b])=>ed.has(b+'_'+a)&&!ed.has(a+'_'+b)),up=new Map(),fd=i=>{while(up.has(i)&&up.get(i)!==i)i=up.get(i);return i};for(const [a,b] of E){if(!up.has(a))up.set(a,a);if(!up.has(b))up.set(b,b);up.set(fd(a),fd(b))}
  const G=new Map();for(const e of E){const r=fd(e[0]);G.has(r)?G.get(r).push(e):G.set(r,[e])}
  const sem=['POSITION','TEXCOORD_0','JOINTS_0','WEIGHTS_0'],A=sem.map(n=>p.getAttribute(n)),D=A.map(a=>Array.from(a.getArray())),nx=Array.from(cur);let n=A[0].getCount(),jml=0;const T=A[1];
  const put=(i,uv,ps)=>{A.forEach((a,k)=>{const v=k===0&&ps?ps:k===1?uv:a.getElement(i,[]);D[k].push(...v)});return n++};
  for(const L of G.values()){if(L.length<3)continue;const vs=[...new Set(L.flatMap(e=>[e[0],e[1]]))],c=[0,1,2].map(k=>vs.reduce((s,i)=>s+pos[i][k],0)/vs.length);if(vs.some(i=>len(sub(pos[i],c))>.14))continue;const rep=new Map();for(let i=0;i<own.length;i++)if(!rep.has(own[i]))rep.set(own[i],i);const uv=T.getElement(L[0][2],[]);jml++;for(const [a,b] of L)nx.push(put(rep.get(a),uv),put(rep.get(b),uv),put(rep.get(a),uv,c))}
  const bf=r.listBuffers()[0];sem.forEach((nm,k)=>{const a=A[k],C=a.getArray().constructor;p.setAttribute(nm,doc.createAccessor().setType(a.getType()).setArray(new C(D[k])).setBuffer(bf))});p.setIndices(doc.createAccessor().setType('SCALAR').setArray(new Uint32Array(nx)).setBuffer(bf));info.jml=jml}
 return `lengan ${info.Left}/${info.Right} dari ${N} gantung ${info.nh} potong ${info.cut} tambal ${info.jml??0} lepas ${info.lepas??0}`;
}
