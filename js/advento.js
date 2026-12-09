/* Calendário do Advento Vieira — 24 janelas, 24 surpresas.
   Conteúdos em js/advento-dados.js (window.ADVENTO). Dois modos:
   - campanha: cada janela só abre no seu dia de dezembro;
   - demonstração: todas abrem, para testar (cupões e prémios são demonstrativos). */
{
  const A = window.ADVENTO; if (!A) throw new Error('advento-dados.js em falta');
  const DIAS = A.dias;
  const $ = (s, el = document) => el.querySelector(s);
  const esc = (t) => String(t == null ? '' : t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ls = { get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };

  const ICONE = {
    conteudo: '<path d="M6 4h9l3 3v13H6z"/><path d="M9 11h6M9 15h6"/>',
    desconto: '<path d="M4 8h16v3a2 2 0 0 0 0 4v3H4v-3a2 2 0 0 0 0-4z"/><path d="M10 8v10" stroke-dasharray="2 2"/>',
    jogo: '<circle cx="12" cy="12" r="8"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.5v.5M12 16.5v.5"/>',
    premio: '<path d="M4 10h16v10H4zM3 7h18v3H3zM12 7v13"/><path d="M12 7c-2-4-6-3-5 0M12 7c2-4 6-3 5 0"/>',
  };
  const ic = (cat) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONE[cat]}</svg>`;
  const CURTO = { conteudo: 'Surpresa', desconto: 'Oferta', jogo: 'Jogo', premio: 'Prémio' };
  const FECHAR = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';

  /* ---------- estado ---------- */
  const hoje = new Date(), mes = hoje.getMonth(), diaMes = hoje.getDate();
  let modo = ls.get('vieira-advento-modo', ls.get('vieira-advento-demo', 0) === 1 ? 'demo' : 'campanha');
  if (modo !== 'demo') modo = 'campanha';
  let abertas = ls.get('vieira-advento', []);
  const premios = ls.get('vieira-advento-premios', {});
  const limite = () => modo === 'demo' ? 24 : (mes === 11 ? Math.min(diaMes, 24) : 0);
  const lista = $('#janelas'), estado = $('#cal-estado');
  const guarda = () => { ls.set('vieira-advento', abertas); ls.set('vieira-advento-modo', modo); };

  const texto = () => {
    const l = limite(), n = abertas.filter((x) => x <= l).length;
    if (modo === 'demo') estado.textContent = `Modo demonstração: todas as janelas podem ser abertas. ${n} de 24 abertas.`;
    else if (!l) estado.textContent = 'Modo campanha: as janelas abrem uma por dia, de 1 a 24 de dezembro.';
    else estado.textContent = mes === 11 && diaMes <= 24 ? `Hoje é dia ${diaMes}. ${n} de ${l} janelas disponíveis abertas.` : `O Advento terminou: as 24 janelas estão abertas. ${n} de 24 abertas.`;
  };
  const desenha = () => {
    const l = limite();
    lista.innerHTML = DIAS.map((d) => {
      const n = d.n, bloq = n > l, hojeE = modo === 'campanha' && mes === 11 && n === diaMes;
      const cls = ['jan', 'cat-' + d.cat, bloq ? 'is-bloq' : '', abertas.includes(n) && !bloq ? 'is-aberta' : '', hojeE ? 'is-hoje' : ''].join(' ');
      return `<li><button type="button" class="${cls}" data-n="${n}" aria-label="${bloq ? `Dia ${n}, abre a ${n} de dezembro` : `Abrir o dia ${n}: ${CURTO[d.cat]}`}"><span class="jan__dentro">${ic(d.cat)}<i>${CURTO[d.cat]}</i></span><span class="jan__f" aria-hidden="true">${n}</span></button></li>`;
    }).join('');
    texto();
  };
  document.querySelectorAll('.cal-modos button').forEach((b) => {
    b.setAttribute('aria-pressed', String(b.dataset.modo === modo));
    b.addEventListener('click', () => {
      modo = b.dataset.modo; guarda(); desenha();
      document.querySelectorAll('.cal-modos button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    });
  });
  desenha();

  /* ---------- celebração ---------- */
  const celebra = (alvo, forte) => {
    if (calmo) return;
    const c = document.createElement('div'); c.className = 'festa' + (forte ? ' festa--forte' : ''); c.setAttribute('aria-hidden', 'true');
    const n = forte ? 46 : 22;
    for (let i = 0; i < n; i++) {
      const s = document.createElement('i');
      const ang = Math.random() * Math.PI * 2, dist = (forte ? 140 : 90) + Math.random() * (forte ? 160 : 80);
      s.style.setProperty('--dx', Math.cos(ang) * dist + 'px'); s.style.setProperty('--dy', Math.sin(ang) * dist * .7 - (forte ? 40 : 20) + 'px');
      s.style.setProperty('--r', (Math.random() * 540 - 270) + 'deg'); s.style.animationDelay = Math.random() * .15 + 's';
      s.className = ['estrela', 'floco', 'ponto'][i % 3];
      c.appendChild(s);
    }
    alvo.appendChild(c); setTimeout(() => c.remove(), 1800);
  };

  /* ---------- janela do dia ---------- */
  const dlg = $('#dia-janela'), cor = $('#dia');
  const cta = (d, extra = '') => d.cta ? `<div class="sp-acoes">${extra}<a class="btn btn--primario" href="${esc(d.cta.href)}" data-cta>${esc(d.cta.texto)}</a></div>` : (extra ? `<div class="sp-acoes">${extra}</div>` : '');
  const R = {
    boasvindas: (d) => `<figure class="sp-foto sp-foto--alta"><img src="${esc(d.img)}" alt="Calendário do Advento Vieira"></figure>
      <p class="sp-texto">${esc(d.texto)}</p>
      <ol class="sp-passos">${d.passos.map((p) => `<li>${esc(p)}</li>`).join('')}</ol>${cta(d)}`,
    curiosidade: (d) => `<figure class="sp-foto${d.img_produto ? ' sp-foto--produto' : ''}"><img src="${esc(d.img)}" alt="">${d.legenda ? `<figcaption>${esc(d.legenda)}</figcaption>` : ''}</figure>
      <p class="sp-texto">${esc(d.texto)}</p>${cta(d)}`,
    damas: (d) => `<figure class="sp-foto"><img src="${esc(d.img)}" alt="Tabuleiro de damas em azulejo, bolachas Maria contra leite Mimosa"></figure>
      <p class="sp-texto">${esc(d.texto)}</p>${cta(d)}`,
    receita: (d) => `<figure class="sp-foto${d.img_produto ? ' sp-foto--produto' : ''}"><img src="${esc(d.img)}" alt=""></figure>
      <p class="sp-texto sp-texto--curto">${esc(d.texto)}</p>
      <div class="sp-receita"><div><h4>Ingredientes</h4><ul>${d.ings.map((x) => `<li>${esc(x)}</li>`).join('')}${d.mais_ings ? `<li class="mais">e mais ${d.mais_ings}</li>` : ''}</ul></div>
      <div><h4>Preparação</h4><ol>${d.passos.map((x) => `<li>${esc(x)}</li>`).join('')}</ol>${d.mais_passos ? `<p class="mais">e mais ${d.mais_passos} passo${d.mais_passos > 1 ? 's' : ''}</p>` : ''}</div></div>
      ${d.sugestao ? '<p class="sp-nota">Sugestão da campanha, não é uma receita oficial Vieira Chef.</p>' : ''}${cta(d)}`,
    mensagem: (d) => `<blockquote class="sp-mensagem"><span class="script">${esc(d.titulo)}</span><p>${esc(d.texto)}</p></blockquote>${cta(d)}`,
    combinacoes: (d) => `<p class="sp-texto">${esc(d.texto)}</p><ul class="sp-combos">${d.combos.map((c) => `<li><span class="sp-bebida" aria-hidden="true">${c.ic}</span><img src="${esc(c.bolacha.img)}" alt=""><div><strong>${esc(c.bebida)} + ${esc(c.bolacha.nome)}</strong><span>${esc(c.txt)}</span></div></li>`).join('')}</ul>${cta(d)}`,
    galeria: (d) => `<p class="sp-texto">${esc(d.texto)}</p><div class="sp-galeria" tabindex="0" aria-label="Fotografias do arquivo">${d.fotos.map((f) => `<figure><img src="${esc(f.img)}" alt="" loading="lazy"><figcaption>${esc(f.txt)}</figcaption></figure>`).join('')}</div>
      <p class="sp-desliza">Desliza para ver mais →</p>${cta(d)}`,
    desconto: (d) => `<p class="sp-texto">${esc(d.texto)}</p>
      <div class="sp-cupao"><div class="sp-cupao__esq">${ic('desconto')}<b>Oferta</b><small>${esc(d.selo)}</small></div>
        <div class="sp-cupao__dir"><small>Código demonstrativo</small><code>${esc(d.codigo)}</code><button type="button" data-copia="${esc(d.codigo)}">Copiar código</button></div></div>
      <ul class="sp-produtos">${d.produtos.map((p) => `<li><img src="${esc(p.img)}" alt=""><span>${esc(p.nome)}</span></li>`).join('')}</ul>
      <p class="sp-nota">Exemplo demonstrativo: o valor e as condições da oferta seriam definidos pela Vieira.</p>${cta(d)}`,
    jogo: (d) => `<p class="sp-texto">${esc(d.texto)}</p><div class="sp-jogo" data-jogo></div>`,
    premio: (d) => `<p class="sp-texto">${esc(d.texto)}</p>
      <div class="sp-premio" data-premio><button type="button" class="parte" data-abre-premio aria-label="Partir a bolacha e descobrir o prémio"><span class="parte__m parte__m--e"><img src="img/bolacha-maria.webp" alt=""></span><span class="parte__m parte__m--d"><img src="img/bolacha-maria.webp" alt=""></span></button>
      <p class="sp-dica">Clica na bolacha para a partir e descobrir o prémio</p></div>
      ${d.certo ? '' : '<p class="sp-nota">Experiência demonstrativa: no protótipo não há prémios reais. Na campanha, os prémios seriam limitados e nem todos os participantes ganhariam.</p>'}`,
    final: (d) => `<div class="sp-final"><div class="sp-final__neve" aria-hidden="true"></div><span class="script">Feliz Natal</span>
      <p>${esc(d.texto)}</p><small>${esc(d.assinatura)}</small>
      <div class="sp-acoes"><button class="btn btn--primario" type="button" data-partilha>Partilhar a mensagem</button><a class="btn btn--secundario" href="index.html#box-natal" data-cta>Ver a Box Natal</a></div></div>`,
  };

  /* jogos */
  const jogo = (d, el) => {
    const itens = d.modo === 'quiz' ? d.perguntas : d.rondas; let i = 0, certos = 0;
    const passo = () => {
      if (i >= itens.length) {
        el.innerHTML = `<div class="sp-resultado"><b>${certos}/${itens.length}</b><p>${certos === itens.length ? 'Perfeito! És um verdadeiro especialista Vieira.' : certos ? 'Muito bem! Amanhã há mais.' : 'Desta vez foi difícil. Tenta outra vez!'}</p><button class="btn btn--secundario" type="button" data-repete>Jogar outra vez</button></div>`;
        if (certos === itens.length) celebra(cor, true);
        return;
      }
      const it = itens[i];
      const pontos = itens.map((_, k) => `<i class="${k < i ? 'feito' : k === i ? 'agora' : ''}"></i>`).join('');
      el.innerHTML = `<div class="sp-prog" aria-hidden="true">${pontos}</div>
        ${d.modo === 'adivinha' ? `<div class="sp-zoom" style="background-image:url('${esc(it.img)}');--x:${it.x};--y:${it.y}"></div><p class="sp-pergunta">Que produto é este?</p>` : `<p class="sp-pergunta">${esc(it.p)}</p>`}
        <div class="sp-ops">${it.ops.map((o, k) => `<button type="button" data-o="${k}">${esc(o)}</button>`).join('')}</div><p class="sp-fb" aria-live="polite"></p>`;
    };
    el.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.hasAttribute('data-repete')) { i = 0; certos = 0; passo(); return; }
      if (b.dataset.o === undefined || el.querySelector('.sp-ops').classList.contains('feito')) return;
      const it = itens[i], ok = Number(b.dataset.o) === it.certa;
      el.querySelector('.sp-ops').classList.add('feito');
      el.querySelectorAll('.sp-ops button').forEach((x) => { if (Number(x.dataset.o) === it.certa) x.classList.add('certo'); });
      if (!ok) b.classList.add('errado'); else certos++;
      const z = el.querySelector('.sp-zoom'); if (z) z.classList.add('aberto');
      el.querySelector('.sp-fb').innerHTML = `<strong>${ok ? 'Certo!' : 'Quase!'}</strong> ${esc(it.sabe || `É ${it.ops[it.certa]}.`)} <button type="button" class="sp-seg" data-seg>${i + 1 < itens.length ? 'Seguinte' : 'Ver resultado'} →</button>`;
      el.querySelector('[data-seg]').addEventListener('click', () => { i++; passo(); });
    });
    passo();
  };

  /* prémios */
  const premio = (d, el) => {
    const mostra = (ganhou) => {
      el.innerHTML = ganhou
        ? (d.certo ? `<div class="sp-ganhou"><img class="sp-tote" src="${esc(d.img)}" alt="Tote bag Vieira Bolacha Maria, edição especial de Natal"><span class="script">É tua!</span><p>Ganhaste <strong>${esc(d.premio)}</strong>.</p></div>`
          : `<div class="sp-ganhou"><img src="${esc(d.img)}" alt=""><span class="script">Parabéns!</span><p>Neste exemplo, ganhaste <strong>${esc(d.premio)}</strong>.</p></div>`)
        : `<div class="sp-perdeu"><span class="sp-perdeu__ic" aria-hidden="true">✦</span><strong>Desta vez não foi…</strong><p>Mas amanhã há uma nova janela à tua espera.</p></div>`;
      if (!d.certo) el.insertAdjacentHTML('beforeend', `<button type="button" class="sp-outro" data-outro>Ver o resultado ${ganhou ? 'não vencedor' : 'vencedor'} (demonstração)</button>`);
      if (ganhou) celebra(cor, true);
      if (!d.certo) el.querySelector('[data-outro]').addEventListener('click', () => mostra(!ganhou));
    };
    if (!d.certo && premios[d.n] !== undefined) { mostra(premios[d.n]); return; }
    el.querySelector('[data-abre-premio]').addEventListener('click', (e) => {
      const caixa = e.currentTarget; caixa.classList.add('abana'); el.querySelector('.sp-dica').textContent = 'Crac…';
      setTimeout(() => { caixa.classList.add('abre'); const r = caixa.getBoundingClientRect(); if (window.migalhas && !calmo) window.migalhas(r.left + r.width / 2, r.top + r.height / 2, 16); }, calmo ? 0 : 900);
      setTimeout(() => { const g = d.certo ? true : Math.random() < .4; premios[d.n] = g; ls.set('vieira-advento-premios', premios); mostra(g); }, calmo ? 0 : 1500);
    }, { once: true });
  };

  const abre = (n) => {
    const d = DIAS[n - 1];
    dlg.className = 'dia-janela sp sp--' + d.tipo + ' sp-cat--' + d.cat;
    cor.innerHTML = `<button class="dia__fechar" type="button" data-fechar aria-label="Fechar">${FECHAR}</button>
      <header class="sp-topo"><span class="sp-n">${n}</span><div><span class="sp-etq">${ic(d.cat)}${esc(d.etiqueta)}</span>${d.tipo === 'final' || d.tipo === 'mensagem' ? '' : `<h3 id="dia-titulo">${esc(d.titulo)}</h3>`}</div></header>
      ${d.tipo === 'final' || d.tipo === 'mensagem' ? `<h3 id="dia-titulo" class="sr-only">${esc(d.titulo)}</h3>` : ''}
      <div class="sp-corpo">${R[d.tipo](d)}</div>
      <footer class="sp-rodape"><div class="sp-mini"><small>Na portinha ${n} do teu calendário</small><strong>Mini ${esc(d.mini)}</strong></div>
      <div class="sp-gesto"><small>Gesto do dia</small><strong>${esc(d.gesto)}</strong></div>
      <p class="sp-lema">Neste Natal, a Vieira <em>aproxima</em>.</p></footer>`;
    if (d.tipo === 'jogo') jogo(d, cor.querySelector('[data-jogo]'));
    if (d.tipo === 'premio') premio(d, cor.querySelector('[data-premio]'));
    if (typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open', '');
    cor.scrollTop = 0;
    celebra(cor, d.tipo === 'final');
  };

  lista.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-n]'); if (!b) return;
    const n = Number(b.dataset.n);
    if (b.classList.contains('is-bloq')) {
      b.classList.remove('is-treme'); void b.offsetWidth; b.classList.add('is-treme');
      estado.textContent = modo === 'campanha' ? `A janela ${n} só abre a ${n} de dezembro. Para ver todas, usa o Modo demonstração.` : '';
      return;
    }
    if (!abertas.includes(n)) { abertas.push(n); guarda(); b.classList.add('is-aberta'); texto(); setTimeout(() => abre(n), calmo ? 0 : 650); }
    else abre(n);
  });

  dlg.addEventListener('click', (e) => {
    if (e.target === dlg) { dlg.close(); return; }
    const b = e.target.closest('button, a'); if (!b) return;
    if (b.hasAttribute('data-fechar')) dlg.close();
    else if (b.dataset.copia) {
      const ok = () => { b.textContent = 'Copiado ✓'; setTimeout(() => { b.textContent = 'Copiar código'; }, 1800); };
      if (navigator.clipboard) navigator.clipboard.writeText(b.dataset.copia).then(ok, () => { b.textContent = 'Seleciona o código'; }); else b.textContent = 'Seleciona o código';
    } else if (b.hasAttribute('data-partilha')) {
      const dados = { title: 'Feliz Natal · Vieira', text: 'Neste Natal, a Vieira aproxima. Abre o Calendário do Advento Vieira:', url: location.origin + location.pathname + '#calendario' };
      if (navigator.share) navigator.share(dados).catch(() => {});
      else if (navigator.clipboard) navigator.clipboard.writeText(dados.url).then(() => { b.textContent = 'Ligação copiada ✓'; });
    } else if (b.hasAttribute('data-cta') && b.getAttribute('href').startsWith('#')) {
      e.preventDefault(); dlg.close(); const alvo = document.querySelector(b.getAttribute('href')); if (alvo) alvo.scrollIntoView({ behavior: 'smooth' });
    }
  });

  /* QR Code único da embalagem: index.html?qr=1#calendario abre a janela de hoje */
  const q = new URLSearchParams(location.search);
  const pedido = Number(q.get('dia'));
  if (q.get('qr') || pedido) {
    setTimeout(() => {
      $('#calendario').scrollIntoView();
      const n = pedido || (modo === 'campanha' && mes === 11 && diaMes <= 24 ? diaMes : 0);
      if (n >= 1 && n <= limite()) { if (!abertas.includes(n)) { abertas.push(n); guarda(); desenha(); } abre(n); }
      else if (n) estado.textContent = `A janela ${n} só abre a ${n} de dezembro.`;
    }, 500);
  } else if (location.hash === '#calendario') setTimeout(() => $('#calendario').scrollIntoView(), 300);
}
