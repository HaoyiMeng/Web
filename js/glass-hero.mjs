/* Animated screen-space glass inspired by the Blue Rose Blender study.
   No external assets: the rose is a procedural texture; the lettering is a mask. */
// A viewport-fixed wallpaper, not a section in the document flow.
const KEY='haoyi-studio-wallpaper-v1';
const style=document.createElement('style');style.textContent="/* Site-wide Blue Rose theme: a fixed decorative layer behind all page content. */\nbody.hs-rose-theme{isolation:isolate;background:#081121!important}\n.hs-glass-wallpaper{position:fixed;inset:0;z-index:-1;overflow:hidden;pointer-events:none;background:radial-gradient(ellipse at 68% 32%,#173b83,transparent 58%),radial-gradient(ellipse at 12% 18%,#102b66,transparent 65%),linear-gradient(140deg,#060d20,#0c1836 74%,#221535)}\n.hs-glass-wallpaper[hidden]{display:none!important}\n.hs-glass-wallpaper canvas{display:none;position:absolute;inset:0;width:100%;height:100%;pointer-events:none}\n.hs-glass-wallpaper.is-rendered canvas{display:block}\n.hs-glass-wordmark{position:absolute;top:81%;left:50%;transform:translate(-50%,-50%);white-space:nowrap;font:500 min(12vw,18vh)/1 Georgia,serif;letter-spacing:-.025em;color:#3e829b;text-shadow:1px 0 #805174,-2px 0 #314d99,0 0 24px #49b3f744;opacity:.65}\n.hs-glass-wallpaper.is-rendered .hs-glass-wordmark{display:none}\nbody.hs-rose-theme[data-hub] .site-shell{background:transparent}\nbody.hs-rose-theme[data-page=index] .hs-space{background:radial-gradient(ellipse 81% 110% at 91% -5%,color-mix(in srgb,var(--tone) 13%,transparent),transparent),color-mix(in srgb,#121d2c 84%,transparent);border-color:color-mix(in srgb,var(--tone) 27%,#131c27)}\nbody.hs-rose-theme[data-page=index] .hs-space:hover{border-color:var(--tone)}\nbody.hs-rose-theme[data-page=index] :is(.today-summary,.quick-panel){background:#111c2cda}\nbody.hs-rose-theme[data-hub] .space-grid--submenu .space-card{background:linear-gradient(115deg,color-mix(in srgb,#101b2a 88%,transparent) 52%,color-mix(in srgb,var(--tile-accent) 9%,#121d2bdd))}\n.hs-glass-toggle{position:fixed;right:max(12px,env(safe-area-inset-right));bottom:max(12px,env(safe-area-inset-bottom));z-index:20;border:1px solid #6b8eb650;border-radius:20px;min-height:32px;padding:7px 12px;background:#0b1528e8;color:#b9c9de;font:500 11px/1.3 system-ui,sans-serif;cursor:pointer}\n.hs-glass-toggle:hover{background:#1b3150;color:#fff}\n.hs-glass-toggle:focus-visible{outline:2px solid #83dcff;outline-offset:3px}\n@media(max-width:600px){.hs-glass-toggle{right:8px;bottom:8px;font-size:10px;padding:6px 9px}.hs-glass-wordmark{font-size:12vw}}\n";document.head.append(style);
if(document.body.matches('[data-area][data-page]')&&!document.querySelector('.hs-glass-wallpaper')){
  const root=document.createElement('div');
  root.className='hs-glass-wallpaper';
  root.setAttribute('aria-hidden','true');
  root.innerHTML='<canvas></canvas><div class="hs-glass-wordmark">Haoyistudio</div>';
  const control=document.createElement('button');
  control.type='button';control.className='hs-glass-toggle';control.hidden=true;
  control.title='切换动态背景、静态背景或原主题';
  document.body.prepend(root);
  document.body.append(control);
  initGlass(root,control);
}
function initGlass(hero,toggle) {
  const canvas = hero.querySelector('canvas');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let gl, program, mask, rose, frame = 0, last = -Infinity, time = 0;
  let mode='auto';
  try{const saved=localStorage.getItem(KEY);if(['auto','live','still','off'].includes(saved))mode=saved;}catch{}
  let playing = false, inView = true, failed = false;
  function applyMode(){
    playing=mode==='live'||(mode==='auto'&&!reduced.matches);
    document.body.classList.toggle('hs-rose-theme',mode!=='off');
    hero.hidden=mode==='off';
  }
  applyMode();
  let pointer = [0,0], current = [0,0], uniforms = {};
  const vertex = 'attribute vec2 a; varying vec2 uv; void main(){uv=a*.5+.5;gl_Position=vec4(a,0.,1.);}';
  const fragment = [
    '#ifdef GL_FRAGMENT_PRECISION_HIGH\nprecision highp float;\n#else\nprecision mediump float;\n#endif',
    'varying vec2 uv; uniform sampler2D rose,mask; uniform vec2 resolution,pointer; uniform float time;',
    'float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}',
    'float noise(vec2 p){vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.)),f.x),f.y);}',
    'float fbm(vec2 p){return .57*noise(p)+.28*noise(p*2.03+13.)+.15*noise(p*4.12-8.);}',
    'vec2 cover(vec2 p){float a=resolution.x/resolution.y; vec2 s=vec2(min(1.,a/1.6),min(1.,1.6/a));return (p-.5)*s+.5;}',
    'vec3 field(vec2 p){vec2 q=cover(p);q+=pointer*.018;float t=time*.12;vec2 v=q-.5;float ang=.055*sin(t);q=.5+mat2(cos(ang),-sin(ang),sin(ang),cos(ang))*v;',
    'vec2 wave=vec2(fbm(q*5.+vec2(t,0.)),fbm(q*5.+vec2(5.,-t)))-.5;q+=wave*.027;',
    'vec3 c=texture2D(rose,clamp(q,0.,1.)).rgb;float fog=fbm(q*3.5+vec2(-t*.4,t*.25));',
    'c+=vec3(.01,.033,.085)*fog;return c;}',
    'float glyph(vec2 p){return texture2D(mask,clamp(p,0.,1.)).r;}',
    'float halo(vec2 p){return texture2D(mask,clamp(p,0.,1.)).g;}',
    'vec3 glass(vec2 p){float t=time*.20;vec2 n=vec2(fbm(p*8.+vec2(t,0.)),fbm(p*8.+vec2(9.,-t)))-.5;',
    'vec2 delta=n*vec2(.055,.105)+pointer*.008;vec3 c=field(p+delta);float l=dot(c,vec3(.18,.48,.34));',
    'vec3 light=vec3(.06,.32,.56)+vec3(.05,.46,.39)*smoothstep(.15,.83,fbm(p*5.+vec2(t,-t*.5)));',
    'c=light*(.38+1.65*l)+c*vec3(.44,1.15,1.2);c*=vec3(1.+n.x*.7,1.+n.y*.65,1.+n.x*.16);',
    'return min(c,vec3(.78,1.,1.));}',
    'void main(){vec2 p=uv;vec3 bg=field(p);vec2 d=p-.5;vec2 pr=.5+d/1.012, pb=.5+d/.988;',
    'float r=glyph(pr),g=glyph(p),b=glyph(pb);vec3 m=vec3(r,g,b);',
    'vec3 c=vec3(0.);if(max(r,max(g,b))>.001){c=vec3(glass(pr).r,glass(p).g,glass(pb).b);}',
    'float fringe=max(0.,r-g);c.r=max(c.r,fringe*.72);',
    'vec3 outc=mix(bg,c,m*.57)+halo(p)*vec3(.012,.045,.080);',
    'float vig=1.-.40*smoothstep(.22,.80,length(d*vec2(1.,.75)));',
    'outc*=vig*.80;gl_FragColor=vec4(clamp(outc,0.,1.),1.);}'
  ].join('\n');

  function roseTexture() {
    const c=document.createElement('canvas'); c.width=960;c.height=600;
    const x=c.getContext('2d');const w=c.width,h=c.height;
    x.fillStyle='#06102b';x.fillRect(0,0,w,h);
    function glow(px,py,rx,ry,col){x.save();x.translate(px,py);x.scale(rx,ry);const g=x.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,col);g.addColorStop(1,'transparent');x.fillStyle=g;x.fillRect(-1,-1,2,2);x.restore();}
    glow(220,165,470,280,'#164eaa');glow(760,195,330,310,'#1450bf');
    glow(690,550,360,260,'#281757');glow(100,480,330,260,'#0c3262');
    glow(410,320,290,290,'#163a88');
    const petals=document.createElement('canvas');petals.width=w;petals.height=h;
    const p=petals.getContext('2d');p.translate(w*.57,h*.54);p.rotate(-.27);
    const layers=[[10,215,155,100,.10],[8,153,119,78,.39],[6,100,84,52,.16],[5,60,55,31,.56]];
    for(let j=0;j<layers.length;j++){
      const [count,radius,width,depth,phase]=layers[j];
      for(let i=0;i<count;i++){
        const a=i*Math.PI*2/count+phase;const variation=1+.09*Math.sin(i*7.13+j*3);
        p.save();p.rotate(a);p.scale(variation,1+.07*Math.cos(i*4.7));
        const base=radius*.13, tip=radius, half=width*.52;
        p.beginPath();p.moveTo(-half*.10,-base);
        p.bezierCurveTo(-half*.91,-radius*.40,-half*1.12,-radius*.94,-half*.39,-tip);
        p.bezierCurveTo(-half*.12,-tip-depth*.08,half*.13,-tip+depth*.10,half*.45,-tip);
        p.bezierCurveTo(half*1.08,-radius*.86,half*.77,-radius*.38,half*.08,-base);
        p.quadraticCurveTo(0,-base*.45,-half*.10,-base);
        const grad=p.createLinearGradient(-half*.6,-tip,half*.45,-base);
        grad.addColorStop(0,j%2?'#3b83df':'#3269d6');grad.addColorStop(.21,'#174caf');grad.addColorStop(.52,'#102d79');grad.addColorStop(.83,'#091941');grad.addColorStop(1,'#050d28');
        p.shadowColor='#030a20';p.shadowBlur=12;p.fillStyle=grad;p.fill();p.shadowBlur=0;
        p.beginPath();p.moveTo(-half*.80,-radius*.80);p.bezierCurveTo(-half*.65,-tip,-half*.25,-tip-depth*.06,half*.03,-tip+depth*.04);p.quadraticCurveTo(half*.29,-tip-depth*.015,half*.58,-radius*.87);
        p.strokeStyle='rgba(100,183,255,.34)';p.lineWidth=2.2;p.stroke();
        p.restore();
      }
    }
    p.beginPath();p.ellipse(0,-3,15,12,.5,0,Math.PI*2);p.fillStyle='#071437';p.fill();
    x.save();x.filter='blur(8px)';x.globalAlpha=.78;x.drawImage(petals,0,0);x.restore();
    glow(530,165,280,210,'rgba(33,100,230,.32)');glow(730,400,280,230,'rgba(41,58,162,.25)');
    return c;
  }
  function shader(type,src){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s;}
  function texture(unit,source){const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,source);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);return t;}
  function updateMask(w,h){
    const c=document.createElement('canvas');c.width=w;c.height=h;const ctx=c.getContext('2d');
    const text='Haoyistudio';
    let size=Math.min(w*.145,h*.19);ctx.font='500 '+size+'px Georgia, serif';
    size*=Math.min(1,w*.86/ctx.measureText(text).width);
    ctx.font='500 '+size+'px Georgia, serif';ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.fillStyle='black';ctx.fillRect(0,0,w,h);
    ctx.save();ctx.filter='blur('+Math.max(3,Math.round(h*.022))+'px)';ctx.fillStyle='#00ff00';ctx.fillText(text,w*.5,h*.81);ctx.restore();
    ctx.globalCompositeOperation='lighter';ctx.fillStyle='#ff0000';ctx.fillText(text,w*.5,h*.81);ctx.globalCompositeOperation='source-over';
    if(mask)gl.deleteTexture(mask);mask=texture(1,c);
  }
  function resize(){if(failed)return;const rect=hero.getBoundingClientRect();if(mode==='off')return;const dpr=Math.min(devicePixelRatio||1,1.25,1440/Math.max(rect.width,1),Math.sqrt(1000000/Math.max(1,rect.width*rect.height)));const w=Math.max(2,Math.round(rect.width*dpr)),h=Math.max(2,Math.round(rect.height*dpr));if(canvas.width!==w||canvas.height!==h||!mask){canvas.width=w;canvas.height=h;gl.viewport(0,0,w,h);updateMask(w,h);}draw();}
  function draw(){if(failed||!mask)return;gl.uniform2f(uniforms.resolution,canvas.width,canvas.height);gl.uniform2f(uniforms.pointer,current[0],current[1]);gl.uniform1f(uniforms.time,time);gl.drawArrays(gl.TRIANGLES,0,6);}
  function tick(now){frame=0;if(!playing||!inView||document.hidden||failed)return;if(now-last>=41){time+=Math.min(.1,Number.isFinite(last)?(now-last)/1000:0);last=now;current[0]+=(pointer[0]-current[0])*.08;current[1]+=(pointer[1]-current[1])*.08;draw();}frame=requestAnimationFrame(tick);}
  function sync(){applyMode();toggle.textContent=mode==='off'?'背景 · 原主题':playing&&!failed?'背景 · 动态':'背景 · 静态';toggle.setAttribute('aria-label',toggle.textContent+'，点击切换背景');if(playing&&inView&&!document.hidden&&!failed&&mode!=='off'){if(!frame){last=-Infinity;frame=requestAnimationFrame(tick);}}else if(frame){cancelAnimationFrame(frame);frame=0;}}
  function fallback(){failed=true;if(frame)cancelAnimationFrame(frame);frame=0;hero.classList.remove('is-rendered');toggle.hidden=false;sync();}
  try {
    gl=canvas.getContext('webgl',{alpha:false,antialias:false,powerPreference:'low-power'});
    if(!gl)throw Error('WebGL unavailable');
    program=gl.createProgram();gl.attachShader(program,shader(gl.VERTEX_SHADER,vertex));gl.attachShader(program,shader(gl.FRAGMENT_SHADER,fragment));gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),gl.STATIC_DRAW);
    const a=gl.getAttribLocation(program,'a');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
    for(const n of ['resolution','pointer','time','rose','mask'])uniforms[n]=gl.getUniformLocation(program,n);
    rose=texture(0,roseTexture());gl.uniform1i(uniforms.rose,0);gl.uniform1i(uniforms.mask,1);
    resize();hero.classList.add('is-rendered');toggle.hidden=false;sync();
    if('ResizeObserver'in window)new ResizeObserver(resize).observe(hero);else addEventListener('resize',resize);
    
    document.addEventListener('visibilitychange',sync);
    canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();fallback();});
    window.addEventListener('pointermove',e=>{if(e.pointerType==='touch'||!playing||mode==='off')return;pointer=[e.clientX/Math.max(1,innerWidth)-.5,.5-e.clientY/Math.max(1,innerHeight)];},{passive:true});
    document.documentElement.addEventListener('pointerleave',()=>{pointer=[0,0];});
  }catch(e){fallback();console.warn('Glass wallpaper fallback:',e);}
  toggle.addEventListener('click',()=>{
    mode=mode==='off'?(failed||reduced.matches?'still':'live'):(playing&&!failed?'still':'off');
    try{localStorage.setItem(KEY,mode);}catch{}
    sync();if(mode!=='off'&&!failed)resize();
  });
  const motion=()=>{if(mode==='auto')sync();};
  if(reduced.addEventListener)reduced.addEventListener('change',motion);else reduced.addListener(motion);
}
