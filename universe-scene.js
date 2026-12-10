/* Real WebGL environment: reflective chrome core, spatial architecture and navigation portals. */
(() => {
  "use strict";
  const host = document.querySelector(".universe-scene");
  const canvas = host && host.querySelector(".universe-canvas");
  if (!host || !canvas) return;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const coarse = window.matchMedia("(pointer:coarse)").matches;
  const mobile = window.matchMedia("(max-width:680px)").matches;
  let renderer, frame = 0, visible = true, disposed = false;
  let targetX = 0, targetY = 0, pointerX = 0, pointerY = 0;
  const fallback = () => { host.classList.add("is-fallback"); canvas.style.display = "none"; };
  if (!("WebGLRenderingContext" in window)) { fallback(); return; }

  const environmentMap = (THREE) => {
    const c = document.createElement("canvas"); c.width = 1024; c.height = 512;
    const ctx = c.getContext("2d");
    const gradient = ctx.createLinearGradient(0,0,0,512);
    gradient.addColorStop(0,"#172b43"); gradient.addColorStop(.48,"#71889a"); gradient.addColorStop(1,"#050b16");
    ctx.fillStyle = gradient; ctx.fillRect(0,0,1024,512);
    const strips = [[90,100,180,18,"#b9f5ff"],[390,58,120,12,"#ffffff"],[690,125,210,20,"#8c9dff"],[835,330,150,12,"#d8faff"],[220,370,190,9,"#72dfff"],[520,260,90,8,"#ffffff"]];
    strips.forEach(([x,y,w,h,color])=>{ctx.shadowBlur=38;ctx.shadowColor=color;ctx.fillStyle=color;ctx.fillRect(x,y,w,h);});
    const texture = new THREE.CanvasTexture(c); texture.mapping = THREE.EquirectangularReflectionMapping;
    texture.colorSpace = THREE.SRGBColorSpace; return texture;
  };

  import("https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js").then((THREE) => {
    if (disposed) return;
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x050b14,.035);
    const camera = new THREE.PerspectiveCamera(43,1,.1,120);
    camera.position.set(0,1.15,11.8);
    try {
      renderer = new THREE.WebGLRenderer({canvas,alpha:true,antialias:!mobile,powerPreference:"low-power"});
    } catch (_) { fallback(); return; }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,mobile?1:1.35));
    renderer.setClearColor(0x02050a,0);
    if ("outputColorSpace" in renderer) renderer.outputColorSpace=THREE.SRGBColorSpace;
    if ("toneMapping" in renderer) {renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;}
    scene.environment = environmentMap(THREE);

    scene.add(new THREE.HemisphereLight(0xb9eaff,0x101323,1.25));
    const key = new THREE.DirectionalLight(0xffffff,3.2); key.position.set(-4,7,6); scene.add(key);
    const cyan = new THREE.PointLight(0x54dcff,38,24); cyan.position.set(4,2,2); scene.add(cyan);
    const violet = new THREE.PointLight(0x7462ff,32,22); violet.position.set(-5,-1,-2); scene.add(violet);
    const under = new THREE.PointLight(0x1ba9ff,22,15); under.position.set(0,-3,3); scene.add(under);

    const world = new THREE.Group(); scene.add(world);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(100,100),new THREE.MeshStandardMaterial({color:0x050b13,metalness:.72,roughness:.42}));
    floor.rotation.x=-Math.PI/2; floor.position.y=-2.35; world.add(floor);
    const grid = new THREE.GridHelper(100,100,0x287c9c,0x173449); grid.position.y=-2.33;
    grid.material.transparent=true; grid.material.opacity=.34; world.add(grid);

    const platformMat = new THREE.MeshStandardMaterial({color:0x101d2c,metalness:.9,roughness:.28});
    const platform = new THREE.Mesh(new THREE.CylinderGeometry(2.55,2.85,.24,96),platformMat);
    platform.position.set(.7,-2.18,0); world.add(platform);
    const platformEdge = new THREE.Mesh(new THREE.TorusGeometry(2.58,.025,10,120),new THREE.MeshBasicMaterial({color:0x68eaff}));
    platformEdge.rotation.x=Math.PI/2; platformEdge.position.set(.7,-2.03,0); world.add(platformEdge);

    const chrome = new THREE.Mesh(new THREE.SphereGeometry(1.62,96,72),new THREE.MeshPhysicalMaterial({
      color:0xeaf7ff,metalness:1,roughness:.105,clearcoat:1,clearcoatRoughness:.035,envMapIntensity:2.1
    }));
    chrome.position.set(.7,.35,0); world.add(chrome);
    const core = new THREE.Mesh(new THREE.SphereGeometry(.38,48,32),new THREE.MeshBasicMaterial({color:0x5deaff}));
    core.position.copy(chrome.position); world.add(core);
    const coreGlow = new THREE.Mesh(new THREE.SphereGeometry(.58,32,24),new THREE.MeshBasicMaterial({color:0x36dfff,transparent:true,opacity:.11,side:THREE.BackSide}));
    coreGlow.position.copy(chrome.position); world.add(coreGlow);

    const wire = new THREE.Mesh(new THREE.IcosahedronGeometry(1.78,2),new THREE.MeshBasicMaterial({color:0x8beeff,wireframe:true,transparent:true,opacity:.16}));
    wire.position.copy(chrome.position); world.add(wire);
    const orbitA = new THREE.Mesh(new THREE.TorusGeometry(2.18,.012,8,180),new THREE.MeshBasicMaterial({color:0x8fefff,transparent:true,opacity:.8}));
    orbitA.position.copy(chrome.position); orbitA.rotation.set(.9,.2,.35); world.add(orbitA);
    const orbitB = new THREE.Mesh(new THREE.TorusGeometry(2.52,.008,8,180),new THREE.MeshBasicMaterial({color:0x8c7dff,transparent:true,opacity:.65}));
    orbitB.position.copy(chrome.position); orbitB.rotation.set(1.18,-.55,.8); world.add(orbitB);

    const pillarMat = new THREE.MeshStandardMaterial({color:0x142b3d,metalness:.85,roughness:.24});
    const pillars = [];
    [[-5,-.5,-2.5],[5,-.4,-3],[-6,-.3,-8],[6,-.2,-9],[-3,-.1,-12],[3,-.1,-13]].forEach(([x,y,z],i)=>{
      const h = i<2?5.5:3.5;
      const p = new THREE.Mesh(new THREE.BoxGeometry(.32,h,.32),pillarMat);
      p.position.set(x,y+h/2-2.25,z); world.add(p); pillars.push(p);
      const cap = new THREE.Mesh(new THREE.BoxGeometry(.38,.035,.38),new THREE.MeshBasicMaterial({color:i%2?0x8b7dff:0x55e8ff}));
      cap.position.set(x,y+h-2.22,z); world.add(cap);
    });

    const arches=[];
    [-4.2,4.8].forEach((x,i)=>{
      const arc = new THREE.Mesh(new THREE.TorusGeometry(1.05,.018,8,96),new THREE.MeshBasicMaterial({color:i?0x9c84ff:0x5beaff,transparent:true,opacity:.48}));
      arc.position.set(x,.2,-4.5); arc.rotation.y=Math.PI/2; arc.scale.set(1,1.7,1); world.add(arc); arches.push(arc);
    });

    const count=mobile?260:620, pos=new Float32Array(count*3);
    for(let i=0;i<count;i++){pos[i*3]=(Math.random()-.5)*34;pos[i*3+1]=(Math.random()-.5)*18;pos[i*3+2]=-Math.random()*35+4;}
    const starsGeo=new THREE.BufferGeometry();starsGeo.setAttribute("position",new THREE.BufferAttribute(pos,3));
    const stars=new THREE.Points(starsGeo,new THREE.PointsMaterial({color:0x9bdfff,size:mobile ? 0.026 : 0.019,transparent:true,opacity:.78}));
    world.add(stars);

    const resize=()=>{
      const w=Math.max(1,host.clientWidth),h=Math.max(1,host.clientHeight);
      camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h,false);
    };
    const ro="ResizeObserver" in window?new ResizeObserver(resize):null;
    if(ro)ro.observe(host);else window.addEventListener("resize",resize,{passive:true});
    resize();
    const onPointer=(e)=>{
      const r=host.getBoundingClientRect();
      targetX=((e.clientX-r.left)/r.width-.5);
      targetY=((e.clientY-r.top)/r.height-.5);
    };
    if(!coarse&&!reduced)host.addEventListener("pointermove",onPointer,{passive:true});

    const render=(now)=>{
      frame=0;if(disposed||!visible)return;
      const t=now*.00018;
      if(!reduced){
        pointerX+=(targetX-pointerX)*.035;pointerY+=(targetY-pointerY)*.035;
        camera.position.x=pointerX*.85;camera.position.y=1.15-pointerY*.55;
        camera.lookAt(.2,0,-1.2);
        chrome.rotation.y=t*.42;chrome.rotation.x=Math.sin(t*.7)*.12;
        wire.rotation.y=-t*.3;wire.rotation.x=t*.18;
        orbitA.rotation.z=t*.38;orbitB.rotation.y=-t*.26;
        core.scale.setScalar(1+Math.sin(t*2.2)*.055);
        stars.rotation.y=t*.025;
        pillars.forEach((p,i)=>{p.position.y+=Math.sin(t*1.5+i)*.0007;});
        arches.forEach((a,i)=>{a.rotation.z=Math.sin(t+i)*.035;});
      }
      renderer.render(scene,camera);
      if(!reduced)frame=requestAnimationFrame(render);
    };
    const observer=new IntersectionObserver(entries=>{
      visible=entries.some(e=>e.isIntersecting);
      if(visible&&!reduced&&!frame)frame=requestAnimationFrame(render);
      if(!visible&&frame){cancelAnimationFrame(frame);frame=0;}
      if(visible&&reduced)render(0);
    },{threshold:.01});
    observer.observe(host);
    document.addEventListener("visibilitychange",()=>{
      if(document.hidden&&frame){cancelAnimationFrame(frame);frame=0;}
      else if(!document.hidden&&visible&&!reduced&&!frame)frame=requestAnimationFrame(render);
    });
    host.classList.add("is-ready");
    render(0);
  }).catch(fallback);
  window.addEventListener("pagehide",()=>{disposed=true;if(frame)cancelAnimationFrame(frame);if(renderer)renderer.dispose();},{once:true});
})();