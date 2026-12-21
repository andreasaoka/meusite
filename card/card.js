// Cartão 3D · André Asaoka
// Um objeto 3D de verdade (Three.js): placa de vidro fosco com o texto impresso, que gira 360° e tem verso.
// Arraste para girar (continua com inércia e assenta numa das duas faces); toque duas vezes para virar.
import * as THREE from 'three';
import { RoomEnvironment } from './vendor/RoomEnvironment.js';

const cena = document.getElementById('cena');
const dica = document.getElementById('dica');
const parado = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- Medidas: cartão de 90 × 51 mm ----------
const W = 3.6, H = W * 51 / 90, RAIO = 0.1, ESPESSURA = 0.018, BISEL = 0.009;

// ---------- Textura impressa (frente e verso) ----------
const TW = 2048, TH = Math.round(TW * 51 / 90), S = TW / 682; // S: do desenho de referência (682 px de largura) para a textura
const TINTA = '#EBD9B8', CLARO = '#EBD9B8', OURO = '#DCC65A', APOIO = '#AE9F80'; // vidro escuro: texto claro, dourado de destaque (mesmas cores do site)

function texto(c, str, x, y, tam, esp, cor) { // letras bem espaçadas, à mão (funciona em qualquer navegador)
  c.font = `400 ${tam * S}px Poppins, 'Segoe UI', sans-serif`;
  c.fillStyle = cor; c.textBaseline = 'middle'; c.textAlign = 'left';
  let cx = x * S;
  for (const ch of str) { c.fillText(ch, cx, y * S); cx += c.measureText(ch).width + esp * S; }
}
function linha(c, x1, x2, y, cor, esp = 2) { c.fillStyle = cor; c.fillRect(x1 * S, (y - esp / 2) * S, (x2 - x1) * S, esp * S); }
const AZUL = '#E2C79A'; // ponta clara do degradê (off-white da identidade); o nome ficou do tempo do azul
function fita(c, x1, x2, a = 1) { const g = c.createLinearGradient(x1 * S, 0, x2 * S, 0); g.addColorStop(0, OURO); g.addColorStop(1, AZUL); c.globalAlpha = a; return g; }
function faixa(c, x1, x2, y, esp = 2) { c.fillStyle = fita(c, x1, x2); c.fillRect(x1 * S, (y - esp / 2) * S, (x2 - x1) * S, esp * S); c.globalAlpha = 1; }
function ondas(c, x1, x2, y, n = 3, amp = 9, passo = 9) { // linhas de onda finas e translúcidas, em degradê
  for (let k = 0; k < n; k++) {
    c.strokeStyle = fita(c, x1, x2, 0.5 - k * 0.12); c.lineWidth = 1.3 * S; c.beginPath();
    for (let x = x1; x <= x2; x += 2) { const t = (x - x1) / (x2 - x1), yy = y + k * passo + Math.sin(t * 6.2 + k * 0.9) * amp * (0.5 + 0.5 * Math.sin(t * 3.1 + 1)); x === x1 ? c.moveTo(x * S, yy * S) : c.lineTo(x * S, yy * S); }
    c.stroke();
  }
  c.globalAlpha = 1;
}
function icone(c, caminhos, cx, cy, tam, cor) {
  c.save(); c.translate((cx - tam / 2) * S, (cy - tam / 2) * S); c.scale(tam * S / 24, tam * S / 24);
  c.strokeStyle = cor; c.lineWidth = 1.7; c.lineCap = 'round'; c.lineJoin = 'round';
  for (const d of caminhos) c.stroke(new Path2D(d));
  c.restore();
}
const ZAP = ['M21 11.5a8.4 8.4 0 0 1-12.4 7.4L3 20.5l1.7-5.4A8.4 8.4 0 1 1 21 11.5Z', 'M9 9.2c.3 2.2 2.6 4.6 5.8 5.8l1.3-1.4-2.2-1.1-.9.7a5 5 0 0 1-2.2-2.2l.7-.9L10.4 8Z'];
const INSTA = ['M3.5 8.5a5 5 0 0 1 5-5h7a5 5 0 0 1 5 5v7a5 5 0 0 1-5 5h-7a5 5 0 0 1-5-5Z', 'M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z', 'M17.2 6.8v.01'];

