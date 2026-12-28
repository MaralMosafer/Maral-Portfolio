/* WebGL objects and lightweight stills share the same composition. */
(() => {
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const stage = document.querySelector('.stage');
  const hero = document.querySelector('#scene');
  const panels = [...document.querySelectorAll('.project-art')];
  const url = new URL('three.min.js', document.currentScript.src);
  let requested = false;
  function load() {
    if (requested || motion.matches) return;
    requested = true;
    const script = document.createElement('script');
    script.src = url;
    script.onload = () => {if (window.THREE) start(window.THREE);};
    document.head.append(script);
  }
  window.addEventListener('load', load, {once:true});
  motion.addEventListener('change', load);

  function start(T) {
    let renderer;
    try {renderer = new T.WebGLRenderer({alpha:true, antialias:true});}
    catch (_) {return;} // The stills remain visible without WebGL.
    renderer.setClearColor(0, 0);
    renderer.toneMapping = T.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.35;
    const body = new T.MeshStandardMaterial({roughness:.34, metalness:.24});
    const pale = new T.MeshStandardMaterial({roughness:.27, metalness:.14});
    const dark = new T.MeshStandardMaterial({color:0x101b39,roughness:.48,metalness:.18});
    const wire = new T.LineBasicMaterial({transparent:true,opacity:.53});
    const shine = new T.MeshBasicMaterial();
    const styles = getComputedStyle(document.documentElement);
    function theme() {
      body.color.set(styles.getPropertyValue('--primary').trim());
      pale.color.set(styles.getPropertyValue('--primary-light').trim());
      wire.color.copy(pale.color);
      shine.color.set(styles.getPropertyValue('--accent').trim());
    }
    theme();
    const box = (w,h,d) => new T.BoxGeometry(w,h,d);
    const ring = (r,t) => new T.TorusGeometry(r,t,12,48);
    function mesh(group, geometry, material, x=0,y=0,z=0,edges=false) {
      const m = new T.Mesh(geometry,material);
      m.position.set(x,y,z); group.add(m);
      if (edges) m.add(new T.LineSegments(new T.EdgesGeometry(geometry),wire));
      return m;
    }
    function hardware(g) {
      for (let i=0;i<3;i++) {
        const y = (i-1)*.58;
        mesh(g,box(1.92,.43,.91),i===2?body:dark,0,y,0,true);
        mesh(g,box(.93,.064,.025),pale,.11,y,.47);
        mesh(g,new T.SphereGeometry(.054,10,8),shine,-.71,y,.48);
      }
      for(const x of [-1.24,1.24]) mesh(g,box(.25,.25,.25),pale,x,-.22,.17,true).rotation.z=.52;
    }
    function commerce(g) {
      const w=1.24, d=.85, thickness=.12;
      mesh(g,box(w,thickness,d),pale,0,-.51,0,true);
      for (const x of [-.64,.64]) mesh(g,box(thickness,.8,d),body,x,-.05,0,true);
      for (const z of [-.44,.44]) {
        mesh(g,box(w,.12,thickness),pale,0,.33,z,true);
        mesh(g,box(w,.12,thickness),body,0,-.16,z,true);
        for (const x of [-.32,0,.32]) mesh(g,box(.09,.79,.085),body,x,-.02,z,true);
      }
      const handle = mesh(g,new T.TorusGeometry(.40,.065,12,36,Math.PI),pale,0,.37,0);
      handle.rotation.y=.30;
      mesh(g,box(.37,.38,.37),shine,-.22,-.24,0,true).rotation.y=.3;
      mesh(g,box(.32,.51,.33),dark,.23,-.18,-.07,true).rotation.y=-.26;
    }
    function clock(g) {
      const face = mesh(g,new T.CylinderGeometry(.76,.76,.19,48),dark);
      face.rotation.x=Math.PI/2;
      mesh(g,ring(.77,.075),body,0,0,.11);
      for(let i=0;i<12;i++) {
        const a=i*Math.PI/6;
        mesh(g,box(.037,i%3===0?.154:.085,.035),pale,-Math.sin(a)*.61,Math.cos(a)*.61,.122).rotation.z=a;
      }
      for(const [a,len] of [[-.98,.47],[.68,.34]]) {
        mesh(g,box(.057,len,.044),shine,-Math.sin(a)*len/2,Math.cos(a)*len/2,.153).rotation.z=a;
      }
      mesh(g,new T.SphereGeometry(.071,12,9),pale,0,0,.163);
      mesh(g,ring(.97,.016),pale,0,0,0).rotation.set(.35,.62,.2);
    }
    function heroObjects(root) {
      const crystal = new T.Group(), donut = new T.Group(), blocks = new T.Group();
      root.add(crystal,donut,blocks);
      mesh(crystal,new T.IcosahedronGeometry(.61,0),body,0,0,0,true).scale.y=1.18;
      mesh(crystal,ring(.85,.025),pale).rotation.set(1.08,.33,-.48);
      mesh(donut,ring(.57,.14),body).rotation.set(.67,.48,.14);
      mesh(donut,ring(.77,.024),pale).rotation.set(-.62,.44,-.41);
      mesh(donut,new T.OctahedronGeometry(.11),shine,.70,-.21,.24);
      for(let i=0;i<3;i++) mesh(blocks,box(.66,.17,.66),i===1?dark:pale,0,(i-1)*.25,0,true).rotation.y=i*.24;
      return [crystal,donut,blocks];
    }
    function build(host, i) {
      const scene = new T.Scene(), group = new T.Group();
      scene.add(group, new T.HemisphereLight(0xe8f4ff,0x433972,2.05));
      const key = new T.DirectionalLight(0xecfaff,3.1); key.position.set(-3,5,6); scene.add(key);
      const rim = new T.DirectionalLight(0x9ab5ff,2.65); rim.position.set(4,2,-5); scene.add(rim);
      const camera = new T.OrthographicCamera(-3,3,3,-3,.1,30); camera.position.z=10;
      const accents = i===0 ? heroObjects(group) : null;
      if(i) [commerce,hardware,clock][i-1](group);
      const canvas=document.createElement('canvas');
      const ctx=canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas 2D unavailable');
      host.append(canvas);
      return {host, scene, group, camera, canvas, ctx, accents, i, x:0,y:0,t:0, visible:false};
    }
    const items = [hero,...panels].map(build);
    const button = document.createElement('button');
    button.type='button'; button.className='dimension-toggle'; button.textContent='توقف حرکت سه‌بعدی';
    stage.after(button);
    let stopped=false, lost=false, raf=0, last=0, rw=0,rh=0;
    const enabled = () => !stopped && !lost && !motion.matches && !document.hidden;
    function draw(item, step) {
      const {host, scene, group, camera, canvas, ctx, accents, i}=item;
      const w=host.clientWidth,h=host.clientHeight;
      if (!w || !h) return;
      const ratio=Math.min(devicePixelRatio || 1,1.35);
      const width=Math.round(w*ratio), height=Math.round(h*ratio);
      if (width!==rw || height!==rh) {renderer.setSize(width,height,false);rw=width;rh=height;}
      if (canvas.width!==width || canvas.height!==height) {canvas.width=width;canvas.height=height;}
      const aspect=w/h, top=i?1.32:3.45/Math.min(1,aspect);
      camera.left=-top*aspect;camera.right=top*aspect;camera.top=top;camera.bottom=-top;camera.updateProjectionMatrix();
      item.t += step;
      const t=item.t, sway=Math.sin(t*.65), bob=Math.cos(t*.85);
      if (accents) {
        const [crystal,donut,blocks]=accents;
        crystal.position.set(camera.right*.69,top*.64+bob*.11,1);
        donut.position.set(-camera.right*.72,-top*.59+sway*.13,1);
        blocks.position.set(camera.right*.72,-top*.56+bob*.08,1);
        crystal.rotation.set(.21+item.y*.48,.45+t*.48+item.x*.7,-.13);
        donut.rotation.set(item.y*.6+t*.33,.32+item.x*.7+sway*.26,.16);
        blocks.rotation.set(.47+t*.19,.53+item.x*.8+sway*.35,.23);
      } else {
        group.position.y=-.12+bob*.065;
        group.rotation.set((i===3?.05:.46)+item.y*.45, (i===3?-.18:-.44)+sway*.45+item.x*.7, i===3?-.12:.04);
      }
      renderer.render(scene,camera);
      ctx.clearRect(0,0,width,height);
      ctx.drawImage(renderer.domElement,0,0);
      host.classList.add('dimension-live');
    }
    function tick(now) {
      raf=0;
      if(!enabled()) return;
      // Cap the decorative frame rate; all four views share one WebGL context.
      if (!last || now-last>=30) {
        const step=last ? Math.min((now-last)/1000,.055) : 0;
        items.forEach(item => {if(item.visible) draw(item,step);});
        last=now;
      }
      if (items.some(item => item.visible)) raf=requestAnimationFrame(tick);
    }
    function sync() {
      const allow=enabled();
      if(lost || motion.matches) items.forEach(item=>item.host.classList.remove('dimension-live'));
      button.hidden=lost || motion.matches;
      button.textContent=stopped?'پخش حرکت سه‌بعدی':'توقف حرکت سه‌بعدی';
      if (allow && !raf && items.some(i=>i.visible)) {last=0;raf=requestAnimationFrame(tick);}
      if (!allow && raf) {cancelAnimationFrame(raf);raf=0;}
    }
    const lookup=new Map(items.map(item=>[item.host,item]));
    const observer=new IntersectionObserver(entries => {
      entries.forEach(e=>{lookup.get(e.target).visible=e.isIntersecting;});sync();
    });
    items.forEach(item=>{
      observer.observe(item.host);
      const target=item.i?item.host:stage;
      target.addEventListener('pointermove',e=>{
        if (!enabled() || e.pointerType==='touch') return;
        const b=target.getBoundingClientRect();item.x=(e.clientX-b.left)/b.width-.5;item.y=(e.clientY-b.top)/b.height-.5;
      });
      target.addEventListener('pointerleave',()=>{item.x=item.y=0;});
    });
    button.addEventListener('click',()=>{stopped=!stopped;sync();});
    document.addEventListener('visibilitychange',sync);
    document.addEventListener('portfolio:theme',()=>{
      theme();if(stopped) items.forEach(item=>item.host.classList.remove('dimension-live'));
    });
    motion.addEventListener('change',sync);
    renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true;sync();});
    renderer.domElement.addEventListener('webglcontextrestored',()=>{lost=false;rw=rh=0;sync();});
  }
})();
