/* Vieira — playlist de Natal nas receitas (Spotify) */
{
  const D = window.MUSICA || { geral: {}, receitas: {} };
  const embed = (url) => {
    const m = /open\.spotify\.com\/(?:intl-[a-z]+\/)?(playlist|track|album)\/([A-Za-z0-9]+)/.exec(url || '');
    return m ? `https://open.spotify.com/embed/${m[1]}/${m[2]}?utm_source=generator` : '';
  };
  const painel = (el, rec) => {
    const url = embed(rec && (D.receitas || {})[rec.id]) || embed((D.geral || {}).url);
    el.innerHTML = url ? `
      <div class="cm">
        <div class="cm__topo"><span class="cm__t">Para ouvir enquanto cozinhas</span><span class="cm__nota" aria-hidden="true">♪</span></div>
        <iframe class="cm__player" src="${url}" height="152" allow="autoplay; clipboard-write; encrypted-media" loading="lazy" title="Playlist de Natal Vieira no Spotify"></iframe>
      </div>` : '';
  };
  const alvo = document.getElementById('janela-musica');
  if (alvo) {
    document.addEventListener('receita-aberta', (e) => painel(alvo, e.detail));
    const j = document.getElementById('janela');
    if (j) j.addEventListener('close', () => { alvo.innerHTML = ''; });
  }
}