function logoPreta(img) { // o "A" do arquivo é branco; aqui vira preto
  const c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight;
  const x = c.getContext('2d'); x.drawImage(img, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#EBD9B8'; x.fillRect(0, 0, c.width, c.height);
  return c;
}
function folha(desenhar) {
  const c = document.createElement('canvas'); c.width = TW; c.height = TH;
  desenhar(c.getContext('2d')); return c;
}
function frente(logo) {
  return folha((c) => {
    faixa(c, 301, 642, 40);
    ondas(c, 30, 250, 62, 4, 10, 11);
    texto(c, 'NUTRIÇÃO', 301, 63, 19, 11, OURO);
    texto(c, 'DESEMPENHO,', 390, 94, 19, 11, TINTA);
    texto(c, 'SAÚDE,', 333, 124, 19, 11, TINTA);
    texto(c, 'QUALIDADE DE VIDA.', 266, 154, 19, 11, TINTA);
    icone(c, ZAP, 29, 253, 29, OURO);
    texto(c, '(11) 99947-8135', 57, 253, 19, 11.5, TINTA);
    icone(c, INSTA, 29, 294, 27, OURO);
    texto(c, '@ANDREASAOKA', 57, 294, 19, 11.5, TINTA);
    texto(c, 'SÃO PAULO - SP', 49, 331, 9.5, 6, APOIO);
    faixa(c, 41, 381, 359);
    const h = 134, w = h * logo.width / logo.height;
    c.drawImage(logo, 487 * S, 229 * S, w * S, h * S);
  });
}
function verso(logo) { // cópia do verso do cartão do Spline: "A" deitado, fio e o nome
  return folha((c) => {
    const h = 125, w = h * logo.width / logo.height;
    c.save(); c.translate((275 + h) * S, 62 * S); c.rotate(Math.PI / 2); c.drawImage(logo, 0, 0, w * S, h * S); c.restore();
    faixa(c, 300, 640, 199);
    ondas(c, 30, 640, 318, 4, 12, 11);
    c.font = "600 " + 23 * S + "px Rajdhani, Poppins, sans-serif"; c.fillStyle = CLARO; c.textBaseline = "middle";
    const nome = "ANDRÉ ASAOKA.", esp = 5.2 * S; let larg = 0; for (const ch of nome) larg += c.measureText(ch).width + esp; larg -= esp;
    let cx = 657 * S - larg; for (const ch of nome) { c.fillText(ch, cx, 232 * S); cx += c.measureText(ch).width + esp; }
  });
}

// ---------- Cena ----------
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
renderer.outputColorSpace = THREE.SRGBColorSpace;
cena.append(renderer.domElement);
const scene = new THREE.Scene();
const pm = new THREE.PMREMGenerator(renderer);
scene.environment = pm.fromScene(new RoomEnvironment(), 0.03).texture;
const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 50);
const luzPrincipal = new THREE.DirectionalLight(0xffffff, 0.7); luzPrincipal.position.set(-3, 4, 5); scene.add(luzPrincipal);
const luzFundo = new THREE.DirectionalLight(0xffeebb, 0.5); luzFundo.position.set(4, -2, -4); scene.add(luzFundo);

// A placa: retângulo arredondado com bisel
const forma = new THREE.Shape(); {
  const x = -W / 2, y = -H / 2, r = RAIO;
  forma.moveTo(x + r, y); forma.lineTo(x + W - r, y); forma.quadraticCurveTo(x + W, y, x + W, y + r);
  forma.lineTo(x + W, y + H - r); forma.quadraticCurveTo(x + W, y + H, x + W - r, y + H);
  forma.lineTo(x + r, y + H); forma.quadraticCurveTo(x, y + H, x, y + H - r);
  forma.lineTo(x, y + r); forma.quadraticCurveTo(x, y, x + r, y);
}
const geo = new THREE.ExtrudeGeometry(forma, { depth: ESPESSURA, bevelEnabled: true, bevelThickness: BISEL, bevelSize: BISEL, bevelSegments: 6, curveSegments: 24 });
geo.center();
const grossura = ESPESSURA + 2 * BISEL;
const vidro = new THREE.MeshPhysicalMaterial({ color: 0x141414, roughness: 0.42, metalness: 0.0, clearcoat: 0.55, clearcoatRoughness: 0.32, envMapIntensity: 0.8, sheen: 0.2, iridescence: 0.3, iridescenceIOR: 1.3, iridescenceThicknessRange: [200, 450], sheenColor: new THREE.Color(0x8f7f3a) });
const cartao = new THREE.Group(); const placa = new THREE.Mesh(geo, vidro); cartao.add(placa); scene.add(cartao);

