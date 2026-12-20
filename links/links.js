// Links · André Asaoka
// Abertura com as mesmas linhas de tinta do app In-Sight (desenhadas pela placa de vídeo, sem baixar vídeo),
// que depois ficam vivas e discretas ao fundo. Se algo falhar, a página aparece normalmente.
(() => {
  const raiz = document.documentElement;
  raiz.classList.remove('sem-js');
  const capa = document.getElementById('capa');
  const tela = document.getElementById('tinta');
  const parado = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const suave = (x) => { const v = Math.min(1, Math.max(0, x)); return v * v * (3 - 2 * v); };

  function criarTinta(canvas) {
    const gl = canvas.getContext('webgl', { alpha: false, antialias: false });
    if (!gl?.getExtension('OES_standard_derivatives')) return null;
    const prog = gl.createProgram();
    const peca = (tipo, fonte) => { const s = gl.createShader(tipo); gl.shaderSource(s, fonte); gl.compileShader(s); gl.attachShader(prog, s); };
    peca(gl.VERTEX_SHADER, 'attribute vec2 p; void main() { gl_Position = vec4(p, 0., 1.); }');
    peca(gl.FRAGMENT_SHADER, `#extension GL_OES_standard_derivatives : enable
      precision highp float;
      uniform vec2 tam; uniform float t, abre, zoom, calma;
      float acaso(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
      float ruido(vec2 p) {
        vec2 i = floor(p), f = fract(p); f = f * f * f * (f * (f * 6. - 15.) + 10.);
        return mix(mix(acaso(i), acaso(i + vec2(1, 0)), f.x), mix(acaso(i + vec2(0, 1)), acaso(i + vec2(1, 1)), f.x), f.y);
      }
      vec2 giro(vec2 p, vec2 c, float forca, float raio) {
        vec2 d = p - c; float a = forca * exp(-dot(d, d) / (raio * raio)), s = sin(a), k = cos(a);
        return c + mat2(k, -s, s, k) * d;
      }
      void main() {
        vec2 p = (gl_FragCoord.xy - .5 * tam) / min(tam.x, tam.y) * zoom;
        float longe = length(p * vec2(1., .9));
        vec2 q = giro(p, vec2(-.62, .50), 2.5 + .25 * sin(t * .5), .62);
        q = giro(q, vec2(.66, .62), -2.2 + .25 * cos(t * .4), .66);
        q = giro(q, vec2(.45, -.95), 1.9, .70);
        q = giro(q, vec2(-.60, -1.0), -1.7, .60);
        q += .16 * (vec2(ruido(q * 1.7 + t * .16), ruido(q * 1.7 + 9. - t * .13)) - .5);
        float campo = q.y * 9.5 + q.x * 2.2 + 1.6 * ruido(q * 1.3 + 4.) - t * .35;
        float onda = abs(fract(campo) - .5) * 2.;
        float corpo = .62 * ruido(vec2(q.x * 2.1 + t * .22, floor(campo) * 1.7)) + .10;
        corpo *= smoothstep(calma, calma + .42, longe);
        corpo *= smoothstep(0., .5, abre * 2.6 - longe);
        float borda = clamp(length(vec2(dFdx(campo), dFdy(campo))) * 1.5, .002, .5);
        float linha = smoothstep(corpo + borda, corpo - borda, onda) * smoothstep(0., .05, corpo);
        vec3 ouro = vec3(.863, .776, .353), claro = vec3(.957, .945, .918);
        float acento = step(.80, acaso(vec2(floor(campo), 3.)));
        vec3 cor = mix(claro, ouro, acento);
        gl_FragColor = vec4(mix(vec3(.0392), cor, linha), 1.);
      }`);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(gl.getAttribLocation(prog, 'p'), 2, gl.FLOAT, false, 0, 0);
    const u = (n) => gl.getUniformLocation(prog, n);
    const [tam, t, abre, zoom, calma] = ['tam', 't', 'abre', 'zoom', 'calma'].map(u);
    return (v) => {
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(tam, canvas.width, canvas.height);
      gl.uniform1f(t, v.t); gl.uniform1f(abre, v.abre); gl.uniform1f(zoom, v.zoom ?? 1.5); gl.uniform1f(calma, v.calma ?? 0.28);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
  }

  // Sem JavaScript a página começa sozinha; com ele, só quando a abertura sai.
  const liberar = () => { raiz.classList.add('pronto'); };
  const tirarCapa = () => { capa.classList.add('sai'); setTimeout(() => capa.remove(), 900); liberar(); };

  let desenhar = null;
  try { desenhar = parado ? null : criarTinta(tela); } catch { /* sem placa de vídeo: fica só o "A" */ }
  if (!desenhar) { // sem efeito: abertura curta e página limpa
    tela.remove();
    setTimeout(tirarCapa, parado ? 100 : 900);
    return;
  }

  const medir = () => {
    const r = Math.min(devicePixelRatio || 1, 1.25);
    tela.width = Math.round(innerWidth * r); tela.height = Math.round(innerHeight * r);
  };
  medir();
  addEventListener('resize', medir);

  const MINIMO = 2000;
  const inicio = performance.now();
  let saiu = 0, visivel = true;
  capa.addEventListener('click', () => { if (!saiu) { saiu = performance.now(); tirarCapa(); } });
  document.addEventListener('visibilitychange', () => { visivel = !document.hidden; if (visivel) requestAnimationFrame(quadro); });

  function quadro(agora) {
    if (!visivel) return;
    const s = Math.max(0, agora - inicio) / 1000;
    const foge = saiu ? suave((agora - saiu) / 900) : 0;
    // Abertura: as linhas nascem do centro (abre), com respiro em volta do "A".
    // Depois da saída, o respiro cresce e as linhas ficam só nas bordas, atrás da página.
    desenhar({ t: 2 + s * 1.2, abre: suave((s - 0.15) / 1.7), calma: 0.28 + foge * 0.5 });
    requestAnimationFrame(quadro);
  }
  // O canvas fica visível por baixo da capa (a capa é opaca; ela some e revela as linhas).
  tela.style.transition = 'none'; tela.style.opacity = 1;
  capa.style.background = 'transparent';
  tela.style.zIndex = 40; // abaixo da capa (50), acima da página, só durante a abertura
  setTimeout(() => { tela.style.zIndex = ''; tela.style.transition = ''; tela.style.opacity = ''; tela.classList.add('vivo'); }, MINIMO + 300);
  // A saída vai por relógio (não pelo desenho), para não depender de a aba estar em primeiro plano.
  setTimeout(() => { if (!saiu) { saiu = performance.now(); tirarCapa(); } }, MINIMO);
  requestAnimationFrame(quadro);
})();
