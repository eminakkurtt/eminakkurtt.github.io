function follow(v){
 const canvas=document.createElement('canvas')
 canvas.width=1920;canvas.height=1080;canvas.className=v.className
 canvas.setAttribute('aria-hidden','true')
 const ctx=canvas.getContext('2d')
 if(!ctx)return
 v.after(canvas)
 const tracks=[[37,166],[37,166],[37,167],[37,167],[38,168],[38,168],[40,170],[40,170],[41,172],[41,172],[43,175],[43,175],[45,177],[45,177],[48,181],[48,181],[51,185],[54,188],[54,188],[58,193],[58,193],[63,200],[62,200],[66,205],[66,205],[72,210],[72,210],[76,215],[76,215],[81,221],[81,221],[88,227],[88,227],[93,234],[93,234],[101,242],[106,248],[106,248],[106,248],[113,255],[120,261],[120,261],[126,267],[126,267],[132,274],[132,274],[137,279],[137,279],[142,284],[142,284],[149,291],[149,291],[155,296],[155,297],[161,302],[161,302],[167,308],[167,308],[174,313],[174,313],[179,317],[183,320],[183,320],[188,325],[188,325]]
 const patch=document.createElement('canvas')
 patch.width=420;patch.height=124
 const pc=patch.getContext('2d',{willReadFrequently:true})
 const clamp=(x,a,b)=>Math.min(b,Math.max(a,x))
 let raw,paint,frame=-1,raf=0,px,py,x=0,y=0,aimX=0,aimY=0,wanted=38
 const frames=new Map()
 function load(f){
   if(frames.has(f))return
   const img=new Image()
   img.onload=()=>{frames.set(f,img);wake()}
   img.src='./gaze/'+f+'.webp'
   frames.set(f,null)
 }
function blueIris(raw,cx,cy){
 for(let y=cy-28;y<=cy+28;y++)for(let x=cx-28;x<=cx+28;x++){
   const k=(y*420+x)*4
   const r=raw[k],g=raw[k+1],b=raw[k+2]
   const unit=v=>Math.max(0,Math.min(1,v))
   // Fade into the dark pupil, leaving the bright reflections and whites intact.
   const mix=unit((r-31)/29)*unit((179-r)/50)*unit((r-g-7)/21)
   if(!mix)continue
   const shade=Math.max(0,r-42)*unit((24-Math.hypot(x-cx,y-cy))/5)
   raw[k]=r+(27+shade*.62-r)*mix
   raw[k+1]=g+(46+shade*1.02-g)*mix
   raw[k+2]=b+(67+shade*1.30-b)*mix
 }
}
 function capture(f,img){
   frame=f
   ctx.drawImage(img,0,0)
   pc.drawImage(img,1160,335,420,124,0,0,420,124)
   raw=pc.getImageData(0,0,420,124).data
   for(const cx of tracks[f])blueIris(raw,cx,63)
   paint=pc.createImageData(420,124)
   v.style.opacity='0'
 }
 function eye(cx,cy,dx,dy,rx){
   const a=paint.data
   for(let j=cy-46;j<=cy+46;j++){
     for(let i=cx-rx;i<=cx+rx;i++){
       const ux=i-cx,uy=j-cy
       let s=1
       for(let n=0;n<3;n++){
         const ax=Math.abs(ux-dx*s),ay=Math.abs(uy-dy*s)
         s=clamp(Math.min((rx-Math.abs(ux))/(rx-21-Math.sign(ux)*dx),(45-Math.abs(uy))/(45-22-Math.sign(uy)*dy)),0,1)
         if(ax<20&&ay<20)s=1
       }
       s*=clamp((1.25-(ux/rx)**2-(uy/45)**2)*2.6,0,1)
       if(!s)continue
       const X=i-dx*s,Y=j-dy*s,u=Math.floor(X),w=Math.floor(Y),fx=X-u,fy=Y-w
       const o=4*(j*420+i),k=4*(w*420+u)
       for(let c=0;c<3;c++)a[o+c]=(raw[k+c]*(1-fx)+raw[k+c+4]*fx)*(1-fy)+(raw[k+c+1680]*(1-fx)+raw[k+c+1684]*fx)*fy
     }
   }
 }
 function tick(){
   raf=0
   const r=canvas.getBoundingClientRect()
   if(!r.width||r.bottom<0)return
   const wide=getComputedStyle(canvas).objectFit==='contain'
   const zoom=(wide?Math.min:Math.max)(r.width/1920,r.height/1080)
   const left=r.left+(r.width-1920*zoom)*(wide?1:innerWidth<768?.79:.70)
   const dx=(px??left+1350*zoom)-left-1350*zoom,dy=(py??r.top+396*zoom)-r.top-396*zoom
   const dist=Math.hypot(dx,dy,65*zoom)
   aimX=dx/dist;aimY=dy/dist
   x+=(aimX-x)*.24;y+=(aimY-y)*.24
   wanted=Math.round(38+12*x)
   load(wanted)
   let nearest=-1
   for(const [f,img] of frames)if(img&&(nearest<0||Math.abs(f-wanted)<Math.abs(nearest-wanted)))nearest=f
   if(nearest>=0&&nearest!==frame)capture(nearest,frames.get(nearest))
   if(raw){
     paint.data.set(raw)
     const [l,h]=tracks[frame]
     const k=frame-38
     const offset=clamp(x*24-k*1.55,-11,11)
     eye(l,63,offset,16*y,43)
     eye(h,k<0?64:62,offset,16*y,43)
     ctx.putImageData(paint,1160,335)
   }
   if(Math.abs(x-aimX)+Math.abs(y-aimY)>.001)wake()
 }
 function wake(){if(!raf)raf=requestAnimationFrame(tick)}
 function move(e){px=e.clientX;py=e.clientY;wake()}
 function reset(){px=py=undefined;wake()}
 load(38)
 load(26)
 load(50)
 for(let n=1;n<=12;n++){load(38-n);load(38+n)}
 window.addEventListener('mousemove',move,{passive:true})
 window.addEventListener('pointermove',move,{passive:true})
 window.addEventListener('pointerdown',move,{passive:true})
 window.addEventListener('resize',wake)
 window.addEventListener('scroll',wake,{passive:true})
 document.documentElement.addEventListener('pointerleave',reset)
 window.addEventListener('blur',reset)
 wake()
}
