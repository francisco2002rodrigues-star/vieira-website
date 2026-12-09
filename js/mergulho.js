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
    const MAX = 5000, LIM = [900, 2600, 4500]; /* ms: estaladiça | no ponto | molenga | afunda */
    const FRASES = [
      ['Isso foi um batismo, não um mergulho. Mais tempo!', 'A Maria nem sentiu o leite. Coragem!', 'Estaladiça demais. Molha sem medo.'],
      ['Perfeita! Macia por fora, inteira por dentro. 🥛', 'No ponto! A avó ficava orgulhosa.', 'Mergulho de campeã. Nham!'],
      ['Molenga… ainda se aguenta, mas por um fio.', 'Quase! Mais um segundo e era sopa.', 'Está a pedir colher. Larga mais cedo!'],
      ['Afundou! Agora é com colher. 🥄', 'Plop! A Maria foi ao fundo. Há mais no pacote.', 'Splash! O leite ganhou esta ronda.'],
    ];
    const sorte = (l) => l[Math.floor(Math.random() * l.length)];
    let estado = 'pronto', t0 = 0, raf = 0, perfeitos = 0;
    try { perfeitos = +localStorage.getItem('vieira-mergulhos') || 0; } catch (e) {}
    recorde.textContent = perfeitos;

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
      const ms = performance.now() - t0;
      const p = Math.min(1, ms / MAX);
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
      const ms = performance.now() - t0, z = afundou ? 3 : zona(ms);
      estado = 'fim';
      marca(z);
      if (z === 3) { cena.classList.add('partida'); gotas(); setTimeout(() => cena.classList.remove('molha'), 140); }
      else cena.classList.remove('molha');
      if (z === 1) {
        cena.classList.add('trincada');
        perfeitos++; recorde.textContent = perfeitos;
        try { localStorage.setItem('vieira-mergulhos', perfeitos); } catch (e) {}
        if (window.migalhas) { const r = cena.getBoundingClientRect(); window.migalhas(r.left + r.width * .62, r.top + r.height * .12, 12); }
      }
      res.textContent = sorte(FRASES[z]);
      raiz.classList.toggle('mg-ganhou', z === 1);
      bot.textContent = z === 3 ? 'Nova bolacha' : 'Outra vez';
      setTimeout(() => { estado = 'reset'; }, 350);
    };
    const reinicia = () => {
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
