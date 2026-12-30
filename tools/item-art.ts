// Makes the item and card pictures in public/media from your own copy of the US Dreamcast game.
// Only pictures come out. Never commit the game's files, models or textures.
//
//   node --experimental-strip-types tools/item-art.ts
//
// Needs `cwebp`, and the ERLE repo next to this one with the disc's files in work/files.
// Items are 3D models, posed as the game's Item Book does (item_preview_model_configure in the decomp).
import { execFile } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { fileURLToPath } from 'node:url'
import { promisify } from 'node:util'
import { deflateSync } from 'node:zlib'

const ROOT = fileURLToPath(new URL('..', import.meta.url)), ERLE = process.env.ERLE ?? `${ROOT}../ERLE`, F = `${ERLE}/work/files/`
const { decodeTexture } = await import(`${ERLE}/src/format/texture.ts`)
const { unpack } = await import(`${ERLE}/src/format/unpack.ts`)
const { chunksOf } = await import(`${ERLE}/src/format/chunks.ts`)
const run = promisify(execFile)
/** STILL is for lists and the first look; a spin is FRAMES pictures in COLUMNS columns, read by ItemSpin.vue. */
const STILL = 480, FRAME = 360, FRAMES = 60, COLUMNS = 10, WORKERS = 6

const CRC=new Int32Array(256).map((_,n)=>{for(let k=0;k<8;k++)n=n&1?0xedb88320^(n>>>1):n>>>1;return n})
const crc=b=>{let c=-1;for(const x of b)c=CRC[(c^x)&255]^(c>>>8);return (c^-1)>>>0}
const chunk=(t,d)=>{const b=Buffer.concat([Buffer.from(t),d]),l=Buffer.alloc(4),c=Buffer.alloc(4);l.writeUInt32BE(d.length);c.writeUInt32BE(crc(b));return Buffer.concat([l,b,c])}
function png(path,w,h,rgba){const h0=Buffer.alloc(13);h0.writeUInt32BE(w,0);h0.writeUInt32BE(h,4);h0[8]=8;h0[9]=6
const raw=Buffer.alloc((w*4+1)*h);for(let y=0;y<h;y++)Buffer.from(rgba.buffer,rgba.byteOffset+y*w*4,w*4).copy(raw,y*(w*4+1)+1)
writeFileSync(path,Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',h0),chunk('IDAT',deflateSync(raw)),chunk('IEND',Buffer.alloc(0))]))}
const rd=f=>new Uint8Array(readFileSync(F+f)), viewOf=b=>new DataView(b.buffer,b.byteOffset,b.length)
function textures(model,pixels,wanted){const v=viewOf(model),tab=v.getUint32(8,true);return Array.from({length:v.getUint32(4,true)},(_,i)=>{const a=tab+i*16;return wanted&&!wanted.includes(i)?null:decodeTexture(pixels,{width:v.getUint16(a,true),height:v.getUint16(a+2,true),type:v.getUint32(a+4,true),offset:v.getUint32(a+8,true)})})}
const d=rd('ITEM_MODEL_VQ.MDL'), v=viewOf(d), tex=textures(d,unpack(rd('ITEM_MODEL_VQ_BIN.PAC')))
const exe=viewOf(rd('1ST_READ.BIN')), X=a=>a-0x0c010000
const mul=(a,b)=>{const r=Array(12).fill(0);for(let i=0;i<3;i++)for(let j=0;j<4;j++){for(let k=0;k<3;k++)r[i*4+j]+=a[i*4+k]*b[k*4+j];if(j===3)r[i*4+3]+=a[i*4+3]}return r}
const R=(ax,t)=>{const c=Math.cos(t),s=Math.sin(t);return ax==='x'?[1,0,0,0,0,c,-s,0,0,s,c,0]:ax==='y'?[c,0,s,0,0,1,0,0,-s,0,c,0]:[c,-s,0,0,s,c,0,0,0,0,1,0]}
const T=(x,y,z)=>[1,0,0,x,0,1,0,y,0,0,1,z], BA=Math.PI*2/65536
const ap=(m,p,w)=>[0,1,2].map(i=>m[i*4]*p[0]+m[i*4+1]*p[1]+m[i*4+2]*p[2]+m[i*4+3]*w)
const COUNT={75:1,101:2,35:99,106:99}
/** The model as the game's Item Book assembles it (item_preview_model_configure). */
function build(item){
  const id=item===7||item===8?9:item===120?81:item, def=X(0x0c2738b8+52*(id+1)), e=16+id*32, n=v.getUint32(e+24,true), rec=v.getUint32(e+28,true)
  const show=Math.min(n,COUNT[item]??exe.getInt8(def+25)), wings=item===73||item===119, out=[]
  const s=[0,4,8].map(o=>exe.getFloat32(X(0x0c29e82c+12*item+o),true)), top=Math.max(...s), S=[s[0]/top,0,0,0,0,s[1]/top,0,0,0,0,s[2]/top,0]
  const base=mul(R('y',exe.getInt32(X(0x0c29f12c+12*item+4),true)*BA),S)
  for(const side of wings?[0,1]:[0]){const world=[]
    for(let p=0;p<(wings?3:show);p++){const a=rec+p*60,mesh=v.getUint32(a,true),par=v.getInt32(a+16,true),f=o=>v.getFloat32(a+o,true),r=o=>v.getInt32(a+o,true)*BA
      let m=wings&&p===0?mul(T(0,35,0),R('y',side*Math.PI)):mul(mul(mul(T(f(36),f(40),f(44)),R('z',r(56))),R('y',r(52))),R('x',r(48)))
      const q=wings?p-1:par; if(q>=0&&world[q])m=mul(world[q],m); world.push(m); if(!mesh)continue
      const g=mul(base,m)
      for(let at=mesh+24;v.getUint32(at,true);){const t=v.getInt32(at+32,true),list=v.getUint32(at,true)>>>24&7,col=[48,52,56].map(o=>v.getFloat32(at+o,true)),alpha=v.getFloat32(at+44,true);let q=at+80;const end=q+v.getUint32(at+76,true)
        while(q<end){const strip=v.getUint32(q,true)&16,c=v.getUint32(q+4,true)*(strip?1:3);q+=8;const vs=[]
          for(let k=0;k<c;k++){const full=v.getUint32(q,true)&1,w=full?q:q+8+v.getInt32(q+4,true);q+=full?32:8;const h=o=>v.getFloat32(w+o,true);vs.push({p:ap(g,[h(0),h(4),h(8)],1),n:ap(g,[h(12),h(16),h(20)],0),u:h(24),v:h(28)})}
          for(let k=0;k+2<c;k+=strip?1:3)out.push({t,list,col,alpha,v:[vs[k],vs[k+1],vs[k+2]]})}
        at=end}}}
  // A strip repeats corners to change direction, which makes triangles with no area.
  return out}
const LIGHT=(()=>{const l=[-.4,.65,.65],n=Math.hypot(...l);return l.map(x=>x/n)})()
const TURN={69:Math.PI/2}
const SMALL={7:.56,8:.78,120:.68}, SS=2
function frames(item,size,count,start=.6,only){
  const tris=build(item),pts=tris.flatMap(t=>t.v.map(q=>q.p)),lo=[0,1,2].map(k=>Math.min(...pts.map(p=>p[k]))),hi=[0,1,2].map(k=>Math.max(...pts.map(p=>p[k]))),mid=lo.map((x,k)=>(x+hi[k])/2)
  const tall=hi[1]-lo[1],rad=Math.max(...pts.map(p=>Math.hypot(p[0]-mid[0],p[2]-mid[2]))),long=tall/(2*rad)>2.1
  const pitch=long?.12:.3,roll=long?-.7:0,reach=Math.max(...pts.map(p=>Math.hypot(...p.map((x,k)=>x-mid[k])))),D=reach*5
  const view=mul(R('z',roll),R('x',pitch)),W=size*SS
  const pose=i=>mul(mul(view,R('y',start+(TURN[item]??0)+i/count*Math.PI*2)),T(-mid[0],-mid[1],-mid[2]))
  const proj=p=>{const w=D/(D-p[2]);return[p[0]*w,p[1]*w,w]}
  let L=[1e9,1e9],H=[-1e9,-1e9];for(let i=0;i<count;i++){const m=pose(i);for(const p of pts){const q=proj(ap(m,p,1));for(const k of[0,1]){L[k]=Math.min(L[k],q[k]);H[k]=Math.max(H[k],q[k])}}}
  const half=Math.max(...[0,1].map(k=>Math.max(H[k]-(L[k]+H[k])/2))),sc=W*.47/half*(SMALL[item]??1),cx=(L[0]+H[0])/2,cy=(L[1]+H[1])/2,res=[]
  const col=new Float32Array(W*W*4),z=new Float32Array(W*W)
  for(let i=0;i<count;i++){if(only!==undefined&&i!==only)continue;col.fill(0);z.fill(0);const m=pose(i)
    const V=tris.map(t=>t.v.map(q=>{const [x,y,w]=proj(ap(m,q.p,1)),n=ap(m,q.n,0);return[(x-cx)*sc+W/2,W/2-(y-cy)*sc,w,n[0]*w,n[1]*w,n[2]*w,q.u*w,q.v*w]}))
    for(const pass of[0,1])tris.forEach((t,ti)=>{if((t.list===2?1:0)!==pass)return;const[A,B,C]=V[ti],area=(B[0]-A[0])*(C[1]-A[1])-(C[0]-A[0])*(B[1]-A[1]);if(Math.abs(area)<1e-6)return
      const im=t.t>=0?tex[t.t]:null,x0=Math.max(0,Math.floor(Math.min(A[0],B[0],C[0]))),x1=Math.min(W-1,Math.ceil(Math.max(A[0],B[0],C[0]))),y0=Math.max(0,Math.floor(Math.min(A[1],B[1],C[1]))),y1=Math.min(W-1,Math.ceil(Math.max(A[1],B[1],C[1])))
      for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const PX=x+.5,PY=y+.5,b=((PX-A[0])*(C[1]-A[1])-(C[0]-A[0])*(PY-A[1]))/area,c=((B[0]-A[0])*(PY-A[1])-(PX-A[0])*(B[1]-A[1]))/area,a=1-b-c;if(a<0||b<0||c<0)continue
        const w=a*A[2]+b*B[2]+c*C[2],o=y*W+x;if(w<=z[o])continue
        let r0=255,r1=255,r2=255,r3=255
        if(im){const M=im.width-1,fx=(a*A[6]+b*B[6]+c*C[6])/w*im.width-.5,fy=(a*A[7]+b*B[7]+c*C[7])/w*im.height-.5,ix=Math.floor(fx),iy=Math.floor(fy),tx=fx-ix,ty=fy-iy,q=im.rgba,p00=((iy&M)*im.width+(ix&M))*4,p10=((iy&M)*im.width+(ix+1&M))*4,p01=((iy+1&M)*im.width+(ix&M))*4,p11=((iy+1&M)*im.width+(ix+1&M))*4,k0=(1-tx)*(1-ty),k1=tx*(1-ty),k2=(1-tx)*ty,k3=tx*ty
          r0=q[p00]*k0+q[p10]*k1+q[p01]*k2+q[p11]*k3;r1=q[p00+1]*k0+q[p10+1]*k1+q[p01+1]*k2+q[p11+1]*k3;r2=q[p00+2]*k0+q[p10+2]*k1+q[p01+2]*k2+q[p11+2]*k3;r3=q[p00+3]*k0+q[p10+3]*k1+q[p01+3]*k2+q[p11+3]*k3}
        if(!pass&&r3<128)continue;const al=pass?r3/255*t.alpha:1;if(al<.02)continue
        let nx=a*A[3]+b*B[3]+c*C[3],ny=a*A[4]+b*B[4]+c*C[4],nz=a*A[5]+b*B[5]+c*C[5];const l=Math.hypot(nx,ny,nz)||1;if(nz<0){nx=-nx;ny=-ny;nz=-nz}
        const li=.62+.5*Math.max(0,(nx*LIGHT[0]+ny*LIGHT[1]+nz*LIGHT[2])/l),j=o*4,e=1-al
        col[j]=Math.min(255,r0*li*t.col[0])*al+col[j]*e;col[j+1]=Math.min(255,r1*li*t.col[1])*al+col[j+1]*e;col[j+2]=Math.min(255,r2*li*t.col[2])*al+col[j+2]*e;col[j+3]=al+col[j+3]*e;if(!pass)z[o]=w}})
    const out=new Uint8Array(size*size*4);for(let y=0;y<size;y++)for(let x=0;x<size;x++){let r=0,g=0,b=0,a=0;for(let j=0;j<SS;j++)for(let k=0;k<SS;k++){const o=((y*SS+j)*W+x*SS+k)*4;r+=col[o];g+=col[o+1];b+=col[o+2];a+=col[o+3]}const o=(y*size+x)*4;if(a>0){out[o]=r/a;out[o+1]=g/a;out[o+2]=b/a;out[o+3]=a/SS/SS*255}}
    res.push(out)}
  return res}

/** Cards are flat pictures of about 64 x 85 pixels in the Item Book's scene, enlarged four times with a smooth (Catmull-Rom) filter. */
function card(item){
  const [m,px]=chunksOf(rd('DM04_CONNECT.BIN')),v=viewOf(m),[id,p]=item===144?[17,9]:item===145?[17,10]:item<144?[16,item-128]:item<150?[16,item-130]:[17,item-150]
  const mesh=v.getUint32(v.getUint32(16+id*32+28,true)+p*60,true),at=mesh+24,t=v.getInt32(at+32,true),im=textures(m,px,[t])[t]
  const us=[],vs=[];for(let k=0;k<4;k++){us.push(v.getFloat32(at+88+k*32+24,true)*256);vs.push(v.getFloat32(at+88+k*32+28,true)*256)}
  const u0=Math.min(...us),u1=Math.max(...us),v0=Math.min(...vs),v1=Math.max(...vs),W=256,H=340,out=new Uint8Array(W*H*4)
  const near=(x,lo,hi)=>Math.max(Math.round(lo),Math.min(Math.round(hi)-1,x)),cr=x=>{x=Math.abs(x);return x<1?1.5*x**3-2.5*x*x+1:x<2?-.5*x**3+2.5*x*x-4*x+2:0}
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const fx=u0+(x+.5)/W*(u1-u0)-.5,fy=v1-(y+.5)/H*(v1-v0)-.5,ix=Math.floor(fx),iy=Math.floor(fy),s=[0,0,0]
    for(let j=-1;j<3;j++)for(let i=-1;i<3;i++){const k=cr(fx-ix-i)*cr(fy-iy-j),o=(near(iy+j,v0,v1)*256+near(ix+i,u0,u1))*4;for(let c=0;c<3;c++)s[c]+=im.rgba[o+c]*k}
    out.set([...s.map(n=>Math.max(0,Math.min(255,n))),255],(y*W+x)*4)}
  return{W,H,out}}

