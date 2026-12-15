// Teaching approximations, not a Blender render.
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

const $=id=>document.getElementById(id);
const W=480,H=300, count=W*H;
const canvas=()=>Object.assign(document.createElement('canvas'),{width:W,height:H});
const ctx=c=>c.getContext('2d',{willReadFrequently:true});
const base=canvas(),grid=canvas(),textMask=canvas(),temp=canvas(),channel=canvas(),halo=canvas();
const rose=roseTexture();
const saveRose=$('rose-save');
if(saveRose){
  saveRose.disabled=false;
  saveRose.addEventListener('click',()=>{
    const link=document.createElement('a');
    link.download='HaoyiStudio-blue-rose.png';
    link.href=rose.toDataURL('image/png');
    link.click();
  });
}
function cover(img){const c=ctx(base);c.fillStyle='#06102b';c.fillRect(0,0,W,H);const iw=img.naturalWidth||img.width,ih=img.naturalHeight||img.height,s=Math.max(W/iw,H/ih);c.drawImage(img,(W-iw*s)/2,(H-ih*s)/2,iw*s,ih*s);}
cover(rose);
{const c=ctx(grid);c.fillStyle='#101e36';c.fillRect(0,0,W,H);for(let y=0;y<H;y+=20)for(let x=0;x<W;x+=20){c.fillStyle=((x/20+y/20)%2)?'#172943':'#314c74';c.fillRect(x,y,20,20);}c.strokeStyle='#a1caff';c.lineWidth=.8;for(let x=0;x<W;x+=40){c.beginPath();c.moveTo(x,0);c.lineTo(x,H);c.stroke();}for(let y=0;y<H;y+=40){c.beginPath();c.moveTo(0,y);c.lineTo(W,y);c.stroke();}c.strokeStyle='#f3ce9c';c.beginPath();c.moveTo(W/2,0);c.lineTo(W/2,H);c.moveTo(0,H/2);c.lineTo(W,H/2);c.stroke();}
const n=id=>Number($(id).value),clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
let gridMode=false,fieldKey='',fields=new Float32Array(count*3),warp,trans,request=0,dirty=0;
const srgbToLinear=Float32Array.from({length:256},(_,i)=>{const a=i/255;return a<=.04045?a/12.92:((a+.055)/1.055)**2.4});
const display=x=>{x=clamp(x,0,1);return 255*(x<=.0031308?12.92*x:1.055*x**(1/2.4)-.055)};
function hash(x,y,k){let v=Math.imul(x,374761393)+Math.imul(y,668265263)+Math.imul(k,1274126177)|0;v=Math.imul(v^(v>>>13),1274126177);return ((v^(v>>>16))>>>0)/4294967295;}
function noise(x,y,k){const i=Math.floor(x),j=Math.floor(y);let a=x-i,b=y-j;a=a*a*(3-2*a);b=b*b*(3-2*b);const t=hash(i,j,k)*(1-a)+hash(i+1,j,k)*a,q=hash(i,j+1,k)*(1-a)+hash(i+1,j+1,k)*a;return t*(1-b)+q*b;}
function field(scale,rough){const key=scale+':'+rough;if(key===fieldKey)return;fieldKey=key;for(let y=0;y<H;y++)for(let x=0;x<W;x++){let i=(y*W+x)*3,u=x/(W-1)*scale,v=y/(H-1)*scale;for(let k=0;k<3;k++){const a=noise(u,v,k+1),b=noise(u*2+9,v*2+13,k+1),c=noise(u*4-7,v*4+5,k+1);fields[i+k]=(a+rough*b+rough*rough*c)/(1+rough+rough*rough)-.5;}}}
function sample(data,x,y,k){x=clamp(x,0,W-1);y=clamp(y,0,H-1);const ix=Math.floor(x),iy=Math.floor(y),jx=Math.min(ix+1,W-1),jy=Math.min(iy+1,H-1),a=x-ix,b=y-iy;return (data[(iy*W+ix)*4+k]*(1-a)+data[(iy*W+jx)*4+k]*a)*(1-b)+(data[(jy*W+ix)*4+k]*(1-a)+data[(jy*W+jx)*4+k]*a)*b;}
function drawWarp(){const source=gridMode?grid:base;const data=ctx(source).getImageData(0,0,W,H).data;ctx($('source-view')).drawImage(source,0,0);field(n('freq'),n('rough'));const c=ctx($('warp-view'));warp=c.createImageData(W,H);const kx=n('kx')*(W-1),ky=n('ky')*(H-1),bias=$('center-noise').checked?0:.5;for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x,j=i*4,k=i*3,px=x+(fields[k]+bias)*kx,py=y-(fields[k+1]+bias)*ky;for(let ch=0;ch<3;ch++)warp.data[j+ch]=sample(data,px,py,ch);warp.data[j+3]=255;}c.putImageData(warp,0,0);ctx($('trans-before')).putImageData(warp,0,0);$('sample-info').textContent='理论偏移范围：X '+(bias? '0 至 ':'±')+(kx*(bias?1:.5)).toFixed(1)+' px；Y '+(bias?'0 至 ':'±')+(ky*(bias?1:.5)).toFixed(1)+' px（480 × 300 预览；Y 正方向向上）';}
function drawTransmission(){const c=ctx($('trans-view'));trans=c.createImageData(W,H);const g=[n('gain-r'),n('gain-g'),n('gain-b')],a=[1.9,1.65,.42],h=[.68,1.03,1.08],gamma=n('gamma'),weight=n('caustic'),mode=$('rolloff').value;let over=0;const maps=g.map(gain=>Float32Array.from(srgbToLinear,x=>x**gamma*gain));for(let i=0;i<count;i++){let clipped=false;for(let k=0;k<3;k++){let v=maps[k][warp.data[i*4+k]]*Math.max(0,1+a[k]*weight*fields[i*3+k]);if(v>h[k])clipped=true;if(mode==='hard')v=Math.min(v,h[k]);if(mode==='soft'){const knee=h[k]*.7;if(v>knee)v=knee+(h[k]-knee)*(1-Math.exp(-(v-knee)/(h[k]-knee)));}trans.data[i*4+k]=display(v);}if(clipped)over++;trans.data[i*4+3]=255;}c.putImageData(trans,0,0);$('color-info').textContent='至少一个通道超过案例上限的像素：'+(over/count*100).toFixed(1)+'%（压缩前）';}
function makeMask(){const c=ctx(textMask);c.clearRect(0,0,W,H);c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle';const label=$('glass-label').value||'Haoyistudio';let size=78;c.font='700 '+size+'px Georgia, serif';const width=c.measureText(label).width;if(width>W*.87){size*=W*.87/width;c.font='700 '+size+'px Georgia, serif';}c.fillText(label,W/2,H*.5);}
function drawComposite(){makeMask();const before=ctx($('text-before')),after=ctx($('text-view'));const bg=before.createImageData(W,H);for(let i=0;i<count;i++){for(let k=0;k<3;k++)bg.data[i*4+k]=trans.data[i*4+k]*.66;bg.data[i*4+3]=255;}before.putImageData(bg,0,0);before.drawImage(textMask,0,0);after.putImageData(bg,0,0);
const t=ctx(temp);t.clearRect(0,0,W,H);const blur=n('edge-blur');t.filter=blur?'blur('+blur+'px)':'none';t.drawImage(textMask,0,0);t.filter='none';const m=t.getImageData(0,0,W,H);if($('alpha-map').checked)for(let i=3;i<m.data.length;i+=4)m.data[i]=255*clamp((m.data[i]/255-.423)/.077,0,1);t.putImageData(m,0,0);
const stage=$('text-stage').value;if(stage==='mask'){after.fillStyle='#080d17';after.fillRect(0,0,W,H);after.drawImage(temp,0,0);return;}
const fill=n('glass-fill'),shift=n('glass-shift'),rimGain=n('glass-rim');const letter=t.createImageData(W,H);const rimView=t.createImageData(W,H),fillView=t.createImageData(W,H);
function alpha(x,y){return m.data[(clamp(y,0,H-1)*W+clamp(x,0,W-1))*4+3]/255;}
for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x,j=i*4,a=m.data[j+3]/255;const gx=(alpha(x+2,y)-alpha(x-2,y))*.5,gy=(alpha(x,y+2)-alpha(x,y-2))*.5;const edge=clamp(Math.hypot(gx,gy)*2,0,1);const shine=clamp(edge*(.38+.62*clamp((gx+gy)*1.5+.5,0,1)),0,1)*rimGain;const px=x+shift*(.65+gx*1.6),py=y+shift*(-.4+gy*1.6);for(let k=0;k<3;k++){const scene=sample(bg.data,px,py,k),tint=[.87,.95,1][k];const inside=255*(1-fill)+scene*fill*tint;const lit=inside+(255-inside)*shine;letter.data[j+k]=lit;fillView.data[j+k]=inside;rimView.data[j+k]=255*shine;}letter.data[j+3]=m.data[j+3];fillView.data[j+3]=m.data[j+3];rimView.data[j+3]=255;}
if(stage==='rim'){after.putImageData(rimView,0,0);return;}if(stage==='fill'){t.putImageData(fillView,0,0);after.drawImage(temp,0,0);return;}t.putImageData(letter,0,0);
const diff=n('dispersion')/100,scales=[1+diff,1,1-diff],layers=[];const cc=ctx(channel);
for(const s of scales){cc.clearRect(0,0,W,H);cc.drawImage(temp,(1-s)*W/2,(1-s)*H/2,W*s,H*s);layers.push(cc.getImageData(0,0,W,H).data);}
const out=cc.createImageData(W,H);for(let i=0;i<count;i++){let a=Math.max(layers[0][i*4+3],layers[1][i*4+3],layers[2][i*4+3]);if(a){for(let k=0;k<3;k++)out.data[i*4+k]=layers[k][i*4+k]*layers[k][i*4+3]/a;out.data[i*4+3]=a;}}cc.putImageData(out,0,0);if(stage==='dispersion'){after.fillStyle='#080d17';after.fillRect(0,0,W,H);after.drawImage(channel,0,0);return;}after.drawImage(channel,0,0);
const hc=ctx(halo);hc.clearRect(0,0,W,H);hc.filter=n('halo-radius')?'blur('+n('halo-radius')+'px)':'none';hc.drawImage(channel,0,0);hc.filter='none';after.save();after.globalCompositeOperation='lighter';after.globalAlpha=n('halo-gain');after.drawImage(halo,0,0);after.restore();}
function refresh(){request=0;const d=dirty;dirty=3;document.querySelectorAll('.controls input[type=range]').forEach(e=>{const out=e.parentElement.querySelector('output');if(out)out.value=e.value;});if(d<=0)drawWarp();if(d<=1)drawTransmission();if(d<=2)drawComposite();}
function queue(level=0){dirty=Math.min(dirty,level);if(!request)request=requestAnimationFrame(refresh);}
function set(values){for(const [id,val] of Object.entries(values))$(id).value=val;}
const presets={none:[17,.53,0,0],frost:[17,.53,.016,.029],ripple:[8,.42,.067,.119]};document.querySelectorAll('[data-preset]').forEach(b=>b.onclick=()=>{const [f,r,x,y]=presets[b.dataset.preset];set({freq:f,rough:r,kx:x,ky:y});$('center-noise').checked=true;queue(0);});
$('grid-toggle').onclick=()=>{gridMode=!gridMode;$('grid-toggle').setAttribute('aria-pressed',String(gridMode));queue(0);};
let imageVersion=0;$('local-image').onchange=()=>{const f=$('local-image').files[0],version=++imageVersion;if(!f)return;if(f.size>20*1024*1024){$('image-status').textContent='请选择小于 20 MB 的图片。';return;}const url=URL.createObjectURL(f),im=new Image();im.onload=()=>{try{if(version!==imageVersion)return;cover(im);gridMode=false;$('grid-toggle').setAttribute('aria-pressed','false');$('image-status').textContent='已载入本地图片。';queue(0);}finally{URL.revokeObjectURL(url);}};im.onerror=()=>{URL.revokeObjectURL(url);if(version===imageVersion)$('image-status').textContent='无法读取该图片。';};im.src=url;};
$('rose-reset').onclick=()=>{imageVersion++;cover(rose);gridMode=false;$('grid-toggle').setAttribute('aria-pressed','false');$('local-image').value='';$('image-status').textContent='已恢复程序化蔷薇。';queue(0);};
$('neutral-color').onclick=()=>{set({gamma:1,'gain-r':1,'gain-g':1,'gain-b':1,caustic:0,rolloff:'none'});queue(1);};
$('case-color').onclick=()=>{set({gamma:1.18,'gain-r':12,'gain-g':40,'gain-b':124,caustic:1,rolloff:'hard'});queue(1);};
$('text-off').onclick=()=>{set({'edge-blur':0,dispersion:0,'halo-radius':0,'halo-gain':0,'glass-fill':0,'glass-shift':0,'glass-rim':0,'text-stage':'final'});$('alpha-map').checked=false;queue(2);};
$('text-case').onclick=()=>{set({'edge-blur':2,dispersion:1.2,'halo-radius':12,'halo-gain':.072,'glass-fill':.82,'glass-shift':8,'glass-rim':.65,'text-stage':'final'});$('alpha-map').checked=true;queue(2);};
for(const [ids,level] of [[['freq','rough','kx','ky','center-noise'],0],[['gamma','gain-r','gain-g','gain-b','caustic','rolloff'],1],[['edge-blur','dispersion','halo-radius','halo-gain','alpha-map','glass-label','glass-fill','glass-shift','glass-rim','text-stage'],2]])for(const id of ids)$(id).addEventListener('input',()=>queue(level));
refresh();ctx($('hero-rose')).drawImage($('warp-view'),0,0);
