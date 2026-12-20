import "./intro";
import * as T from "three";
import R from "@dimforge/rapier3d-compat";
const $ = (id: string) => document.querySelector<HTMLElement>(id)!;
const stage = $("#stage"),
  dialog = document.querySelector("dialog")!;
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const scene = new T.Scene(),
  camera = new T.OrthographicCamera(-200, 200, 380, -380, 1, 2400);
camera.position.set(0, 800, 600);
camera.lookAt(0, 0, 0);
const pos = (x: number, y: number, h = 0) =>
  new T.Vector3(x - 200, h, (y - 380) / 0.8);
function mesh(
  geo: T.BufferGeometry,
  color: number,
  x: number,
  y: number,
  h: number,
  parent: T.Object3D = scene,
) {
  const m = new T.Mesh(
    geo,
    new T.MeshPhongMaterial({ color, shininess: 28, specular: 0x444444 }),
  );
  m.position.copy(pos(x, y, h));
  parent.add(m);
  return m;
}
function box(
  w: number,
  d: number,
  height: number,
  c: number,
  x: number,
  y: number,
  h: number,
) {
  return mesh(new T.BoxGeometry(w, height, d / 0.8), c, x, y, h);
}
function line(
  points: T.Vector3[],
  radius: number,
  c: number,
  parent: T.Object3D = scene,
) {
  return mesh(
    new T.TubeGeometry(new T.CatmullRomCurve3(points), 24, radius, 7, false),
    c,
    200,
    380,
    0,
    parent,
  );
}
function texture() {
  const a = document.createElement("canvas");
  a.width = a.height = 512;
  const g = a.getContext("2d")!;
  g.fillStyle = "#ccc";
  g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 18000; i++) {
    g.fillStyle = i % 3 ? "#ffffff4a" : "#16100b44";
    g.fillRect(
      Math.random() * 512,
      Math.random() * 512,
      Math.random() * 7,
      1.4,
    );
  }
  return new T.CanvasTexture(a);
}
const grain = texture();
function build() {
  scene.add(new T.HemisphereLight(0xfff9e8, 0x694335, 1.65));
  const key = new T.DirectionalLight(0xffe2bd, 2.2);
  key.position.set(-3, 6, -4);
  scene.add(key);
  const rim = new T.DirectionalLight(0xddeeff, 1);
  rim.position.set(3, 2, 2);
  scene.add(rim);
  const iron = box(400, 315, 22, 0x293039, 200, 407, -11);
  iron.material.map = grain;
  iron.material.bumpMap = grain;
  iron.material.bumpScale = 0.6;
  for (let x of [4, 396]) box(8, 307, 24, 0xabb7c0, x, 410, 0);
  for (let y of [273, 559]) box(400, 8, 24, 0xc7d0d6, 200, y, 1);
  for (let x of [23, 377])
    for (let y of [273, 559])
      mesh(new T.CylinderGeometry(4, 4, 3, 6), 0x737778, x, y, 14);
  box(400, 165, 15, 0xa56739, 200, 640, -11).material.map = grain;
  for (let y = 578; y < 725; y += 28) box(400, 1, 1, 0x613315, 200, y, -3);
  for (let x of [60]) {
    mesh(new T.CylinderGeometry(49, 43, 14, 48), 0xb9c3c9, x, 673, 2);
    mesh(new T.CylinderGeometry(44, 44, 3, 48), 0x20282b, x, 673, 10);
  }
  for (let i = 0; i < 22; i++) {
    const a = i * 2.4,
      r = 6 + Math.sqrt(i) * 5;
    const onion = mesh(
      new T.TorusGeometry(12, 2.7, 6, 20, 5),
      i % 2 ? 0xf3b14d : 0xca7025,
      60 + Math.cos(a) * r,
      673 + Math.sin(a) * r * 0.8,
      14 + i * 0.35,
    );
    onion.rotation.set(1.45, 0, a);
  }
  for (const x of [311, 371])
    for (const [r, h, y, c] of [
      [24, 58, 34, 0xc50d14],
      [19, 12, 68, 0xeb3022],
      [12, 12, 79, 0xffe4c2],
      [5, 17, 92, 0xf53a29],
    ]) {
      mesh(
        new T.CylinderGeometry(r === 5 ? 2 : r, r, h, 32),
        x === 311 || y === 79 ? c : y === 34 ? 0xffaf00 : 0xffdd24,
        x,
        689,
        y,
      );
    }
  // Two curved crusts joined by a soft crumb base. Follow the snag's bend.
  for (const side of [0, -1, 1]) {
    const geo = new T.CapsuleGeometry(18, 94, 12, 32);
    geo.rotateZ(Math.PI / 2);
    const v = geo.attributes.position,
      colors = [];
    for (let i = 0; i < v.count; i++) {
      const x = v.getX(i),
        y = v.getY(i),
        z = v.getZ(i);
      const inner = clamp((-side * z + 2) / 9, 0, 1);
      const toast = new T.Color(0xbc5715).lerp(
        new T.Color(0xffb443),
        clamp(y / 18, 0, 1),
      );
      toast.lerp(new T.Color(0xffe1a4), side ? inner : 1);
      colors.push(toast.r, toast.g, toast.b);
      const bend = x * x * 0.0035;
      v.setXYZ(i, x, y * (side ? 1 : 0.48), z * (side ? 0.87 : 1.7) - bend);
    }
    geo.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
    geo.computeVertexNormals();
    const bun = mesh(geo, 0xffffff, 200, 666 + side * 16, side ? 16 : 7);
    bun.material.vertexColors = true;
    bun.material.map = grain;
    bun.material.bumpMap = grain;
    bun.material.bumpScale = 0.75;
    bun.material.shininess = 9;
    bun.material.specular.set(0x28140a);
  }
}
const tongs = new T.Group(),
  jaws: T.Group[] = [];