function plano(tela, lado) {
  const tex = new THREE.CanvasTexture(tela); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  const m = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshStandardMaterial({ map: tex, transparent: true, roughness: 0.55, metalness: 0, envMapIntensity: 0.5, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
  m.position.z = lado * (grossura / 2 + 0.002); if (lado < 0) m.rotation.y = Math.PI;
  cartao.add(m);
}

// ---------- Enquadramento ----------
let distBase = 8, zoom = 1, zoomAlvo = 1; // zoom: pinça no celular, roda do mouse ou Ctrl + rolagem no computador
function ajustar() {
  const w = cena.clientWidth, h = cena.clientHeight || 1; renderer.setSize(w, h, false);
  camera.aspect = w / h;
  const tan = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
  const dLargura = (W * 1.3 / 2) / (tan * camera.aspect), dAltura = (W * 0.75 / 2) / tan; // o cartão girando precisa de folga
  distBase = Math.max(dLargura, dAltura); camera.position.set(0, 0, distBase / zoom); camera.updateProjectionMatrix();
}
addEventListener('resize', ajustar); ajustar();

// ---------- Movimento ----------
// Entrada: o cartão chega girando uma volta inteira (com um leve exagero no fim) e depois dá uma balançadinha convidando a mexer.
const INTRO = 2600; let introIni = 0, intro = !parado, convite = 0;
let rotY = parado ? 0 : -Math.PI * 2, rotX = 0, vel = 0, alvoY = 0, segurando = false, soltou = 0, ultimoX = 0, ultimoY = 0, inclX = 0, inclY = 0, moveu = 0, toque = 0, relogio = performance.now(), visivel = true;
const lim = (v, a) => Math.max(-a, Math.min(a, v));
const some = () => dica.classList.add('some');

const ponteiros = new Map(); let pinca = false, pDist = 1, pZoom = 1;
const distancia = () => { const [a, b] = [...ponteiros.values()]; return Math.hypot(a.x - b.x, a.y - b.y) || 1; };
cena.addEventListener('pointerdown', (e) => {
  ponteiros.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (ponteiros.size === 2) { pinca = true; pDist = distancia(); pZoom = zoomAlvo; moveu = 99; vel = 0; some(); cena.setPointerCapture(e.pointerId); return; }
  if (intro) { intro = false; rotY = ((rotY % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2); if (rotY > Math.PI) rotY -= Math.PI * 2; cartao.scale.setScalar(1); }
  convite = 2;
  segurando = true; moveu = 0; vel = 0; ultimoX = e.clientX; ultimoY = e.clientY; cena.setPointerCapture(e.pointerId); cena.classList.add('segurando');
});
cena.addEventListener('pointermove', (e) => {
  if (ponteiros.has(e.pointerId)) ponteiros.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (pinca && ponteiros.size === 2) { zoomAlvo = Math.min(2.2, Math.max(0.6, pZoom * distancia() / pDist)); return; }
  const b = cena.getBoundingClientRect();
  if (segurando) {
    const dx = e.clientX - ultimoX, dy = e.clientY - ultimoY; ultimoX = e.clientX; ultimoY = e.clientY; moveu += Math.abs(dx) + Math.abs(dy);
    rotY += dx * 0.011; rotX = lim(rotX + dy * 0.006, 0.7); vel = dx * 0.011 * 0.9 + vel * 0.1; if (moveu > 6) some();
  } else if (e.pointerType === 'mouse') { // no computador, o cartão acompanha o mouse
    inclY = ((e.clientX - b.left) / b.width - 0.5) * 0.5; inclX = ((e.clientY - b.top) / b.height - 0.5) * 0.35;
  }
});
const soltar = () => {
  if (!segurando) return; segurando = false; cena.classList.remove('segurando'); soltou = performance.now();
  if (moveu < 8) { // toque: dois toques seguidos viram o cartão
    const agora = performance.now(); if (agora - toque < 380) { alvoY = Math.round(rotY / Math.PI) * Math.PI + Math.PI; vel = 0; some(); } toque = agora;
  }
};
const largar = (e) => {
  ponteiros.delete(e.pointerId);
  if (pinca && ponteiros.size < 2) { pinca = false; moveu = 99; const resto = [...ponteiros.values()][0]; if (resto) { ultimoX = resto.x; ultimoY = resto.y; } }
  if (ponteiros.size === 0) soltar();
};
cena.addEventListener('pointerup', largar); cena.addEventListener('pointercancel', largar);
cena.addEventListener('wheel', (e) => { e.preventDefault(); zoomAlvo = Math.min(2.2, Math.max(0.6, zoomAlvo * Math.exp(-e.deltaY * 0.0015))); some(); }, { passive: false });
cena.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') { inclX = 0; inclY = 0; } });
cena.addEventListener('dblclick', () => { alvoY = Math.round(rotY / Math.PI) * Math.PI + Math.PI; vel = 0; some(); });
addEventListener('deviceorientation', (e) => { if (e.gamma == null || segurando) return; inclY = lim(e.gamma, 25) / 25 * 0.3; inclX = lim((e.beta ?? 50) - 50, 25) / 25 * 0.2; });

function quadro(agora) {
  if (!visivel) return;
  const dt = Math.min(0.05, (agora - relogio) / 1000); relogio = agora;
  let ent = 1;
  if (intro) {
    if (!introIni) introIni = agora;
    const p = Math.min(1, (agora - introIni) / INTRO), c1 = 1.35, c3 = c1 + 1;
    ent = 1 + c3 * Math.pow(p - 1, 3) + c1 * Math.pow(p - 1, 2); // ease-out com leve ultrapassagem
    rotY = -Math.PI * 2 * (1 - ent); cartao.scale.setScalar(0.72 + 0.28 * Math.min(1, ent));
    if (p >= 1) { intro = false; rotY = 0; cartao.scale.setScalar(1); if (!convite) setTimeout(() => { if (!convite && !segurando) { alvoY = 0.5; setTimeout(() => { if (!segurando) alvoY = 0; }, 750); } }, 700); }
  } else if (!segurando) {
    if (Math.abs(vel) > 0.0015) { rotY += vel * dt * 60; vel *= Math.pow(0.94, dt * 60); alvoY = Math.round((rotY + vel * 14) / Math.PI) * Math.PI; } // inércia: aponta para a face mais próxima
    else { rotY += (alvoY - rotY) * (1 - Math.exp(-dt * 5.5)); }
    if (Math.abs(vel) > 0.0015) rotY += 0;
    rotX += (0 - rotX) * (1 - Math.exp(-dt * 4));
  }
  zoom += (zoomAlvo - zoom) * (1 - Math.exp(-dt * 10)); camera.position.z = distBase / zoom;
  const t = agora / 1000;
  cartao.rotation.y = rotY + inclY * 0.0 + (segurando ? 0 : inclY);
  cartao.rotation.x = rotX + inclX;
  cartao.rotation.z = Math.sin(t * 0.6) * 0.012;
  cartao.position.y = Math.sin(t * 0.9) * 0.035 + (intro ? (1 - Math.min(1, ent)) * 0.7 : 0);
  renderer.render(scene, camera);
  requestAnimationFrame(quadro);
}
document.addEventListener('visibilitychange', () => { visivel = !document.hidden; if (visivel) { relogio = performance.now(); requestAnimationFrame(quadro); } });

// ---------- Começa quando a fonte e o "A" estiverem prontos ----------
const img = new Image(); img.src = 'img/a-branco.png';
Promise.all([img.decode(), document.fonts.load('400 40px Poppins'), document.fonts.load('600 40px Rajdhani'), document.fonts.ready]).catch(() => {}).then(() => {
  const logo = logoPreta(img);
  plano(frente(logo), 1); plano(verso(logo), -1);
  alvoY = 0; relogio = performance.now(); requestAnimationFrame(quadro);
});
