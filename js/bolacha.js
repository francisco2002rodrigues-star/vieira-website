/* Cria a tua Bolacha Maria — motor de relevo.
   Tudo o que está na bolacha (rebordo, grega, furinhos, título e o desenho)
   é uma ALTURA na massa. A cor final calcula-se píxel a píxel com luz
   vinda de cima à esquerda, textura de massa e tostado nas zonas altas,
   como numa bolacha acabada de sair do forno. */
{
  const N = 720, C = N / 2;
  const R_BORDA = 346, R_GREGA_IN = 240, R_GREGA_OUT = 304, R_DESENHO = 228;

  const saida = document.getElementById('tela-base');     /* o que se vê */
  const tela = document.getElementById('tela-desenho');   /* onde se desenha (por cima, transparente) */
  saida.width = saida.height = tela.width = tela.height = N;
  const sx = saida.getContext('2d');
  const cx = tela.getContext('2d', { willReadFrequently: true });
  const foto = document.createElement('canvas'); foto.width = foto.height = N;
  const fx = foto.getContext('2d', { willReadFrequently: true });
  const titCan = document.createElement('canvas'); titCan.width = titCan.height = N;
  const tx = titCan.getContext('2d', { willReadFrequently: true });
  const titulo = document.getElementById('titulo');

  /* ---------- utilitários de imagem ---------- */
  const desfoca = (src, raio, passagens = 2) => {           /* desfoque de caixa separável */
    let a = src, b = new Float32Array(N * N);
    for (let p = 0; p < passagens; p++) {
      for (let y = 0; y < N; y++) {                          /* horizontal */
        let s = 0; const o = y * N;
        for (let x = -raio; x <= raio; x++) s += a[o + Math.min(N - 1, Math.max(0, x))];
        for (let x = 0; x < N; x++) {
          b[o + x] = s / (2 * raio + 1);
          s += a[o + Math.min(N - 1, x + raio + 1)] - a[o + Math.max(0, x - raio)];
        }
      }
      const c = new Float32Array(N * N);
      for (let x = 0; x < N; x++) {                          /* vertical */
        let s = 0;
        for (let y = -raio; y <= raio; y++) s += b[Math.min(N - 1, Math.max(0, y)) * N + x];
        for (let y = 0; y < N; y++) {
          c[y * N + x] = s / (2 * raio + 1);
          s += b[Math.min(N - 1, y + raio + 1) * N + x] - b[Math.max(0, y - raio) * N + x];
        }
      }
      a = c;
    }
    return a;
  };
  const alfa = (ctx) => {                                    /* canal alfa de um canvas, 0..1 */
    const d = ctx.getImageData(0, 0, N, N).data, out = new Float32Array(N * N);
    for (let i = 0; i < N * N; i++) out[i] = d[i * 4 + 3] / 255;
    return out;
  };
  const suave = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const rnd = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(19);

  /* ---------- parte fixa: massa, rebordo, grega, furinhos ---------- */
  const H0 = new Float32Array(N * N);     /* altura fixa */
  const REL0 = new Float32Array(N * N);   /* quanto do relevo fixo é «alto» (para tostar) */
  const GRAO = new Float32Array(N * N);   /* textura da massa */
  const DIST = new Float32Array(N * N);
  const MANCHA = new Float32Array(N * N);  /* zonas mais e menos tostadas, só na cor */
  {
    /* ruído de valor, duas oitavas, para o grão da massa */
    const ruido = (escala) => {
      const g = Math.ceil(N / escala) + 2, v = new Float32Array(g * g);
      for (let i = 0; i < v.length; i++) v[i] = rnd() * 2 - 1;
      const out = new Float32Array(N * N);
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
        const gx = x / escala, gy = y / escala, x0 = gx | 0, y0 = gy | 0, fx2 = gx - x0, fy2 = gy - y0;
        const sx2 = fx2 * fx2 * (3 - 2 * fx2), sy2 = fy2 * fy2 * (3 - 2 * fy2);
        const a = v[y0 * g + x0], b = v[y0 * g + x0 + 1], c = v[(y0 + 1) * g + x0], d = v[(y0 + 1) * g + x0 + 1];
        out[y * N + x] = (a + (b - a) * sx2) * (1 - sy2) + (c + (d - c) * sx2) * sy2;
      }
      return out;
    };
    const r1 = ruido(3), r2 = ruido(11), r3 = ruido(60);
    for (let i = 0; i < N * N; i++) GRAO[i] = r1[i] * .6 + r2[i] * .25 + r3[i] * .15;
    const r4 = ruido(90); for (let i = 0; i < N * N; i++) MANCHA[i] = r4[i];

    /* grega: ganchos quadrados arredondados, como na bolacha */
    const m = document.createElement('canvas'); m.width = m.height = N;
    const mx = m.getContext('2d', { willReadFrequently: true });
    const unidades = 25, passo = (Math.PI * 2) / unidades;
    const GANCHO = [[.1, .12], [.1, .88], [.82, .88], [.82, .32], [.44, .32], [.44, .62]];
    const P = (a0, u, v) => { const a = a0 + u * passo, r = R_GREGA_IN + v * (R_GREGA_OUT - R_GREGA_IN); return [C + Math.cos(a) * r, C + Math.sin(a) * r]; };
    mx.strokeStyle = '#000'; mx.lineWidth = 13; mx.lineCap = 'round'; mx.lineJoin = 'round';
    for (let k = 0; k < unidades; k++) {
      const a0 = -Math.PI / 2 + k * passo;
      mx.beginPath();
      GANCHO.forEach(([u, v], i) => {
        if (i === 0) { const [x, y] = P(a0, u, v); mx.moveTo(x, y); return; }
        const [u0, v0] = GANCHO[i - 1];
        for (let t = 1; t <= 10; t++) { const [x, y] = P(a0, u0 + (u - u0) * t / 10, v0 + (v - v0) * t / 10); mx.lineTo(x, y); }
      });
      mx.stroke();
    }
    /* friso fino por fora da grega */
    mx.lineWidth = 6; mx.beginPath(); mx.arc(C, C, 318, 0, Math.PI * 2); mx.stroke();
    const grega = desfoca(alfa(mx), 2, 2);

    /* furinhos */
    const FUROS = [[0, -.86], [-.36, -.74], [.36, -.74], [-.68, -.42], [0, -.5], [.68, -.42], [-.33, -.36], [.33, -.36],
      [-.86, .02], [.86, .02], [-.68, .44], [-.33, .38], [.33, .38], [.68, .44], [0, .52], [-.36, .76], [.36, .76], [0, .88]];
    mx.clearRect(0, 0, N, N); mx.fillStyle = '#000';
    for (const [u, v] of FUROS) { mx.beginPath(); mx.arc(C + u * 204, C + v * 204, 6.5, 0, Math.PI * 2); mx.fill(); }
    const furos = desfoca(alfa(mx), 2, 2);

    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const i = y * N + x, r = Math.hypot(x - C + .5, y - C + .5);
      DIST[i] = r;
      if (r > R_BORDA + 2) continue;
      const cupula = 6 * (1 - (r / R_BORDA) ** 2);                       /* ligeira curvatura */
      const rebordo = 5 * suave(322, 334, r) - 13 * suave(334, R_BORDA, r) ** 1.6; /* aba levantada e borda redonda */
      H0[i] = cupula + rebordo + grega[i] * 7 - furos[i] * 9 + GRAO[i] * .32;
      REL0[i] = Math.min(1, grega[i] * 1.2 + suave(320, 340, r) * .9);
    }
  }

  /* ---------- estado ---------- */
  let aDesenhar = false;
  let acabamento = 'gravado';   /* 'gravado' (relevo na massa) ou 'cobertura' (glacé colorido) */
  let pendente = false;

  /* título: letras em relevo (o desfoque fica em cache até o título mudar) */
  let titDesfocado = null;
  const desenhaTitulo = () => {
    titDesfocado = null;
    tx.clearRect(0, 0, N, N);
    const t = (titulo.value || '').toUpperCase().slice(0, 13);
    if (!t) return;
    let tam = 92;
    const fonte = (s) => `800 ${s}px Manrope, "Helvetica Neue", Arial, sans-serif`;
    tx.font = fonte(tam);
    while (tx.measureText(t).width > 370 && tam > 34) { tam -= 3; tx.font = fonte(tam); }
    tx.textAlign = 'center'; tx.textBaseline = 'middle'; tx.fillStyle = '#000';
    tx.fillText(t, C, C + 4);
  };

  /* ---------- render: altura → luz → cor ---------- */
  const L = (() => { const v = [-.52, -.62, .58]; const n = Math.hypot(...v); return v.map((x) => x / n); })();
  const MASSA = [233, 196, 136], TOSTADO = [184, 108, 44], FURO = [140, 86, 36];
  const img = sx.createImageData(N, N);

  const render = () => {
    pendente = false;
    const tit = titDesfocado || (titDesfocado = desfoca(alfa(tx), 1, 2));
    const desenhoRGBA = cx.getImageData(0, 0, N, N).data;
    const fotoRGBA = fx.getImageData(0, 0, N, N).data;
    const da = new Float32Array(N * N), fa = new Float32Array(N * N);
    for (let i = 0; i < N * N; i++) {
      da[i] = desenhoRGBA[i * 4 + 3] / 255;
      const a = fotoRGBA[i * 4 + 3] / 255;
      if (a > 0) {
        const lum = (fotoRGBA[i * 4] * .3 + fotoRGBA[i * 4 + 1] * .59 + fotoRGBA[i * 4 + 2] * .11) / 255;
        fa[i] = acabamento === 'gravado' ? a * (1 - lum) : 0;   /* na massa: o escuro da foto fica em relevo */
      }
    }
    const des = desfoca(da, acabamento === 'gravado' ? 2 : 1, aDesenhar ? 1 : 2);  /* mais leve enquanto se desenha */
    const fot = acabamento === 'gravado' ? desfoca(fa, 1, 1) : fa;

    const H = new Float32Array(N * N), REL = new Float32Array(N * N);
    for (let i = 0; i < N * N; i++) {
      const extra = tit[i] * 6.5 + (acabamento === 'gravado' ? des[i] * 6.5 + fot[i] * 6 : des[i] * 3.2);
      H[i] = H0[i] + extra;
      REL[i] = Math.min(1, REL0[i] + tit[i] + (acabamento === 'gravado' ? des[i] + fot[i] * .8 : 0));
    }

    const px = img.data;
    for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) {
      const i = y * N + x, r = DIST[i], o = i * 4;
      if (r > R_BORDA + 1.5) { px[o + 3] = 0; continue; }
      const dx = (H[i + 1] - H[i - 1]) * .5, dy = (H[i + N] - H[i - N]) * .5;
      const nz = 1 / Math.hypot(dx * .9, dy * .9, 1);
      const nxv = -dx * .9 * nz, nyv = -dy * .9 * nz;
      const dif = nxv * L[0] + nyv * L[1] + nz * L[2];
      let luz = 1 + 1.05 * (dif - L[2]);
      luz = Math.max(.5, Math.min(1.38, luz));
      /* tostado: borda, relevo e um pouco de acaso */
      let t = .06 + REL[i] * .6 + suave(296, R_BORDA, r) * .45 + MANCHA[i] * .08 + GRAO[i] * .07 + (rnd() - .5) * .09;
      t = Math.max(0, Math.min(1, t));
      let cr = MASSA[0] + (TOSTADO[0] - MASSA[0]) * t, cg = MASSA[1] + (TOSTADO[1] - MASSA[1]) * t, cb = MASSA[2] + (TOSTADO[2] - MASSA[2]) * t;
      if (H[i] - H0[i] < 1 && H0[i] < -1.5) { const f = Math.min(1, -H0[i] / 6); cr += (FURO[0] - cr) * f; cg += (FURO[1] - cg) * f; cb += (FURO[2] - cb) * f; }
      cr *= luz; cg *= luz; cb *= luz;

      if (acabamento === 'cobertura') {
        const a = da[i];
        if (a > 0) {                                   /* glacé por cima, com brilho */
          const k = Math.min(1, a * 1.1);
          const brilho = Math.max(0, dif - .86) * 6 * k;
          const ic = 1 + .55 * (dif - L[2]);
          cr += ((desenhoRGBA[o] * ic + 255 * brilho) - cr) * k;
          cg += ((desenhoRGBA[o + 1] * ic + 255 * brilho) - cg) * k;
          cb += ((desenhoRGBA[o + 2] * ic + 255 * brilho) - cb) * k;
        }
        const fa2 = fotoRGBA[o + 3] / 255;
        if (fa2 > 0) {                                 /* foto impressa em papel de açúcar */
          const k = fa2 * .88;
          cr += (fotoRGBA[o] * luz * .95 - cr) * k; cg += (fotoRGBA[o + 1] * luz * .93 - cg) * k; cb += (fotoRGBA[o + 2] * luz * .88 - cb) * k;
        }
      }
      px[o] = cr; px[o + 1] = cg; px[o + 2] = cb;
      px[o + 3] = 255 * Math.max(0, Math.min(1, R_BORDA + 1.5 - r));
    }
    sx.putImageData(img, 0, 0);
  };
  const agenda = () => { if (!pendente) { pendente = true; requestAnimationFrame(render); } };

  /* ---------- desenho ---------- */
  const CORES = [['Glacé branco', '#FFFFFF'], ['Chocolate', '#3B2316'], ['Vermelho', '#E11D24'], ['Dourado', '#E2B13C'], ['Verde pinheiro', '#1D5A3D'], ['Rosa framboesa', '#D9497A'], ['Azul', '#1A6FB5']];
  let cor = CORES[0][1], espessura = 12, modo = 'lapis', tostado = true;
  const coresEl = document.getElementById('cores');
  coresEl.innerHTML = CORES.map(([n, c], i) => `<button class="cor" type="button" data-c="${c}" aria-pressed="${i === 0}" aria-label="${n}" style="background:${c}"></button>`).join('');
  coresEl.addEventListener('click', (e) => {
    const b = e.target.closest('[data-c]'); if (!b) return;
    cor = b.dataset.c; coresEl.querySelectorAll('.cor').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    setModo('lapis');
  });
  const esp = document.getElementById('espessura'), espV = document.getElementById('espessura-v');
  esp.addEventListener('input', () => { espessura = Number(esp.value); espV.textContent = esp.value; });

  const bLapis = document.getElementById('f-lapis'), bBorr = document.getElementById('f-borracha');
  const setModo = (m) => { modo = m; bLapis.setAttribute('aria-pressed', String(m === 'lapis')); bBorr.setAttribute('aria-pressed', String(m === 'borracha')); tela.classList.toggle('is-borracha', m === 'borracha'); };
  bLapis.addEventListener('click', () => setModo('lapis'));
  bBorr.addEventListener('click', () => setModo('borracha'));

  /* acabamento */
  const bGrav = document.getElementById('a-gravado'), bCob = document.getElementById('a-cobertura');
  const grupoCor = document.getElementById('grupo-cor');
  const setAcab = (a) => {
    acabamento = a;
    bGrav.setAttribute('aria-pressed', String(a === 'gravado')); bCob.setAttribute('aria-pressed', String(a === 'cobertura'));
    grupoCor.classList.toggle('is-inativo', a === 'gravado');
    document.getElementById('nota-acab').textContent = a === 'gravado'
      ? 'O desenho fica em relevo na própria massa, tostado como o «MARIA» da bolacha.'
      : 'O desenho leva cobertura de açúcar colorida, com brilho. A foto é impressa em papel de açúcar.';
    agenda();
  };
  bGrav.addEventListener('click', () => setAcab('gravado'));
  bCob.addEventListener('click', () => setAcab('cobertura'));

  /* histórico (desenho + foto) */
  const hist = [], futuro = [];
  const bDes = document.getElementById('f-desfazer'), bRef = document.getElementById('f-refazer');
  const instante = () => [cx.getImageData(0, 0, N, N), fx.getImageData(0, 0, N, N)];
  const repoe = (s) => { cx.putImageData(s[0], 0, 0); fx.putImageData(s[1], 0, 0); agenda(); };
  const estadoHist = () => { bDes.disabled = hist.length === 0; bRef.disabled = futuro.length === 0; };
  const guarda = () => { hist.push(instante()); if (hist.length > 20) hist.shift(); futuro.length = 0; estadoHist(); };
  bDes.addEventListener('click', () => { if (!hist.length) return; futuro.push(instante()); repoe(hist.pop()); estadoHist(); });
  bRef.addEventListener('click', () => { if (!futuro.length) return; hist.push(instante()); repoe(futuro.pop()); estadoHist(); });
  document.getElementById('f-limpar').addEventListener('click', () => { guarda(); cx.clearRect(0, 0, N, N); fx.clearRect(0, 0, N, N); agenda(); });

  const recorta = (ctx) => { ctx.beginPath(); ctx.arc(C, C, R_DESENHO, 0, Math.PI * 2); ctx.clip(); };
  const ponto = (e) => { const r = tela.getBoundingClientRect(); return [(e.clientX - r.left) * N / r.width, (e.clientY - r.top) * N / r.height]; };
  let ult = null;
  const traco = (a, b) => {
    cx.save(); recorta(cx);
    cx.globalCompositeOperation = modo === 'borracha' ? 'destination-out' : 'source-over';
    cx.strokeStyle = cor; cx.lineWidth = espessura * (N / 500); cx.lineCap = 'round'; cx.lineJoin = 'round';
    cx.beginPath(); cx.moveTo(a[0], a[1]); cx.lineTo(b[0] + .01, b[1]); cx.stroke();
    cx.restore();
    if (modo === 'borracha') { fx.save(); recorta(fx); fx.globalCompositeOperation = 'destination-out'; fx.lineWidth = espessura * (N / 500); fx.lineCap = 'round'; fx.beginPath(); fx.moveTo(a[0], a[1]); fx.lineTo(b[0] + .01, b[1]); fx.stroke(); fx.restore(); }
    agenda();
  };
  tela.addEventListener('pointerdown', (e) => { e.preventDefault(); tela.setPointerCapture(e.pointerId); guarda(); aDesenhar = true; ult = ponto(e); traco(ult, ult); });
  tela.addEventListener('pointermove', (e) => { if (!aDesenhar) return; const p = ponto(e); traco(ult, p); ult = p; });
  const fim = () => { if (aDesenhar) { aDesenhar = false; agenda(); } ult = null; };
  tela.addEventListener('pointerup', fim); tela.addEventListener('pointercancel', fim);

  /* carimbos */
  const CARIMBOS = {
    'Estrela': 'M50 6l12 30 32 2-25 20 9 31-28-18-28 18 9-31L6 38l32-2z',
    'Coração': 'M50 88S8 62 8 34a20 20 0 0 1 42-10 20 20 0 0 1 42 10c0 28-42 54-42 54z',
    'Árvore': 'M50 6L22 40h12L16 62h16L12 84h76L68 62h16L66 40h12zM43 84h14v12H43z',
    'Floco de neve': 'M47 4h6v92h-6zM4 47h92v6H4zM16 20l4-4 64 64-4 4zM80 16l4 4-64 64-4-4zM50 18l-9-9 4-4 5 5 5-5 4 4zM50 82l-9 9 4 4 5-5 5 5 4-4z',
    'Presente': 'M12 38h76v16H12zM18 54h64v38H18zM44 38h12v54H44zM50 38c-6-16-26-18-22-6 2 6 14 6 22 6 8 0 20 0 22-6 4-12-16-10-22 6z',
    'Sino': 'M50 8a6 6 0 0 1 6 6v4c16 4 24 18 24 36v14l8 10H12l8-10V54c0-18 8-32 24-36v-4a6 6 0 0 1 6-6zM40 84a10 10 0 0 0 20 0z',
  };
  const carEl = document.getElementById('carimbos');
  carEl.innerHTML = Object.entries(CARIMBOS).map(([n, d]) => `<button class="carimbo" type="button" data-n="${n}" aria-label="Carimbo: ${n}"><svg viewBox="0 0 100 100" aria-hidden="true"><path d="${d}" fill="#2E211B" fill-rule="evenodd"/></svg></button>`).join('');
  let nCarimbo = 0;
  carEl.addEventListener('click', (e) => {
    const b = e.target.closest('[data-n]'); if (!b) return;
    guarda();
    const pos = [[C, C - 118], [C - 118, C - 92], [C + 118, C - 92], [C - 100, C + 118], [C + 100, C + 118], [C, C + 150]][nCarimbo++ % 6];
    const tam = 70 + espessura * 3.2;
    cx.save(); recorta(cx);
    cx.translate(pos[0] - tam / 2, pos[1] - tam / 2); cx.scale(tam / 100, tam / 100);
    cx.fillStyle = cor; cx.fill(new Path2D(CARIMBOS[b.dataset.n]), 'evenodd');
    cx.restore();
    agenda();
  });

  /* fotografia */
  const bTost = document.getElementById('f-tostado');
  if (bTost) bTost.remove();
  document.getElementById('foto').addEventListener('change', (e) => {
    const f = e.target.files && e.target.files[0]; if (!f) return;
    const url = URL.createObjectURL(f);
    const im = new Image();
    im.onload = () => {
      guarda();
      const s = Math.max((R_DESENHO * 2) / im.width, (R_DESENHO * 2) / im.height);
      const w = im.width * s, h = im.height * s;
      fx.save(); recorta(fx); fx.clearRect(0, 0, N, N);
      fx.drawImage(im, C - w / 2, C - h / 2, w, h);
      fx.restore(); URL.revokeObjectURL(url); agenda();
    };
    im.src = url; e.target.value = '';
  });

  /* título e dedicatória */
  const tN = document.getElementById('titulo-n');
  titulo.addEventListener('input', () => { tN.textContent = `${titulo.value.length} / 13`; desenhaTitulo(); agenda(); });
  const ded = document.getElementById('dedicatoria'), dN = document.getElementById('dedicatoria-n');
  ded.addEventListener('input', () => { dN.textContent = `${ded.value.length} / 200`; });

  /* embalagens (conceito) */
  const EMB = [
    ['Pacote pequeno', 'Bolachas Maria com o teu desenho · 2,49 € na loja', '<rect x="6" y="12" width="88" height="56" rx="8" fill="#E11D24"/><rect x="6" y="12" width="14" height="56" fill="#A3121A"/><rect x="80" y="12" width="14" height="56" fill="#A3121A"/><circle cx="50" cy="40" r="16" fill="#EBC889"/>'],
    ['Caixa de oferta', 'Conceito: 12 bolachas e o postal, com laço', '<rect x="10" y="24" width="80" height="50" rx="4" fill="#F6EFE4" stroke="#C98B3C" stroke-width="3"/><rect x="45" y="24" width="10" height="50" fill="#E11D24"/><path d="M50 24c-10-14-24-10-18-2 3 4 12 2 18 2 6 0 15 2 18-2 6-8-8-12-18 2z" fill="#E11D24"/>'],
    ['Lata de Natal', 'Conceito: 24 bolachas numa lata para guardar', '<rect x="20" y="10" width="60" height="64" rx="6" fill="#1D5A3D"/><rect x="18" y="8" width="64" height="12" rx="4" fill="#D9B36A"/><circle cx="50" cy="46" r="15" fill="#EBC889" stroke="#D9B36A" stroke-width="3"/>'],
  ];
  let emb = 0;
  const embEl = document.getElementById('embalagens');
  embEl.innerHTML = EMB.map(([n, d, svg], i) => `<button class="emb" type="button" data-i="${i}" aria-pressed="${i === 0}"><svg viewBox="0 0 100 80" aria-hidden="true">${svg}</svg><strong>${n}</strong><span>${d}</span></button>`).join('');
  embEl.addEventListener('click', (e) => {
    const b = e.target.closest('[data-i]'); if (!b) return;
    emb = Number(b.dataset.i); embEl.querySelectorAll('.emb').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
  });

  /* resultado final */
  const vEd = document.getElementById('vista-editor'), vFi = document.getElementById('vista-final');
  document.getElementById('ver-final').addEventListener('click', () => {
    render();
    const url = saida.toDataURL('image/png');
    document.getElementById('final-img').src = url;
    document.getElementById('descarregar').href = url;
    document.getElementById('final-titulo').textContent = titulo.value.trim() ? titulo.value.toUpperCase() : '(sem título)';
    document.getElementById('final-emb').textContent = EMB[emb][0] + ' · ' + (acabamento === 'gravado' ? 'gravado na massa' : 'com cobertura');
    const d = ded.value.trim();
    document.getElementById('postal').hidden = !d;
    document.getElementById('final-dedicatoria').textContent = d;
    document.getElementById('aviso-pedido').hidden = true;
    const pc = document.getElementById('final-pacote'), bJ = document.getElementById('completar');
    pc.hidden = emb !== 0; bJ.hidden = emb !== 0;
    if (emb === 0 && window.desenhaPacote) window.desenhaPacote(pc, url);
    if (emb !== 0) { document.getElementById('aviso-pedido').hidden = false; document.getElementById('aviso-pedido').textContent = 'A caixa e a lata são conceitos do projeto. Para comprar, escolhe o pacote pequeno.'; }
    vEd.hidden = true; vFi.hidden = false;
    document.getElementById('editor').scrollIntoView({ behavior: 'smooth' });
  });
  document.getElementById('voltar').addEventListener('click', () => { vFi.hidden = true; vEd.hidden = false; document.getElementById('editor').scrollIntoView({ behavior: 'smooth' }); });
  document.getElementById('completar').addEventListener('click', () => {
    const p = document.createElement('canvas'); p.width = p.height = 360;
    p.getContext('2d').drawImage(saida, 0, 0, 360, 360);
    try {
      localStorage.setItem('vieira-pers', JSON.stringify({ img: p.toDataURL('image/png'), titulo: titulo.value.trim(), acab: acabamento }));
      const c = JSON.parse(localStorage.getItem('vieira-cesto') || '{}'); c.personalizada = (c.personalizada || 0) + 1;
      localStorage.setItem('vieira-cesto', JSON.stringify(c));
    } catch (e) {}
    const a = document.getElementById('aviso-pedido'); a.hidden = false;
    a.innerHTML = 'Pacote juntado ao carrinho. <a href="loja.html#pedido" style="text-decoration:underline;font-weight:700">Ver o carrinho na Loja</a>';
  });

  /* ---------- folha impressa: fotografia do desenho em papel ---------- */
  {
    const inp = document.getElementById('folha-foto'), dlg = document.getElementById('ajuste');
    if (inp && dlg) {
      const at = document.getElementById('ajuste-tela'), ax = at.getContext('2d');
      const pv = document.getElementById('ajuste-prev'), px2 = pv.getContext('2d');
      const zoom = document.getElementById('aj-zoom'), rod = document.getElementById('aj-rodar'), forca = document.getElementById('aj-tracos');
      const tmp = document.createElement('canvas'); tmp.width = tmp.height = N; const tc = tmp.getContext('2d', { willReadFrequently: true });
      const tinta = document.createElement('canvas'); tinta.width = tinta.height = N; const ic = tinta.getContext('2d');
      let im = null, ox = 0, oy = 0, base = 1, agPrev = 0;
      const pinta = (ctx) => {                          /* foto com a transformação atual, em coordenadas da bolacha */
        const s = base * Number(zoom.value), a = Number(rod.value) * Math.PI / 180;
        ctx.save(); ctx.translate(C + ox, C + oy); ctx.rotate(a); ctx.scale(s, s); ctx.drawImage(im, -im.width / 2, -im.height / 2); ctx.restore();
      };
      const extrai = () => {                            /* separa os traços do papel */
        tc.setTransform(1, 0, 0, 1, 0, 0); tc.fillStyle = '#fff'; tc.fillRect(0, 0, N, N); pinta(tc);
        const d = tc.getImageData(0, 0, N, N).data, L = new Float32Array(N * N);
        for (let i = 0; i < N * N; i++) L[i] = d[i * 4] * .3 + d[i * 4 + 1] * .59 + d[i * 4 + 2] * .11;
        const fundo = desfoca(L, 14, 2);               /* o papel, com as suas sombras */
        const k = Number(forca.value), out = ic.createImageData(N, N), o = out.data, R2 = (R_DESENHO * .94) ** 2;
        for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
          const i = y * N + x, q = i * 4;
          if ((x - C) ** 2 + (y - C) ** 2 > R2) continue;
          const b = Math.max(40, fundo[i]);
          let a = ((b - L[i]) / b - .07) * k;            /* quanto mais escuro que o papel, mais tinta */
          a = Math.max(0, Math.min(1, a));
          if (a < .04) continue;
          let r = Math.min(255, d[q] / b * 255), g = Math.min(255, d[q + 1] / b * 255), bl = Math.min(255, d[q + 2] / b * 255);
          const m = (r + g + bl) / 3, sat = Math.max(r, g, bl) - Math.min(r, g, bl);
          if (sat < 38) { r = 59; g = 35; bl = 22; }      /* lápis e caneta preta passam a chocolate */
          else { r = Math.min(255, m + (r - m) * 1.6); g = Math.min(255, m + (g - m) * 1.6); bl = Math.min(255, m + (bl - m) * 1.6); }
          o[q] = r; o[q + 1] = g; o[q + 2] = bl; o[q + 3] = a * 255;
        }
        ic.putImageData(out, 0, 0);
      };
      const desenha = () => {
        ax.fillStyle = '#2b2b2b'; ax.fillRect(0, 0, N, N); pinta(ax);
        ax.save(); ax.fillStyle = 'rgba(0,0,0,.45)'; ax.beginPath(); ax.rect(0, 0, N, N); ax.arc(C, C, R_DESENHO, 0, Math.PI * 2, true); ax.fill('evenodd');
        ax.setLineDash([10, 8]); ax.lineWidth = 4; ax.strokeStyle = '#FFC72C'; ax.beginPath(); ax.arc(C, C, R_DESENHO, 0, Math.PI * 2); ax.stroke(); ax.restore();
        clearTimeout(agPrev); agPrev = setTimeout(() => {
          extrai();
          px2.clearRect(0, 0, 240, 240); px2.fillStyle = '#F3E6CF'; px2.fillRect(0, 0, 240, 240);
          const m = (R_DESENHO + 6) * 2; px2.drawImage(tinta, C - m / 2, C - m / 2, m, m, 0, 0, 240, 240);
        }, 140);
      };
      /* encontra o círculo impresso da folha: o anel escuro mais nítido da foto */
      const detecta = (img) => {
        const M = 320, k = M / Math.max(img.width, img.height);
        const w = Math.round(img.width * k), h = Math.round(img.height * k);
        const c = document.createElement('canvas'); c.width = w; c.height = h;
        const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0, w, h);
        const d = g.getImageData(0, 0, w, h).data, E = new Float32Array(w * h);
        for (let i = 0; i < w * h; i++) E[i] = 1 - (d[i * 4] * .3 + d[i * 4 + 1] * .59 + d[i * 4 + 2] * .11) / 255;
        const at = (x, y) => { x |= 0; y |= 0; return x < 0 || y < 0 || x >= w || y >= h ? 0 : E[y * w + x]; };
        const A = 72, cs = Array.from({ length: A }, (_, i) => Math.cos(i * 2 * Math.PI / A)), sn = Array.from({ length: A }, (_, i) => Math.sin(i * 2 * Math.PI / A));
        const nota = (x, y, r) => { let on = 0, fora = 0, min = 9; for (let i = 0; i < A; i++) { const v = at(x + cs[i] * r, y + sn[i] * r); on += v; if (v < min) min = v; fora += at(x + cs[i] * (r - 3), y + sn[i] * (r - 3)) + at(x + cs[i] * (r + 3), y + sn[i] * (r + 3)); } return (on - fora / 2) / A + min * .5; };
        const m = Math.min(w, h); let best = { s: -1 };
        for (let r = m * .16; r < m * .48; r += 2) for (let y = h * .2; y < h * .8; y += 3) for (let x = w * .2; x < w * .8; x += 3) {
          const sc = nota(x, y, r); if (sc > best.s) best = { s: sc, x, y, r };
        }
        for (let pass = 0; pass < 2; pass++) { const b = best; for (let r = b.r - 2; r <= b.r + 2; r += .5) for (let y = b.y - 3; y <= b.y + 3; y += .5) for (let x = b.x - 3; x <= b.x + 3; x += .5) { const sc = nota(x, y, r); if (sc > best.s) best = { s: sc, x, y, r }; } }
        return best.s > .12 ? { x: best.x / k, y: best.y / k, r: best.r / k } : null;
      };
      const msg = document.getElementById('aj-msg');
      inp.addEventListener('change', (e) => {
        const f = e.target.files && e.target.files[0]; if (!f) return;
        const url = URL.createObjectURL(f); const nova = new Image();
        nova.onload = () => {
          im = nova; ox = oy = 0; zoom.value = 1; rod.value = 0; forca.value = 5;
          const o = detecta(im);
          if (o) { base = R_DESENHO / o.r; ox = -(o.x - im.width / 2) * base; oy = -(o.y - im.height / 2) * base; msg.textContent = 'Encontrámos o círculo da folha. Ajusta só se for preciso.'; }
          else {
            const prop = im.height / im.width;
            if (prop > 1.25 && prop < 1.6) { base = (R_DESENHO * 2) / (im.width * .535); oy = -(0.47 - .5) * im.height * base; }
            else base = (R_DESENHO * 2) / (Math.min(im.width, im.height) * .78);
            msg.textContent = 'Arrasta a foto e usa o zoom até a linha da folha ficar em cima do círculo tracejado.';
          }
          desenha(); dlg.showModal();
        };
        nova.src = url; e.target.value = '';
      });
      [zoom, rod, forca].forEach((el) => el.addEventListener('input', desenha));
      let arr = null; const toques = new Map();
      const pos = (e) => { const r = at.getBoundingClientRect(); return [(e.clientX - r.left) * N / r.width, (e.clientY - r.top) * N / r.height]; };
      at.addEventListener('pointerdown', (e) => { at.setPointerCapture(e.pointerId); toques.set(e.pointerId, pos(e)); arr = { p: pos(e), ox, oy, z: Number(zoom.value), d: null }; if (toques.size === 2) { const [a, b] = [...toques.values()]; arr.d = Math.hypot(a[0] - b[0], a[1] - b[1]); } });
      at.addEventListener('pointermove', (e) => {
        if (!arr || !toques.has(e.pointerId)) return; toques.set(e.pointerId, pos(e));
        if (toques.size === 2 && arr.d) { const [a, b] = [...toques.values()]; zoom.value = Math.max(.3, Math.min(3, arr.z * Math.hypot(a[0] - b[0], a[1] - b[1]) / arr.d)); }
        else { const p = pos(e); ox = arr.ox + p[0] - arr.p[0]; oy = arr.oy + p[1] - arr.p[1]; }
        desenha();
      });
      const solta = (e) => { toques.delete(e.pointerId); if (!toques.size) arr = null; else arr = { p: [...toques.values()][0], ox, oy, z: Number(zoom.value), d: null }; };
      at.addEventListener('pointerup', solta); at.addEventListener('pointercancel', solta);
      at.addEventListener('wheel', (e) => { e.preventDefault(); zoom.value = Math.max(.3, Math.min(3, Number(zoom.value) * (e.deltaY < 0 ? 1.06 : .94))); desenha(); }, { passive: false });
      document.getElementById('aj-cancelar').addEventListener('click', () => dlg.close());
      document.getElementById('aj-usar').addEventListener('click', () => {
        clearTimeout(agPrev); extrai(); guarda();
        cx.save(); recorta(cx); cx.clearRect(0, 0, N, N); cx.drawImage(tinta, 0, 0); cx.restore();
        fx.clearRect(0, 0, N, N);
        titulo.value = ''; const tn = document.getElementById('titulo-n'); if (tn) tn.textContent = '0 / 13'; desenhaTitulo();
        setAcab('cobertura');
        dlg.close(); agenda();
        document.getElementById('editor').scrollIntoView({ behavior: 'smooth' });
      });
      if (/[?&]folha=1/.test(location.search)) {
        const bl = document.getElementById('folha-bloco');
        setTimeout(() => { document.getElementById('editor').scrollIntoView({ behavior: 'smooth' }); bl.classList.add('is-destaque'); }, 600);
      }
    }
  }

  desenhaTitulo(); setAcab('gravado'); render();
  if (document.fonts && document.fonts.load) document.fonts.load('800 80px Manrope').then(() => { desenhaTitulo(); agenda(); }).catch(() => {});
}
