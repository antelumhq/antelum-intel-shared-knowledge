(function(){
// Brightness functions copied from /robo references/dot-backgrounds.html.
function fSwell(u,v,t){ const base=0.70+0.05*Math.sin(u*2.6+t*0.5); const rip=0.018*Math.sin(u*16-t*1.5)+0.012*Math.sin(u*27+t*1.0); const c=base+rip; const d=v-c; if(d<0) return 0; if(d<0.01) return 1; return Math.min(1,0.35+d*2.3); }
function fSwellHot(u,v,t){ const base=0.70+0.05*Math.sin(u*2.6+t*0.5); const head=(t*0.10)%1.2-0.1; return (Math.abs(v-base)<0.014 && Math.abs(u-head)<0.06)?1:0; }
function fTide(u,v,t){ const edge=0.42+0.12*Math.sin(t*0.55); const x=u/edge; if(x>1) return 0; return (1-x)*(0.55+0.12*Math.sin(v*7+t*1.1)); }
function fGate(u,v,t){ const w=0.26+0.05*Math.sin(t*0.7); let m=0; if(u<w) m=1-u/w; else if(u>1-w) m=1-(1-u)/w; return m*(0.6+0.18*Math.sin(v*6-t*1.2)); }
// Exact getrubric.app bgFn; opacity is applied once by the renderer.
function fRubric(u,v,t){const TAU=Math.PI*2,base=.78+.05*Math.sin(u*3+t*TAU/12),ripple=.018*Math.sin(u*22+t*TAU/4)+.012*Math.sin(u*35-t*TAU/3+2),d=v-base-ripple;if(d<0)return 0;if(d<.008)return 1;return Math.min(1,.4+d*3);}
function mount(host,{kind='swell',aspect='wide'}={}){
 const canvas=document.createElement('canvas'),w=aspect==='portrait'?540:960,h=aspect==='portrait'?960:540;canvas.width=w;canvas.height=h;canvas.style.cssText='width:100%;height:100%;object-fit:contain;display:block';host.replaceChildren(canvas);const ctx=canvas.getContext('2d'),fn={swell:fSwell,tide:fTide,gateway:fGate,rubric:fRubric}[kind]||fSwell;
 if(kind==='rubric'){const renderAt=t=>{ctx.globalAlpha=1;ctx.fillStyle='#f2efe8';ctx.fillRect(0,0,w,h);ctx.fillStyle='#1c1a16';ctx.globalAlpha=.30;for(let y=3;y<h;y+=6)for(let x=3;x<w;x+=6){const b=fn(x/w,y/h,t);if(b<=.02)continue;ctx.beginPath();ctx.arc(x,y,Math.min(1.2,b*1.2),0,Math.PI*2);ctx.fill();}ctx.globalAlpha=1;};renderAt(0);return{renderAt,dispose(){canvas.remove();}};}
 const renderAt=t=>{ctx.fillStyle='#f2efe8';ctx.fillRect(0,0,w,h);for(let y=5;y<h;y+=10)for(let x=5;x<w;x+=10){const b=fn(x/w,y/h,t);if(b>.02){ctx.fillStyle='rgba(28,26,22,.45)';ctx.beginPath();ctx.arc(x,y,Math.min(3.8,b*3.8),0,Math.PI*2);ctx.fill();}if(kind==='swell'&&fSwellHot(x/w,y/h,t)>.02){ctx.fillStyle='#ff6b1a';ctx.beginPath();ctx.arc(x,y,3.8,0,Math.PI*2);ctx.fill();}}};renderAt(0);return{renderAt,dispose(){canvas.remove();}};
}
window.RoboBackgrounds={mount,functions:{swell:fSwell,tide:fTide,gateway:fGate,rubric:fRubric}};
})();
