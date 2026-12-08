/* Vieira — animações: progresso, entradas escalonadas, parallax, inclinação, transições */
{
  const calmo = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const doc = document.documentElement;
  if (!calmo && 'IntersectionObserver' in window) {
    doc.classList.add('js-mov');

    /* 1. Barra de progresso */
    const barra = document.createElement('div');
    barra.className = 'progresso'; barra.setAttribute('aria-hidden', 'true'); barra.innerHTML = '<i></i>';
    document.body.prepend(barra);

    /* 2. Entradas: etiquetar blocos e dar índice dentro de cada grupo */
    const grupos = [
      ['.cartao-produto', 'zoom'], ['.marca:not(.marca--inversa)', 'sobe'], ['.receita', 'sobe'], ['.valor', 'zoom'],
      ['.box', 'zoom'], ['.compromisso', 'sobe'], ['.passo', 'sobe'], ['.ferr', 'zoom'], ['.pergunta', 'sobe']
    ];
    for (const [sel, tipo] of grupos) {
      document.querySelectorAll(sel).forEach((el) => { if (!el.classList.contains('revela')) el.classList.add('mov', 'mov--' + tipo); });
    }
    document.querySelectorAll('.marco').forEach((el, i) => el.classList.add('mov', i % 2 ? 'mov--sobe' : 'mov--sobe'));
    const indexa = (lista) => lista.forEach((el, i) => el.style.setProperty('--i', Math.min(i, 6)));
    document.querySelectorAll('.mov, .revela').forEach((el) => {
      if (el.dataset.ordem) return;
      const pai = el.parentElement;
      if (!pai || pai.dataset.indexado) return;
      pai.dataset.indexado = '1';
      indexa([...pai.children].filter((c) => c.classList.contains('mov') || c.classList.contains('revela')));
    });
    /* nos carrosséis nativos só o que está à vista deve animar: índice relativo à largura */
    const obs = new IntersectionObserver((es) => {
      for (const e of es) if (e.isIntersecting) { e.target.classList.add('is-visivel'); obs.unobserve(e.target); }
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.1 });
    document.querySelectorAll('.mov').forEach((el) => obs.observe(el));

    /* 3. Títulos palavra a palavra */
    const parte = (no, ctx) => {
      if (no.nodeType === 3) {
        const frag = document.createDocumentFragment();
        no.textContent.split(/(\s+)/).forEach((t) => {
          if (!t) return;
          if (/^\s+$/.test(t)) { frag.append(t); return; }
          const s = document.createElement('span'); s.className = 'pal'; s.textContent = t; s.style.setProperty('--w', ctx.n++); frag.append(s);
        });
        no.replaceWith(frag);
      } else if (no.nodeType === 1 && !no.classList.contains('palavra-revela') && !no.classList.contains('script')) {
        [...no.childNodes].forEach((c) => parte(c, ctx));
      }
    };
    const obsT = new IntersectionObserver((es) => {
      for (const e of es) if (e.isIntersecting) { e.target.classList.add('is-visivel'); obsT.unobserve(e.target); }
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.2 });
    document.querySelectorAll('.t-h2').forEach((h) => {
      if (h.closest('.hero, .pagina-hero, .lj-hero')) return;
      parte(h, { n: 0 });
      obsT.observe(h);
    });

    /* 4. Parallax suave (só ecrãs com altura útil; leve em telemóvel) */
    const alvosPx = [];
    const px = (sel, f) => document.querySelectorAll(sel).forEach((el) => {
      if (el.closest('.hero')) return;
      el.setAttribute('data-px', ''); alvosPx.push([el, f]);
    });
    px('.bloco-creme .palco img, .box__img', 28);
    px('.marco img', 18);
    px('.marca__nome-fundo', 40);
    px('.receita__foto img', 14);

    /* 5. Ciclo único de scroll (rAF) */
    let agendado = false;
    const frame = () => {
      agendado = false;
      const h = doc.scrollHeight - innerHeight;
      barra.firstChild.style.setProperty('--p', h > 0 ? Math.min(1, scrollY / h).toFixed(4) : 0);
      const vh = innerHeight;
      for (const [el, f] of alvosPx) {
        const r = el.getBoundingClientRect();
        if (r.bottom < -100 || r.top > vh + 100) continue;
        const c = (r.top + r.height / 2 - vh / 2) / vh;      /* -1..1 */
        el.style.setProperty('--py', (-c * f).toFixed(1) + 'px');
      }
    };
    const pede = () => { if (!agendado) { agendado = true; requestAnimationFrame(frame); } };
    addEventListener('scroll', pede, { passive: true });
    addEventListener('resize', pede);
    frame();

    /* 6. Imagens em cortina, números a contar e faixa */
    const obsC = new IntersectionObserver((es) => {
      for (const e of es) if (e.isIntersecting) {
        e.target.classList.add('is-visivel'); obsC.unobserve(e.target);
        (e.target._cortes || []).forEach((i) => i.classList.add('is-visivel'));
        if (e.target.dataset.conta) {
          const alvo = Number(e.target.dataset.conta), ini = performance.now();
          const f = (t) => { const k = Math.min(1, (t - ini) / 1400); e.target.textContent = Math.round(alvo * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(f); };
          requestAnimationFrame(f);
        }
      }
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.15 });
    document.querySelectorAll('.marco img, .arquivo img, .receita__foto img, .edicao img, .advento__palco img, .advento__fisico img').forEach((el) => { el.classList.add('corte'); const alvo = el.parentElement; (alvo._cortes = alvo._cortes || []).push(el); obsC.observe(alvo); });
    document.querySelectorAll('[data-conta]').forEach((el) => { el.textContent = '0'; obsC.observe(el); });
    const banda = document.querySelector('.contacto-banda');
    if (banda && !document.querySelector('.ticker')) {
      const t = document.createElement('div'); t.className = 'ticker'; t.setAttribute('aria-hidden', 'true');
      const frase = ['Neste Natal, a Vieira aproxima', '24 dias', '24 mini bolachas', '24 surpresas'];
      const bloco = frase.map((x) => `<span>${x}</span>`).join('');
      t.innerHTML = `<div class="ticker__faixa">${bloco.repeat(4)}</div>`;
      banda.parentNode.insertBefore(t, banda);
    }

    /* 7. Transição suave entre páginas */
    document.addEventListener('click', (e) => {
      const a = e.target.closest && e.target.closest('a[href]');
      if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
      const u = new URL(a.href, location.href);
      if (u.origin !== location.origin || a.target === '_blank' || a.hasAttribute('download')) return;
      if (u.pathname === location.pathname) return;
      e.preventDefault();
      document.body.classList.add('pg-sai');
      setTimeout(() => { location.href = a.href; }, 200);
    });
    addEventListener('pageshow', (e) => { if (e.persisted) document.body.classList.remove('pg-sai'); });
  }
}
