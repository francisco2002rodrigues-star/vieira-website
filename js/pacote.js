/* Vieira — pacote pequeno de Bolacha Maria personalizado (ilustração em canvas).
   window.desenhaPacote(canvas, srcDaBolacha) desenha o pacote com a bolacha da pessoa à frente. */
window.desenhaPacote = (cv, src) => new Promise((ok) => {
  const W = 1000, H = 420;
  cv.width = W; cv.height = H;
  const g = cv.getContext('2d');
  const carrega = (s) => new Promise((r) => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = s; });
  const fontes = document.fonts && document.fonts.load ? Promise.all(['400 120px "Pinyon Script"', '800 30px Manrope', '600 30px Fraunces'].map((f) => document.fonts.load(f).catch(() => {}))) : Promise.resolve();
  Promise.all([carrega(src), carrega('img/logo.webp'), fontes]).then(([bol, logo]) => {
    g.clearRect(0, 0, W, H);
    const X0 = 60, X1 = 940, Y0 = 70, Y1 = 340, M = (Y0 + Y1) / 2;
    /* sombra no chão */
    const sh = g.createRadialGradient(W / 2, Y1 + 34, 10, W / 2, Y1 + 34, 470);
    sh.addColorStop(0, 'rgba(40,10,5,.38)'); sh.addColorStop(1, 'rgba(40,10,5,0)');
    g.save(); g.scale(1, .12); g.fillStyle = sh; g.beginPath(); g.arc(W / 2, (Y1 + 34) / .12, 470, 0, 7); g.fill(); g.restore();
    /* corpo cilíndrico */
    const cil = (y0, y1) => { const l = g.createLinearGradient(0, y0, 0, y1); l.addColorStop(0, '#8E0C12'); l.addColorStop(.18, '#D11B22'); l.addColorStop(.36, '#F2464B'); l.addColorStop(.5, '#E3232A'); l.addColorStop(.82, '#B9141B'); l.addColorStop(1, '#7C0A10'); return l; };
    g.fillStyle = cil(Y0, Y1); g.fillRect(X0 + 40, Y0, X1 - X0 - 80, Y1 - Y0);
    /* pontas franzidas */
    const ponta = (x, dir) => {
      g.save(); g.fillStyle = cil(Y0 + 6, Y1 - 6);
      g.beginPath(); g.moveTo(x, Y0 + 2);
      for (let i = 0; i <= 18; i++) { const y = Y0 + 2 + (Y1 - Y0 - 4) * i / 18; g.lineTo(x - dir * (i % 2 ? 40 : 52), y); }
      g.lineTo(x, Y1 - 2); g.closePath(); g.fill();
      g.strokeStyle = 'rgba(80,0,4,.35)'; g.lineWidth = 1.2;
      for (let i = 1; i < 9; i++) { g.beginPath(); g.moveTo(x - dir * 2, Y0 + (Y1 - Y0) * i / 9); g.lineTo(x - dir * 46, Y0 + (Y1 - Y0) * i / 9 + 4); g.stroke(); }
      g.restore();
    };
    ponta(X0 + 40, 1); ponta(X1 - 40, -1);
    g.fillStyle = 'rgba(70,0,4,.35)'; g.fillRect(X0 + 40, Y0, 3, Y1 - Y0); g.fillRect(X1 - 43, Y0, 3, Y1 - Y0);
    /* faixa dourada fina */
    g.fillStyle = '#D9B36A'; g.fillRect(X0 + 40, Y1 - 34, X1 - X0 - 80, 3); g.fillRect(X0 + 40, Y0 + 30, X1 - X0 - 80, 2);
    /* logótipo e textos */
    if (logo) g.drawImage(logo, X0 + 70, M - 68, 112, 112 * logo.height / logo.width);
    g.textAlign = 'left'; g.textBaseline = 'alphabetic';
    g.fillStyle = '#FFE7B0'; g.font = '800 22px Manrope, Arial, sans-serif';
    if ('letterSpacing' in g) g.letterSpacing = '6px';
    g.fillText('BOLACHA', X0 + 222, M - 58);
    if ('letterSpacing' in g) g.letterSpacing = '0px';
    g.font = '400 128px "Pinyon Script", cursive'; g.fillStyle = 'rgba(90,0,6,.45)'; g.fillText('Maria', X0 + 214, M + 50);
    g.fillStyle = '#FFFFFF'; g.fillText('Maria', X0 + 210, M + 46);
    g.font = '800 20px Manrope, Arial, sans-serif'; g.fillStyle = '#F4CF7A';
    if ('letterSpacing' in g) g.letterSpacing = '4px';
    g.fillText('EDIÇÃO PERSONALIZADA', X0 + 222, M + 92);
    if ('letterSpacing' in g) g.letterSpacing = '0px';
    /* bolachas: duas atrás, a tua à frente */
    const D = 232, bx = X1 - 232, by = M + 2;
    const bolacha = (x, y, esc, escurece) => {
      g.save(); g.translate(x, y);
      g.shadowColor = 'rgba(60,0,4,.45)'; g.shadowBlur = 18; g.shadowOffsetY = 8;
      if (bol) g.drawImage(bol, -D * esc / 2, -D * esc / 2, D * esc, D * esc);
      else { g.fillStyle = '#E3B36A'; g.beginPath(); g.arc(0, 0, D * esc / 2, 0, 7); g.fill(); }
      g.shadowColor = 'transparent';
      if (escurece) { g.fillStyle = `rgba(60,10,0,${escurece})`; g.beginPath(); g.arc(0, 0, D * esc / 2, 0, 7); g.fill(); }
      g.restore();
    };
    bolacha(bx + 74, by, .86, .32); bolacha(bx + 38, by, .93, .18); bolacha(bx, by, 1, 0);
    /* selo */
    g.save(); g.translate(bx - 96, by - 92); g.rotate(-.18);
    g.fillStyle = '#1D5A3D'; g.beginPath(); g.arc(0, 0, 46, 0, 7); g.fill();
    g.strokeStyle = '#D9B36A'; g.lineWidth = 2; g.beginPath(); g.arc(0, 0, 40, 0, 7); g.stroke();
    g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = '800 13px Manrope, Arial, sans-serif'; g.fillText('DESENHADA', 0, -2); g.fillText('POR TI', 0, 15);
    g.restore();
    /* brilho do plástico */
    const b = g.createLinearGradient(0, Y0, 0, Y1);
    b.addColorStop(0, 'rgba(255,255,255,0)'); b.addColorStop(.22, 'rgba(255,255,255,.28)'); b.addColorStop(.3, 'rgba(255,255,255,.04)'); b.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = b; g.fillRect(X0 + 10, Y0, X1 - X0 - 20, Y1 - Y0);
    ok(cv);
  });
});
