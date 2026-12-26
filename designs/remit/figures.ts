// The three small 3D figures in Remit, made with three.js: linked rings for Collaboration, a cube of blocks for
// Frameworks and stacked layers for Services. They bob and shift slowly, and open up when their column is hovered.
// Decoration only: hidden from screen readers, paused off screen, and still for reduced motion.
import {
  BoxGeometry, CanvasTexture, DirectionalLight, Group, HemisphereLight, Mesh, MeshBasicMaterial, MeshStandardMaterial,
  OrthographicCamera, PlaneGeometry, Scene, TorusGeometry, VSMShadowMap, WebGLRenderer, type BufferGeometry, type Material,
} from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

// Poses a figure at a moment in time; `open` goes from 0 to 1 as its column is hovered
type Pose = (time: number, open: number) => void;

const matte = (color: string) => new MeshStandardMaterial({ color, roughness: .9 });
const PALE = matte('#E9E9EA'), LIGHT = matte('#C9CACC'), MID = matte('#808285');

const add = (group: Group, shape: BufferGeometry, material: Material, x = 0, y = 0, z = 0) => {
  const mesh = new Mesh(shape, material);
  mesh.position.set(x, y, z);
  mesh.castShadow = mesh.receiveShadow = true;
  group.add(mesh);
  return mesh;
};

// A soft round shadow on the floor below
const shade = () => {
  const paper = document.createElement('canvas').getContext('2d')!;
  paper.canvas.width = paper.canvas.height = 128;
  const glow = paper.createRadialGradient(64, 64, 0, 64, 64, 64);
  [.26, .17, .07, .015, 0].forEach((alpha, i) => glow.addColorStop(i / 4, `rgba(60, 62, 66, ${alpha})`));
  paper.fillStyle = glow;
  paper.fillRect(0, 0, 128, 128);
  return new CanvasTexture(paper.canvas);
};

const FIGURES: Record<string, (group: Group) => Pose> = {
  // Three links in a chain, each rocking against the next
  collaboration(group) {
    const chain = new Group(), ring = new TorusGeometry(.74, .165, 40, 120);
    const [a, b, c] = [PALE, MID, LIGHT].map((material, i) => add(chain, ring, material, (i - 1) * .92));
    chain.rotation.set(0, .5, .32);
    group.add(chain);
    return (time, open) => {
      const swing = .3 + open * .22;
      a.rotation.x = -.18 + swing * Math.sin(time * .7);
      b.rotation.x = Math.PI / 2 - .1 + swing * .5 * Math.sin(time * .7 + 1.6);
      c.rotation.x = -.18 + swing * Math.sin(time * .7 + 3);
    };
  },
  // Eight blocks that drift apart and settle back into one cube
  frameworks(group) {
    const block = new RoundedBoxGeometry(.8, .8, .8, 5, .07);
    const blocks = [0, 1, 2, 3, 4, 5, 6, 7].map(i => {
      const way = [i & 1 ? 1 : -1, i & 2 ? 1 : -1, i & 4 ? 1 : -1];
      return { way, mesh: add(group, block, i === 7 ? MID : (way[0] * way[1] * way[2] > 0 ? LIGHT : PALE)) };
    });
    return (time, open) => blocks.forEach(({ way, mesh }, i) => {
      const gap = .43 + .045 * (1 + Math.sin(time * .8 + way[1] * .7 + i * .35)) + open * .13;
      mesh.position.set(way[0] * gap, way[1] * gap, way[2] * gap);
    });
  },
  // Three layers riding up and down on the rods that join them
  services(group) {
    const plate = new RoundedBoxGeometry(2, .2, 2, 5, .09), rod = new BoxGeometry(.06, 1, .06);
    const rods = [[-.72, .72], [.72, .72], [.72, -.72], [-.72, -.72]].map(([x, z]) => add(group, rod, LIGHT, x, 0, z));
    const plates = [MID, LIGHT, PALE].map(material => add(group, plate, material));
    return (time, open) => {
      plates.forEach((mesh, i) => { mesh.position.y = (i - 1) * (.62 + open * .16) + .075 * Math.sin(time * .9 - i * 1.1); });
      const low = plates[0].position.y, high = plates[2].position.y;
      for (const mesh of rods) { mesh.position.y = (low + high) / 2; mesh.scale.y = high - low; }
    };
  },
};

