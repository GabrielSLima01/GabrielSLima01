import * as THREE from "three";
import { Spring } from "./spring";

// Cores da vaga ativa (definidas em src/vagas.ts e aplicadas no <html> pelo build)
const estilo = getComputedStyle(document.documentElement);
const AZUL = new THREE.Color(estilo.getPropertyValue("--destaque").trim() || "#7c9cff");
const ROXO = new THREE.Color(estilo.getPropertyValue("--destaque-2").trim() || "#b47cff");

/**
 * Cena do hero: um cristal (icosaedro) com órbitas de "satélites" e um campo de estrelas.
 * Princípios aplicados: entrada encenada, molas no movimento do mouse, squash & stretch
 * com antecipação no clique, movimento em arcos nas órbitas e pausa fora da tela.
 */
export function iniciarCena(canvas: HTMLCanvasElement, reduzirMovimento: boolean) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
  camera.position.set(0, 0, 7);

  // ---------- Luzes: sombras e brilho consistentes (princípio 11) ----------
  scene.add(new THREE.AmbientLight(0xffffff, 0.35));
  const luzAzul = new THREE.PointLight(AZUL, 40, 20);
  luzAzul.position.set(-3, 2, 4);
  const luzRoxa = new THREE.PointLight(ROXO, 40, 20);
  luzRoxa.position.set(3, -2, 3);
  const luzChave = new THREE.DirectionalLight(0xffffff, 1.2);
  luzChave.position.set(2, 4, 5);
  scene.add(luzAzul, luzRoxa, luzChave);

  // ---------- Cristal ----------
  const grupo = new THREE.Group(); // recebe posição/escala responsiva
  const cristal = new THREE.Group(); // recebe rotação e squash & stretch
  grupo.add(cristal);
  scene.add(grupo);

  const geo = new THREE.IcosahedronGeometry(1.25, 0);
  const corpo = new THREE.Mesh(
    geo,
    new THREE.MeshStandardMaterial({
      color: AZUL.clone().multiplyScalar(0.5),
      emissive: ROXO.clone().multiplyScalar(0.3),
      emissiveIntensity: 0.9,
      metalness: 0.45,
      roughness: 0.2,
      flatShading: true,
    }),
  );
  const arestas = new THREE.LineSegments(
    new THREE.EdgesGeometry(geo),
    new THREE.LineBasicMaterial({ color: ROXO.clone().lerp(new THREE.Color(0xffffff), 0.45), transparent: true, opacity: 0.9 }),
  );
  // Núcleo que gira ao contrário: ação secundária (princípio 8)
  const nucleo = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.55, 1),
    new THREE.MeshBasicMaterial({ color: AZUL.clone().lerp(new THREE.Color(0xffffff), 0.35), wireframe: true, transparent: true, opacity: 0.6 }),
  );
  cristal.add(corpo, arestas, nucleo);

  // ---------- Satélites em órbitas inclinadas (princípio 7: arcos) ----------
  const satelites: { mesh: THREE.Mesh; raio: number; fase: number; vel: number; incl: number }[] = [];
  const geoSat = new THREE.OctahedronGeometry(0.09, 0);
  for (let i = 0; i < 9; i++) {
    const mesh = new THREE.Mesh(
      geoSat,
      new THREE.MeshStandardMaterial({ color: i % 2 ? AZUL : ROXO, emissive: i % 2 ? AZUL : ROXO, emissiveIntensity: 0.6 }),
    );
    satelites.push({
      mesh,
      raio: 1.9 + (i % 3) * 0.35,
      fase: (i / 9) * Math.PI * 2,
      vel: 0.35 + (i % 4) * 0.08,
      incl: ((i % 3) - 1) * 0.5,
    });
    grupo.add(mesh);
  }

  // ---------- Estrelas ----------
  const qtd = 700;
  const pos = new Float32Array(qtd * 3);
  for (let i = 0; i < qtd; i++) {
    pos[i * 3] = (Math.random() - 0.5) * 30;
    pos[i * 3 + 1] = (Math.random() - 0.5) * 18;
    pos[i * 3 + 2] = -Math.random() * 20 - 2;
  }
  const geoEstrelas = new THREE.BufferGeometry();
  geoEstrelas.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const estrelas = new THREE.Points(
    geoEstrelas,
    new THREE.PointsMaterial({ color: AZUL.clone().lerp(new THREE.Color(0xffffff), 0.5), size: 0.035, transparent: true, opacity: 0.7 }),
  );
  scene.add(estrelas);

  // ---------- Molas ----------
  const rotX = new Spring(0, 60, 12);
  const rotY = new Spring(0, 60, 12);
  const escala = new Spring(reduzirMovimento ? 1 : 0, 140, 11); // entrada com overshoot
  const squash = new Spring(0, 260, 14); // >0 achata, <0 estica
  const velOrbita = new Spring(1, 40, 10);

  // Entrada encenada: o cristal aparece depois do texto (princípio 3)
  if (!reduzirMovimento) setTimeout(() => (escala.target = 1), 350);

  // ---------- Mouse / toque ----------
  const ponteiro = new THREE.Vector2();
  const raycaster = new THREE.Raycaster();
  let sobreCristal = false;

  function atualizarPonteiro(e: PointerEvent) {
    const r = canvas.getBoundingClientRect();
    ponteiro.x = ((e.clientX - r.left) / r.width) * 2 - 1;
    ponteiro.y = -((e.clientY - r.top) / r.height) * 2 + 1;
  }

  function acertouCristal() {
    raycaster.setFromCamera(ponteiro, camera);
    return raycaster.intersectObject(corpo).length > 0;
  }

  window.addEventListener("pointermove", (e) => {
    atualizarPonteiro(e);
    if (reduzirMovimento) return;
    rotY.target = ponteiro.x * 0.6;
    rotX.target = -ponteiro.y * 0.4;
    const agora = acertouCristal();
    if (agora !== sobreCristal) {
      sobreCristal = agora;
      canvas.style.cursor = agora ? "pointer" : "";
      escala.target = agora ? 1.06 : 1; // hover sutil
    }
  });

  canvas.addEventListener("pointerdown", (e) => {
    atualizarPonteiro(e);
    if (reduzirMovimento || !acertouCristal()) return;
    // Antecipação (princípio 2): achata e encolhe um pouco antes de "saltar"
    squash.target = 0.18;
    escala.target = 0.9;
    setTimeout(() => {
      // Squash & stretch + feedback exagerado (princípios 1 e 10)
      squash.target = 0;
      squash.kick(-7);
      escala.target = sobreCristal ? 1.06 : 1;
      escala.kick(4);
      rotY.kick(6);
      // Follow through: as órbitas aceleram e voltam devagar (princípio 5)
      velOrbita.value = 4;
    }, 110);
  });

  // ---------- Layout responsivo ----------
  function redimensionar() {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    const largo = w > 860;
    // No desktop o cristal fica à direita do texto; no celular vai para cima, menor e ao fundo
    grupo.position.set(largo ? 2.1 : 0, largo ? 0 : 2, largo ? 0 : -1.5);
    grupo.scale.setScalar(largo ? 1 : 0.62);
    if (reduzirMovimento) desenhar(0);
  }
  window.addEventListener("resize", redimensionar);

  // ---------- Loop (pausa quando o hero sai da tela ou a aba fica oculta) ----------
  let rodando = false;
  let ultimo = 0;
  let tempo = 0;
  let rolagem = 0;
  window.addEventListener("scroll", () => (rolagem = window.scrollY), { passive: true });

  function desenhar(dt: number) {
    tempo += dt * velOrbita.update(dt);
    cristal.rotation.x = rotX.update(dt) + (reduzirMovimento ? 0.3 : tempo * 0.12);
    cristal.rotation.y = rotY.update(dt) + (reduzirMovimento ? 0.6 : tempo * 0.25);
    nucleo.rotation.y = -tempo * 0.8;
    nucleo.rotation.z = tempo * 0.4;

    const s = Math.max(escala.update(dt), 0);
    const q = squash.update(dt);
    cristal.scale.set(s * (1 + q * 0.5), s * (1 - q), s * (1 + q * 0.5));

    for (const sat of satelites) {
      const a = sat.fase + tempo * sat.vel;
      sat.mesh.position.set(
        Math.cos(a) * sat.raio,
        Math.sin(a) * sat.raio * 0.35 + Math.sin(a) * sat.incl,
        Math.sin(a) * sat.raio * 0.6,
      );
      sat.mesh.rotation.x = sat.mesh.rotation.y = a * 2;
      sat.mesh.scale.setScalar(s);
    }

    // Parallax leve ao rolar a página
    estrelas.position.y = rolagem * 0.002;
    estrelas.rotation.y = tempo * 0.01;
    camera.position.y = -rolagem * 0.0015;

    renderer.render(scene, camera);
  }

  function quadro(t: number) {
    if (!rodando) return;
    const dt = Math.min((t - ultimo) / 1000, 1 / 30); // evita saltos depois de pausas
    ultimo = t;
    desenhar(dt);
    requestAnimationFrame(quadro);
  }

  function ligar() {
    if (rodando || reduzirMovimento) return;
    rodando = true;
    ultimo = performance.now();
    requestAnimationFrame(quadro);
  }
  const desligar = () => (rodando = false);

  let heroVisivel = true;
  new IntersectionObserver(([e]) => {
    heroVisivel = e.isIntersecting;
    heroVisivel && !document.hidden ? ligar() : desligar();
  }).observe(canvas);
  document.addEventListener("visibilitychange", () => (document.hidden || !heroVisivel ? desligar() : ligar()));

  redimensionar();
  if (reduzirMovimento) desenhar(0);
  else ligar();
}
