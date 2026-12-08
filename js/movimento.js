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
      if (h.closest('.hero, .pagina-hero')) return;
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

    /* 6. Inclinação 3D com rato */
    if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
      document.querySelectorAll('.cartao-produto, .marca:not(.marca--inversa), .receita, .box, .valor').forEach((el) => {
        el.classList.add('inclina');
        el.addEventListener('pointermove', (e) => {
          const r = el.getBoundingClientRect();
          const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
          el.style.setProperty('--ry', (x * 8).toFixed(2) + 'deg');
          el.style.setProperty('--rx', (-y * 8).toFixed(2) + 'deg');
          el.classList.add('is-inclinado');
        });
        el.addEventListener('pointerleave', () => el.classList.remove('is-inclinado'));
      });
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
