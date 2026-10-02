/* Animate diagram patterns. Original reusable source. No runtime dependencies. */
(function (global) {
  'use strict';
  const palette = { paper: '#f2efe8', card: '#faf8f2', ink: '#1c1a16', muted: '#6f6a5c', line: '#c8bfae', orange: '#ff6b1a' };
  const icons = {
    message: ['............','..kkkkkkkk..','.kkkkkkkkkk.','.kk......kk.','.kk.oooo.kk.','.kk......kk.','.kkkkkkkkkk.','..kkkkkkkk..','..kkk.......','..kk........','............','............'],
    camera: ['............','....kkkk....','..kkkkkkkk..','.kkkkkkkkkk.','.kk..kk..kk.','.kk.kook.kk.','.kk.kook.kk.','.kk..kk..kk.','.kkkkkkkkkk.','..kkkkkkkk..','............','............'],
    article: ['..kkkkkk....','..kkkkkkk...','..kkkkkkkk..','..kk....kk..','..kk.oo.kk..','..kk....kk..','..kk.kk.kk..','..kk....kk..','..kk.kk.kk..','..kkkkkkkk..','..kkkkkkkk..','............'],
    audio: ['.....kk.....','....kkkk....','....kkkk....','....kook....','....kook....','....kkkk....','..k.kkkk.k..','..kk....kk..','...kkkkkk...','.....kk.....','...kkkkkk...','............'],
    code: ['............','...kk..kk...','..kk....kk..','.kk......kk.','kk...oo...kk','.kk......kk.','..kk....kk..','...kk..kk...','............','..kkkkkkkk..','............','............'],
    model: ['....kkkk....','..kkkkkkkk..','.kk..kk..kk.','.kk..kk..kk.','kkkkkookkkkk','kkkkkookkkkk','.kk..kk..kk.','.kk..kk..kk.','..kkkkkkkk..','....kkkk....','............','............'],
    tools: ['.kk....kk...','.kk....kk...','.kkkkkkkk...','..kkkkkk....','...kkkk.....','....kk......','....kk......','....kk......','....oo......','...kkkk.....','...kkkk.....','............'],
    memory: ['...kkkkkk...','..kkkkkkkk..','..kk....kk..','..kkkkkkkk..','..kk....kk..','..kk.oo.kk..','..kkkkkkkk..','..kk....kk..','..kk....kk..','..kkkkkkkk..','...kkkkkk...','............'],
    loop: ['...kkkkkk...','..kkkkkkkk..','.kk......kk.','.kk......kk.','kkk......kk.','.kk......kk.','.........kk.','.kk......kk.','.kk......kk.','..kkkkkook..','...kkkkkk...','............'],
    plug: ['...kk..kk...','...kk..kk...','...kk..kk...','..kkkkkkkk..','..kkkookkk..','..kkkkkkkk..','...kkkkkk...','....kkkk....','.....kk.....','.....kk.....','.....kk.....','............'],
    search: ['...kkkkk....','..kkkkkkk...','.kk.....kk..','.kk..o..kk..','.kk.....kk..','..kkkkkkk...','...kkkkkk...','........kk..','.........kk.','..........kk','............','............'],
    cloud: ['............','....kkkk....','...kkkkkk...','..kkkkkkkk..','.kkkkkkkkkk.','kkkkkookkkkk','kkkkkkkkkkkk','.kkkkkkkkkk.','............','............','............','............'],
    design: ['.kkkk.kkkk..','.kkkk.kkkk..','.kkkk.kkkk..','.kkkk.kkkk..','............','.kkkk.oooo..','.kkkk.oooo..','.kkkk.oooo..','.kkkk.oooo..','............','............','............'],
    shield: ['..kkkkkkkk..','.kkkkkkkkkk.','.kk......kk.','.kk..oo..kk.','.kk..oo..kk.','.kk......kk.','..kk....kk..','..kk....kk..','...kk..kk...','....kkkk....','.....kk.....','............']
  };
  const agents = {
    robo: [[0,0,1,0],[1,1,1,1],[1,1,1,1],[1,0,1,1],[1,1,1,1],[1,1,1,1],[1,0,0,1],[0,0,0,0]],
    devo: [[0,0,1,0],[0,1,1,1],[1,1,1,1],[0,1,0,1],[0,1,1,1],[1,1,1,0],[0,0,1,0],[0,0,0,0]],
    eddo: [[0,0,1,0],[0,0,1,1],[0,1,1,1],[0,1,0,1],[0,1,1,1],[1,1,1,1],[1,0,1,0],[0,0,0,0]],
    bizo: [[1,0,0,0],[1,1,0,0],[0,1,1,1],[0,1,1,1],[1,1,0,1],[0,1,1,1],[0,1,0,1],[0,0,0,0]],
    como: [[0,0,1,0],[0,0,1,1],[0,1,1,1],[1,1,0,1],[1,1,1,1],[1,1,1,1],[1,0,0,1],[0,0,0,0]],
    asto: [[0,0,1,1],[0,1,1,1],[1,1,1,1],[1,1,0,1],[1,1,1,1],[0,1,1,1],[0,0,1,1],[0,0,0,0]]
  };
  const defaults = {
    collection: { title: 'Many-to-one collection', output: 'Brief', outputIcon: 'article', items: [{ label: 'Posts', icon: 'message' }, { label: 'Images', icon: 'camera' }, { label: 'Articles', icon: 'article' }, { label: 'Audio', icon: 'audio' }] },
    hub: { title: 'Hub-and-spoke system', output: 'Model', outputIcon: 'model', items: [{ label: 'Tools', icon: 'tools' }, { label: 'Memory', icon: 'memory' }, { label: 'Loop', icon: 'loop' }, { label: 'API', icon: 'plug' }, { label: 'Search', icon: 'search' }, { label: 'Files', icon: 'article' }] },
    orbit: { title: 'Orbital ecosystem', output: 'Tools', items: [{ label: 'Model', icon: 'model' }, { label: 'Code', icon: 'code' }, { label: 'Cloud', icon: 'cloud' }, { label: 'Search', icon: 'search' }, { label: 'Memory', icon: 'memory' }, { label: 'Chat', icon: 'message' }, { label: 'Design', icon: 'design' }, { label: 'Build', icon: 'tools' }] },
    strip: { title: 'Tool category strip', items: [{ label: 'Model', icon: 'model' }, { label: 'Tools', icon: 'tools' }, { label: 'Memory', icon: 'memory' }] },
    numbered: { title: 'Numbered-input convergence', output: 'Installer', outputIcon: 'code', items: [{ label: 'Draft', icon: 'article' }, { label: 'Theme', icon: 'design' }, { label: 'Logic', icon: 'code' }] },
    globe: { title: 'Globe / agent network', output: 'Agent network', items: [{ icon: 'robo' }, { icon: 'devo' }, { icon: 'eddo' }, { icon: 'bizo' }, { icon: 'como' }, { icon: 'asto' }] },
    'icon-title': { title: 'Icon Title', output: 'Your tool', outputIcon: 'tools', items: [] },
    burst: { title: 'Generated image burst', items: [{label:'Concept one',icon:'design',image:''},{label:'Concept two',icon:'camera',image:''},{label:'Concept three',icon:'article',image:''}] }
  };
  const clamp = x => Math.max(0, Math.min(1, x));
  const ease = x => { const p=clamp(x); return p===0||p===1?p:p<.5?Math.pow(2,20*p-10)/2:(2-Math.pow(2,-20*p+10))/2; };
  const esc = x => String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
  function validate(config,kind) {
    if(!config || !Array.isArray(config.items) || config.items.length>8) throw Error('Use an items array with at most eight entries.');
    for(const text of [config.output,...config.items.map(a=>a.label)].filter(Boolean)) if(typeof text!=='string'||text.length>24)throw Error('Labels must be text with at most 24 characters.');
    for(const key of [config.outputIcon,...config.items.map(a=>a.icon)].filter(Boolean)) if(!icons[key]&&!agents[key])throw Error('Unknown icon: '+key+'. Choose a listed icon key.');
    const maxItems={collection:4,hub:6,orbit:8,strip:3,numbered:3,globe:6,'icon-title':0,burst:3}[kind];if(maxItems!==undefined&&config.items.length>maxItems)throw Error('This pattern supports at most '+maxItems+' items.');
    return JSON.parse(JSON.stringify(config));
  }
  function pixel(key,x,y,size,accent=false) {
    let grid=icons[key], colors={k:palette.ink,o:palette.orange};
    if(agents[key]){grid=agents[key].map(row=>row.concat([...row].reverse()).map(v=>v?'k':'.').join(''));if(accent)colors.k=palette.orange;}
    if(!grid)grid=icons.tools;const cell=size/grid[0].length;let out='';
    grid.forEach((row,iy)=>[...row].forEach((v,ix)=>{if(v!=='.')out+=`<rect x="${x+ix*cell}" y="${y+iy*cell}" width="${cell+.01}" height="${cell+.01}" fill="${colors[v]}"/>`;}));return `<g shape-rendering="crispEdges">${out}</g>`;
  }
  function build(kind, config, time=6, aspect='wide') {
    if(!defaults[kind])throw Error('Unknown pattern');const c=validate(config||defaults[kind]),p=aspect==='portrait',W=p?1080:1920,H=p?1920:1080,cx=W/2,cy=H/2,t=Number.isFinite(time)?Math.max(0,Math.min(6,time)):6;
    const maxItems={collection:4,hub:6,orbit:8,strip:3,numbered:3,globe:6,'icon-title':0,burst:3}[kind];if(c.items.length>maxItems)throw Error('This pattern supports at most '+maxItems+' items.');
    let serial=0,defs='',back='',front='';const labelSize=p?42:38;
    function text(x,y,label,size=labelSize,family='Outfit',fill=palette.ink){return `<text x="${x}" y="${y}" text-anchor="middle" fill="${fill}" font-family="${family},${family==='Copernicus'?'Georgia':'Arial'},serif" font-weight="${family==='Copernicus'?700:500}" font-size="${size}">${esc(label)}</text>`;}
    function reveal(markup,x,y,start,scaleFrom=.78,dx=0,dy=52){const q=ease((t-start)/.4),id='motion'+serial++;const blur=24*Math.sin(Math.PI*q);defs+=`<filter id="${id}" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="${blur}"/></filter>`;return `<g data-reveal="${start}" opacity="${q}" transform="translate(${x+(1-q)*dx} ${y+(1-q)*dy}) scale(${scaleFrom+(1-scaleFrom)*q}) translate(${-x} ${-y})" filter="url(#${id})">${markup}</g>`;}
    function node(x,y,item,start,size=160,number=null){let markup=`<rect x="${x-size/2+7}" y="${y-size/2+10}" width="${size}" height="${size}" rx="24" fill="#d8d0bf" opacity=".55"/><rect x="${x-size/2}" y="${y-size/2}" width="${size}" height="${size}" rx="24" fill="${palette.card}" stroke="${palette.line}" stroke-width="2"/>`;
      markup+=pixel(item.icon||'tools',x-size*.3,y-size*.3,size*.6,item.icon==='robo');
      if(number!==null)markup+=`<rect x="${x-size/2-17}" y="${y-size/2-17}" width="56" height="56" rx="8" fill="${palette.orange}"/>`+text(x-size/2+11,y-size/2+24,number,35,'Outfit','#fff');
      if(item.label)markup+=text(x,y+size/2+58,item.label,labelSize);
      front+=reveal(markup,x,y,start,.75,0,50);return {x,y};
    }
    function link(a,b,start,curve=0,orth=false){const progress=ease((t-start)/.6),x1=a.x,y1=a.y,x2=b.x,y2=b.y,dx=x2-x1,dy=y2-y1;let d;
      if(orth)d=`M${x1} ${y1} H${x1+dx*.5} V${y2} H${x2}`;
      else d=`M${x1} ${y1} C${x1+dx*.25+curve} ${y1+dy*.75} ${x1+dx*.75+curve} ${y1+dy*.25} ${x2} ${y2}`;
      back+=`<path d="${d}" pathLength="1" fill="none" stroke="${palette.line}" stroke-width="4" stroke-dasharray="1" stroke-dashoffset="${1-progress}" opacity="${clamp((t-start)*4)}"/>`;
      if(t>start+.5&&t<5.8){const q=((t-start-.5)/1.6)%1;let x,y;if(orth){if(q<.25){x=x1+dx*(q*2);y=y1;}else if(q<.75){x=x1+dx*.5;y=y1+dy*((q-.25)*2);}else{x=x1+dx*(.5+(q-.75)*2);y=y2;}}else{const v=1-q;x=v*v*v*x1+3*v*v*q*(x1+dx*.25+curve)+3*v*q*q*(x1+dx*.75+curve)+q*q*q*x2;y=v*v*v*y1+3*v*v*q*(y1+dy*.75)+3*v*q*q*(y1+dy*.25)+q*q*q*y2;}
      back+=`<circle cx="${x}" cy="${y}" r="10" fill="${palette.orange}"/><circle cx="${x}" cy="${y}" r="22" fill="${palette.orange}" opacity=".10"/>`;}
    }
    const items=c.items;
    if(kind==='collection'){
      const dest={x:cx,y:p?1430:770};items.forEach((item,i)=>{const n=items.length,cols=p?Math.min(2,n):n;const x=p?(cols===1?cx:260+(i%cols)*560):280+i*(1360/Math.max(1,n-1));const y=p?420+Math.floor(i/cols)*420:285;node(x,y,item,.15+i*.25,p?170:180);link({x,y:y+85},{x:dest.x,y:dest.y-105},.6+i*.25,(x-cx)*-.12);});node(dest.x,dest.y,{icon:c.outputIcon,label:c.output},1.65,p?240:220);
    } else if(kind==='hub'){
      const ports=items.map((item,i)=>{const top=i<Math.ceil(items.length/2);return p?{x:top?175:905,y:520+(i%3)*420}:{x:340+(i%3)*620,y:top?215:805};});
      ports.forEach((a,i)=>{node(a.x,a.y,items[i],.35+i*.28,p?145:150);link({x:cx,y:cy},a,.5+i*.28,0,true);});node(cx,cy,{icon:c.outputIcon,label:c.output},0,p?230:220);
    } else if(kind==='orbit'){
      const rx=p?360:670,ry=p?595:350;back+=`<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="none" stroke="${palette.line}" stroke-dasharray="3 14" stroke-width="3"/>`;
      items.forEach((item,i)=>{const angle=-Math.PI/2+i*Math.PI*2/items.length,x=cx+Math.cos(angle)*rx,y=cy+Math.sin(angle)*ry;node(x,y,item,.3+i*.22,p?132:132);});front+=reveal(text(cx,cy+30,items.length,p?188:174,'Copernicus')+text(cx,cy+110,c.output,56,'Copernicus'),cx,cy,0);
    } else if(kind==='strip'){
      items.slice(0,3).forEach((item,i)=>node(p?cx:440+i*520,p?400+i*510:475,item,.15+i*.5,p?260:270));
    } else if(kind==='numbered'){
      const dest={x:p?795:1370,y:cy};items.slice(0,3).forEach((item,i)=>{const a={x:p?225:430,y:p?470+i*470:200+i*310};node(a.x,a.y,item,.1+i*.35,p?170:165,i+1);link({x:a.x+85,y:a.y},{x:dest.x-105,y:dest.y},.65+i*.35,0,true);});node(dest.x,dest.y,{icon:c.outputIcon,label:c.output},1.7,p?210:240);
    } else if(kind==='globe'){
      const r=p?235:275;let sphere=`<circle cx="${cx}" cy="${cy}" r="${r}" fill="${palette.card}" stroke="${palette.ink}" stroke-width="4"/>`;
      for(const v of [.3,.65])sphere+=`<ellipse cx="${cx}" cy="${cy}" rx="${r*v}" ry="${r}" fill="none" stroke="${palette.line}" stroke-width="3"/><ellipse cx="${cx}" cy="${cy}" rx="${r}" ry="${r*v}" fill="none" stroke="${palette.line}" stroke-width="3"/>`;
      sphere+=`<path d="M${cx-r} ${cy}H${cx+r}M${cx} ${cy-r}V${cy+r}" stroke="${palette.line}" stroke-width="3"/>`;back+=reveal(sphere,cx,cy,0);
      const rx=p?365:715,ry=p?610:330;items.forEach((item,i)=>{const angle=-Math.PI/2+i*Math.PI*2/items.length,a={x:cx+Math.cos(angle)*rx,y:cy+Math.sin(angle)*ry};node(a.x,a.y,item,.3+i*.28,p?130:145);const b={x:cx+Math.cos(angle+.6)*r*.75,y:cy+Math.sin(angle+.6)*r*.75};link(a,b,.6+i*.28,(i%2?1:-1)*60);});
    } else if(kind==='icon-title'){
      const title=c.output||'Your tool',y=p?755:400,size=p?350:340,font=Math.min(p?102:118,(W-150)/(Math.max(1,title.length)*.62));front+=reveal(pixel(c.outputIcon,cx-size/2,y-size/2,size),cx,y,.1,.5,0,80);front+=reveal(text(cx,p?1230:770,title,font,'Copernicus'),cx,p?1230:770,.55,.8,0,45);
    } else if(kind==='burst'){
      const i=Math.min(items.length-1,t<1.6?0:t<3.1?1:2),item=items[Math.max(0,i)]||{label:'Image slot',icon:'design'},start=[.1,1.6,3.1][Math.max(0,i)],x=p?100:210,y=p?390:170,w=p?880:1500,h=p?1060:680;
      let art=`<rect x="${x+9}" y="${y+13}" width="${w}" height="${h}" rx="30" fill="#d8d0bf"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="30" fill="${palette.card}" stroke="${palette.line}" stroke-width="3"/>`;
      if(item.image)art+=`<image href="${esc(item.image)}" x="${x+24}" y="${y+24}" width="${w-48}" height="${h-48}" preserveAspectRatio="xMidYMid meet"/>`;
      else art+=pixel(item.icon,cx-100,y+h*.39-100,200)+text(cx,y+h*.67,'Image placeholder',p?54:62,'Copernicus')+text(cx,y+h*.78,item.label,p?40:42);
      front+=reveal(art,cx,y+h/2,start,.91,i%2?-120:120,0);
    }
    let dots='';for(let y=30;y<H;y+=36)for(let x=30;x<W;x+=36)dots+=`<circle cx="${x}" cy="${y}" r="1.25" fill="${palette.ink}" opacity=".055"/>`;
    return `<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${esc(c.title)}" data-pattern="${kind}" data-time="${t}" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" style="display:block;width:100%;height:100%"><defs>${defs}</defs><rect width="${W}" height="${H}" fill="${palette.paper}"/>${dots}${back}${front}</svg>`;
  }
  function mount(host,kind,config,aspect='wide'){
    const c=validate(config||defaults[kind]);let frame=null,last=6,audio=null,played=new Set();
    const renderAt=t=>{last=t;host.innerHTML=build(kind,c,t,aspect);};
    const pause=()=>{if(frame!==null)cancelAnimationFrame(frame);frame=null;};
    const cues=kind==='burst'?c.items.map((_,i)=>({time:[.1,1.6,3.1][i],type:'mouse-click',slot:i+1})):[];
    function click(){if(!audio)return;const len=Math.floor(audio.sampleRate*.032),buffer=audio.createBuffer(1,len,audio.sampleRate),data=buffer.getChannelData(0);let seed=317;for(let i=0;i<len;i++){seed=(1664525*seed+1013904223)>>>0;data[i]=((seed/4294967296)*2-1)*Math.exp(-i/(len*.10))*.40;}const src=audio.createBufferSource();src.buffer=buffer;const filter=audio.createBiquadFilter();filter.type='highpass';filter.frequency.value=1300;src.connect(filter).connect(audio.destination);src.start();}
    const play=()=>{pause();played=new Set();if(cues.length&&!audio){const Audio=global.AudioContext||global.webkitAudioContext;if(Audio)audio=new Audio();}audio?.resume();let start;const tick=t=>{start??=t;const elapsed=(t-start)/1000;renderAt(Math.min(6,elapsed));for(const cue of cues)if(elapsed>=cue.time&&!played.has(cue.slot)){played.add(cue.slot);click();}if(elapsed<6)frame=requestAnimationFrame(tick);else frame=null;};renderAt(0);frame=requestAnimationFrame(tick);};
    renderAt(6);return {renderAt,play,pause,dispose:()=>{pause();audio?.close();},cues,get playing(){return frame!==null;},get time(){return last;},get config(){return c;}};
  }
  global.PatternKit={defaults,icons:Object.keys(icons).concat(Object.keys(agents)),build,mount,validate,duration:6};
})(typeof window==='undefined'?globalThis:window);