scene.add(tongs);
for (let d of [-1, 1]) {
  const arm = new T.Group();
  tongs.add(arm);
  jaws.push(arm);
  for (const [w, len, z, c] of [
    [8, 190, 0, 0xc9d2db],
    [13, 82, 53, 0x075648],
    [14, 9, 22, 0xffbc21],
  ]) {
    const m = mesh(new T.BoxGeometry(w, 8, len), c, 200, 380, 0, arm);
    m.position.z = z;
  }
  for (let j = 0; j < 3; j++) {
    const m = mesh(new T.SphereGeometry(1, 16, 10), 0xd3dae2, 200, 380, 0, arm);
    m.scale.set(5, 7, 10);
    m.position.set(d * 2, 0, -89 - j * 9);
  }
}
// Grip follows the hinge; the glove and cuff stay behind the moving jaws.
function glove(
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  color: number,
) {
  const m = mesh(new T.SphereGeometry(1, 20, 14), color, 200, 380, 0, tongs);
  m.position.set(x, y, z);
  m.scale.set(w, h, d);
  return m;
}
glove(7, -9, 62, 28, 17, 36, 0x06352e);
for (let i = 0; i < 4; i++) {
  const a = glove(-4, 7, 35 + i * 14, 22 - i, 10, 9, 0x095446);
  a.rotation.y = -0.13;
}
glove(16, 18, 49, 11, 10, 25, 0x086759).rotation.y = 0.48;
glove(6, -6, 119, 23, 21, 45, 0xb96437);
glove(6, -4, 92, 27, 24, 13, 0xeaa52a);
glove(6, -4, 99, 27, 24, 9, 0x024338);
const meat = new T.CapsuleGeometry(14, 80, 12, 32);
meat.rotateZ(Math.PI / 2);
const v = meat.attributes.position;
for (let i = 0; i < v.count; i++)
  v.setZ(i, v.getZ(i) - v.getX(i) ** 2 * 0.0048);
meat.computeVertexNormals();
const raw = new T.Color(0xf58072),
  gold = new T.Color(0xa4390b),
  coal = new T.Color(0x251313);
let world: R.World,
  renderer: T.WebGLRenderer,
  overlay: CanvasRenderingContext2D;
function makeSnag() {
  const m = mesh(meat, 0xffa288, 200, 380, 0);
  m.material.bumpMap = grain;
  m.material.bumpScale = 1.15;
  m.material.shininess = 55;
  m.material.specular.set(0x999078);
  m.material.onBeforeCompile = (shader) => {
    shader.uniforms.sideA = { value: new T.Color() };
    shader.uniforms.sideB = { value: new T.Color() };
    m.userData.shader = shader;
    shader.vertexShader =
      "varying vec3 localP;\n" +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\nlocalP=position;",
      );
    shader.fragmentShader =
      "varying vec3 localP; uniform vec3 sideA,sideB;\n" +
      shader.fragmentShader.replace(
        "#include <color_fragment>",
        `
    float bands=abs(sin(localP.x*.225+localP.z*.07));
    float fleck=fract(sin(dot(floor(localP.xy*1.8+localP.z),vec2(17.31,39.29)))*3124.);
    diffuseColor.rgb=mix(sideA,sideB,smoothstep(-5.,5.,localP.y));
    
    float blister=sin(localP.x*.67+cos(localP.z))*sin(localP.z*.95+localP.y*.5);
    diffuseColor.rgb*=.78+.27*fleck+.12*blister;
    diffuseColor.rgb+=vec3(.24,.12,.03)*smoothstep(.88,1.,blister);
    diffuseColor.rgb*=1.-(.46*smoothstep(.93,1.,bands)+.38*step(.96,fleck))*(1.-smoothstep(.08,.34,diffuseColor.g));
   `,
      );
  };
  const shade = mesh(new T.CircleGeometry(1, 32), 0x160b06, 200, 380, 0.2);
  shade.rotation.x = -Math.PI / 2;
  shade.scale.set(57, 19, 1);
  shade.material.transparent = true;
  shade.material.opacity = 0.58;
  const body = world.createRigidBody(
    R.RigidBodyDesc.dynamic().lockRotations().setCcdEnabled(true),
  );
  world.createCollider(
    R.ColliderDesc.ball(14)
      .setRestitution(0.22)
      .setFriction(0.8)
      .setCollisionGroups(0x00020001),
    body,
  );
  return {
    m,
    shade,
    body,
    x: 0,
    y: 0,
    heat: [0, 0],
    face: 0,
    turn: 0,
    live: false,
    angle: 0,
    cue: false,
  };
}
type Snag = ReturnType<typeof makeSnag>;
const food: Snag[] = [],
  garnish: T.Mesh[] = [];
let held: Snag | undefined, plate: Snag | undefined;
let mode = "",
  running = false,
  ended = false,
  elapsed = 0,
  cash = 0,
  miss = 0,
  combo = 0,
  served = 0,
  charge = 0,
  vision = true,
  onions = false,
  sauce = false,
  mustard = false;
let eventAt = 32,
  wind = 0,
  flourish = 0,
  lastTap = -1;
let clock = 0,
  flash = 0,
  clickTime = 0,
  tipX = 340,
  tipY = 548,
  drag = "",
  sx = 0,
  sy = 0,
  pointer = -1;
const cooked = (s: Snag) => Math.min(...s.heat) >= 0.55;
const burnt = (s: Snag) => Math.max(...s.heat) >= 1;
const perfect = (s: Snag) => cooked(s) && Math.max(...s.heat) < 0.84;
let ac: AudioContext,
  gas: GainNode,
  noise: AudioBuffer,
  muted = false;
