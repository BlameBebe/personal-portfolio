import {Scene,PerspectiveCamera,WebGLRenderer,Group,Mesh,ExtrudeGeometry,MeshPhysicalMaterial,MeshBasicMaterial,BoxGeometry,PMREMGenerator,DirectionalLight,NeutralToneMapping,PointLight,Color,BackSide} from 'three';
import {SVGLoader} from 'three/addons/loaders/SVGLoader.js';
import {L,R} from '../mark.mjs';

// A dark photo studio: the long light panels are what you see sliding over the lacquer.
function studio(renderer){
  const s=new Scene();
  s.add(new Mesh(new BoxGeometry(30,30,30),new MeshBasicMaterial({color:0x07090a,side:BackSide})));
  const panel=(w,h,x,y,z,i,c=0xffffff)=>{
    const m=new Mesh(new BoxGeometry(w,h,.1),new MeshBasicMaterial({color:new Color(c).multiplyScalar(i)}));
    m.position.set(x,y,z);m.lookAt(0,0,0);s.add(m);
  };
  panel(14,1.6,0,9,7,11);
  panel(1.1,15,-10,1,6,9);
  panel(1.1,15,10,0,4,7,0xbffcff);
  // slim slanted strips behind the camera: these draw the moving streaks on the flat faces
  for(const [x,w,i] of [[-5.2,.5,15],[-1.1,1.5,13],[.6,.28,15],[4.6,.8,14]]){
    const m=new Mesh(new BoxGeometry(w,16,.1),new MeshBasicMaterial({color:new Color(0xffffff).multiplyScalar(i)}));
    m.position.set(x,0,13);m.rotation.z=-.42;s.add(m);
  }
  panel(12,1,0,-10,4,2.5,0x9ff6ff);
  const g=new PMREMGenerator(renderer),t=g.fromScene(s,.015).texture;g.dispose();
  return t;
}

export function mount(canvas,host){
  const say=host.querySelector('.say');
  const still=matchMedia('(prefers-reduced-motion: reduce)');
  const r=new WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance'});
  r.toneMapping=NeutralToneMapping;r.toneMappingExposure=1;
  const scene=new Scene(),cam=new PerspectiveCamera(24,1,.1,60);
  scene.environment=studio(r);
  const rig=new Group();scene.add(rig);
  const key=new PointLight(0xffffff,2.5,0,2);key.position.set(-.75,.95,1.25);rig.add(key);
  const fill=new PointLight(0xd8fdff,2.7,0,2);fill.position.set(.95,.75,1.3);rig.add(fill);
  const rim=new DirectionalLight(0x35f3ff,2.2);rim.position.set(6,-2,-4);scene.add(rim);

  const half=(d,material)=>{
    const p=new SVGLoader().parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${d}"/></svg>`).paths[0];
    const g=new ExtrudeGeometry(SVGLoader.createShapes(p),{depth:96,bevelEnabled:true,bevelThickness:9,bevelSize:6,bevelSegments:6,curveSegments:40});
    g.translate(-767,-500,-48);g.scale(.0025,-.0025,.0025);
    // the y flip turns the faces inside out, so swap the winding back
    const a=g.attributes.position.array,n=g.attributes.normal.array;
    for(const v of [a,n])for(let i=0;i<v.length;i+=9)for(let k=0;k<3;k++){const t=v[i+3+k];v[i+3+k]=v[i+6+k];v[i+6+k]=t}
    const m=new Mesh(g,material);rig.add(m);return m;
  };
  const lacquer={clearcoat:1,clearcoatRoughness:.02,roughness:.5,metalness:0,envMapIntensity:.36};
  const left=half(L,new MeshPhysicalMaterial({...lacquer,color:0xd6dfe1}));
  const right=half(R,new MeshPhysicalMaterial({...lacquer,color:0x00cfd8,emissive:0x00b4be,emissiveIntensity:.16}));

  let tx=0,ty=0,x=0,y=0,out=0,seen=true,raf=0,base=1;
  const size=()=>{
    const w=host.clientWidth,h=host.clientHeight,wide=w>820;
    r.setPixelRatio(Math.min(devicePixelRatio,w<600?1.75:2));r.setSize(w,h,false);
    cam.aspect=w/h;cam.position.z=7.4;cam.updateProjectionMatrix();
    const vh=2*7.4*Math.tan(cam.fov*Math.PI/360),vw=vh*cam.aspect;
    // fit the mark into the room that is really free: beside the words, or between header and words
    const top=wide?84:72,bottom=wide?h-34:say.offsetTop-14;
    base=Math.min(wide?1.22:.98,vw*(wide?.4:.66)/1.95,vh*(bottom-top)/h/2.16);
    rig.scale.setScalar(base);
    const mid=wide?Math.max(h*.465,top+base*1.08*h/vh):(top+bottom)/2;
    rig.position.set(wide?vw*.245:0,vh*(.5-mid/h),0);
    draw(performance.now());
  };
  const draw=t=>{
    const idle=still.matches?0:Math.sin(t/2600);
    const intro=still.matches?1:1-Math.pow(1-Math.min(1,(t-t0)/1900),4);
    x+=(tx-x)*.06;y+=(ty-y)*.06;
    rig.rotation.y=-.3+x*.42+idle*.1-(1-intro)*1.5;
    rig.rotation.x=.06+y*.2+Math.cos(t/3300)*(still.matches?0:.025);
    const gap=out*.55+(1-intro)*.5;
    left.position.x=-gap;right.position.x=gap;left.rotation.y=-out*.5;right.rotation.y=out*.5;
    scene.environmentRotation.y=x*.7+idle*.22+(1-intro)*2.6;
    scene.environmentRotation.x=-y*.3;
    r.render(scene,cam);
  };
  const t0=performance.now();
  const loop=t=>{raf=0;draw(t);if(seen&&!document.hidden&&!still.matches)raf=requestAnimationFrame(loop)};
  const wake=()=>{if(!raf)raf=requestAnimationFrame(loop)};
  addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;tx=e.clientX/innerWidth*2-1;ty=e.clientY/innerHeight*2-1},{passive:true});
  addEventListener('scroll',()=>{if(!still.matches)out=Math.min(1,Math.max(0,scrollY/host.clientHeight))},{passive:true});
  document.addEventListener('visibilitychange',wake);still.addEventListener('change',wake);
  new IntersectionObserver(([e])=>{seen=e.isIntersecting;if(seen)wake()}).observe(host);
  const ro=new ResizeObserver(size);ro.observe(host);ro.observe(say);
  size();wake();
}
