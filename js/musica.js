/* Vieira — «Cozinha com a Maria»: música + cronómetro nas receitas e na página Natal */
{
  const D = window.MUSICA || { geral: {}, tempos: {}, receitas: {} };
  const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const embed = (url) => {
    const m = /open\.spotify\.com\/(?:intl-[a-z]+\/)?(playlist|track|album)\/([A-Za-z0-9]+)/.exec(url || '');
    return m ? `https://open.spotify.com/embed/${m[1]}/${m[2]}?utm_source=generator&theme=0` : '';
  };
  const FRASES = {
    20: 'Vinte minutos? Uma sobremesa rápida e duas ou três músicas.',
    30: 'Meia hora de cozinha: tempo para duas ou três músicas.',
    45: 'Quarenta e cinco minutos, daqueles de ir provando a massa.',
    60: 'Uma hora de cozinha de Natal: põe o avental e deixa a música tocar.'
  };
  const SEG_FIM = 'Pronto! Bom apetite e Feliz Natal. — Maria';
  const fmt = (s) => String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');

  const painel = (el, rec) => {
    clearInterval(el._t);
    const recUrl = rec ? (D.receitas || {})[rec.id] || '' : '';
    const temGeral = !!embed((D.geral || {}).url);
    const fontes = [];
    if (recUrl && embed(recUrl)) fontes.push({ id: 'rec', nome: 'Desta receita', url: recUrl });
    if (temGeral) fontes.push({ id: 'geral', nome: (D.geral.titulo || 'Natal'), url: D.geral.url });
    let tempo = 30, fonte = fontes[0] || null, resta = 0, ativo = false;

    const desenha = () => {
      const tempos = Object.keys(D.tempos || {});
      const urlAtual = fonte ? (D.tempos[tempo] && embed(D.tempos[tempo]) && fonte.id === 'tempo' ? D.tempos[tempo] : fonte.url) : '';
      el.innerHTML = `
        <div class="cm">
          <div class="cm__topo"><span class="cm__nota" aria-hidden="true">♪</span>
            <div><span class="sobretitulo" style="margin:0">Cozinha com a Maria</span>
            <strong class="cm__t">Põe música enquanto cozinhas</strong></div></div>
          <p class="cm__frase" id="cm-frase">${esc(FRASES[tempo] || '')}</p>
          <div class="cm__linha" role="group" aria-label="Quanto tempo vais cozinhar?">
            ${tempos.map((t) => `<button type="button" class="cm__chip" data-t="${t}" aria-pressed="${Number(t) === tempo}">${t} min</button>`).join('')}
          </div>
          <div class="cm__cron" aria-live="polite">
            <div class="cm__barra"><i style="width:${ativo || resta === 0 && !ativo && el._fim ? ((tempo * 60 - resta) / (tempo * 60) * 100) : 0}%"></i></div>
            <span class="cm__tempo">${ativo || el._fim ? (resta ? fmt(resta) : 'Feito!') : fmt(tempo * 60)}</span>
            <button type="button" class="btn btn--primario cm__go">${ativo ? 'Parar' : 'Começar a cozinhar'}</button>
          </div>
          ${el._fim && !ativo ? `<p class="cm__fim">${SEG_FIM}</p>` : ''}
          ${fontes.length > 1 ? `<div class="cm__linha cm__fontes" role="group" aria-label="Playlist">${fontes.map((f) => `<button type="button" class="cm__chip cm__chip--s" data-f="${f.id}" aria-pressed="${fonte && fonte.id === f.id}">${esc(f.nome)}</button>`).join('')}</div>` : ''}
          ${urlAtual ? `<iframe class="cm__player" src="${embed(urlAtual)}" height="152" allow="encrypted-media; clipboard-write" loading="lazy" title="Playlist de Natal no Spotify"></iframe>`
            : `<p class="cm__vazio">A Maria ainda está a escolher as músicas. Volta em breve!</p>`}
          <p class="nota cm__aviso">Música do Spotify. Para ouvir inteiras é preciso ter sessão iniciada.</p>
        </div>`;
    };
    const tick = () => {
      resta -= 1;
      if (resta <= 0) { resta = 0; ativo = false; el._fim = true; clearInterval(el._t); if (navigator.vibrate) navigator.vibrate([120, 60, 120]); desenha(); return; }
      const t = el.querySelector('.cm__tempo'); if (t) t.textContent = fmt(resta);
      const b = el.querySelector('.cm__barra i'); if (b) b.style.width = ((tempo * 60 - resta) / (tempo * 60) * 100) + '%';
    };
    el.onclick = (e) => {
      const c = e.target.closest('button'); if (!c) return;
      if (c.dataset.t) {
        tempo = Number(c.dataset.t); clearInterval(el._t); ativo = false; el._fim = false; resta = 0;
        const u = (D.tempos || {})[tempo];
        if (u && embed(u)) { fonte = { id: 'tempo', nome: tempo + ' min', url: u }; }
        else if (fonte && fonte.id === 'tempo') fonte = fontes[0] || null;
        desenha();
      } else if (c.dataset.f) { fonte = fontes.find((f) => f.id === c.dataset.f); desenha(); }
      else if (c.classList.contains('cm__go')) {
        if (ativo) { ativo = false; clearInterval(el._t); resta = 0; el._fim = false; }
        else { ativo = true; el._fim = false; resta = tempo * 60; el._t = setInterval(tick, 1000); }
        desenha();
      }
    };
    desenha();
  };

  /* Receitas: quando se abre a janela */
  const alvo = document.getElementById('janela-musica');
  if (alvo) {
    document.addEventListener('receita-aberta', (e) => painel(alvo, e.detail));
    const j = document.getElementById('janela');
    if (j) j.addEventListener('close', () => { clearInterval(alvo._t); alvo.innerHTML = ''; });
  }
  /* Página Natal */
  const geral = document.querySelector('[data-musica-geral]');
  if (geral) painel(geral, null);
}