function audio() {
  if (ac) {
    void ac.resume();
    return;
  }
  if (!window.AudioContext) return;
  ac = new AudioContext();
  noise = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
  const d = noise.getChannelData(0);
  for (let i = 0; i < d.length; i++)
    d[i] = (Math.random() * 2 - 1) * (Math.random() < 0.002 ? 1 : 0.16);
  const src = ac.createBufferSource();
  src.buffer = noise;
  src.loop = true;
  const filter = ac.createBiquadFilter();
  filter.type = "highpass";
  filter.frequency.value = 1800;
  gas = ac.createGain();
  gas.gain.value = 0;
  mix();
  src.connect(filter).connect(gas).connect(buses.effects);
  src.start();
}
function note(f = 0, len = 0.1, vol = 0.09, delay = 0) {
  if (!ac || muted) return;
  const g = ac.createGain(),
    t = ac.currentTime + delay;
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  g.connect(buses.effects);
  if (f) {
    const o = ac.createOscillator();
    o.frequency.value = f;
    o.type = "triangle";
    o.connect(g);
    o.start(t);
    o.stop(t + len);
  } else {
    const n = ac.createBufferSource();
    n.buffer = noise;
    n.connect(g);
    n.start(t, Math.random(), len);
  }
}
function click() {
  clickTime = 0.17;
  note(0, 0.06, 0.4);
  if (ac)
    for (const f of [1440, 2247, 3458])
      voice("effects", ac.currentTime, f, 0.17, 0.055, "sine", f * 0.97);
  note(2260, 0.13, 0.045, 0.02);
  navigator.vibrate?.(8);
}
function say(t: string) {
  $("#notice").textContent = t;
  flash = 1.4;
}
function spot(x: number, y: number, skip?: Snag) {
  const valid = (a: number, b: number) =>
    !food.some(
      (s) =>
        s.live &&
        s !== skip &&
        s !== plate &&
        Math.abs(s.x - a) < 108 &&
        Math.abs(s.y - b) < 39,
    );
  x = clamp(x, 65, 335);
  y = clamp(y, 306, 537);
  if (valid(x, y)) return { x, y };
  const free = [];
  for (let j = 310; j <= 535; j += 55)
    for (let i = 74; i <= 326; i += 126)
      if (valid(i, j)) free.push({ x: i, y: j });
  return free.sort(
    (a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y),
  )[0];
}
function drop(s: Snag, h: number, v = 0) {
  s.body.setEnabled(true);
  s.body.setTranslation(pos(s.x, s.y, h), true);
  s.body.setLinvel({ x: 0, y: v, z: 0 }, true);
}
function add(x = 85, y = 350, slot?: Snag) {
  const s = slot ?? food.find((f) => !f.live),
    p = spot(x, y);
  if (!s || !p) {
    say("Make room on the grill");
    return;
  }
  Object.assign(s, p, {
    live: true,
    heat: [0, 0],
    face: 0,
    turn: 0,
    angle: 0,
    cue: false,
  });
  drop(s, 48);
  note(0, 0.45, 0.5);
}
function flip(s: Snag) {
  if (s.turn) return;
  const a = s.heat[s.face];
  if (a >= 0.55 && a < 0.84 && !s.cue) {
    charge = Math.min(3, charge + 1);
    say("Perfect turn!");
    note(660, 0.24);
    note(990, 0.24, 0.07, 0.07);
    s.cue = true;
  }
  s.face = 1 - s.face;
  s.turn = 0.42;
  drop(s, 16, 350);
  tipX = s.x;
  tipY = s.y;
  click();
}
function clearPlate() {
  if (plate) plate.live = false;
  plate = undefined;
  onions = sauce = mustard = false;
  for (const m of garnish) {
    scene.remove(m);
    m.geometry.dispose();
    (m.material as T.Material).dispose();
  }
  garnish.length = 0;
}
let trail: T.Vector3[] = [];
function dress(kind: string) {
  if (!plate) {
    say("Lift a cooked snag onto the bun first");
    return;
  }
  if (kind === "onion" && !onions) {
    onions = true;
    for (let i = 0; i < 8; i++)
      garnish.push(
        line(
          [
            pos(151 + i * 13, 653, 42),
            pos(158 + i * 13, 666, 54),
            pos(149 + i * 13, 677, 44),
          ],
          2.7,
          0xe89b39,
        ),
      );
  }
  if ((kind === "sauce" && !sauce) || (kind === "mustard" && !mustard)) {
    const yellow = kind === "mustard";
    if (yellow) mustard = true;
    else sauce = true;
    garnish.push(
      line(
        trail.length > 3
          ? trail
          : Array.from({ length: 13 }, (_, i) =>
              pos(
                151 + i * 8,
                666 +
                  (yellow ? -1 : 1) * (i % 2 ? 7 : -7) -
                  0.003 * (i * 8 - 49) ** 2,
                52,
              ),
            ),
        3,
        yellow ? 0xffc600 : 0xe11710,
      ),
    );
  }
  note(0, 0.25, 0.35);
  if (ac && kind !== "onion") {
    voice("effects", ac.currentTime, 485, 0.18, 0.14, "sine", 123);
    voice("effects", ac.currentTime + 0.12, 320, 0.12, 0.09, "sine", 92);
  } else note(195, 0.14);
}
const perthDay = () =>
  new Date(Date.now() + 8 * 3600000).toISOString().slice(0, 10);
let day = perthDay();
function read(k: string) {
  try {
    return Number(localStorage.getItem("bbq:" + k)) || 0;
  } catch {
    return 0;
  }
}
function save(k: string, v: number) {
  try {
    localStorage.setItem("bbq:" + k, String(v));
  } catch {}
}
const clubs = [
  "Junior footy",
  "Animal shelter",
  "Food bank",
  "Volunteer firies",
  "Local school",
];
let club = 0,
  next = 0,
  serial = 0,
  seed = 0,
  goal = 50;
