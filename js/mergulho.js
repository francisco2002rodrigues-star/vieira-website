/* Vieira — «O mergulho perfeito»: carrega sem largar (no botão ou no copo) e tira a Maria no ponto certo.
   Níveis: a zona verde encolhe, foge pela barra, o leite dá solavancos e, a partir do nível 4, é às cegas.
   Três bolachas de vida, pontos por precisão e combo. */
{
  const raiz = document.getElementById('mergulho');
  if (raiz) {
    const $ = (s) => raiz.querySelector(s);
    const cena = $('.mg-cena'), bot = $('.mg-botao'), agulha = $('.mg-agulha'), res = $('.mg-resultado');
    const recorde = $('[data-recorde]'), nivelEl = $('[data-nivel]'), pontosEl = $('[data-pontos]'), vidasEl = $('[data-vidas]');
    const zonas = raiz.querySelectorAll('.mg-escala li'), spans = raiz.querySelectorAll('.mg-medidor span');
    const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const MAX = 5000, FUNDO = 4500;
    const LARG = [900, 640, 480, 370, 290, 230, 190, 160, 140];
    const FRASES = [
      ['Isso foi um batismo, não um mergulho.', 'A Maria nem sentiu o leite.', 'Estaladiça demais. Coragem!'],
      ['Perfeita! Macia por fora, inteira por dentro. 🥛', 'No ponto! A avó ficava orgulhosa.', 'Mergulho de campeã. Nham!'],
      ['Molenga… está a pedir colher.', 'Quase! Mais um segundo e era sopa.', 'Larga mais cedo!'],
      ['Afundou! Agora é com colher. 🥄', 'Plop! A Maria foi ao fundo.', 'Splash! O leite ganhou esta ronda.'],
    ];
    const sorte = (l) => l[Math.floor(Math.random() * l.length)];
    const vibra = (p) => { try { navigator.vibrate && navigator.vibrate(p); } catch (e) {} };

    let estado = 'pronto', t0 = 0, raf = 0, nivel = 1, vidas = 3, pontos = 0, combo = 0, melhor = 0;
    let base = 900, w = 900, foge = 0, fase = 0, vel = 1, onda = 0, cegas = false, LIM = [900, 1800, FUNDO];
    /* o copo foge: a bolacha segue o dedo e só molha quando está por cima do copo */
    let cx = 0, alvo = 0, bx = 0, proxSalto = 0, corre = 0, tol = 14, acc = 0, ultimo = 0, fora = 0, mente = false;
    const poe = () => { cena.style.setProperty('--cx', cx.toFixed(2) + '%'); cena.style.setProperty('--bx', bx.toFixed(2) + '%'); };
    const segue = (e) => {
      if (estado !== 'molhar') return;
      const r = cena.getBoundingClientRect();
      bx = Math.max(-30, Math.min(30, ((e.clientX - r.left) / r.width - .5) * 100));
    };
    try { melhor = +localStorage.getItem('vieira-mergulho-pontos') || 0; } catch (e) {}

    const placar = () => {
      nivelEl.textContent = nivel; pontosEl.textContent = pontos; recorde.textContent = melhor;
      vidasEl.innerHTML = [0, 1, 2].map((i) => `<i class="mg-vida${i < vidas ? '' : ' perdida'}"></i>`).join('');
    };
    const desenhaZona = () => {
      const fl = [LIM[0], LIM[1] - LIM[0], FUNDO - LIM[1], MAX - FUNDO];
      spans.forEach((el, i) => { el.style.flex = fl[i]; });
      zonas.forEach((el, i) => { el.style.flex = fl[i]; });
    };
    const zonaEm = (t) => {                     /* a zona verde pode fugir enquanto molhas */
      const a = foge ? base + foge * Math.sin(t / 420 + fase) : base;
      const c = Math.max(350, Math.min(FUNDO - 250 - w, a));
      return [c, c + w, FUNDO];
    };
    const prepara = () => {
      const k = Math.min(nivel, LARG.length) - 1;
      w = LARG[k];
      foge = nivel >= 2 ? Math.min(900, 300 + nivel * 90) : 0;
      base = Math.round(700 + Math.random() * (FUNDO - 1200 - w));
      fase = Math.random() * 6.28;
      vel = 1.05 + Math.min(nivel - 1, 8) * .14;
      onda = nivel >= 2 ? 160 + nivel * 35 : 0;
      cegas = nivel >= 4;
      corre = nivel >= 2 ? Math.min(.11, .035 + nivel * .012) : 0;   /* rapidez do copo */
      tol = Math.max(8, 15 - nivel);                               /* folga para acertar no copo */
      mente = nivel >= 5;                                          /* o copo foge da bolacha */
      cx = alvo = bx = 0; poe();
      LIM = zonaEm(0); desenhaZona(); placar();
    };
    const efetivo = (ms) => ms * vel + (onda ? onda * Math.sin(ms / 230) + onda * .5 * Math.sin(ms / 97) : 0);
    const zona = (ms) => (ms < LIM[0] ? 0 : ms < LIM[1] ? 1 : ms < LIM[2] ? 2 : 3);
    const marca = (z) => zonas.forEach((li, i) => li.classList.toggle('ativa', i === z));
    const gotas = (n = 7) => {
      if (calmo) return;
      for (let i = 0; i < n; i++) {
        const g = document.createElement('i'); g.className = 'mg-gota';
        g.style.cssText = `--dx:${(Math.random() - .5) * 140}px;--dy:${-30 - Math.random() * 70}px;--s:${5 + Math.random() * 7}px;animation-delay:${Math.random() * 60}ms`;
        cena.appendChild(g); setTimeout(() => g.remove(), 900);
      }
    };
    const pop = (txt, bom) => {
      const p = document.createElement('b'); p.className = 'mg-pop' + (bom ? ' bom' : ''); p.textContent = txt;
      cena.appendChild(p); setTimeout(() => p.remove(), 1100);
    };

    const passo = () => {
      const agora = performance.now(), dt = Math.min(50, agora - ultimo); ultimo = agora;
      const real = agora - t0;
      if (corre) {
        if (agora > proxSalto) {
          proxSalto = agora + 500 + Math.random() * (1300 - nivel * 70);
          alvo = mente ? (bx > 0 ? -1 : 1) * (10 + Math.random() * 16) : (Math.random() - .5) * 52;
        }
        cx += (alvo - cx) * corre * (dt / 16);
      }
      const dentro = Math.abs(bx - cx) < tol;
      cena.classList.toggle('fora', !dentro);
      if (dentro) { acc += dt; fora = 0; } else { fora += dt; if (fora > 1100) { acaba(false, true); return; } }
      poe();
      const ms = efetivo(acc);
      LIM = zonaEm(real); desenhaZona();
      agulha.style.left = (Math.min(1, ms / MAX) * 100) + '%';
      cena.style.setProperty('--m', Math.min(1, ms / FUNDO).toFixed(3));
      cena.style.setProperty('--tremor', onda ? (Math.sin(real / 60) * Math.min(3, nivel * .5)).toFixed(2) + 'px' : '0px');
      if (cegas && ms > LIM[0] * .45) raiz.classList.add('mg-cegas');
      marca(cegas ? -1 : zona(ms));
      if (ms >= FUNDO) { acaba(true); return; }
      raf = requestAnimationFrame(passo);
    };
    const comeca = () => {
      if (estado !== 'pronto') return;
      estado = 'molhar'; t0 = ultimo = performance.now(); acc = 0; fora = 0; proxSalto = t0 + 350;
      cena.classList.remove('trincada', 'partida', 'nova'); cena.classList.add('molha');
      res.textContent = corre ? (cegas ? 'Às cegas e o copo a fugir… boa sorte!' : 'Persegue o copo com o dedo e larga na zona verde!') : 'A molhar… larga na zona verde!';
      bot.lastChild.textContent = 'Larga para tirar';
      setTimeout(() => gotas(), 260);
      raf = requestAnimationFrame(passo);
    };
    const acaba = (afundou, fugiu) => {
      if (estado !== 'molhar') return;
      cancelAnimationFrame(raf);
      const real = performance.now() - t0, ms = efetivo(acc);
      LIM = zonaEm(real); desenhaZona();
      cena.classList.remove('fora');
      const z = afundou ? 3 : fugiu ? 0 : zona(ms);
      estado = 'fim';
      raiz.classList.remove('mg-cegas'); cena.style.setProperty('--tremor', '0px');
      agulha.style.left = (Math.min(1, ms / MAX) * 100) + '%';
      marca(z);
      if (z === 3) { cena.classList.add('partida'); gotas(12); setTimeout(() => cena.classList.remove('molha'), 140); }
      else cena.classList.remove('molha');
      let extra = '';
      if (z === 1) {
        const centro = (LIM[0] + LIM[1]) / 2, prec = 1 - Math.abs(ms - centro) / (w / 2);
        const nota = prec > .8 ? 'EXATA!' : prec > .45 ? 'Boa!' : 'À justa!';
        combo++;
        const ganho = Math.round((50 + prec * 100) * nivel * (1 + (combo - 1) * .5));
        pontos += ganho; nivel++;
        cena.classList.add('trincada'); vibra(30);
        pop(`${nota} +${ganho}${combo > 1 ? ` ×${(1 + (combo - 1) * .5).toFixed(1)}` : ''}`, true);
        if (window.migalhas) { const r = cena.getBoundingClientRect(); window.migalhas(r.left + r.width * .62, r.top + r.height * .12, 10 + combo * 3); }
        extra = ` Nível ${nivel}${nivel === 2 ? ': agora o copo foge, persegue-o!' : nivel === 4 ? ': agora é às cegas!' : nivel === 5 ? ': o copo agora foge de ti!' : '.'}`;
      } else {
        combo = 0; vidas--; vibra([60, 40, 60]);
        raiz.classList.remove('mg-abana'); void raiz.offsetWidth; raiz.classList.add('mg-abana');
        pop(fugiu ? 'O copo fugiu!' : z === 3 ? 'SPLASH!' : z === 0 ? 'Crua!' : 'Mole!', false);
        extra = vidas > 1 ? ` Restam ${vidas} bolachas.` : vidas === 1 ? " Resta 1 bolacha. Última!" : "";
      }
      if (pontos > melhor) { melhor = pontos; try { localStorage.setItem('vieira-mergulho-pontos', melhor); } catch (e) {} }
      if (vidas <= 0) {
        res.textContent = `Fim do pacote! Fizeste ${pontos} pontos e chegaste ao nível ${nivel}.${pontos >= melhor && pontos > 0 ? ' Novo recorde! 🏆' : ''}`;
        bot.lastChild.textContent = 'Abrir pacote novo';
        estado = 'gameover';
      } else {
        res.textContent = (fugiu ? sorte(['O copo fugiu e a Maria ficou a ver navios.', 'Perdeste o copo de vista! A Maria ficou seca.', 'Esse copo é mais rápido que tu. Por agora.']) : sorte(FRASES[z])) + extra;
        bot.lastChild.textContent = 'Carrega para a próxima';
      }
      raiz.classList.toggle('mg-ganhou', z === 1);
      placar();
      setTimeout(() => { if (estado === 'fim') estado = 'reset'; if (estado === 'gameover') estado = 'reset-tudo'; }, 450);
    };
    const reinicia = (tudo) => {
      if (tudo) { nivel = 1; vidas = 3; pontos = 0; combo = 0; }
      prepara();
      cena.classList.remove('molha', 'partida', 'trincada'); cena.classList.add('nova');
      cena.style.setProperty('--m', 0); agulha.style.left = '0%'; marca(-1);
      raiz.classList.remove('mg-ganhou');
      bot.lastChild.textContent = 'Carrega sem largar';
      estado = 'pronto';
    };

    let carregado = false;
    const prime = () => {
      carregado = true;
      if (estado === 'reset' || estado === 'reset-tudo') { reinicia(estado === 'reset-tudo'); setTimeout(() => { if (carregado) comeca(); }, 450); }
      else comeca();
    };
    const solta = () => { carregado = false; acaba(false); };
    [bot, cena].forEach((el) => {
      el.addEventListener('pointerdown', (e) => { e.preventDefault(); try { el.setPointerCapture(e.pointerId); } catch (er) {} prime(); setTimeout(() => segue(e), 0); });
      el.addEventListener('pointermove', segue);
      ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((ev) => el.addEventListener(ev, solta));
      el.addEventListener('contextmenu', (e) => e.preventDefault());
    });
    bot.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); prime(); } else if (e.key === ' ' || e.key === 'Enter') e.preventDefault(); });
    bot.addEventListener('keyup', (e) => { if (e.key === ' ' || e.key === 'Enter') solta(); });
    prepara();
  }
}
