const box=document.getElementById('scene'),msg=document.getElementById('msg'),input=document.getElementById('v');
const R=new THREE.WebGLRenderer({antialias:true,alpha:true});R.setPixelRatio(Math.min(devicePixelRatio,2));box.appendChild(R.domElement);
const S=new THREE.Scene(),C=new THREE.PerspectiveCamera(38,1,.1,100),T=new THREE.Group();S.add(T);
S.add(new THREE.HemisphereLight(0xffffff,0x552211,.9));
const L=new THREE.DirectionalLight(0xffe0a0,.8);L.position.set(3,4,5);S.add(L);
const rnd=Math.random;
function dot(){const c=document.createElement('canvas');c.width=c.height=32;const x=c.getContext('2d');x.fillStyle='#fff';x.beginPath();x.arc(16,16,15,0,7);x.fill();return new THREE.CanvasTexture(c)}
const tex=dot();
// aiguilles : des particules qui se rassemblent en sapin
const N=6000,end=new Float32Array(N*3),start=new Float32Array(N*3),pos=new Float32Array(N*3),col=new Float32Array(N*3),k=new THREE.Color();
for(let i=0;i<N;i++){
 const h=rnd(),a=rnd()*6.283,tier=(h*6)%1,r=(1-h)*1.6*(1.15-tier*.45)*Math.sqrt(.35+rnd()*.65);
 end.set([Math.cos(a)*r,h*4-2,Math.sin(a)*r],i*3);
 start.set([(rnd()-.5)*12,rnd()*10-2,(rnd()-.5)*8],i*3);
 k.setHSL(.36+rnd()*.05,.65,.14+rnd()*.2);col.set([k.r,k.g,k.b],i*3);
}
const g=new THREE.BufferGeometry();
g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('color',new THREE.BufferAttribute(col,3));
T.add(new THREE.Points(g,new THREE.PointsMaterial({size:.085,map:tex,alphaTest:.5,vertexColors:true})));
// ruban en spirale
const pts=[];for(let i=0;i<=200;i++){const t=i/200,a=t*22,r=(1-t)*1.8+.18;pts.push(new THREE.Vector3(Math.cos(a)*r,t*3.8-1.95,Math.sin(a)*r))}
const ribbon=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),500,.045,6),new THREE.MeshStandardMaterial({color:0xfcd116,roughness:.35,metalness:.3}));
ribbon.scale.set(1,1,1);T.add(ribbon);
// étoile
const sh=new THREE.Shape();for(let i=0;i<10;i++){const a=i*Math.PI/5+Math.PI/2,r=i%2?.13:.32;sh[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}
const star=new THREE.Mesh(new THREE.ExtrudeGeometry(sh,{depth:.08,bevelEnabled:false}),new THREE.MeshBasicMaterial({color:0xffb81f}));star.position.y=2.15;T.add(star);
const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.18,.22,.5,12),new THREE.MeshStandardMaterial({color:0x5a3218}));trunk.position.y=-2.2;T.add(trunk);
// boules
const balls=[],geo=new THREE.SphereGeometry(.11,20,16),colors=[0x008751,0xfcd116,0xe8112d];
function ball(text,h,a){
 const c=colors[balls.length%3],m=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({color:c,metalness:.6,roughness:.25,emissive:c,emissiveIntensity:.25}));
 const r=(1-h)*1.6*.95+.08;m.position.set(Math.cos(a)*r,h*4-2,Math.sin(a)*r);m.userData={text,a,h};T.add(m);balls.push(m);return m;
}
["Paix et prospérité au Bénin","Que 2027 soit une année de réussite","Du code sans bugs 😄","La joie dans chaque foyer"].forEach((t,i)=>{for(let j=0;j<5;j++)ball(t,.05+((i*5+j)*.043)%.85,(i*5+j)*2.4)});
let mine=[];try{mine=JSON.parse(localStorage.getItem('voeux'))||[]}catch(e){}
const layer=document.getElementById('wishes'),gifts=[];
function gift(w,i){
 const h=i?.74-((i-1)%8)*.085:.95,r=i?(1-h)*1.6+.12:.5,g=new THREE.Group(),col=['#e8112d','#fcd116','#008751','#e8112d'][i%4];
 const box=(x,y,z,c)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(x,y,z),new THREE.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:.25}));m.userData.text=w.text;g.add(m);balls.push(m);return m};
 box(.22,.2,.22,col);box(.235,.215,.05,'#fff5e8');box(.05,.215,.235,'#fff5e8');box(.012,.18,.012,'#e8a21c').position.y=.19;
 g.position.set(Math.cos(w.a)*r,h*4-2,Math.sin(w.a)*r);T.add(g);
 const d=document.createElement('div');d.className='w';d.textContent=w.text.length>18?w.text.slice(0,17)+'…':w.text;layer.appendChild(d);
 gifts.push({g,d});return g;
}
const v3=new THREE.Vector3();
function tags(){for(const{g,d}of gifts){g.getWorldPosition(v3);const front=v3.z>-.2;v3.project(C);
 d.style.transform=`translate(${(v3.x+1)/2*box.clientWidth}px,${(1-v3.y)/2*box.clientHeight+10}px) translateX(-50%)`;d.style.opacity=front?1:0}}