type Guest = {
  el: HTMLButtonElement;
  life: number;
  max: number;
  onion: boolean;
  sauce: boolean;
  mustard: boolean;
};
let guests: Guest[] = [];
// Shuffle one balanced six-order deck per round from the Perth date.
function dailyOrder(id: number) {
  let state = (seed ^ Math.imul(1 + Math.floor(id / 6), 0x9e3779b9)) >>> 0;
  const deck = [0, 1, 2, 3, 4, 6];
  for (let i = deck.length - 1; i > 0; i--) {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    const j = Math.floor((state / 4294967296) * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck[id % deck.length];
}
function guest() {
  const id = serial++,
    code =
      mode === "Daily"
        ? dailyOrder(id)
        : [0, 3, 4, 1, 6, 2][(seed + id + Math.floor(id / 6)) % 6];
  const onion = !!(code & 2),
    sauce = !!(code & 1),
    mustard = !!(code & 4),
    max = Math.max(14, 30 - elapsed / 18);
  const el = document.createElement("button");
  el.innerHTML =
    "<span>" +
    (mustard
      ? onion
        ? "Onions + mustard"
        : "Mustard"
      : onion
        ? sauce
          ? "Onions + sauce"
          : "Onions"
        : sauce
          ? "Sauce"
          : "Plain") +
    '<b></b></span><i style="background-position:' +
    ((id + seed) % 3) * 50 +
    '% center"></i>';
  const g = { el, life: max, max, onion, sauce, mustard };
  el.onclick = () => serve(g);
  $("#people").append(el);
  guests.push(g);
}
function remove(g: Guest) {
  g.el.remove();
  guests = guests.filter((v) => v !== g);
}
function serve(
  g = guests.find(
    (o) => o.mustard === mustard && o.sauce === sauce && o.onion === onions,
  ) || guests[0],
) {
  if (!plate) {
    say("Tap a cooked snag to plate it");
    return;
  }
  if (mode !== "Free" && !g) {
    say("Next customer coming up");
    return;
  }
  if (g && (g.onion !== onions || g.sauce !== sauce || g.mustard !== mustard)) {
    say("Check the toppings · tap again to remove");
    note(120);
    combo = 0;
    return;
  }
  if (g) remove(g);
  const nice = perfect(plate);
  combo = nice ? combo + 1 : 0;
  const amount =
    3 +
    Number(onions) +
    Number(sauce || mustard) +
    (nice ? 2 : 0) +
    Math.min(4, combo);
  served++;
  cash += amount;
  say(
    (nice ? "Perfect! " : "Served! ") +
      (mode === "Free" ? "#" + served : "+$" + amount) +
      (combo > 1 ? " · " + combo + " streak" : ""),
  );
  [330, 494, 660, 988].forEach((f, i) => note(f, 0.28, 0.09, i * 0.07));
  clearPlate();
}
function plateIt(s: Snag) {
  if (plate) {
    say("Serve the bun first");
    return;
  }
  plate = s;
  s.body.setEnabled(false);
  s.x = 200;
  s.y = 666;
  note(0, 0.14, 0.3);
}
function nearest(x: number, y: number) {
  // The action badge sits below the meat and can overlap the next row's hit area.
  const badge = food.find(
    (s) =>
      s.live &&
      s !== plate &&
      !s.turn &&
      (burnt(s) || cooked(s) || s.heat[s.face] >= 0.55) &&
      Math.abs(x - s.x) <= 22 &&
      y >= s.y + 3 &&
      y <= s.y + 21,
  );
  if (badge) return badge;
  return food
    .filter(
      (s) =>
        s.live &&
        s !== plate &&
        Math.abs(x - s.x) < 60 &&
        Math.abs(y - s.y + 10) < 25,
    )
    .sort(
      (a, b) =>
        Math.hypot(x - a.x, y - a.y + 10) - Math.hypot(x - b.x, y - b.y + 10),
    )[0];
}
let startX = 0,
  startY = 0,
  downAt = 0;
const swept = new Set<Snag>();
function coords(e: PointerEvent) {
  const r = stage.getBoundingClientRect();
  return [
    ((e.clientX - r.left) * 400) / r.width,
    ((e.clientY - r.top) * 760) / r.height,
  ];
}
function aim(x: number, y: number) {
  tipX = x;
  tipY = y;
  click();
}
stage.onpointerdown = (e) => {
  if (!running || pointer !== -1 || (e.target as Element).closest("button"))
    return;
  const [x, y] = coords(e);
  if (y < 266 || y > 709) return;
  stage.setPointerCapture(e.pointerId);
  pointer = e.pointerId;
  downAt = performance.now();
  sx = x;
  sy = y;
  aim(x, y);
  swept.clear();
  trail = [];
  if (y > 562) {
    drag =
      x < 118 ? "onion" : x >= 342 ? "mustard" : x > 282 ? "sauce" : "bread";
    return;
  }
  const s = nearest(x, y);
  if (!s) {
    drag = "sweep";
    prevX = x;
    prevY = y;
    if (elapsed - lastTap < 0.32) {
      flourish = 0.45;
      note(2350, 0.1, 0.09, 0.09);
    }
    lastTap = elapsed;
    return;
  }
  if (s.turn) {
    drag = "wait";
    return;
  }
  if (burnt(s)) {
    s.live = false;
    s.body.setEnabled(false);
    say("Binned");
    drag = "wait";
    return;
  }
  held = s;
  drag = "hold";
  startX = s.x;
  startY = s.y;
  s.body.setEnabled(false);
};
stage.onpointermove = (e) => {
  if (pointer !== e.pointerId || !running) return;
  const [x, y] = coords(e);
  tipX = x;
  tipY = y;
  if (held) {
    held.x = clamp(x, 50, 350);
    held.y = clamp(y, 290, 676);
  }

  if (
    (drag === "sauce" || drag === "mustard") &&
    plate &&
    x >= 144 &&
    x <= 256 &&
    y > 598 &&
    y < 690 &&
    trail.length < 60
  ) {
    const p = pos(x, clamp(y + 31, 659, 673) - 0.003 * (x - 200) ** 2, 52);
    if (!trail.length || p.distanceTo(trail[trail.length - 1]) > 3)
      trail.push(p);
  }
  sweepTo(x, y);
};
let prevX = 0,
  prevY = 0;
function sweepTo(x: number, y: number) {
  if (drag !== "sweep") return;
  // A fast swipe can cross more than one snag between pointer events.
  const steps = Math.min(80, Math.ceil(Math.hypot(x - prevX, y - prevY) / 12));
  for (let i = 1; i <= steps; i++) {
    const s = nearest(
      prevX + ((x - prevX) * i) / steps,
      prevY + ((y - prevY) * i) / steps,
    );
    if (
      s &&
      !swept.has(s) &&
      !s.turn &&
      !burnt(s) &&
      !cooked(s) &&
      s.heat[s.face] >= 0.55
    ) {
      flip(s);
      swept.add(s);
    }
  }
  prevX = x;
  prevY = y;
}
function cancel() {
  if (held) {
    held.x = startX;
    held.y = startY;
    drop(held, 16);
  }
  held = undefined;
  pointer = -1;
  drag = "";
}
stage.onpointercancel = stage.onlostpointercapture = (e) => {
  if (e.pointerId === pointer) cancel();
};
stage.onpointerup = (e) => {
  if (pointer !== e.pointerId) return;
  const [x, y] = coords(e),
    dist = Math.hypot(x - sx, y - sy);
  sweepTo(x, y);
  pointer = -1;
  if (held) {
    const s = held;
    held = undefined;
    s.x = startX;
    s.y = startY;
    if (dist < 14 && cooked(s)) {
      if (plate) drop(s, 16);
      plateIt(s);
    } else if (y > 562 && x >= 118 && x <= 282 && cooked(s) && !plate)
      plateIt(s);
    else if (y > 562) {
      drop(s, 20);
      say(
        plate
          ? "Serve the bun first"
          : cooked(s)
            ? "Drop onto the bun"
            : "Cook both sides first",
      );
    } else if (
      dist < 14 ||
      (sy - y > 42 &&
        sy - y > Math.abs(x - sx) * 1.6 &&
        performance.now() - downAt < 420)
    ) {
      flip(s);
    } else {
      const p = spot(x, y, s);
      if (p) Object.assign(s, p);
      drop(s, 40);
    }
  } else if (drag === "sweep" && dist < 14 && !swept.size) add(x, y);
  else if (drag === "bread" && plate) {
    if (dist < 14) serve();
    else {
      const target = guests.find((g) => {
        const r = g.el.getBoundingClientRect();
        return (
          e.clientX >= r.left &&
          e.clientX <= r.right &&
          e.clientY >= r.top &&
          e.clientY <= r.bottom
        );
      });
      if (target) serve(target);
      else say("Tap Serve or drag to a customer");
    }
  } else if (drag === "sauce" || drag === "mustard" || drag === "onion") {
    toggleTopping(drag);
  }
  drag = "";
};
function toggleTopping(kind: string) {
  if (!plate) {
    say("Lift a cooked snag first");
    return;
  }
  const keep = plate,
    path = trail;
  const withOnions = kind === "onion" ? !onions : onions;
  const current = mustard ? "mustard" : sauce ? "sauce" : "";
  const condiment = kind === "onion" ? current : kind === current ? "" : kind;
  clearPlate();
  plate = keep;
  keep.live = true;
  if (withOnions) dress("onion");
  trail = path;
  if (condiment) dress(condiment);
  trail = [];
}
$("#add").onclick = () => add();
$("#serve").onclick = () => serve();
function setVision(enabled: boolean) {
  vision = enabled;
  $("#vision").setAttribute("aria-pressed", String(vision));
  $("#vision").textContent = vision ? "Vision ✓" : "Vision";
}
$("#vision").onclick = () => setVision(!vision);
$("#power").onclick = () => {
  if (charge < 3) {
    say("Land 3 golden flips to charge");
    return;
  }
  const ready = food.filter(
    (s) =>
      s.live && s !== held && s !== plate && !s.turn && !burnt(s) && !cooked(s),
  );
  if (!ready.length) {
    say("Load the grill first");
    return;
  }
  ready.forEach((s) => {
    s.heat = [0.68, 0.68];
    flip(s);
  });
  charge = 0;
  say("Mighty Flip!");
  if (ac)
    for (let i = 0; i < 5; i++)
      voice(
        "effects",
        ac.currentTime + i * 0.055,
        130 * 2 ** (i / 3),
        0.35,
        0.08,
        "triangle",
        600 + i * 105,
      );
};
const particles: { x: number; y: number; life: number }[] = [];
function paint(s: Snag, dt: number) {
  s.m.visible = s.live;
  s.shade.visible = s.live;
  if (!s.live) return;
  const onGrill = s !== held && s !== plate;
  const h = s === held ? 48 : s === plate ? 36 : s.body.translation().y;
  s.m.position.copy(pos(s.x, s.y, h));
  s.shade.position.copy(pos(s.x, s.y, s === plate ? 20 : 0.3));
  s.shade.material.opacity = clamp(0.65 - h / 180, 0.13, 0.58);
  if (s.turn > 0) {
    s.turn = Math.max(0, s.turn - dt);
    if (!s.turn) note(0, 0.19, 0.42);
  }
  s.m.rotation.x =
    s === plate ? 0 : s.face * Math.PI - (s.turn / 0.42) * Math.PI;
  if (onGrill && h < 17 && !s.turn && !burnt(s)) {
    const a = s.heat[s.face],
      rate = s.x < 200 ? 0.177 : 0.134;
    s.heat[s.face] += dt * rate * (wind > 0 ? 1.28 : 1) * (a > 0.79 ? 0.58 : 1);
    if (a < 0.55 && s.heat[s.face] >= 0.55) {
      note(cooked(s) ? 990 : 740, 0.16);
      note(0, 0.3, 0.34);
    }
    if (burnt(s)) {
      say("Burnt! Tap to bin");
      combo = 0;
      note(110, 0.4);
    }
    if (Math.random() < dt * 4)
      particles.push({
        x: s.x + Math.random() * 66 - 33,
        y: s.y - 10,
        life: 1,
      });
  }
  const sh = s.m.userData.shader;
  if (sh)
    for (let i = 0; i < 2; i++) {
      const heat = s.heat[i];
      sh.uniforms[i ? "sideB" : "sideA"].value
        .copy(raw)
        .lerp(gold, Math.min(1, heat / 0.7))
        .lerp(coal, clamp((heat - 0.74) * 4, 0, 1));
    }
  if (!onGrill || s.turn) return;
  const a = s.heat[s.face],
    label = burnt(s)
      ? "BIN"
      : cooked(s)
        ? "LIFT"
        : a >= 0.55
          ? "FLIP"
          : vision
            ? Math.floor(a * 100) + "%"
            : "";
  if (label) {
    overlay.fillStyle =
      burnt(s) || a > 0.85 ? "#bb2124" : cooked(s) ? "#006147" : "#ffca36";
    overlay.fillRect(s.x - 22, s.y + 3, 44, 18);
    overlay.fillStyle = burnt(s) || cooked(s) || a > 0.85 ? "white" : "#261f16";
    overlay.fillText(label, s.x, s.y + 17);
  }
  if (vision)
    for (let i = 0; i < 2; i++) {
      overlay.fillStyle = "#16191b";
      overlay.fillRect(s.x - 48 + i * 51, s.y - 36, 46, 5);
      overlay.fillStyle =
        s.heat[i] > 0.84
          ? "#e3222d"
          : s.heat[i] >= 0.55
            ? "#5ee79c"
            : "#ffbf33";
      overlay.fillRect(
        s.x - 48 + i * 51,
        s.y - 36,
        46 * Math.min(1, s.heat[i]),
        5,
      );
    }
}

type Channel = "effects" | "music" | "ambience";
const channels: Channel[] = ["music", "effects", "ambience"];
let buses: Record<Channel, GainNode>, master: GainNode;
let nextBeat = 0,
  barStep = 0;
const prefs = new Set<Channel>();
for (const ch of channels) if (read("off-" + ch)) prefs.add(ch);
muted = !!read("muted");
function controls() {
  $("#sound").textContent = muted ? "Unmute" : "Mute all";
  $("#listen").textContent = !ac || muted ? "♪ Play sound" : "♪ Mute";
  for (const ch of channels) {
    const on = !prefs.has(ch);
    const btn = $('[data-channel="' + ch + '"]');
    btn.textContent = ch + (on ? " ✓" : " off");
    btn.setAttribute("aria-pressed", String(on));
    if (buses)
      buses[ch].gain.setTargetAtTime(on ? 1 : 0, ac.currentTime, 0.012);
  }
  if (master)
    master.gain.setTargetAtTime(
      muted || document.hidden || (!running && $("main").hidden) ? 0 : 0.8,
      ac.currentTime,
      0.012,
    );
}
let theme: AudioBufferSourceNode | undefined;
async function loadTheme() {
  try {
    const response = await fetch("saturday-grill.mp3");
    if (!response.ok) return;
    const buffer = await ac.decodeAudioData(await response.arrayBuffer());
    const track = ac.createBufferSource();
    track.buffer = buffer;
    track.loop = true;
    // Skip the encoder delay and repeat exactly sixteen bars.
    track.loopStart = Math.max(0, buffer.duration - 32);
    track.loopEnd = buffer.duration;
    const gain = ac.createGain();
    gain.gain.value = 0.24;
    track.connect(gain).connect(buses.music);
    track.start(ac.currentTime, track.loopStart);
    theme = track;
  } catch {
    /* Keep procedural accompaniment when the asset is unavailable. */
  }
}
function mix() {
  const limiter = ac.createDynamicsCompressor();
  limiter.threshold.value = -15;
  limiter.ratio.value = 5;
  master = ac.createGain();
  master.connect(limiter).connect(ac.destination);
  buses = {
    music: ac.createGain(),
    effects: ac.createGain(),
    ambience: ac.createGain(),
  };
  for (const ch of channels) buses[ch].connect(master);
  controls();
  const hum = ac.createBufferSource();
  hum.buffer = noise;
  hum.loop = true;
  const air = ac.createBiquadFilter();
  air.type = "lowpass";
  air.frequency.value = 500;
  const level = ac.createGain();
  level.gain.value = 0.16;
  hum.connect(air).connect(level).connect(buses.ambience);
  hum.start();
  if (location.protocol !== "file:") void loadTheme();
  window.setInterval(score, 65);
}
function voice(
  ch: Channel,
  time: number,
  freq: number,
  duration: number,
  volume: number,
  wave: OscillatorType = "triangle",
  end = freq,
) {
  const osc = ac.createOscillator(),
    env = ac.createGain();
  osc.type = wave;
  osc.frequency.setValueAtTime(freq, time);
  osc.frequency.exponentialRampToValueAtTime(end, time + duration * 0.8);
  env.gain.setValueAtTime(0.0001, time);
  env.gain.linearRampToValueAtTime(
    volume,
    time + Math.min(0.025, duration * 0.15),
  );
  env.gain.exponentialRampToValueAtTime(0.0001, time + duration);
  osc.connect(env).connect(buses[ch]);
  osc.start(time);
  osc.stop(time + duration);
}
function burst(ch: Channel, t: number, f: number, len: number, level: number) {
  const n = ac.createBufferSource(),
    env = ac.createGain(),
    filter = ac.createBiquadFilter();
  n.buffer = noise;
  filter.type = "bandpass";
  filter.frequency.value = f;
  filter.Q.value = 0.8;
  env.gain.setValueAtTime(level, t);
  env.gain.exponentialRampToValueAtTime(0.001, t + len);
  n.connect(filter).connect(env).connect(buses[ch]);
  n.start(t, Math.random(), len);
}
const melody = [
  0, 4, 7, 12, 11, 7, 4, 2, 0, 4, 9, 12, 14, 12, 9, 7, 5, 9, 12, 17, 16, 12, 9,
  5, 7, 11, 14, 16, 14, 11, 7, 2,
];
function score() {
  if (
    muted ||
    document.hidden ||
    ac.state !== "running" ||
    (!running && $("main").hidden)
  )
    return;
  const rush = running && guests.length >= 3;
  const beat = rush ? 0.222 : 0.27;
  if (nextBeat < ac.currentTime) nextBeat = ac.currentTime + 0.015;
  while (nextBeat < ac.currentTime + 0.16) {
    const t = nextBeat,
      i = barStep % 32,
      s = i % 8,
      root = [0, -3, -7, -5][Math.floor(i / 8)];
    const hz = (n: number) => 130.813 * 2 ** (n / 12);
    if (!theme && !prefs.has("music")) {
      if (s % 2 === 0) {
        voice("music", t, hz(root), 0.42, 0.115);
        if (s % 4 === 0) voice("music", t, 145, 0.17, 0.14, "sine", 44);
        else burst("music", t, 1850, 0.18, 0.62);
      }
      if (s === 1 || s === 4 || s === 7) {
        const chord = [root + 12, root + (root === -3 ? 15 : 16), root + 19];
        chord.forEach((n, j) =>
          voice("music", t + j * 0.012, hz(n), 0.31, 0.028, "sawtooth"),
        );
      }
      if (s % 2 || rush) burst("music", t, 7600, 0.08, 0.26);
      if ((!running || mode !== "Free") && (s % 2 === 0 || s === 3 || rush)) {
        const f = hz(melody[i] + 12);
        voice("music", t, f, beat * 1.95, 0.068);
        voice("music", t, f * 1.003, beat * 1.55, 0.018, "sawtooth");
      }
    }
    if (!prefs.has("ambience") && barStep % 64 === 26) {
      for (let j = 0; j < 2; j++)
        voice("ambience", t + j * 0.24, 1570, 0.32, 0.014, "triangle", 785);
    }
    if (running && gas.gain.value > 0.04)
      burst("effects", t + Math.random() * 0.09, 3400, 0.046, 0.31);
    nextBeat += beat;
    barStep++;
  }
}
function toggle() {
  const first = !ac;
  audio();
  if (!ac) return;
  muted = first ? false : !muted;
  if (!muted && prefs.size === 3) {
    prefs.clear();
    for (const ch of channels) save("off-" + ch, 0);
  }
  save("muted", Number(muted));
  controls();
  score();
}
$("#listen").onclick = toggle;
$("#sound").onclick = toggle;
for (const ch of channels)
  $('[data-channel="' + ch + '"]').onclick = () => {
    if (prefs.has(ch)) prefs.delete(ch);
    else prefs.add(ch);
    save("off-" + ch, Number(prefs.has(ch)));
    controls();
  };
document.addEventListener("visibilitychange", controls);
controls();

function tick(dt: number) {
  elapsed += dt;
  clock += dt;

  if (mode !== "Free" && elapsed >= eventAt) {
    if ((eventAt - 32) % 80 === 0) {
      while (guests.length < 3) guest();
      say("Tradie rush! Three orders on deck");
      note(196, 0.23);
      note(246, 0.22, 0.08, 0.22);
    } else {
      wind = 8;
      say("Hot gust! Faster cooking for 8s");
    }
    eventAt += 40;
  }
  wind = Math.max(0, wind - dt);
  while (clock >= 1 / 60) {
    world.step();
    clock -= 1 / 60;
  }
  if (mode !== "Free") {
    if (elapsed >= next && guests.length < 3) {
      guest();
      next = elapsed + Math.max(4, 10 - elapsed / 32);
    }
    for (const g of guests) {
      g.life -= dt;
      const b = g.el.querySelector("b")!;
      b.style.transform = "scaleX(" + Math.max(0, g.life / g.max) + ")";
      if (g.life < 7) b.style.background = "#ce1927";
      if (g.life <= 0) {
        remove(g);
        miss++;
        combo = 0;
        say("Walk-off · " + miss + "/3");
        note(105, 0.35);
        if (miss >= 3) break;
      }
    }
    if (miss >= 3 || (mode !== "Endless" && elapsed >= 180)) {
      pause(true);
      return;
    }
  }
  flash -= dt;
  if (flash <= 0) $("#notice").textContent = "";
  overlay.clearRect(0, 0, 400, 760);
  let count = 0;
  for (const s of food) {
    paint(s, dt);
    if (s.live && s !== plate && !burnt(s)) count++;
  }
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.life -= dt;
    p.y -= dt * 49;
    p.x += Math.sin(p.life * 8) * dt * 12;
    overlay.fillStyle = "rgba(255,245,224," + Math.max(0, p.life * 0.16) + ")";
    overlay.beginPath();
    overlay.arc(p.x, p.y, 2 + 10 * (1 - p.life), 0, 7);
    overlay.fill();
    if (p.life <= 0) particles.splice(i, 1);
  }
  if (gas)
    gas.gain.setTargetAtTime(
      muted ? 0 : Math.min(0.3, count * 0.075),
      ac.currentTime,
      0.05,
    );

  if (wind > 0) {
    overlay.fillStyle = "#ff8733";
    overlay.fillText("HEAT SURGE  " + Math.ceil(wind), 200, 292);
  }
  flourish = Math.max(0, flourish - dt);
  clickTime -= dt;
  if (pointer < 0 && clickTime < 0) {
    tipX += (302 - tipX) * dt * 6;
    tipY += (470 - tipY) * dt * 6;
  }
  const angle = 0.63;
  tongs.rotation.y = angle + Math.sin(flourish * 14) * 0.5;
  tongs.position.copy(
    pos(tipX + Math.sin(angle) * 100, tipY + Math.cos(angle) * 80 + 34, 60),
  );
  jaws.forEach(
    (a, i) =>
      (a.rotation.y =
        (i ? 1 : -1) * (held ? 0.12 : clickTime > 0 ? 0.045 : 0.19)),
  );
  renderer.render(scene, camera);
  const remain = Math.ceil(180 - elapsed);
  $("#money").textContent =
    mode === "Free"
      ? served + " served"
      : "$" + cash + (mode === "Endless" ? "" : " / $" + goal);
  $("#time").textContent =
    mode === "Free"
      ? "Free cook"
      : (mode === "Endless"
          ? "∞"
          : Math.floor(remain / 60) +
            ":" +
            String(remain % 60).padStart(2, "0")) +
        " · " +
        miss +
        "/3 out";
  $("#power").textContent =
    charge === 3 ? "Flip all!" : "Flip " + charge + "/3";
  $("#plate").textContent = plate
    ? (onions ? "Onions " : "") +
        (mustard ? "Mustard" : sauce ? "Sauce" : "") || "Plain"
    : "Hot dog bun";
  $("#tip").textContent = plate
    ? "Match toppings · Tap a bottle to swap sauces"
    : held
      ? "Flick up to toss · Drag to move · Drop cooked into bun"
      : food.some((s) => s.live && burnt(s))
        ? "Tap BIN to clear burnt snags"
        : !count
          ? "Tap the grill to load  •  Left hot / right steady"
          : food.some((s) => s.live && cooked(s))
            ? "Tap LIFT to plate · Burnt? Tap to bin"
            : "Tap at FLIP or sweep from an empty spot";
}
let last = 0,
  frameId = 0;
function loop(now: number) {
  if (!running) return;
  tick(clamp((now - last) / 1000, 0, 0.065));
  last = now;
  if (running) frameId = requestAnimationFrame(loop);
}
function run() {
  running = true;
  controls();
  score();
  last = performance.now();
  frameId = requestAnimationFrame(loop);
}
function pause(done = false) {
  if (!running) return;
  cancel();
  running = false;
  controls();
  cancelAnimationFrame(frameId);
  ended = done;
  if (gas) {
    gas.gain.cancelScheduledValues(ac.currentTime);
    gas.gain.value = 0;
  }
  if (done) {
    save(
      mode + (mode === "Daily" ? day : ""),
      Math.max(cash, read(mode + (mode === "Daily" ? day : ""))),
    );
    if (mode === "Community" && cash >= goal && miss < 3)
      save("club", club + 1);
  }
  $("dialog h2").textContent = !done
    ? "Smoko"
    : cash >= goal && miss < 3
      ? "Goal reached!"
      : "Shift complete";
  $("dialog p").textContent = done
    ? "$" + cash + " raised · " + served + " served · " + miss + " walked away"
    : "Tap to flip or lift. Hold and slide to move. Flick up to toss. Swipe from empty metal across golden snags. Vision shows both sides. Keyboard: 1–9 for snags, O for onions, S for sauce, M for mustard.";
  $("#resume").textContent = done ? "Play again" : "Resume";
  dialog.showModal();
}
$("#pause").onclick = () => pause();
dialog.oncancel = (e) => {
  e.preventDefault();
  if (!ended) $("#resume").click();
};
$("#resume").onclick = () => {
  dialog.close();
  if (ended) start(mode);
  else run();
};
$("#home").onclick = () => {
  dialog.close();
  stage.hidden = true;
  $("main").hidden = false;
  controls();
  menu();
};
document.onvisibilitychange = () => {
  if (document.hidden) pause();
};
window.addEventListener("keydown", (e) => {
  if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || !running) return;
  if (e.key === "Escape") {
    pause();
    return;
  }
  if (e.key.toLowerCase() === "m") {
    toggleTopping("mustard");
    return;
  }
  if (e.key.toLowerCase() === "o" || e.key.toLowerCase() === "s") {
    toggleTopping(e.key.toLowerCase() === "o" ? "onion" : "sauce");
    return;
  }
  if (e.key === " " && document.activeElement === document.body) {
    e.preventDefault();
    add();
  }
  if (/^[1-9]$/.test(e.key)) {
    const s = food[Number(e.key) - 1];
    if (!s.live) add(85, 350, s);
    else if (s !== plate && s !== held && !s.turn) {
      if (burnt(s)) {
        s.live = false;
        s.body.setEnabled(false);
      } else if (cooked(s)) plateIt(s);
      else flip(s);
    }
  }
});
function menu() {
  $("#best").textContent =
    "Best $" + read("Saturday") + " · Next up: " + clubs[read("club") % 5];
}
function resize() {
  stage.style.transform =
    "translate(-50%,-50%) scale(" +
    Math.min(innerWidth / 400, innerHeight / 760) +
    ")";
}
window.onresize = resize;
async function start(which: string) {
  audio();
  if (!renderer) {
    const buttons = document.querySelectorAll<HTMLButtonElement>("nav button");
    buttons.forEach((b) => (b.disabled = true));
    $("#best").textContent = "Heating the grill…";
    try {
      await R.init();
      world = new R.World({ x: 0, y: -1700, z: 0 });
      world.createCollider(
        R.ColliderDesc.cuboid(300, 10, 500).setTranslation(0, -10, 0),
      );
      renderer = new T.WebGLRenderer({ alpha: true, antialias: true });
      renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6));
      renderer.setSize(400, 760);
      stage.insertBefore(renderer.domElement, $("#labels"));
      const cv = document.createElement("canvas");
      cv.width = 800;
      cv.height = 1520;
      cv.style.width = "400px";
      cv.style.height = "760px";
      stage.insertBefore(cv, $("#labels"));
      overlay = cv.getContext("2d")!;
      overlay.scale(2, 2);
      overlay.font = "bold 14px Arial";
      overlay.textAlign = "center";
      build();
      for (let i = 0; i < 9; i++) food.push(makeSnag());
    } catch (err) {
      console.error(err);
      $("#best").textContent = "The grill couldn’t start. Check WebGL support and reload to try again.";
      return;
    }
    buttons.forEach((b) => (b.disabled = false));
  }
  clearPlate();
  for (const s of food) {
    s.live = false;
    s.body.setEnabled(false);
  }
  mode = which;
  day = perthDay();
  club = read("club");
  goal = mode === "Community" ? 40 + Math.min(12, club) * 5 : 60;
  eventAt = 32;
  lastTap = -1;
  wind = flourish = 0;
  trail = [];
  setVision(true);
  serial = next = elapsed = cash = charge = combo = miss = served = clock = 0;
  ended = false;
  seed =
    mode === "Daily"
      ? Number(day.replaceAll("-", ""))
      : mode === "Saturday"
        ? 0
        : Math.floor(Math.random() * 12);
  guests = [];
  $("#people").replaceChildren();
  particles.length = 0;
  $("main").hidden = true;
  stage.hidden = false;
  resize();
  say(
    mode === "Community"
      ? clubs[club % 5] + " · $" + goal
      : mode === "Free"
        ? "No timer. Cook at your pace."
        : "Raise $" + goal + " · 3 walk-offs ends the shift",
  );
  run();
}
document
  .querySelectorAll<HTMLButtonElement>("nav button")
  .forEach((b) => (b.onclick = () => start(b.dataset.mode!)));
menu();
