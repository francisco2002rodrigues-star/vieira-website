/* Vieira — «O mergulho perfeito»: carrega sem largar para molhar a Maria no leite */
{
  const raiz = document.getElementById('mergulho');
  if (raiz) {
    const cena = raiz.querySelector('.mg-cena');
    const bot = raiz.querySelector('.mg-botao');
    const agulha = raiz.querySelector('.mg-agulha');
    const res = raiz.querySelector('.mg-resultado');
    const recorde = raiz.querySelector('[data-recorde]');
    const zonas = raiz.querySelectorAll('.mg-escala li');
    const MAX = 5000, FUNDO = 4500; /* ms «efetivos»: a partir do FUNDO a Maria afunda */
    const LARG = [1500, 1050, 750, 560, 420, 330, 260]; /* largura da zona perfeita por nível */
    const nivelEl = raiz.querySelector('[data-nivel]');
    const spans = raiz.querySelectorAll('.mg-medidor span');
    let LIM = [900, 2600, FUNDO], nivel = 1, vel = 1, onda = 0, cegas = false;
    const prepara = () => {
      const w = LARG[Math.min(nivel - 1, LARG.length - 1)];
      const a = nivel === 1 ? 900 : Math.round(450 + Math.random() * (FUNDO - 300 - w - 450));
      LIM = [a, a + w, FUNDO];
      vel = 1 + Math.min(nivel - 1, 6) * .11;            /* a Maria afunda cada vez mais depressa */
      onda = nivel >= 3 ? 140 + nivel * 25 : 0;            /* e o leite deixa de ser constante */
      cegas = nivel >= 5;
      const fl = [LIM[0], LIM[1] - LIM[0], FUNDO - LIM[1], MAX - FUNDO];
      spans.forEach((el, i) => { el.style.flex = fl[i]; });
      zonas.forEach((el, i) => { el.style.flex = fl[i]; });
      nivelEl.textContent = nivel;
      raiz.classList.toggle('mg-cegas', false);
    };
    const efetivo = (ms) => ms * vel + (onda ? onda * Math.sin(ms / 260) : 0);
    const FRASES = [
      ['Isso foi um batismo, não um mergulho. Mais tempo!', 'A Maria nem sentiu o leite. Coragem!', 'Estaladiça demais. Molha sem medo.'],
      ['Perfeita! Macia por fora, inteira por dentro. 🥛', 'No ponto! A avó ficava orgulhosa.', 'Mergulho de campeã. Nham!'],
      ['Molenga… ainda se aguenta, mas por um fio.', 'Quase! Mais um segundo e era sopa.', 'Está a pedir colher. Larga mais cedo!'],
      ['Afundou! Agora é com colher. 🥄', 'Plop! A Maria foi ao fundo. Há mais no pacote.', 'Splash! O leite ganhou esta ronda.'],
    ];
    const sorte = (l) => l[Math.floor(Math.random() * l.length)];
    let estado = 'pronto', t0 = 0, raf = 0, melhor = 1;
    try { melhor = +localStorage.getItem('vieira-mergulho-nivel') || 1; } catch (e) {}
    recorde.textContent = melhor;
    prepara();

    const zona = (ms) => (ms < LIM[0] ? 0 : ms < LIM[1] ? 1 : ms < LIM[2] ? 2 : 3);
    const marca = (z) => zonas.forEach((li, i) => li.classList.toggle('ativa', i === z));
    const gotas = () => {
      for (let i = 0; i < 7; i++) {
        const g = document.createElement('i');
        g.className = 'mg-gota';
        g.style.cssText = `--dx:${(Math.random() - .5) * 120}px;--dy:${-30 - Math.random() * 60}px;--s:${5 + Math.random() * 7}px;animation-delay:${Math.random() * 60}ms`;
        cena.appendChild(g);
        setTimeout(() => g.remove(), 900);
      }
    };
    const passo = () => {
      const ms = efetivo(performance.now() - t0);
      const p = Math.min(1, ms / MAX);
      if (cegas && ms > LIM[0] * .55) raiz.classList.add('mg-cegas');
      agulha.style.left = (p * 100) + '%';
      cena.style.setProperty('--m', Math.min(1, ms / LIM[2]).toFixed(3));
      marca(zona(ms));
      if (ms >= LIM[2]) { acaba(true); return; }
      raf = requestAnimationFrame(passo);
    };
    const comeca = () => {
      if (estado !== 'pronto') return;
      estado = 'molhar'; t0 = performance.now();
      cena.classList.remove('trincada', 'partida', 'nova');
      cena.classList.add('molha');
      res.textContent = 'A molhar… larga no ponto certo!';
      bot.textContent = 'Larga para tirar';
      setTimeout(gotas, 260);
      raf = requestAnimationFrame(passo);
    };
    const acaba = (afundou) => {
      if (estado !== 'molhar') return;
      cancelAnimationFrame(raf);
      const ms = efetivo(performance.now() - t0), z = afundou ? 3 : zona(ms);
      raiz.classList.remove('mg-cegas');
      agulha.style.left = (Math.min(1, ms / MAX) * 100) + '%';
      estado = 'fim';
      marca(z);
      if (z === 3) { cena.classList.add('partida'); gotas(); setTimeout(() => cena.classList.remove('molha'), 140); }
      else cena.classList.remove('molha');
      if (z === 1) {
        cena.classList.add('trincada');
        nivel++; if (nivel > melhor) { melhor = nivel; recorde.textContent = melhor; try { localStorage.setItem('vieira-mergulho-nivel', melhor); } catch (e) {} }
        if (window.migalhas) { const r = cena.getBoundingClientRect(); window.migalhas(r.left + r.width * .62, r.top + r.height * .12, 12); }
      }
      const caiu = z !== 1 && nivel > 1;
      if (z !== 1) nivel = 1;
      nivelEl.textContent = nivel;
      res.textContent = sorte(FRASES[z]) + (z === 1 ? ` Sobes para o nível ${nivel}${nivel === 5 ? ': agora é às cegas!' : '.'}` : caiu ? ' De volta ao nível 1.' : '');
      raiz.classList.toggle('mg-ganhou', z === 1);
      bot.textContent = z === 1 ? `Nível ${nivel}` : z === 3 ? 'Nova bolacha' : 'Outra vez';
      setTimeout(() => { estado = 'reset'; }, 350);
    };
    const reinicia = () => {
      prepara();
      cena.classList.remove('molha', 'partida', 'trincada');
      cena.classList.add('nova');
      cena.style.setProperty('--m', 0);
      agulha.style.left = '0%';
      marca(-1);
      raiz.classList.remove('mg-ganhou');
      bot.textContent = 'Carrega sem largar';
      estado = 'pronto';
    };

    let carregado = false;
    const prime = () => {
      carregado = true;
      if (estado === 'reset') { reinicia(); setTimeout(() => { if (carregado) comeca(); }, 450); }
      else comeca();
    };
    const solta = () => { carregado = false; acaba(false); };
    bot.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      try { bot.setPointerCapture(e.pointerId); } catch (er) {}
      prime();
    });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((ev) => bot.addEventListener(ev, solta));
    bot.addEventListener('keydown', (e) => {
      if (e.key !== ' ' && e.key !== 'Enter') return;
      e.preventDefault();
      if (e.repeat) return;
      prime();
    });
    bot.addEventListener('keyup', (e) => { if (e.key === ' ' || e.key === 'Enter') solta(); });
    bot.addEventListener('contextmenu', (e) => e.preventDefault());
  }
}