const work=mkdtempSync(`${tmpdir()}/item-art-`)
async function save(path,w,h,rgba,...options){const file=`${work}/${path.replace(/\W/g,'_')}.png`;png(file,w,h,rgba);await run('cwebp',['-quiet','-m','6',...options,file,'-o',`${ROOT}public${path}`]);rmSync(file)}
const load=f=>JSON.parse(readFileSync(`${ROOT}src/data/${f}.json`,'utf8')), gameIndex=r=>Number(r.provenance.evidence.find(e=>e.source==='game').locator.split(' ').pop())

const share=process.argv[2]===undefined?null:Number(process.argv[2])
if(share===null){
  mkdirSync(`${ROOT}public/media/items/spin`,{recursive:true})
  await Promise.all(Array.from({length:WORKERS},(_,i)=>run(process.execPath,['--no-warnings','--experimental-strip-types',fileURLToPath(import.meta.url),String(i)])))
  for(const r of [...load('materials'),...load('essences')]){const {W,H,out}=card(gameIndex(r));await save(r.media,W,H,out,'-q','85')}
}else for(const [i,r] of load('items').entries()){
  if(i%WORKERS!==share)continue
  const id=gameIndex(r);await save(r.media,STILL,STILL,frames(id,STILL,FRAMES,.6,0)[0],'-q','80')
  const W=COLUMNS*FRAME,H=Math.ceil(FRAMES/COLUMNS)*FRAME,o=new Uint8Array(W*H*4)
  frames(id,FRAME,FRAMES).forEach((f,i)=>{for(let y=0;y<FRAME;y++)o.set(f.subarray(y*FRAME*4,(y+1)*FRAME*4),((Math.floor(i/COLUMNS)*FRAME+y)*W+i%COLUMNS*FRAME)*4)})
  await save(r.spin,W,H,o,'-q','50','-alpha_q','60')
}
rmSync(work,{recursive:true})
