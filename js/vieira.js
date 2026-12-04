/* Vieira — comportamento partilhado por todas as páginas */
{
  const doc = document.documentElement;
  doc.classList.remove('no-js');

  /* Cabeçalho: transparente sobre o hero vermelho, sólido ao rolar */
  const cab = document.querySelector('.cabecalho');
  const hero = document.querySelector('[data-hero-vermelho]');
  const atualizaCab = () => {
    if (!cab || !hero) return;
    const limite = hero.getBoundingClientRect().bottom - cab.offsetHeight - 24;
    cab.classList.toggle('is-sobre-vermelho', limite > 0 && window.scrollY < 40);
  };
  atualizaCab();
  window.addEventListener('scroll', atualizaCab, { passive: true });
  window.addEventListener('resize', atualizaCab);


  /* Seta que ajuda a deslizar o menu (telemóvel) */
  if (cab) {
    const nav = cab.querySelector('.cabecalho__nav');
    if (nav) {
      const ajuda = document.createElement('button');
      ajuda.type = 'button'; ajuda.className = 'menu-seta';
      ajuda.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>';
      nav.after(ajuda);
      const estadoMenu = () => {
        const max = nav.scrollWidth - nav.clientWidth;
        ajuda.hidden = max < 4;
        const fim = nav.scrollLeft >= max - 4;
        ajuda.classList.toggle('is-fim', fim);
        ajuda.setAttribute('aria-label', fim ? 'Voltar ao início do menu' : 'Ver mais páginas do menu');
        if (nav.scrollLeft > 10) ajuda.classList.remove('is-chama');
      };
      nav.addEventListener('scroll', estadoMenu, { passive: true });
      window.addEventListener('resize', estadoMenu);
      ajuda.addEventListener('click', () => {
        const max = nav.scrollWidth - nav.clientWidth;
        nav.scrollTo({ left: nav.scrollLeft >= max - 4 ? 0 : Math.min(max, nav.scrollLeft + nav.clientWidth * .7), behavior: 'smooth' });
      });
      const atual = nav.querySelector('[aria-current="page"]');
      if (atual && nav.scrollWidth > nav.clientWidth) nav.scrollLeft = Math.max(0, atual.offsetLeft - nav.offsetLeft - 8);
      estadoMenu();
      /* a seta dá um toquezinho até o menu ser deslizado pela primeira vez */
      let ja = false;
      try { ja = localStorage.getItem('menu-deslizado') === '1'; } catch (e) {}
      if (!ja) {
        ajuda.classList.add('is-chama');
        nav.addEventListener('scroll', () => { try { localStorage.setItem('menu-deslizado', '1'); } catch (e) {} }, { once: true, passive: true });
      }
    }
  }

  /* Menu em ecrã inteiro */
  const menu = document.querySelector('.menu-movel');
  const abrir = document.querySelector('[data-abrir-menu]');
  const fechar = document.querySelector('[data-fechar-menu]');
  const setMenu = (aberto) => {
    if (!menu) return;
    menu.classList.toggle('is-aberto', aberto);
    menu.setAttribute('aria-hidden', String(!aberto));
    if (abrir) abrir.setAttribute('aria-expanded', String(aberto));
    document.body.style.overflow = aberto ? 'hidden' : '';
    if (aberto && fechar) fechar.focus();
    if (!aberto && abrir) abrir.focus();
  };
  if (abrir) abrir.addEventListener('click', () => setMenu(true));
  if (fechar) fechar.addEventListener('click', () => setMenu(false));
  if (menu) menu.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });

  /* Carrosséis: deslizamento nativo + setas + teclado */
  for (const bloco of document.querySelectorAll('[data-carrossel]')) {
    const pista = bloco.querySelector('[data-pista]');
    const ant = bloco.querySelector('[data-anterior]');
    const seg = bloco.querySelector('[data-seguinte]');
    if (!pista) continue;
    const passo = () => {
      const item = pista.firstElementChild;
      if (!item) return pista.clientWidth;
      const gap = parseFloat(getComputedStyle(pista).columnGap) || 0;
      return item.getBoundingClientRect().width + gap;
    };
    const move = (dir) => pista.scrollBy({ left: dir * passo(), behavior: 'smooth' });
    const estado = () => {
      if (ant) ant.disabled = pista.scrollLeft < 4;
      if (seg) seg.disabled = pista.scrollLeft + pista.clientWidth > pista.scrollWidth - 4;
    };
    if (ant) ant.addEventListener('click', () => move(-1));
    if (seg) seg.addEventListener('click', () => move(1));
    pista.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') { e.preventDefault(); move(1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); move(-1); }
    });
    pista.addEventListener('scroll', estado, { passive: true });
    window.addEventListener('resize', estado);
    estado();
  }

  /* Entrada suave dos blocos */
  const revelaveis = document.querySelectorAll('.revela');
  if ('IntersectionObserver' in window) {
    const observadorRevela = new IntersectionObserver((entradas) => {
      for (const e of entradas) {
        if (e.isIntersecting) { e.target.classList.add('is-visivel'); observadorRevela.unobserve(e.target); }
      }
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.08 });
    revelaveis.forEach((el) => observadorRevela.observe(el));
  } else {
    revelaveis.forEach((el) => el.classList.add('is-visivel'));
  }


  /* Neve, como num globo de neve: um redemoinho ao entrar, depois cai devagar.
     Mexer o rato (ou tocar) sobre o bloco volta a agitar o globo. */
  const calmo = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  for (const palcoNeve of document.querySelectorAll('[data-neve]')) {
    const tela = document.createElement('canvas');
    tela.className = 'neve-tela';
    tela.setAttribute('aria-hidden', 'true');
    palcoNeve.prepend(tela);
    const ctx = tela.getContext('2d');
    if (!ctx) continue;
    let W = 0, H = 0, dpr = 1, flocos = [], visivel = true, agitar = 1, vento = 0, ultimoX = null, t0 = performance.now();
    const novoFloco = (emCima) => {
      const z = Math.random();                         /* 0 = longe, 1 = perto */
      return {
        x: Math.random() * W, y: emCima ? -10 - Math.random() * H * .3 : Math.random() * H,
        z, r: .7 + z * z * 3.4, a: .35 + z * .55,
        vy: .25 + z * .9, fase: Math.random() * Math.PI * 2, osc: .3 + Math.random() * .7,
        sx: 0, sy: 0
      };
    };
    const dimensiona = () => {
      const r = palcoNeve.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = r.width; H = r.height;
      tela.width = Math.round(W * dpr); tela.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const alvo = Math.min(260, Math.max(90, Math.round(W * H / 5200)));
      while (flocos.length < alvo) flocos.push(novoFloco(false));
      flocos.length = alvo;
    };
    const redemoinho = () => {                          /* dá a cada floco um impulso em espiral */
      const cx = W * .5, cy = H * .55;
      for (const f of flocos) {
        const dx = f.x - cx, dy = f.y - cy, d = Math.hypot(dx, dy) || 1;
        const forca = (2.4 + Math.random() * 3.2) * (.5 + f.z);
        f.sx = (-dy / d) * forca + (Math.random() - .5) * 1.5;
        f.sy = (dx / d) * forca - 1.6 - Math.random() * 2.2;
      }
      agitar = 1;
    };
    const desenha = () => {
      ctx.clearRect(0, 0, W, H);
      for (const f of flocos) {
        if (f.r > 2.6) {                                /* flocos perto: desfocados, como no vídeo */
          const g = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r * 1.8);
          g.addColorStop(0, `rgba(255,255,255,${f.a * .75})`);
          g.addColorStop(1, 'rgba(255,255,255,0)');
          ctx.fillStyle = g;
          ctx.beginPath(); ctx.arc(f.x, f.y, f.r * 1.8, 0, Math.PI * 2); ctx.fill();
        } else {
          ctx.fillStyle = `rgba(255,255,255,${f.a})`;
          ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2); ctx.fill();
        }
      }
    };
    const passo = (agora) => {
      const t = (agora - t0) / 1000;
      vento *= .96; agitar *= .985;
      for (const f of flocos) {
        f.sx *= .975; f.sy *= .975;
        f.x += f.sx + Math.sin(t * f.osc + f.fase) * (.25 + f.z * .35) + vento * (.4 + f.z);
        f.y += f.sy + f.vy;
        if (f.y > H + 12) { Object.assign(f, novoFloco(true)); }
        if (f.x > W + 12) f.x = -10; else if (f.x < -12) f.x = W + 10;
        if (f.y < -40 && f.sy < 0) f.sy *= -.3;
      }
      desenha();
      if (visivel && !document.hidden) requestAnimationFrame(passo); else rodando = false;
    };
    let rodando = false;
    const arranca = () => { if (!rodando && !calmo) { rodando = true; requestAnimationFrame(passo); } };
    const observadorTamanho = new ResizeObserver(() => { dimensiona(); if (calmo) desenha(); });
    observadorTamanho.observe(palcoNeve);
    dimensiona();
    if (calmo) { desenha(); continue; }
    redemoinho();
    if ('IntersectionObserver' in window) {
      const observadorNeve = new IntersectionObserver((es) => { visivel = es[0].isIntersecting; if (visivel) arranca(); });
      observadorNeve.observe(palcoNeve);
    }
    document.addEventListener('visibilitychange', () => { if (!document.hidden) arranca(); });
    palcoNeve.addEventListener('pointermove', (e) => {
      if (ultimoX !== null) vento = Math.max(-4, Math.min(4, vento + (e.clientX - ultimoX) * .02));
      ultimoX = e.clientX;
    });
    palcoNeve.addEventListener('pointerleave', () => { ultimoX = null; });
    palcoNeve.addEventListener('click', (e) => { if (!e.target.closest('a,button')) redemoinho(); });
    arranca();
  }


  /* Nota de projeto académico, discreta, só no rodapé */
  {
    const base = document.querySelector('.rodape__base');
    if (base) {
      const nota = document.createElement('p');
      nota.className = 'rodape__aviso';
      nota.textContent = 'Projeto académico · não é o site oficial da Vieira de Castro (vieiradecastro.pt).';
      base.before(nota);
    }
  }

  /* Assistente Maria: carrega-se em todas as páginas */
  {
    const css = document.createElement('link');
    css.rel = 'stylesheet'; css.href = 'css/maria.css';
    document.head.appendChild(css);
    const dados = document.createElement('script');
    dados.src = 'js/maria-dados.js';
    dados.onload = () => { const s = document.createElement('script'); s.src = 'js/maria.js'; document.body.appendChild(s); };
    document.body.appendChild(dados);
  }

  /* Ano no rodapé */
  for (const el of document.querySelectorAll('[data-ano]')) el.textContent = String(new Date().getFullYear());
}
