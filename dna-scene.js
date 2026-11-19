import {
  WebGLRenderer, Scene, PerspectiveCamera, Group, Vector3, CatmullRomCurve3,
  TubeGeometry, SphereGeometry, CylinderGeometry, Mesh, MeshStandardMaterial,
  HemisphereLight, DirectionalLight, SRGBColorSpace, ACESFilmicToneMapping
} from "./assets/vendor/three/three.bundle.min.js";

const host = document.querySelector(".research-scene");
const canvas = document.querySelector("#dna-canvas");
const viewport = host?.querySelector(".scene-viewport");
const reduce = matchMedia("(prefers-reduced-motion: reduce)");
let renderer;
try {
  if (!canvas || !host || !viewport) throw new Error("DNA stage unavailable");
  renderer = new WebGLRenderer({canvas, alpha:true, antialias:true, powerPreference:"low-power", preserveDrawingBuffer:true});
  renderer.setClearColor(0x07111f, 0);
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5));
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;
  const world = new Scene();
  const camera = new PerspectiveCamera(36, 1, .1, 50);
  camera.position.set(0, 0, 8.1); camera.lookAt(0,0,0);
  const helix = new Group();
  helix.rotation.z = -.32;
  world.add(helix);
  world.add(new HemisphereLight(0xc9e7ff, 0x18304b, 1.8));
  const key = new DirectionalLight(0xffffff, 3.4);key.position.set(3,4,5);world.add(key);
  const rim = new DirectionalLight(0x8bcfff, 2.2);rim.position.set(-4,1,-2);world.add(rim);
  const fill = new DirectionalLight(0x9fb7ff, 1.2);fill.position.set(-2,-3,4);world.add(fill);
  const ice = new MeshStandardMaterial({color:0xa6f0f1,emissive:0x144449,emissiveIntensity:.3,metalness:.3,roughness:.24});
  const blue = new MeshStandardMaterial({color:0x487bdc,emissive:0x10264a,emissiveIntensity:.25,metalness:.32,roughness:.25});
  const pairA = new MeshStandardMaterial({color:0x7ed8d2,metalness:.12,roughness:.38});
  const pairB = new MeshStandardMaterial({color:0xc3d2ed,metalness:.12,roughness:.38});
  const sphere = new SphereGeometry(.105, 12, 8);
  const cylinder = new CylinderGeometry(.04,.04,1,8);
  const up = new Vector3(0,1,0);
  const pairMeshes=[];
  const highlighted = new MeshStandardMaterial({color:0xf2c274,emissive:0x5c3009,emissiveIntensity:.22,metalness:.15,roughness:.34});
  const position = (fraction, opposite=0) => {
    const angle = fraction * Math.PI * 5.2 + opposite;
    return new Vector3(Math.cos(angle)*.69,(fraction-.5)*4.6,Math.sin(angle)*.69);
  };
  for (const [offset,material] of [[0,ice],[Math.PI,blue]]) {
    const points=Array.from({length:129},(_,index)=>position(index/128,offset));
    const curve=new CatmullRomCurve3(points);
    helix.add(new Mesh(new TubeGeometry(curve,160,.072,10,false),material));
  }
  function rod(start,end,material) {
    const mesh=new Mesh(cylinder,material), difference=end.clone().sub(start);
    mesh.position.copy(start).add(end).multiplyScalar(.5);
    mesh.scale.y=difference.length();mesh.quaternion.setFromUnitVectors(up,difference.normalize());
    helix.add(mesh);
    return mesh;
  }
  const pairCount=matchMedia("(max-width:760px)").matches ? 27 : 33;
  for(let index=0;index<pairCount;index++) {
    const fraction=index/(pairCount-1), a=position(fraction),b=position(fraction,Math.PI),middle=a.clone().add(b).multiplyScalar(.5);
    const meshes=[];
    for(const [point,material] of [[a,ice],[b,blue]]) {const node=new Mesh(sphere,material);node.position.copy(point);helix.add(node);meshes.push({mesh:node,material});}
    const leftMaterial=index%2 ? pairA : pairB,rightMaterial=index%2 ? pairB : pairA;
    meshes.push({mesh:rod(a,middle,leftMaterial),material:leftMaterial},{mesh:rod(middle,b,rightMaterial),material:rightMaterial});
    pairMeshes.push({fraction,meshes});
  }

  const journey=document.querySelector('#research-journey');
  const content=journey.querySelector('.journey-content');
  const pause=host.querySelector('.motion-toggle');
  const title=host.querySelector('.chapter-title');
  const summary=host.querySelector('.chapter-summary');
  const links=[...host.querySelectorAll('.chapter-links a')];
  const chapters=[
    {id:'research-intro',title:'Biology meets computation',summary:'One thread through the work. Scroll to follow it.',band:null,pose:[.3,.08,-.18,0,1]},
    {id:'openvax',title:'Engineering a workflow',summary:'OpenVax · patient-keyed pipelines in Nextflow',band:[0,.24],pose:[1.6,-.15,.12,-.12,1.06]},
    {id:'spatial',title:'Reading spatial patterns',summary:'Spatial Insights · compare settings, inspect agreement',band:[.25,.49],pose:[3.1,.14,-.2,.08,1.04]},
    {id:'tinyvariant',title:'Questioning the model',summary:'TinyVariant · a simpler baseline sets the bar',band:[.5,.74],pose:[4.6,-.12,.18,-.08,1.06]},
    {id:'runrisk',title:'Understanding a run',summary:'Workflow telemetry · retrospective triage',band:[.75,1],pose:[6.1,.15,-.14,.1,1.04]},
    {id:'experience',title:'From bench to pipeline',summary:'Laboratory experience meets computational practice.',band:null,pose:[6.15,0,-.2,0,1]},
    {id:'about',title:'The person behind the work',summary:'Biology, software, and care with the evidence.',band:null,pose:[6.9,.08,.12,0,1]},
    {id:'contact',title:'Start a conversation',summary:'A workflow, a dataset, or a research question.',band:null,pose:[7.65,0,-.25,0,1]}
  ];
  let anchors=[], frame=0,last=0,visible=true,paused=false,activeId='',pose=[...chapters[0].pose];
  const render=()=>{helix.rotation.set(pose[1],pose[0],pose[2]);helix.position.y=pose[3];helix.scale.setScalar(pose[4]);renderer.render(world,camera);};
  const stop=()=>{cancelAnimationFrame(frame);frame=0;last=0;};
  function requestUpdate(){if(!frame && visible && !document.hidden)frame=requestAnimationFrame(update);}
  function selectChapter(chapter){
    if(activeId===chapter.id)return;
    document.getElementById(activeId)?.classList.remove('chapter-active');
    activeId=chapter.id;host.dataset.chapter=activeId;
    document.getElementById(activeId)?.classList.add('chapter-active');
    title.textContent=chapter.title;summary.textContent=chapter.summary;
    links.forEach(link=>{if(link.getAttribute('href')==='#'+activeId)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current');});
    pairMeshes.forEach(pair=>{
      const lit=chapter.band && pair.fraction>=chapter.band[0] && pair.fraction<=chapter.band[1];
      pair.meshes.forEach(item=>{item.mesh.material=lit?highlighted:item.material;});
    });
  }
  function readAnchors(){
    const scroll=scrollY;
    anchors=chapters.map(chapter=>{
      const element=document.getElementById(chapter.id),rect=element.getBoundingClientRect();
      const offset=innerWidth<=900 && chapter.id!=='research-intro' ? innerHeight*.5 : Math.min(rect.height*.1,100);
      return {...chapter,top:scroll+rect.top+offset};
    }).sort((a,b)=>a.top-b.top);
    requestUpdate();
  }
  function update(time){
    frame=0;if(!visible||document.hidden)return;
    if(last&&time-last<32){requestUpdate();return;}last=time;
    const cursor=scrollY+innerHeight*(innerWidth<=900?.65:.42);
    let before=anchors[0],after=anchors[0],amount=0;
    if(cursor>=anchors.at(-1).top){before=after=anchors.at(-1);}
    else for(let index=0;index<anchors.length-1;index++){
      if(cursor>=anchors[index].top && cursor<anchors[index+1].top){
        before=anchors[index];after=anchors[index+1];amount=(cursor-before.top)/(after.top-before.top);break;
      }
    }
    // The middle of a chapter holds its exact pose. Travel happens between chapters.
    const travel=Math.max(0,Math.min(1,(amount-.65)/.35));
    const eased=travel*travel*(3-2*travel);
    const chapter=before;
    selectChapter(chapter);
    if(!paused&&!reduce.matches)pose=before.pose.map((value,index)=>value+(after.pose[index]-value)*eased);
    render();
  }
  let fittedAspect=0,fittedDistance=0;
  function fit(){
    const rect=viewport.getBoundingClientRect();if(!rect.width||!rect.height)return;
    renderer.setSize(rect.width,rect.height,false);camera.aspect=rect.width/rect.height;
    // Frame every chapter pose inside the model stage, including depth and tilt.
    // Captions occupy a separate CSS region beneath this viewport.
    if(Math.abs(fittedAspect-camera.aspect)>.001){
      const tangent=Math.tan(camera.fov*Math.PI/360),point=new Vector3();
      let distance=0;
      for(let index=0;index<chapters.length;index++){
        const start=chapters[index].pose,end=chapters[Math.min(index+1,chapters.length-1)].pose;
        for(const t of [0,.5,1]){
          const p=start.map((value,i)=>value+(end[i]-value)*t);
          helix.rotation.set(p[1],p[0],p[2]);helix.position.y=p[3];helix.scale.setScalar(p[4]);helix.updateMatrixWorld(true);
          helix.traverse(mesh=>{
            const vertices=mesh.geometry?.attributes.position;if(!vertices)return;
            for(let vertex=0;vertex<vertices.count;vertex++){
              point.fromBufferAttribute(vertices,vertex).applyMatrix4(mesh.matrixWorld);
              distance=Math.max(distance,point.z+1.06*Math.max(Math.abs(point.y)/tangent,Math.abs(point.x)/(tangent*camera.aspect)));
            }
          });
        }
      }
      fittedDistance=distance;fittedAspect=camera.aspect;
    }
    camera.position.z=fittedDistance;camera.updateProjectionMatrix();
    render();readAnchors();
  }
  function syncPause(){
    pause.disabled=reduce.matches;
    pause.textContent=reduce.matches?'Reduced motion':paused?'Resume 3D motion':'Pause 3D motion';
  }
  pause.hidden=false;
  pause.addEventListener('click',()=>{paused=!paused;syncPause();requestUpdate();});
  addEventListener('scroll',requestUpdate,{passive:true});
  addEventListener('resize',fit);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();else requestUpdate();});
  reduce.addEventListener('change',()=>{stop();if(reduce.matches)pose=[...chapters[0].pose];syncPause();requestUpdate();});
  document.querySelectorAll('details').forEach(detail=>detail.addEventListener('toggle',readAnchors));
  new MutationObserver(readAnchors).observe(document.querySelector('.project-list'),{childList:true});
  if('ResizeObserver' in window){new ResizeObserver(fit).observe(viewport);new ResizeObserver(readAnchors).observe(content);}
  if('IntersectionObserver' in window)new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(!visible)stop();else requestUpdate();},{threshold:.01}).observe(viewport);
  canvas.addEventListener('webglcontextlost',event=>{event.preventDefault();stop();pause.hidden=true;host.classList.remove('dna-ready');host.dataset.dnaUnavailable='true';});
  host.classList.add('dna-ready','scene-ready');host.dataset.activeScene='dna';
  document.documentElement.classList.add('has-dna-journey');
  syncPause();fit();
} catch {
  renderer?.dispose();
  host?.classList.remove('dna-ready','scene-ready');
  if(host)host.dataset.dnaUnavailable='true';
}
