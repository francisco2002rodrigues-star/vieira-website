/* Vieira — «Damas do lanche»: Bolacha Maria contra leite Mimosa */
{
  const raiz = document.getElementById('damas');
  if (raiz) {
    const tab = raiz.querySelector('.dm-tab');
    const estado = raiz.querySelector('.dm-estado');
    const contaM = raiz.querySelector('[data-dm="m"]');
    const contaL = raiz.querySelector('[data-dm="l"]');
    const MARIA = 1, LEITE = -1;
    const GARRAFA = '<svg viewBox="0 0 60 60" aria-hidden="true"><ellipse cx="30" cy="54" rx="15" ry="3.5" fill="rgba(0,0,0,.18)"/><path d="M24 6h12v5c0 3 6 6 6 13v25c0 3-2 5-5 5H23c-3 0-5-2-5-5V24c0-7 6-10 6-13z" fill="#fff" stroke="#C9D6EA" stroke-width="1.2"/><rect x="23" y="2.5" width="14" height="6" rx="1.6" fill="#1F4FA0"/><path d="M22 18v12M22 46v4" stroke="#E6EEF8" stroke-width="2.5" stroke-linecap="round"/><path d="M18 32h24v12H18z" fill="#1F4FA0"/><path d="M18 32c6 3 18 3 24 0" fill="none" stroke="#6AB43E" stroke-width="2.4"/><text x="30" y="41.5" text-anchor="middle" font-family="Manrope,sans-serif" font-weight="800" font-size="6.4" letter-spacing="-.2" fill="#fff">Mimosa</text></svg>';
    let b, sel = null, vez = MARIA, modo = 'pc', fim = false, ocupado = false, ids, prox = 1;
    const pecas = new Map();

    const lado = (v) => Math.sign(v);
    const rc = (i) => [i >> 3, i & 7];
    const ix = (r, c) => (r < 0 || r > 7 || c < 0 || c > 7) ? -1 : r * 8 + c;
    const dirs = (v) => Math.abs(v) === 2 ? [[-1, -1], [-1, 1], [1, -1], [1, 1]] : (v > 0 ? [[-1, -1], [-1, 1]] : [[1, -1], [1, 1]]);

    const novo = () => {
      b = Array(64).fill(0); ids = Array(64).fill(0);
      for (let i = 0; i < 64; i++) { const [r, c] = rc(i); if ((r + c) % 2 === 1) { if (r < 3) b[i] = LEITE; if (r > 4) b[i] = MARIA; if (b[i]) ids[i] = prox++; } }
      sel = null; vez = MARIA; fim = false; ocupado = false;
      pecas.forEach((el) => el.remove()); pecas.clear();
      desenha(); fala();
    };

    /* Saltos (capturas) a partir de p, em sequência */
    const saltos = (bd, p, v, caminho, caps, out) => {
      let algum = false;
      const [r, c] = rc(p);
      for (const [dr, dc] of dirs(v)) {
        const m = ix(r + dr, c + dc), d = ix(r + 2 * dr, c + 2 * dc);
        if (m < 0 || d < 0) continue;
        if (bd[m] && lado(bd[m]) === -lado(v) && !caps.includes(m) && bd[d] === 0) {
          algum = true;
          const nb = bd.slice(); nb[d] = v; nb[p] = 0;
          const coroa = Math.abs(v) === 1 && ((v > 0 && (d >> 3) === 0) || (v < 0 && (d >> 3) === 7));
          if (coroa) out.push({ de: caminho[0], caminho: [...caminho, d], caps: [...caps, m] });
          else saltos(nb, d, v, [...caminho, d], [...caps, m], out);
        }
      }
      if (!algum && caps.length) out.push({ de: caminho[0], caminho, caps });
    };
    const jogadas = (bd, s) => {
      const caps = [], simples = [];
      for (let i = 0; i < 64; i++) {
        if (!bd[i] || lado(bd[i]) !== s) continue;
        saltos(bd, i, bd[i], [i], [], caps);
        const [r, c] = rc(i);
        for (const [dr, dc] of dirs(bd[i])) { const d = ix(r + dr, c + dc); if (d >= 0 && bd[d] === 0) simples.push({ de: i, caminho: [i, d], caps: [] }); }
      }
      return caps.length ? caps : simples;
    };
    const aplica = (bd, j) => {
      const nb = bd.slice(), v = nb[j.de], d = j.caminho[j.caminho.length - 1];
      nb[j.de] = 0; j.caps.forEach((k) => { nb[k] = 0; });
      nb[d] = v;
      if (v === MARIA && (d >> 3) === 0) nb[d] = 2;
      if (v === LEITE && (d >> 3) === 7) nb[d] = -2;
      return nb;
    };
    const material = (bd) => bd.reduce((a, v) => a + (v === 0 ? 0 : Math.sign(v) * (Math.abs(v) === 2 ? 3 : 1)), 0);

    /* Computador (leite): olha uma jogada à frente */
    const escolhe = () => {
      const js = jogadas(b, LEITE);
      let melhor = null, nota = Infinity;
      for (const j of js) {
        const nb = aplica(b, j);
        const resp = jogadas(nb, MARIA);
        let pior = -Infinity;
        for (const r of resp.length ? resp : [null]) { const v = r ? material(aplica(nb, r)) : material(nb) - 50; if (v > pior) pior = v; }
        const n = pior + Math.random() * 0.6 - (j.caminho[j.caminho.length - 1] >> 3) * 0.02;
        if (n < nota) { nota = n; melhor = j; }
      }
      return melhor;
    };

    const pos = (el, i) => { const [r, c] = rc(i); el.style.setProperty('--r', r); el.style.setProperty('--c', c); };
    const desenha = () => {
      if (!tab.children.length) {
        tab.innerHTML = Array.from({ length: 64 }, (_, i) => { const [r, c] = rc(i); return (r + c) % 2 ? `<button type="button" class="dm-casa dm-casa--az" data-i="${i}" aria-label="Casa ${'ABCDEFGH'[c]}${8 - r}"></button>` : '<span class="dm-casa"></span>'; }).join('');
      }
      const vivos = new Set();
      for (let i = 0; i < 64; i++) {
        if (!b[i]) continue;
        const id = ids[i]; vivos.add(id);
        let el = pecas.get(id);
        if (!el) { el = document.createElement('span'); el.className = 'dm-peca'; tab.appendChild(el); pecas.set(id, el); }
        el.className = 'dm-peca ' + (b[i] > 0 ? 'dm-peca--m' : 'dm-peca--l') + (Math.abs(b[i]) === 2 ? ' dm-dama' : '');
        if (!el.innerHTML) el.innerHTML = b[i] > 0 ? '<img src="img/bolacha-maria.webp" alt="" draggable="false">' : '<span class="dm-pe"><img src="img/mimosa-leite.webp" alt="" draggable="false"></span>';
        pos(el, i);
      }
      pecas.forEach((el, id) => { if (!vivos.has(id)) { el.classList.add('dm-sai'); setTimeout(() => el.remove(), 380); pecas.delete(id); } });
      const js = fim ? [] : jogadas(b, vez);
      tab.querySelectorAll('.dm-casa--az').forEach((cs) => {
        const i = +cs.dataset.i;
        cs.classList.toggle('dm-sel', sel === i);
        cs.classList.toggle('dm-pode', !fim && !ocupado && sel === null && js.some((j) => j.de === i) && (modo === '2j' || vez === MARIA));
        cs.classList.toggle('dm-alvo', sel !== null && js.some((j) => j.de === sel && j.caminho[j.caminho.length - 1] === i));
      });
      const n = (s) => b.filter((v) => lado(v) === s).length;
      contaM.textContent = n(MARIA); contaL.textContent = n(LEITE);
      const g = (sel2, k, html) => { const el = raiz.querySelector(sel2); if (el && el.children.length !== k) el.innerHTML = Array.from({ length: k }, () => html).join(''); };
      g('[data-g="l"]', 12 - n(MARIA), '<img src="img/bolacha-maria.webp" alt="">');
      g('[data-g="m"]', 12 - n(LEITE), '<img src="img/mimosa-leite.webp" alt="">');
    };
    const fala = (t) => {
      if (t) { estado.textContent = t; return; }
      const quem = vez === MARIA ? 'Bolacha Maria' : 'Leite Mimosa';
      const obrig = jogadas(b, vez).some((j) => j.caps.length) ? ' Tens de comer! Nham.' : '';
      const sorte = (l) => l[Math.floor(Math.random() * l.length)];
      estado.textContent = modo === 'pc'
        ? (vez === MARIA ? sorte(['É a tua vez, bolacha!', 'Vai, Maria! A tua vez.', 'Molha a coragem e joga.']) + obrig : sorte(['O leite está a pensar… 🥛', 'O leite está a fazer espuma de tanto pensar…', 'Hmm… o leite não tem pressa.']))
        : `Vez de: ${quem}.${obrig}`;
    };

    const joga = (j) => {
      ocupado = true;
      const id = ids[j.de], el = pecas.get(id);
      const passos = j.caminho.slice(1);
      let k = 0;
      const passo = () => {
        if (k < passos.length) { pos(el, passos[k]); k++; setTimeout(passo, 260); return; }
        const nb = aplica(b, j), d = j.caminho[j.caminho.length - 1];
        ids[d] = id; ids[j.de] = 0; j.caps.forEach((c) => { ids[c] = 0; });
        if (Math.abs(b[j.de]) === 1 && Math.abs(nb[d]) === 2) { el.classList.add('dm-coroa-anim'); }
        if (j.caps.length) {
          const bolha = document.createElement('span');
          bolha.className = 'dm-nham' + (b[j.de] < 0 ? ' dm-nham--l' : '');
          const frases = b[j.de] > 0 ? ['Nham!', 'Crunch!', 'Molhado e comido!'] : ['Glup!', 'Splash!', 'Ups, foi-se a bolacha!'];
          bolha.textContent = (j.caps.length > 1 ? `${j.caps.length}× ` : '') + frases[Math.floor(Math.random() * frases.length)];
          raiz.querySelector('.dm-mesa').appendChild(bolha); setTimeout(() => bolha.remove(), 1150);
        }
        b = nb; sel = null; vez = -vez; ocupado = false;
        const resto = jogadas(b, vez);
        if (!resto.length) {
          fim = true; desenha();
          const ganhou = -vez;
          fala(modo === 'pc' ? (ganhou === MARIA ? 'Ganhaste! A Bolacha Maria ficou com o lanche todo. 🍪' : 'O leite ganhou desta vez… Desforra?') : (ganhou === MARIA ? 'A Bolacha Maria ganhou!' : 'O leite Mimosa ganhou!'));
          raiz.classList.add('dm-fim');
          return;
        }
        desenha(); fala();
        if (modo === 'pc' && vez === LEITE) setTimeout(() => { const e = escolhe(); if (e) joga(e); }, 550);
      };
      passo();
    };

    tab.addEventListener('click', (e) => {
      const cs = e.target.closest('.dm-casa--az'); if (!cs || fim || ocupado) return;
      if (modo === 'pc' && vez !== MARIA) return;
      const i = +cs.dataset.i, js = jogadas(b, vez);
      if (sel !== null) {
        const j = js.find((x) => x.de === sel && x.caminho[x.caminho.length - 1] === i);
        if (j) { joga(j); return; }
      }
      sel = js.some((x) => x.de === i) ? i : null;
      desenha();
    });
    raiz.querySelector('[data-novo]').addEventListener('click', () => { raiz.classList.remove('dm-fim'); novo(); });
    raiz.querySelectorAll('[data-modo]').forEach((bt) => bt.addEventListener('click', () => {
      modo = bt.dataset.modo;
      raiz.querySelectorAll('[data-modo]').forEach((x) => x.setAttribute('aria-pressed', x === bt));
      raiz.classList.remove('dm-fim'); novo();
    }));
    novo();
  }
}
