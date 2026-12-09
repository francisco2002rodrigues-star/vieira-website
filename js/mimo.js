/* Vieira — mimos: migalhas, bolacha «voltar ao topo», rodapé que salta e o separador com saudades */
{
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 1. Migalhas ao carregar nos botões principais */
  const migalhas = (x, y, n = 9) => {
    if (calmo) return;
    for (let i = 0; i < n; i++) {
      const m = document.createElement('i');
      m.className = 'migalha';
      const ang = Math.random() * Math.PI * 2, d = 26 + Math.random() * 40;
      m.style.cssText = `left:${x}px;top:${y}px;--dx:${Math.cos(ang) * d}px;--dy:${Math.sin(ang) * d - 18}px;--s:${3 + Math.random() * 5}px;--r:${Math.random() * 360}deg`;
      document.body.appendChild(m);
      setTimeout(() => m.remove(), 750);
    }
  };
  document.addEventListener('click', (e) => {
    const b = e.target.closest('.btn--primario, .btn--natal, .dm__novo, .filme__play');
    if (b) migalhas(e.clientX, e.clientY);
  });
  window.migalhas = migalhas;

  /* 3. Logótipo do rodapé: um toque e saltam bolachinhas */
  const logo = document.querySelector('.rodape__marca img');
  if (logo) {
    logo.title = 'Toca-me!';
    logo.addEventListener('click', () => {
      logo.classList.remove('salta'); void logo.offsetWidth; logo.classList.add('salta');
      const r = logo.getBoundingClientRect();
      if (calmo) return;
      for (let i = 0; i < 6; i++) {
        const b = document.createElement('img');
        b.src = 'img/bolacha-maria.webp'; b.alt = ''; b.className = 'bolachinha';
        b.style.cssText = `left:${r.left + r.width / 2}px;top:${r.top + r.height / 3}px;--dx:${(Math.random() - .5) * 220}px;--dy:${-80 - Math.random() * 120}px;--r:${(Math.random() - .5) * 720}deg;animation-delay:${i * 40}ms`;
        document.body.appendChild(b);
        setTimeout(() => b.remove(), 1300);
      }
    });
  }

  /* 4. O separador fica com saudades */
  const titulo = document.title;
  const saudades = ['Volta! O leite está a arrefecer 🥛', 'A Maria está à tua espera 🍪', 'Ainda há bolachas no pacote… 🍪'];
  document.addEventListener('visibilitychange', () => {
    document.title = document.hidden ? saudades[Math.floor(Math.random() * saudades.length)] : titulo;
  });
}