export function initFigures(canvases: HTMLCanvasElement[]): void {
  let renderer: WebGLRenderer;
  try {
    renderer = new WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
  } catch {
    canvases.forEach(canvas => canvas.remove()); // the words stand on their own
    return;
  }
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = VSMShadowMap;

  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const camera = new OrthographicCamera();
  camera.position.set(4, 3.4, 6);
  camera.lookAt(0, -.2, 0);

  // One renderer draws all three in turn, and each picture is copied to its own canvas
  const shadow = new MeshBasicMaterial({ map: shade(), transparent: true, depthWrite: false });
  const figures = canvases.map((canvas, i) => {
    const scene = new Scene(), group = new Group(), sun = new DirectionalLight('#FFFFFF', 1.7);
    const pose = FIGURES[canvas.dataset.figure!](group);
    sun.position.set(-2.2, 6, 2.6);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.radius = 7;
    sun.shadow.blurSamples = 16;
    sun.shadow.normalBias = .02;
    Object.assign(sun.shadow.camera, { left: -2.6, right: 2.6, top: 2.6, bottom: -2.6, near: 1, far: 12 });
    const floor = new Mesh(new PlaneGeometry(4, 4), shadow);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -1.65;
    scene.add(floor, group, sun, new HemisphereLight('#FFFFFF', '#CBCBCC', 1.6));
    const figure = { canvas, scene, group, pose, paper: canvas.getContext('2d')!, open: 0, over: false, at: i * 2.3 };
    const column = canvas.parentElement!;
    column.addEventListener('pointerenter', e => { figure.over = e.pointerType !== 'touch'; });
    column.addEventListener('pointerleave', () => { figure.over = false; });
    return figure;
  });

  let frame = 0, last = 0, time = 4, inView = false;
  const draw = () => {
    for (const { canvas, scene, group, pose, paper, open, at } of figures) {
      const { width, height } = canvas, t = time + at;
      if (!width) continue;
      pose(t, open);
      group.position.y = .08 * Math.sin(t * .95) + open * .08;
      group.rotation.y = -.12 + .16 * Math.sin(t * .4) + open * .4;
      const tall = 2.1;
      Object.assign(camera, { left: -tall * width / height, right: tall * width / height, top: tall, bottom: -tall, near: .1, far: 30 });
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
      renderer.render(scene, camera);
      paper.clearRect(0, 0, width, height);
      paper.drawImage(renderer.domElement, 0, 0);
    }
  };
  const tick = (now: number) => {
    frame = requestAnimationFrame(tick);
    const awake = figures.some(f => f.over || f.open > .01);
    if (now - last < (awake ? 14 : 30)) return;
    const dt = Math.min(now - last, 50) / 1000;
    last = now;
    time += dt;
    for (const f of figures) f.open += ((f.over ? 1 : 0) - f.open) * (1 - Math.exp(-4.5 * dt));
    draw();
  };
  const update = () => {
    const run = inView && !calm.matches;
    if (run && !frame) frame = requestAnimationFrame(tick);
    else if (!run) { cancelAnimationFrame(frame); frame = 0; }
  };
  const fit = () => {
    const dpr = Math.min(devicePixelRatio, 2);
    for (const { canvas } of figures) {
      canvas.width = Math.round(canvas.clientWidth * dpr);
      canvas.height = Math.round(canvas.clientHeight * dpr);
    }
    draw();
    canvases.forEach(canvas => canvas.classList.add('ready'));
  };
  const watcher = new ResizeObserver(fit);
  canvases.forEach(canvas => watcher.observe(canvas));
  new IntersectionObserver(entries => { inView = entries.some(e => e.isIntersecting); update(); }).observe(canvases[0].closest('.three')!);
  calm.addEventListener('change', update);
}
