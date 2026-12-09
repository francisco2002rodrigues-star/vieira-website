/* Maria — a Mãe Natal da Vieira, em forma de Bolacha Maria.
   Assistente do site: percebe perguntas em português (com ou sem acentos)
   e responde com a informação real do site. Corre no navegador, sem servidor. */
{
  const D = window.MARIA_DADOS;
  if (!D) throw new Error('MARIA_DADOS em falta');

  /* ---------- Avatar (ilustração original) ---------- */
  const avatar = (id) => `
<svg class="maria-avatar" viewBox="0 0 120 120" aria-hidden="true">
  <defs>
    <radialGradient id="mb${id}" cx="45%" cy="40%" r="65%"><stop offset="0" stop-color="#F3E4B4"/><stop offset=".75" stop-color="#E7D198"/><stop offset="1" stop-color="#D3B675"/></radialGradient>
  </defs>
  <circle cx="60" cy="66" r="45" fill="url(#mb${id})" stroke="#CDAE6A" stroke-width="1.5"/>
  <circle cx="60" cy="66" r="39.5" fill="none" stroke="#C3A25E" stroke-width="7" stroke-dasharray="2.2 1.6 4.4 1.6" opacity=".75"/>
  <circle cx="60" cy="66" r="39.5" fill="none" stroke="#F6EAC4" stroke-width="2" stroke-dasharray="2.2 6" opacity=".9"/>
  <circle cx="60" cy="66" r="35" fill="none" stroke="#C9AB6A" stroke-width="1" opacity=".7"/>
  <circle cx="60" cy="52" r="1.3" fill="#9C7A3A"/><circle cx="51" cy="56" r="1.3" fill="#9C7A3A"/><circle cx="69" cy="56" r="1.3" fill="#9C7A3A"/>
  <path d="M22 70c-6-2-8 10-1 13 4 2 7-1 7-4M98 70c6-2 8 10 1 13-4 2-7-1-7-4" fill="#FFFFFF" stroke="#E6E0D8" stroke-width="1"/>
  <circle cx="45" cy="64" r="8.5" fill="none" stroke="#7A5420" stroke-width="2.2"/>
  <circle cx="75" cy="64" r="8.5" fill="none" stroke="#7A5420" stroke-width="2.2"/>
  <path d="M53.5 63.5q6.5-3 13 0" fill="none" stroke="#7A5420" stroke-width="2.2"/>
  <g class="maria-olhar"><circle class="maria-olho" cx="45" cy="64.5" r="3.2" fill="#2E211B"/>
  <circle class="maria-olho" cx="75" cy="64.5" r="3.2" fill="#2E211B"/>
  <circle cx="46.2" cy="63.3" r="1" fill="#FFF"/><circle cx="76.2" cy="63.3" r="1" fill="#FFF"/></g>
  <ellipse class="maria-bochecha" cx="37" cy="78" rx="6" ry="3.8" fill="#E8584E" opacity=".55"/>
  <ellipse class="maria-bochecha" cx="83" cy="78" rx="6" ry="3.8" fill="#E8584E" opacity=".55"/>
  <path d="M50 80q10 9 20 0" fill="none" stroke="#2E211B" stroke-width="2.6" stroke-linecap="round"/>
  <text x="60" y="97" text-anchor="middle" font-family="Georgia, serif" font-size="8.5" font-weight="700" letter-spacing="1.2" fill="#B18A45">MARIA</text>
  <g class="maria-gorro"><path d="M24 40c8-26 52-36 74-14 4 4 9 3 12 9-10-1-14 2-15 6" fill="#E11D24"/>
  <path d="M24 40c8-26 52-36 74-14" fill="none" stroke="#A3121A" stroke-width="2" opacity=".5"/>
  <circle class="maria-pompom" cx="108" cy="40" r="7" fill="#FFFFFF"/></g>
  <path d="M18 44c10-12 70-14 84-2 3 3 2 9-3 9-16-6-56-6-78 0-5 1-7-4-3-7z" fill="#FFFFFF"/>
  <path d="M26 45c4-1 6 2 10 0M44 42c4-1 6 2 10 0M62 42c4-1 6 2 10 0M80 43c4-1 6 2 10 1" fill="none" stroke="#E6E0D8" stroke-width="1.4" stroke-linecap="round"/>
  <ellipse cx="93" cy="52" rx="6" ry="2.8" transform="rotate(-30 93 52)" fill="#1D5A3D"/><ellipse cx="104" cy="52" rx="6" ry="2.8" transform="rotate(30 104 52)" fill="#2F7A55"/><circle cx="97" cy="55" r="2.4" fill="#E11D24"/><circle cx="101" cy="56" r="2.2" fill="#C8161D"/>
</svg>`;

  /* ---------- Utilitários ---------- */
  const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const norm = (t) => String(t).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9%€ ]+/g, ' ').replace(/\s+/g, ' ').trim();
  const PARAGENS = new Set('a o as os um uma de da do das dos e em no na nos nas para por com que se me te eu tu voce voces e ha qual quais quem como onde quando porque pq sobre ao aos mais muito tem teem tenho ser sao esta estao isso isto este esta qualquer algum alguma pode podes posso queria quero gostava saber diz dizer fala falar conta contar mostra mostrar ver vi la ja so sim nao me minha meu vieira'.split(' '));
  const tokens = (t) => norm(t).split(' ').filter((w) => w.length > 1 && !PARAGENS.has(w));
  /* distância de edição pequena para aceitar erros de escrita */
  const perto = (a, b) => {
    if (a === b) return true;
    if (Math.abs(a.length - b.length) > 1 || a.length < 4) return false;
    if (a.length === b.length && a.length < 6) return false; /* evita «maria» = «magia» */
    let i = 0, j = 0, erros = 0;
    while (i < a.length && j < b.length) {
      if (a[i] === b[j]) { i++; j++; continue; }
      if (++erros > 1) return false;
      if (a.length > b.length) i++; else if (b.length > a.length) j++; else { i++; j++; }
    }
    return erros + (a.length - i) + (b.length - j) <= 1;
  };
  const contem = (txt, palavras, chave) => {
    const k = norm(chave);
    if (k.includes(' ')) return (' ' + txt + ' ').includes(' ' + k + ' ') || txt.includes(k);
    return palavras.some((w) => w === k || (k.length >= 5 && w.startsWith(k.slice(0, -1))) || perto(w, k));
  };
  const lig = (href, texto) => `<a href="${esc(href)}">${esc(texto)}</a>`;
  const lista = (itens) => `<ul>${itens.map((x) => `<li>${x}</li>`).join('')}</ul>`;
  const escolhe = (arr) => arr[Math.floor(Math.random() * arr.length)];

  /* ---------- Conhecimento ---------- */
  const T = {
    ola: () => escolhe([
      'Olá, olá! Sou a Maria, a Mãe Natal da Vieira — redonda e estaladiça como a bolacha que me deu o nome. Em que posso ajudar?',
      'Boas festas! Sou a Maria. Pergunta-me sobre a história da Vieira, os produtos, as receitas ou o Natal.',
    ]),
    quem: () => 'Sou a <strong>Maria</strong>, a assistente deste site. Tenho a forma da Bolacha Maria — a favorita de todas as idades — e neste Natal visto o fato de Mãe Natal. Sei responder sobre a Vieira, os produtos, as marcas, as receitas Vieira Chef, as Box Natal e os contactos. Não sou uma pessoa: respondo com a informação que está no site.',
    historia: () => `A Vieira nasceu em <strong>1943</strong>, em Vila Nova de Famalicão, com a abertura da confeitaria e salão de chá «A Vieira de Castro», famosa pelo bolo-rei e pelo pão-de-ló. A visão do fundador, <strong>António Vieira de Castro</strong>, transformou a confeitaria numa fábrica — e de lá saíram criações icónicas como a Bolacha de Água e Sal, as Amêndoas Cláudias e os Rebuçados Flocos de Neve. Vê a linha do tempo em ${lig('a-vieira.html#historia', 'A Vieira')}.`,
    fundador: () => `O fundador foi <strong>António Vieira de Castro</strong>, que em 1943 abriu a confeitaria e salão de chá «A Vieira de Castro» em Vila Nova de Famalicão. Há fotografias dele na ${lig('a-vieira.html#memorias', 'Galeria de Memórias')}.`,
    hoje: () => `Hoje a Vieira é o <strong>maior fabricante português de bolachas, amêndoas e rebuçados</strong> e está presente em <strong>mais de 50 mercados</strong>. Continua a ser uma empresa de família, com sede em Vila Nova de Famalicão.`,
    valores: () => `Os valores da Vieira são quatro verbos: <strong>Amar</strong> (uma paixão renovada todos os dias), <strong>Cuidar</strong> (preservar e melhorar algo maior do que nós), <strong>Conhecer</strong> (procurar as melhores soluções) e <strong>Criar</strong> (inovar é uma tradição, desde 1943). Mais em ${lig('a-vieira.html#valores', 'Valores')}.`,
    sust: () => `A Vieira tem cinco compromissos de sustentabilidade:${lista(['Amêndoa 100% portuguesa, de produtores nacionais', 'Corantes de extratos 100% naturais', 'Menos plástico nas embalagens', 'Embalagens reutilizáveis (latas premium, acetatos, tubos de cartão)', 'Embalagens recicláveis'])}Lê tudo em ${lig('a-vieira.html#sustentabilidade', 'Sustentabilidade')}.`,
    memorias: () => `Na ${lig('a-vieira.html#memorias', 'Galeria de Memórias')} há 12 fotografias e desenhos de arquivo — do fundador nos anos 30 às caixas de bolachas a granel e à festa dos 75 anos, em 2018. Nesse aniversário saiu o livro «A História do nosso Sabor».`,
    natal: () => `Neste Natal, <strong>a Vieira aproxima</strong>. Na página ${lig('index.html', 'Natal Vieira')} encontras as quatro Box Natal solidárias, o Calendário do Advento com um gesto por dia e as edições especiais, como a Bolacha Maria vestida de Natal. Queres saber das boxes ou do calendário?`,
    advento: () => `O <strong>Calendário do Advento Vieira</strong> tem 24 mini bolachas e 24 surpresas digitais. No site, cada porta guarda também um pequeno gesto para aproximar quem gostamos — abre-se uma por dia até ao Natal, em ${lig('index.html#advento', 'Calendário do Advento')}.`,
    box: () => {
      const bs = D.produtos.filter((p) => p.cat === 'box-natal');
      return `Há quatro <strong>Box Natal</strong> solidárias:${lista(bs.map((b) => `<strong>${esc(b.nome.replace('Box Natal ', ''))}</strong>: ${esc(b.contem.join(', '))}`))}Por cada box, <strong>1 € reverte para o Banco Alimentar</strong>. Vê-as em ${lig('index.html#box-natal', 'Box Natal')}.`;
    },
    receitas: () => `Tenho ${D.receitas.length} receitas Vieira Chef. Algumas: ${D.receitas.slice(0, 5).map((r) => esc(r.titulo)).join(', ')}… Diz-me o nome de uma, ou a bolacha que tens em casa (Maria, Milenium ou Digestive), e eu dou-te os ingredientes. Todas estão em ${lig('receitas.html', 'Receitas')}.`,
    contactos: () => `Aqui estão os contactos da Vieira:${lista([
      '<strong>Sede:</strong> Rua do Paço, 514 – Gavião, Apartado 45, 4761-921 V. N. Famalicão · +351 252 309 680 · geral@vieiradecastro.pt',
      '<strong>Loja:</strong> Rua do Paço, 389 – Gavião, 4760-212 V. N. Famalicão · +351 252 309 696 · loja@vieiradecastro.pt'])}Também há um formulário em ${lig('contactos.html', 'Contactos')}.`,
    comprar: () => `Podes experimentar a ${lig('loja.html', 'Loja solidária')} deste site: escolhes os produtos, vês o carrinho e o Natal Solidário. É uma simulação do projeto, por isso não há pagamentos. Também lá encontras o pacote pequeno com a tua Maria personalizada.`,
    mimosa: () => `Leite com Bolacha Maria: o par mais antigo da cozinha portuguesa! No <strong>Lanche Português</strong>, a Vieira e a Mimosa ficam lado a lado no supermercado, levar os dois dá desconto e há leite Mimosa Sem Lactose para ninguém ficar de fora. Vê tudo em ${lig('lanche.html', 'Lanche Português')}.`,
    jogo: () => `Gostas de jogar? Em ${lig('lanche.html#damas', 'Lanche Português')} há <strong>Damas do lanche</strong>, Bolacha Maria contra leite Mimosa, e o <strong>Mergulho perfeito</strong>: tens de molhar a Maria no leite sem a deixar afundar. Aviso: é viciante.`,
    personalizar: () => `Podes criar a tua própria <strong>Bolacha Maria</strong> em ${lig('personalizar.html', 'Personalizar')}: desenhas à mão (ou carregas uma fotografia, ou usas carimbos de Natal), gravas um título até 13 letras, escreves uma dedicatória e escolhes a embalagem. No fim, descarregas a imagem da tua bolacha. É um conceito deste projeto, por isso as encomendas não estão ativas.`,
    emprego: () => `Para falares com a Vieira sobre trabalho, usa o formulário em ${lig('contactos.html', 'Contactos')}.`,
    gluten: () => 'Toda a gama de <strong>Chocolates e Amêndoas</strong> é isenta de glúten. Para as bolachas, consulta a lista de ingredientes no rótulo de cada embalagem.',
    alergenios: () => 'Os produtos Vieira podem conter alergénios. A lista completa de ingredientes e alergénios está no rótulo de cada embalagem. Se tiveres uma alergia, confirma sempre no rótulo.',
    vegan: () => 'Grande parte dos produtos é adaptada a vegetarianos, e alguns são veganos — por exemplo, a Bolacha Maria Sem Açúcar e a nova Água e Sal de Natal. A informação de cada produto está no rótulo da embalagem.',
    conservar: () => 'Guarda os produtos Vieira em local seco e fresco, ao abrigo da luz solar direta. Assim ficam estaladiços até à última bolacha!',
    ogm: () => 'Todos os produtos Vieira são livres de organismos geneticamente modificados (OGM).',
    reciclar: () => 'Todas as embalagens Vieira são recicláveis. Separa bem os materiais para a reciclagem correr bem — e algumas, como as latas e os tubos, merecem uma segunda vida!',
    piada: () => escolhe([
      'Sabes porque é que a Bolacha Maria nunca se zanga? Porque é sempre muito… <em>bem-disposta ao pequeno-almoço</em>!',
      'O que disse a Bolacha Maria ao copo de leite? «Contigo até me desfaço!»',
      'Porque é que os Flocos de Neve vão sempre embrulhados? Para não se constiparem no inverno!',
      'Qual é o desporto preferido da Bolacha Maria? Mergulho. Em leite, claro.',
      'O que disse a Água e Sal à Cream Cracker? «Contigo, tudo fica mais crocante.»',
      'Porque é que a Bolacha Maria não vai ao ginásio? Porque já está sempre em forma… redonda!',
      'Sabes qual é a bolacha mais organizada? A Princesa: tem tudo em sortido!',
    ]),
    obrigado: () => escolhe(['De nada! Se precisares, estou aqui ao lado, a tostar devagarinho.', 'Foi um prazer! Boas festas e um Natal cheio de sabor.']),
    adeus: () => 'Até já! Boas festas — e não te esqueças de deixar uma bolacha ao lado do leite para o Pai Natal.',
    sentimento: () => 'Estou estaladiça e cheia de espírito natalício, obrigada! E tu, em que te posso ajudar?',
  };

  const INTENCOES = [
    ['ola', ['ola', 'bom dia', 'boa tarde', 'boa noite', 'hey', 'oi', 'boas', 'saudacoes', 'hello']],
    ['quem', ['quem es', 'quem e voce', 'como te chamas', 'teu nome', 'es um robo', 'es real', 'es humana', 'ia', 'chatbot', 'assistente']],
    ['sentimento', ['como estas', 'tudo bem', 'como vai']],
    ['fundador', ['fundador', 'fundou', 'antonio', 'criou a empresa', 'dono']],
    ['historia', ['historia', 'origem', 'fundada', 'comecou', 'inicio', '1943', 'confeitaria', 'antiga', 'passado', 'quando nasceu', 'anos']],
    ['hoje', ['maior fabricante', 'mercados', 'paises', 'exporta', 'exportacao', 'internacional', 'mundo', 'empresa', 'dimensao']],
    ['valores', ['valores', 'amar', 'cuidar', 'conhecer', 'criar', 'missao']],
    ['sust', ['sustentabilidade', 'sustentavel', 'ambiente', 'ambiental', 'plastico', 'planeta', 'corantes', 'natural', 'upcycling', 'reutilizavel', 'futuro']],
    ['memorias', ['memorias', 'galeria', 'fotografias', 'fotos', 'arquivo', 'livro', '75 anos']],
    ['advento', ['calendario', 'advento', 'porta', 'portas', 'gesto']],
    ['box', ['box', 'boxes', 'cabaz', 'cabazes', 'prenda', 'prendas', 'presente', 'presentes', 'oferecer', 'solidaria', 'solidarias', 'nariz vermelho', 'banco alimentar', 'magia', 'amizade']],
    ['natal', ['natal', 'campanha', 'aproxima', 'festas', 'consoada', 'mae natal', 'pai natal', 'dezembro']],
    ['receitas', ['receita', 'receitas', 'sobremesa', 'sobremesas', 'cozinhar', 'doce', 'doces', 'bolo', 'tarte', 'vieira chef', 'chef', 'fazer em casa']],
    ['contactos', ['contacto', 'contactos', 'contato', 'telefone', 'telemovel', 'email', 'mail', 'morada', 'endereco', 'onde ficam', 'localizacao', 'sede', 'ligar', 'falar com', 'fabrica', 'onde fica', 'visitar']],
    ['mimosa', ['mimosa', 'leite', 'lanche', 'lanche portugues', 'lactogal', 'sem lactose', 'parceria', 'parcerias', 'molhar']],
    ['comprar', ['comprar', 'compra', 'encomendar', 'encomenda', 'preco', 'precos', 'custa', 'custam', 'loja online', 'loja', 'vender', 'vende', 'onde encontro', 'supermercado', 'entregas', 'envio']],
    ['personalizar', ['personalizar', 'personalizada', 'personalizadas', 'personalizacao', 'criar bolacha', 'criar a minha', 'minha bolacha', 'desenhar', 'desenho', 'foto na bolacha', 'nome na bolacha', 'gravar', 'dedicatoria', 'customizar']],
    ['emprego', ['emprego', 'trabalhar', 'trabalho', 'candidatura', 'candidatar', 'vaga', 'vagas', 'recrutamento', 'estagio', 'carreira']],
    ['gluten', ['gluten', 'celiaco', 'celiacos']],
    ['alergenios', ['alergenios', 'alergia', 'alergias', 'alergico', 'ingredientes']],
    ['vegan', ['vegan', 'vegano', 'vegana', 'vegetariano', 'vegetariana', 'lactose']],
    ['conservar', ['conservar', 'guardar', 'validade', 'humidade']],
    ['ogm', ['ogm', 'transgenico', 'geneticamente']],
    ['reciclar', ['reciclar', 'reciclavel', 'reciclaveis', 'reciclagem', 'ecoponto']],
    ['piada', ['piada', 'anedota', 'graca', 'engracada', 'rir', 'diverte', 'aborrecido']],
    ['jogo', ['jogo', 'jogar', 'jogos', 'damas', 'mergulho', 'brincar']],
    ['obrigado', ['obrigado', 'obrigada', 'obg', 'agradeco', 'fixe', 'top', 'perfeito', 'otimo']],
    ['adeus', ['adeus', 'tchau', 'xau', 'ate logo', 'ate ja', 'bye']],
  ];

  const ALIAS_MARCA = { 'agua e sal': 'agua-e-sal', 'agua sal': 'agua-e-sal', 'flocos': 'flocos-de-neve', 'flocos de neve': 'flocos-de-neve', 'claudias': 'claudias', 'claudia': 'claudias', 'princesa': 'princesa', 'sortido': 'princesa', 'cream cracker': 'cream-cracker', 'cracker': 'cream-cracker', 'picks': 'picks', 'circus': 'circus', 'vieira chef': 'vieira-chef', 'bolacha maria': 'maria', 'bolachas maria': 'maria' };
  const CAT_ALIAS = { bolachas: 'bolachas', bolacha: 'bolachas', amendoas: 'chocolates-e-amendoas', amendoa: 'chocolates-e-amendoas', chocolates: 'chocolates-e-amendoas', chocolate: 'chocolates-e-amendoas', rebucados: 'rebucados', rebucado: 'rebucados', snacks: 'snacks', snack: 'snacks', aperitivos: 'snacks' };
  const BOLACHA_RECEITA = { maria: 'maria', milenium: 'milenium', digestive: 'digestive', digestiva: 'digestive' };

  const marcaResposta = (m) => `<strong>${esc(m.nome)}</strong> — <em>${esc(m.frase)}</em>. ${esc(m.texto)}${lista(m.gama.map(esc))}Mais em ${lig('marcas.html#' + m.id, 'Marcas · ' + m.nome)}.`;
  const receitaResposta = (r) => `<strong>${esc(r.titulo)}</strong><br>${esc(r.intro)}<p class="maria-sub">Ingredientes</p>${lista(r.ings.map(esc))}<p class="maria-sub">Preparação</p><ol>${r.passos.map((p) => `<li>${esc(p)}</li>`).join('')}</ol>Bom apetite! Vê a fotografia em ${lig('receitas.html', 'Receitas')}.`;
  const produtoResposta = (p) => `<strong>${esc(p.nome)}</strong>${p.peso ? ' · ' + esc(p.peso) : ''} (${esc(D.cats[p.cat])})<br>${esc(p.desc)}${p.contem && p.contem.length ? `<br><strong>Contém:</strong> ${esc(p.contem.join(', '))}.` : ''}${p.extra && p.extra.length ? '<br>' + esc(p.extra.join(' ')) : ''}<br>${lig('produtos.html#' + p.cat, 'Ver em Produtos')}`;

  const pontuaTexto = (txt, palavras, alvo) => {
    const ts = tokens(alvo);
    if (!ts.length) return 0;
    let n = 0;
    for (const t of ts) if (palavras.some((w) => w === t || perto(w, t) || (t.length > 5 && w.length > 4 && (t.startsWith(w) || w.startsWith(t))))) n++;
    return n / ts.length;
  };

  const responde = (pergunta) => {
    const txt = norm(pergunta);
    const palavras = txt.split(' ');
    if (!txt) return { html: 'Escreve-me uma pergunta e eu respondo num instante.' };
    const temReceita = /receit|sobremes|ingredient|como (se )?faz|fazer/.test(txt);

    /* 1. Receita pelo nome */
    let melhorR = null, pr = 0;
    const curta = tokens(txt).length <= 3;
    for (const r of D.receitas) {
      const s = pontuaTexto(txt, palavras, r.titulo.replace(/Bolacha|Vieira Chef|Maria|Milenium|Digestive|Chocolates?|\bcom\b|\bde\b|\d/gi, ' '));
      if (s > pr) { pr = s; melhorR = r; }
    }
    if (melhorR && (pr >= .99 || ((temReceita || curta) && pr >= .5))) return { html: receitaResposta(melhorR), chips: ['Outra receita', 'Receitas com Milenium', 'Box Natal'] };

    /* 2. Receitas por bolacha */
    if (temReceita) {
      for (const [k, b] of Object.entries(BOLACHA_RECEITA)) {
        if (palavras.some((w) => perto(w, k))) {
          const rs = D.receitas.filter((r) => r.bolacha === b);
          return { html: `Com bolacha ${esc(k.charAt(0).toUpperCase() + k.slice(1))} tenho ${rs.length} receitas:${lista(rs.map((r) => esc(r.titulo)))}Qual queres? Diz-me o nome e dou-te os ingredientes e os passos.`, chips: rs.slice(0, 3).map((r) => r.titulo) };
        }
      }
    }

    /* 2b. Uma Box Natal em concreto */
    if (/box|cabaz|caixa/.test(txt)) {
      const b = D.produtos.find((p) => p.cat === 'box-natal' && palavras.some((w) => perto(w, norm(p.nome.replace('Box Natal ', '')))));
      if (b) return { html: produtoResposta(b) + (/custa|preco|valor|euros?/.test(txt) ? '<br>O preço está na loja online oficial da Vieira.' : ''), chips: ['Outras Box Natal', 'Calendário do Advento', 'Onde comprar'] };
    }

    /* 3. Intenções gerais (antes das marcas, para «quem és, Maria?») */
    let melhorI = null, pi = 0;
    for (const [nome, chaves] of INTENCOES) {
      let s = 0;
      for (const c of chaves) if (contem(txt, palavras, c)) s += c.includes(' ') ? 2.2 : 1;
      if (s > pi) { pi = s; melhorI = nome; }
    }
    const fortes = ['mimosa', 'personalizar', 'sentimento', 'adeus', 'quem', 'contactos', 'comprar', 'emprego', 'gluten', 'alergenios', 'vegan', 'conservar', 'ogm', 'box', 'advento', 'piada', 'fundador', 'sust', 'valores'];

    /* 4. Marca */
    let marcaId = null;
    for (const [a, id] of Object.entries(ALIAS_MARCA)) if (contem(txt, palavras, a)) { marcaId = id; break; }
    if (!marcaId && /\bmaria\b/.test(txt) && !/quem|chamas|nome|es tu|ola maria|obrigad|como estas|tudo bem|adeus|bom dia|boa tarde|boa noite/.test(txt)) marcaId = 'maria';
    if (marcaId && !(melhorI && fortes.includes(melhorI) && pi >= (melhorI === 'personalizar' ? 1 : 2))) {
      const m = D.marcas.find((x) => x.id === marcaId);
      if (m) return { html: marcaResposta(m), chips: ['Receitas com ' + (marcaId === 'maria' ? 'Maria' : 'Milenium'), 'Onde comprar', 'Outras marcas'] };
    }

    /* 5. Produto específico */
    let melhorP = null, pp = 0;
    for (const p of D.produtos) {
      const s = pontuaTexto(txt, palavras, p.nome);
      if (s > pp) { pp = s; melhorP = p; }
    }
    if (melhorP && pp >= .99 && !(melhorI && fortes.includes(melhorI) && pi >= (melhorI === 'personalizar' ? 1 : 2))) return { html: produtoResposta(melhorP), chips: ['Onde comprar', 'Ver Box Natal'] };

    if (melhorI && pi >= 1) {
      const chipsPor = {
        ola: ['A história da Vieira', 'Box Natal', 'Conta uma piada'], quem: ['A história da Vieira', 'Receitas', 'Contactos'],
        historia: ['Quem foi o fundador?', 'Valores', 'Galeria de Memórias'], natal: ['Box Natal', 'Calendário do Advento', 'Receitas de Natal'],
        box: ['Calendário do Advento', 'Onde comprar'], receitas: ['Receitas com Maria', 'Receitas com Milenium', 'Receitas com Digestive'],
        contactos: ['Onde comprar', 'Lanche Português'], comprar: ['Lanche Português', 'Box Natal'], mimosa: ['Quero jogar', 'Receitas com Maria'],
        piada: ['Outra piada!', 'Quero jogar'], jogo: ['Conta uma piada', 'Lanche Português'],
      };
      return { html: T[melhorI](), chips: chipsPor[melhorI] || ['Box Natal', 'Uma receita', 'Contactos'] };
    }

    /* 6. Categoria de produtos */
    for (const [a, c] of Object.entries(CAT_ALIAS)) {
      if (palavras.some((w) => w === a)) {
        const ps = D.produtos.filter((p) => p.cat === c);
        return { html: `Em <strong>${esc(D.cats[c])}</strong> temos:${lista(ps.map((p) => esc(p.nome + (p.peso ? ' ' + p.peso : ''))))}${lig('produtos.html#' + c, 'Ver todos em Produtos')}`, chips: ['Onde comprar', 'Uma receita'] };
      }
    }
    const chave = tokens(txt).filter((w) => w.length >= 5);
    if (chave.length) {
      const ps = D.produtos.filter((p) => chave.some((w) => norm(p.nome).split(' ').some((n) => perto(n, w))));
      const rs = D.receitas.filter((r) => chave.some((w) => perto(r.bolacha, w)));
      if (ps.length) return { html: `Encontrei:${lista(ps.map((p) => `<strong>${esc(p.nome)}</strong>${p.peso ? ' · ' + esc(p.peso) : ''} — ${esc(p.desc.split('. ')[0])}.`))}${rs.length ? `E receitas com esta bolacha: ${rs.map((r) => esc(r.titulo)).join(', ')}.<br>` : ''}${lig('produtos.html', 'Ver em Produtos')}`, chips: rs.length ? rs.slice(0, 2).map((r) => r.titulo).concat('Onde comprar') : ['Onde comprar', 'Uma receita'] };
    }
    if (/produt|gama|catalogo|vendem|fazem/.test(txt)) {
      return { html: `A Vieira faz bolachas, chocolates e amêndoas, rebuçados e snacks — e no Natal, as Box Natal. Em ${lig('produtos.html', 'Produtos')} estão os 30 mais emblemáticos. Queres saber de alguma categoria?`, chips: ['Bolachas', 'Amêndoas', 'Rebuçados', 'Snacks'] };
    }

    return {
      html: escolhe(['Hum, essa ainda não sei responder — sou uma bolacha, não uma enciclopédia! ', 'Essa escapou-me entre as migalhas. ']) +
        'Posso ajudar com a história da Vieira, os produtos e as marcas, receitas, o Natal e as Box Natal, ou os contactos.',
      chips: ['A história da Vieira', 'Box Natal', 'Uma receita', 'Contactos'],
    };
  };
  window.mariaResponde = responde; /* para testes */

  /* ---------- Interface ---------- */
  const raiz = document.createElement('div');
  raiz.className = 'maria';
  raiz.innerHTML = `
    <div class="maria-convite" id="maria-convite" hidden><span>Olá! Sou a <strong>Maria</strong>. Posso ajudar?</span><button type="button" aria-label="Fechar convite" id="maria-convite-x">×</button></div>
    <button class="maria-botao" type="button" id="maria-abrir" aria-expanded="false" aria-controls="maria-janela" aria-label="Falar com a Maria, a assistente do site">${avatar('b')}</button>
    <section class="maria-janela" id="maria-janela" role="dialog" aria-modal="false" aria-labelledby="maria-nome" hidden>
      <header class="maria-topo">
        <div class="maria-topo__av">${avatar('h')}</div>
        <div><h2 id="maria-nome">Maria</h2><p>A Mãe Natal da Vieira · responde num instante</p></div>
        <button type="button" class="maria-fechar" id="maria-fechar" aria-label="Fechar conversa"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
      </header>
      <div class="maria-log" id="maria-log" role="log" aria-live="polite"></div>
      <div class="maria-chips" id="maria-chips"></div>
      <form class="maria-form" id="maria-form" autocomplete="off">
        <label class="sr-only" for="maria-input">Escreve a tua pergunta</label>
        <input id="maria-input" type="text" maxlength="300" placeholder="Pergunta à Maria…">
        <button type="submit" aria-label="Enviar"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button>
      </form>
      <p class="maria-nota">Respostas automáticas com a informação deste site.</p>
    </section>`;
  document.body.appendChild(raiz);

  const abrir = raiz.querySelector('#maria-abrir');
  const janela = raiz.querySelector('#maria-janela');
  const log = raiz.querySelector('#maria-log');
  const chipsEl = raiz.querySelector('#maria-chips');
  const form = raiz.querySelector('#maria-form');
  const input = raiz.querySelector('#maria-input');
  const convite = raiz.querySelector('#maria-convite');
  let iniciada = false;

  const rola = () => { log.scrollTop = log.scrollHeight; };
  const msgMaria = (html) => {
    const m = document.createElement('div');
    m.className = 'maria-msg maria-msg--ela';
    m.innerHTML = `<span class="maria-msg__av">${avatar('m' + log.children.length)}</span><div class="maria-bolha">${html}</div>`;
    log.appendChild(m); rola();
  };
  const msgTu = (texto) => {
    const m = document.createElement('div');
    m.className = 'maria-msg maria-msg--tu';
    const b = document.createElement('div'); b.className = 'maria-bolha'; b.textContent = texto;
    m.appendChild(b); log.appendChild(m); rola();
  };
  const mostraChips = (cs) => {
    chipsEl.innerHTML = '';
    for (const c of cs || []) {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'maria-chip'; b.textContent = c;
      b.addEventListener('click', () => pergunta(c));
      chipsEl.appendChild(b);
    }
  };
  const pensa = () => {
    const t = document.createElement('div');
    t.className = 'maria-msg maria-msg--ela maria-pensa';
    t.innerHTML = `<span class="maria-msg__av">${avatar('t')}</span><div class="maria-bolha" aria-label="A Maria está a escrever"><i></i><i></i><i></i></div>`;
    log.appendChild(t); rola(); return t;
  };
  let ocupada = false;
  const pergunta = (texto) => {
    texto = String(texto).trim();
    if (!texto || ocupada) return;
    ocupada = true;
    msgTu(texto); mostraChips([]);
    const p = pensa();
    let r;
    try { r = responde(texto === 'Outra receita' || texto === 'Uma receita' ? 'receitas' : texto === 'Outras marcas' ? 'marcas' : texto === 'Outras Box Natal' ? 'box natal' : texto); }
    catch (e) { r = { html: 'Ups, desfiz-me em migalhas! Tenta perguntar de outra forma.' }; }
    if (texto === 'Outras marcas') r = { html: `As marcas Vieira:${lista(D.marcas.map((m) => `${esc(m.nome)} — <em>${esc(m.frase)}</em>`))}Diz-me o nome de uma para saberes mais.`, chips: ['Maria', 'Flocos de Neve', 'Picks'] };
    setTimeout(() => { p.remove(); msgMaria(r.html); mostraChips(r.chips); ocupada = false; }, 500 + Math.min(900, r.html.length * 1.2));
  };

  const setAberta = (aberta) => {
    janela.hidden = !aberta;
    abrir.setAttribute('aria-expanded', String(aberta));
    raiz.classList.toggle('is-aberta', aberta);
    convite.hidden = true;
    if (aberta && !iniciada) {
      iniciada = true;
      msgMaria('Olá! Sou a <strong>Maria</strong>, a Mãe Natal da Vieira — tenho a forma da bolacha mais querida de Portugal. Pergunta-me o que quiseres sobre a Vieira, os produtos, as receitas ou o Natal.');
      mostraChips(['Criar a minha bolacha', 'A história da Vieira', 'Box Natal', 'Conta uma piada']);
    }
    if (aberta) setTimeout(() => input.focus(), 50); else abrir.focus();
  };
  abrir.addEventListener('click', () => setAberta(janela.hidden));
  raiz.querySelector('#maria-fechar').addEventListener('click', () => setAberta(false));
  janela.addEventListener('keydown', (e) => { if (e.key === 'Escape') setAberta(false); });
  form.addEventListener('submit', (e) => { e.preventDefault(); const v = input.value; input.value = ''; pergunta(v); });
  raiz.querySelector('#maria-convite-x').addEventListener('click', () => { convite.hidden = true; try { sessionStorage.setItem('maria-convite', '1'); } catch (e) {} });
  convite.addEventListener('click', (e) => { if (e.target.id !== 'maria-convite-x') setAberta(true); });
  let visto = false;
  try { visto = sessionStorage.getItem('maria-convite') === '1'; } catch (e) {}
  /* o convite já não aparece sozinho: a Maria chama a atenção a mexer-se */
}