mine.forEach(gift);
let fresh,spin=0,drag=null,moved=0;
function add(){
 const text=input.value.trim();if(!text){msg.textContent='Écris d’abord ton vœu.';input.focus();return}
 const i=mine.length,a=Math.PI/2+T.rotation.y+(i?(i%2?-.6:.6):-1.1),w={text,a};
 fresh=gift(w,i);fresh.scale.setScalar(3);mine.push(w);
 try{localStorage.setItem('voeux',JSON.stringify(mine))}catch(e){}
 msg.textContent='Vœu accroché : '+text;
 const m=document.getElementById('merci');m.classList.add('on');setTimeout(()=>m.classList.remove('on'),2600);input.value='';
}
document.getElementById('b').onclick=add;input.onkeydown=e=>{if(e.key==='Enter')add()};
const ray=new THREE.Raycaster(),p=new THREE.Vector2();
box.onpointerdown=e=>{drag=e.clientX;moved=0;box.setPointerCapture(e.pointerId)};
box.onpointermove=e=>{if(drag===null)return;const d=e.clientX-drag;spin+=d*.008;moved+=Math.abs(d);drag=e.clientX};
box.onpointercancel=()=>drag=null;
box.onpointerup=e=>{drag=null;if(moved>6)return;const b=R.domElement.getBoundingClientRect();
 p.set((e.clientX-b.left)/b.width*2-1,-(e.clientY-b.top)/b.height*2+1);ray.setFromCamera(p,C);
 const hit=ray.intersectObjects(balls)[0];if(hit)msg.textContent='« '+hit.object.userData.text+' »'};
const song=document.getElementById('song'),intro=document.getElementById('intro'),pick=document.getElementById('pick'),file=document.getElementById('file');
const missing=()=>pick.hidden=false;song.onerror=missing;if(song.error)missing();
pick.onclick=()=>file.click();file.onchange=()=>{if(file.files[0]){song.src=URL.createObjectURL(file.files[0]);pick.textContent='Chanson prête'}};
document.getElementById('go').onclick=()=>{song.play().catch(()=>{});intro.classList.add('open');t0=performance.now()+500;setTimeout(()=>intro.remove(),2800)};
const th=document.getElementById('theme'),root=document.documentElement;
const isDark=()=>root.dataset.theme?root.dataset.theme==='dark':matchMedia('(prefers-color-scheme:dark)').matches;
const label=()=>th.textContent=isDark()?'Ciel d’aurore':'Ciel du village';
th.onclick=()=>{root.dataset.theme=isDark()?'light':'dark';label()};label();
// neige
const sn=new Float32Array(900);for(let i=0;i<900;i+=3)sn.set([(rnd()-.5)*9,rnd()*7-3,(rnd()-.5)*5],i);
const sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.BufferAttribute(sn,3));
S.add(new THREE.Points(sg,new THREE.PointsMaterial({color:0xe8b85a,size:.045,map:tex,alphaTest:.5})));
function size(){const w=box.clientWidth,h=box.clientHeight;R.setSize(w,h);C.aspect=w/h;C.position.z=Math.max(7.7,4.4/C.aspect+2);C.updateProjectionMatrix()}
new ResizeObserver(size).observe(box);size();
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,_t=0;let t0=Infinity;
(function loop(now=0){
 requestAnimationFrame(loop);
 const t=calm?1:Math.max(0,Math.min((now-t0)/3000,1)),e=1-Math.pow(1-t,3);
 if(pos[0]!==end[0]){for(let i=0;i<N*3;i++)pos[i]=t<1?start[i]+(end[i]-start[i])*e:end[i];g.attributes.position.needsUpdate=true}
 ribbon.geometry.setDrawRange(0,Math.floor(ribbon.geometry.index.count/36*e)*36);
 if(!calm){if(drag===null)spin+=.003;for(let i=1;i<900;i+=3){sn[i]-=.006;if(sn[i]<-3)sn[i]=4}sg.attributes.position.needsUpdate=true}
 T.rotation.y=spin;
 if(fresh)fresh.scale.lerp(new THREE.Vector3(1,1,1),.06);
 R.render(S,C);tags();
})();
const RYTHME="000111101333313888955987666876665786745453175542133478328759897228968458987625496436976555741544421344777666487654531397466787386554466665435337554224477515636765545543766642794441355686653532153332123576634568776636679767998428777414666656421745321334581497877655376675367874269878467556655215443212345888789677654311663774664631231367654431164431133454045449998734326346428953639946665545433543333334311222477883454274277555237778634564475226766455542321113966631323676655552652541177867655755521123422221147868537536737776627755744866554562665566664444411487554246377445655335455456444454454532111225755613665411322211111100100000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000",rock=document.getElementById('rock'),calme=matchMedia('(prefers-reduced-motion:reduce)');
let force=0,side=1,prev=0;
(function danse(){requestAnimationFrame(danse);
 const on=!song.paused&&!calme.matches,v=on?(+RYTHME[Math.floor(song.currentTime*10)%RYTHME.length]||0)/9:0;
 if(v-prev>.2)side=-side;prev=v;force+=(v-force)*.25;
 rock.style.transform=`translateY(${-force*26}px) rotate(${side*force*12}deg) scale(${1+force*.18})`;
})();
