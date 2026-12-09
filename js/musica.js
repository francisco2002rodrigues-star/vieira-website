/* Vieira — playlist de Natal (Spotify) na página Natal e nas receitas.
   Dentro do visualizador do Claude o Spotify não carrega: aí mostra-se um cartão próprio que abre a playlist. */
{
  const D = window.MUSICA || { geral: {}, receitas: {} };
  const LINK = 'https://open.spotify.com/playlist/1qEMcU1xfnM1zzW7yKkdEg';
  const FAIXAS = [["All I Want for Christmas Is You", "Mariah Carey", "04:01"], ["Santa Tell Me", "Ariana Grande", "03:24"], ["Jingle Bell Rock", "Bobby Helms", "02:10"], ["Snowman", "Sia", "02:45"], ["Rockin' Around The Christmas Tree", "Brenda Lee", "02:06"], ["Holly Jolly Christmas", "Michael Bublé", "02:01"], ["Underneath the Tree", "Kelly Clarkson", "03:49"], ["Feliz Navidad", "José Feliciano", "03:02"], ["Let It Snow! Let It Snow! Let It Snow!", "Dean Martin", "01:57"], ["Sleigh Ride", "The Ronettes", "03:06"], ["Winter Wonderland - Spotify Singles Holiday", "Laufey", "02:12"], ["The Christmas Song (Merry Christmas To You)", "Nat King Cole", "03:12"], ["Christmas (Baby Please Come Home)", "Darlene Love", "02:46"]];
  const semSpotify = /claudeusercontent\.com$|claude\.ai$/.test(location.hostname) || /[?&]cartao=1/.test(location.search);
  const embed = (url) => {
    const m = /open\.spotify\.com\/(?:intl-[a-z]+\/)?(playlist|track|album)\/([A-Za-z0-9]+)/.exec(url || '');
    return m ? `https://open.spotify.com/embed/${m[1]}/${m[2]}?utm_source=generator` : '';
  };
  const LOGO = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="12" fill="#fff"/><path d="M6.5 9.3c3.6-1.1 8-.8 11.2 1.1M7.1 12.4c3-.9 6.6-.6 9.3 1M7.7 15.3c2.4-.7 5.2-.5 7.3.8" stroke="#7A2412" stroke-width="1.7" fill="none" stroke-linecap="round"/></svg>';
  const cartao = (compacto) => `
    <div class="spc${compacto ? ' spc--c' : ''}">
      <div class="spc__topo">
        <img class="spc__capa" src="img/playlist-natal.webp" alt="" width="360" height="360">
        <div class="spc__info"><strong>Playlist de Natal - Vieira</strong><span>Playlists de Natal · ${FAIXAS.length} músicas</span></div>
        <span class="spc__logo">${LOGO}</span>
        <a class="spc__play" href="${LINK}" target="_blank" rel="noopener" aria-label="Ouvir a playlist no Spotify"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg></a>
      </div>
      ${compacto ? '' : `<ol class="spc__lista">${FAIXAS.map((f, i) => `<li><a href="${LINK}" target="_blank" rel="noopener"><span class="spc__n">${i + 1}</span><span class="spc__f"><b>${f[0]}</b><small>${f[1]}</small></span><span class="spc__d">${f[2]}</span></a></li>`).join('')}</ol>`}
    </div>`;

  /* Página Natal: troca o leitor pelo cartão quando o Spotify não pode carregar */
  if (semSpotify) document.querySelectorAll('[data-musica-geral] iframe').forEach((f) => { f.outerHTML = cartao(false); });

  const painel = (el, rec) => {
    const url = embed(rec && (D.receitas || {})[rec.id]) || embed((D.geral || {}).url);
    el.innerHTML = url ? `
      <div class="cm">
        <div class="cm__topo"><span class="cm__t">Para ouvir enquanto cozinhas</span><span class="cm__nota" aria-hidden="true">♪</span></div>
        ${semSpotify ? cartao(true) : `<iframe class="cm__player" src="${url}" height="152" allow="autoplay; clipboard-write; encrypted-media" title="Playlist de Natal Vieira no Spotify"></iframe>`}
      </div>` : '';
  };
  const alvo = document.getElementById('janela-musica');
  if (alvo) {
    document.addEventListener('receita-aberta', (e) => painel(alvo, e.detail));
    const j = document.getElementById('janela');
    if (j) j.addEventListener('close', () => { alvo.innerHTML = ''; });
  }
}
