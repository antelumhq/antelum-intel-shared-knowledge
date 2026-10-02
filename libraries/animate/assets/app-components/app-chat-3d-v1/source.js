import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js';
import {CLAUDE_LOGO,OPENAI_LOGO,FONT_DATA} from './embedded-assets.js';
const clamp=x=>Math.max(0,Math.min(1,x));
const ease=x=>{x=clamp(x);return x===0||x===1?x:x<.5?2**(20*x-10)/2:(2-2**(-20*x+10))/2;};
let fontReady;
function getFont(){return fontReady??=(async()=>{const f=new FontFace('AppOutfit',`url(${FONT_DATA})`,{weight:'100 900'});await f.load();document.fonts.add(f)})();}
function loadImage(src){return new Promise((resolve,reject)=>{const i=new Image();i.onload=()=>resolve(i);i.onerror=reject;i.src=src;});}
function rounded(ctx,x,y,w,h,r,fill){ctx.fillStyle=fill;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill();}
function canvasTexture(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;const texture=new THREE.CanvasTexture(c);texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=8;return {canvas:c,ctx:c.getContext('2d'),texture};}
export async function create({container,variant='claude-code',width=1920,height=1080,prompt,transparent=true,pass=3}={}){
 if(!container)throw Error('container required');await getFont();
 const isClaude=variant==='claude-code',logo=await loadImage(isClaude?CLAUDE_LOGO:OPENAI_LOGO),title=isClaude?'Claude Code':'Codex';
 prompt=prompt||(isClaude?'Build a launch page.':'Turn this idea into an app.');
 const renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});renderer.setPixelRatio(1);renderer.setSize(width,height);renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;renderer.setClearColor(0xf2efe8,transparent?0:1);container.appendChild(renderer.domElement);
 const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(33,width/height,.1,100),group=new THREE.Group();group.name=title+' editable app window';scene.add(group);
 const pmrem=new THREE.PMREMGenerator(renderer),room=new RoomEnvironment(),env=pmrem.fromScene(room,.04);scene.environment=env.texture;room.dispose();pmrem.dispose();
 scene.add(new THREE.HemisphereLight(0xffffff,0xb2a99a,2));const key=new THREE.DirectionalLight(0xffffff,4);key.position.set(-4,6,8);scene.add(key);const rim=new THREE.DirectionalLight(0xfff4e5,2);rim.position.set(5,2,-4);scene.add(rim);
 const objects=[],textures=[];let dims,lastTime=0,stats={};
 const metal=new THREE.MeshPhysicalMaterial({color:isClaude?0xa99a88:0x8d939a,metalness:.86,roughness:pass>=2?.2:.55,clearcoat:pass>=2?1:0,clearcoatRoughness:.17});
 const dark=new THREE.MeshPhysicalMaterial({color:0x252625,metalness:.4,roughness:.3});
 const white=new THREE.MeshPhysicalMaterial({color:isClaude?0xf7f4ec:0xfafafa,roughness:.44,clearcoat:.24});
 const accent=new THREE.MeshPhysicalMaterial({color:isClaude?0xc97757:0x262727,roughness:.23,metalness:.18,clearcoat:.9});
 function mesh(geometry,material,name,x,y,z){const m=new THREE.Mesh(geometry,material);m.name=name;m.position.set(x,y,z);group.add(m);objects.push(m);return m;}
 function box(w,h,d,r,mat,name,x=0,y=0,z=0){return mesh(new RoundedBoxGeometry(w,h,d,pass>=2?5:2,r),mat,name,x,y,z);}
 function plane(w,h,t,name,x,y,z){textures.push(t.texture);return mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t.texture,transparent:true,toneMapped:false}),name,x,y,z);}
 function rebuild(){for(const m of objects){group.remove(m);m.geometry.dispose();if(m.material.map)m.material.dispose();}objects.length=0;for(const t of textures)t.dispose();textures.length=0;
  const compact=width/height<1.4,W=compact?6.2:8.4,H=compact?6.5:5.4;dims={compact,W,H};
  box(W,H,.24,.18,metal,'Beveled solid app chassis');
  if(pass>=2){box(W-.07,H-.07,.12,.17,dark,'Dark inset perimeter',0,0,.14);box(W-.16,H-.16,.07,.15,white,'Recessed app surface',0,0,.21);box(W-.2,H-.2,.02,.14,white,'Rear enamel panel',0,0,-.132);}
  const ui=canvasTexture(compact?1240:1680,compact?1300:1080);dims.ui=ui;
  plane(W-.21,H-.21,ui,'App interface texture',0,0,pass>=2?.253:.135);
  const baseZ=pass>=2?.29:.16;
  for(let n=0;n<3;n++){const mat=new THREE.MeshPhysicalMaterial({color:[0xf17567,0xf3c56b,0x94bb91][n],roughness:.25,metalness:.12,clearcoat:.6});mesh(new THREE.CylinderGeometry(.064,.064,.032,32),mat,'Window control '+n,-W/2+.34+n*.23,H/2-.29,baseZ).rotation.x=Math.PI/2;}
  if(pass>=2){box(W-1.02,1.35,.12,.18,white,'Raised prompt composer',.17,-H/2+1.14,.32);box(.48,.48,.11,.18,accent,'Physical send button',W/2-.66,-H/2+.79,.43);}
  const input=canvasTexture(compact?1040:1480,270);dims.input=input;
  plane(W-1.08,1.28,input,'Dynamic typing texture',.17,-H/2+1.14,pass>=2?.392:.16);
  if(pass>=2){const arrow=canvasTexture(128,128);arrow.ctx.fillStyle='white';arrow.ctx.font='500 95px AppOutfit';arrow.ctx.textAlign='center';arrow.ctx.fillText('↑',64,93);arrow.texture.needsUpdate=true;plane(.36,.36,arrow,'Send arrow',W/2-.66,-H/2+.79,.492);}
  const distH=H/(2*Math.tan(THREE.MathUtils.degToRad(33/2))),distW=W/(2*Math.tan(THREE.MathUtils.degToRad(33/2))*camera.aspect);camera.position.set(0,0,Math.max(distH,distW)*(pass>=3?1.15:1.24));dims.baseCameraZ=camera.position.z;camera.lookAt(0,0,0);
 }
 function drawUI(t){const {compact,ui,input}=dims,c=ui.ctx,w=ui.canvas.width,h=ui.canvas.height;const bg=isClaude?'#f7f4ed':'#fafafa',ink='#252625';c.clearRect(0,0,w,h);rounded(c,0,0,w,h,32,bg);c.fillStyle=isClaude?'#ebe7df':'#efefef';c.fillRect(0,0,w,110);c.fillStyle=ink;c.textAlign='center';c.font='500 48px AppOutfit';c.fillText(title,w/2,69);c.strokeStyle=isClaude?'#dad5cd':'#dedede';c.lineWidth=2;c.beginPath();c.moveTo(0,111);c.lineTo(w,111);c.stroke();
  const logoSize=compact?230:200,centerY=compact?430:345;c.drawImage(logo,w/2-logoSize/2,centerY-logoSize/2,logoSize,logoSize);c.textAlign='center';c.fillStyle=ink;c.font=`500 ${pass>=3?compact?74:68:58}px AppOutfit`;c.fillText(isClaude?'What shall we build?':'Let’s build something.',w/2,centerY+logoSize/2+95);
  
  ui.texture.needsUpdate=true;
  const x=input.ctx,iw=input.canvas.width,ih=input.canvas.height;x.clearRect(0,0,iw,ih);rounded(x,0,0,iw,ih,28,'#ffffff');x.strokeStyle=isClaude?'#d6cec1':'#d8dadb';x.lineWidth=3;x.beginPath();x.roundRect(2,2,iw-4,ih-4,27);x.stroke();
  const progress=clamp((t-.65)/1.5),length=Math.floor(progress*prompt.length),visible=prompt.slice(0,length);x.fillStyle='#272827';x.font=`400 ${pass>=3?60:50}px AppOutfit`;x.textAlign='left';const maxW=iw-100,words=visible.split(' ');let line='',lines=[];for(const word of words){if(x.measureText(line+word).width>maxW&&line){lines.push(line.trim());line=word+' ';}else line+=word+' ';}lines.push(line.trim());lines.slice(0,2).forEach((l,i)=>x.fillText(l,42,82+i*70));if(t<2.15||Math.floor(t*4)%2===0){const last=lines[Math.min(1,lines.length-1)]||'';x.fillRect(Math.min(iw-45,42+x.measureText(last).width+8),35+(Math.min(1,lines.length-1))*70,4,55);}x.fillStyle='#827d74';x.font='400 34px AppOutfit';x.fillText('+',42,230);if(pass<2){x.fillStyle=isClaude?'#c97757':'#252625';x.beginPath();x.arc(iw-58,212,30,0,Math.PI*2);x.fill();}
  input.texture.needsUpdate=true;stats={time:t,variant,prompt,visiblePrompt:visible,typedCharacters:length,typingStart:.65,typingEnd:2.15,compact,meshCount:objects.length,appearanceMaxSeconds:3};
 }
 function renderAt(seconds){const t=Math.max(0,Number(seconds)||0);lastTime=t;group.visible=t<3;drawUI(Math.min(3,t));const turn=ease(t/.5),drift=clamp((t-.5)/2.5)*THREE.MathUtils.degToRad(pass>=3?12:24);camera.position.z=dims.baseCameraZ+(t<.5?dims.W/2*Math.abs(Math.sin((1-turn)*-Math.PI*2)):0);group.rotation.set(pass>=3?-.035:-.08,(1-turn)*-Math.PI*2+drift,pass>=3?-.018:-.04);renderer.domElement.style.opacity=String(clamp(t/.1));renderer.render(scene,camera);stats={...stats,yRotation:group.rotation.y,rotationY:group.rotation.y,opacity:clamp(t/.1),typedText:stats.visiblePrompt,realGeometry:true,entryBlur:false};return stats;}
 function resize(w,h){width=w;height=h;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h);rebuild();return renderAt(lastTime);}
 async function exportGLB(){const previous=lastTime;renderAt(2.5);const data=await new GLTFExporter().parseAsync(group,{binary:true,onlyVisible:true});renderAt(previous);return data;}
 function dispose(){for(const m of objects){m.geometry.dispose();m.material.dispose();}for(const t of textures)t.dispose();env.dispose();renderer.dispose();renderer.domElement.remove();}
 rebuild();renderAt(0);return {renderAt,resize,dispose,exportGLB,group,renderer,camera,getState:()=>stats};
}
