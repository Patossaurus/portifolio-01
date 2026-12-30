export type Lang = 'pt' | 'en';

export type ProjectCategory = 'all' | 'diegetic' | 'systems';

export interface LocalizedText {
  pt: string;
  en: string;
}

export interface CaseBlock {
  src: string;
  caption?: LocalizedText;
  isGif?: boolean;
}

export interface ShippedProject {
  id: string;
  index: string;
  title: string;
  year: string;
  // shipped: à venda | early: à venda e em desenvolvimento | wip: sem jogo para baixar ou comprar
  status?: 'shipped' | 'early' | 'wip';
  category: 'diegetic' | 'systems';
  genre: LocalizedText;
  tagline: LocalizedText;
  summary: LocalizedText;
  uxHighlight: LocalizedText;
  curiosities: { pt: string[]; en: string[] };
  uxMetrics: { label: LocalizedText; value: string }[];
  coverImage: string;
  secondaryImage?: string;
  extraImages?: string[];
  caseBlocks?: CaseBlock[];
  gifPreview?: string;
  trailerYoutubeId?: string;
  accentColor: string;
  platforms: string;
  languages: LocalizedText;
  price: string;
  stack: string[];
  githubUrl: string;
  itchUrl: string;
  soundtrackUrl?: string;
  demoUrl?: string;
  demoBadge?: LocalizedText;
  duckHint?: LocalizedText;
}

export interface WorkbenchProject {
  id: string;
  code: string;
  title: string;
  status: LocalizedText;
  genre: LocalizedText;
  pitch: LocalizedText;
  uxHighlight: LocalizedText;
  curiosities: { pt: string[]; en: string[] };
  coverImage: string;
  extraImages?: string[];
  gif: string;
  accent: string;
  stack: string[];
  repoUrl?: string;
}

export interface SoundtrackPack {
  id: string;
  freq: string;
  title: string;
  game: string;
  tracks: string;
  vibe: LocalizedText;
  itchUrl: string;
  baseHz: number;
  chord: number[];
}

export const SHIPPED_PROJECTS: ShippedProject[] = [
  {
    id: 'hellcome',
    index: '01',
    title: 'HELLCOME TO TRANSYLVANIA',
    year: '2026',
    status: 'shipped',
    category: 'diegetic',
    genre: { pt: 'Recepção de Horror · Hotel de Monstros', en: 'Front-Desk Monster Hotel Horror' },
    tagline: {
      pt: 'Todo monstro é bem-vindo. Nem todo hóspede é um monstro.',
      en: 'Every monster is welcome. Not every guest is a monster.'
    },
    summary: {
      pt: 'Você assume a recepção do único hotel da Transilvânia que só recebe criaturas da noite. Vampiros, lobisomens, múmias e bruxas pagam em dia — o problema são os hóspedes que copiaram o rosto de alguém. Este case abre o caderno completo do jogo: a primeira versão que ficou séria demais, o teste de estilo com quatro vampiros, caricaturas, a recepção em 3D e a interface que mora em cima do balcão.',
      en: 'You run the front desk of Transylvania’s only hotel exclusively for creatures of the night. Some guests are not monsters—they copied a real guest’s face. This case opens the complete making-of sketchbook: the overly serious first prototype, the four-vampire style test, caricatures, the 3D front desk, diegetic counter UI, and launch trailer.'
    },
    uxHighlight: {
      pt: 'Interface que mora em cima do balcão: zero tutoriais invasivos — o jogador aprende pelo gesto físico de consultar o terminal CRT, inspecionar anomalias com a lupa, tirar a chave certa do quadro de caixões e decidir sob a pressão do pavio queimando.',
      en: 'An interface that lives physically on the counter: zero intrusive tutorials—players learn by querying the CRT terminal, inspecting tells with the magnifying glass, pulling the right coffin key, and deciding before the bomb fuse burns down.'
    },
    curiosities: {
      pt: [
        'Making-of completo: rascunhos de caderno, protótipo descartado, teste de estilo com 4 vampiros, elenco, anomalias e recepção 3D.',
        'Rádio 56.3 (Rádio Saudade): 6 faixas autorais de valsa, bolero e tango, de graça.',
        '🦆 Easter egg clássico: o patinho amarelo sem nome vigia o balcão em cima do monitor esquerdo.'
      ],
      en: [
        'Full making-of breakdown: sketchbook pages, scrapped first prototype, 4-vampire style test, cast, anomalies, and 3D front desk.',
        'Station 56.3 (Rádio Saudade): 6 original old-time radio waltz, bolero & tango tracks, free.',
        '🦆 Signature easter egg: the unnamed yellow rubber duck watches over the desk atop the left monitor.'
      ]
    },
    uxMetrics: [
      { label: { pt: 'Estrutura', en: 'Loop' }, value: '10 Noites + Infinito' },
      { label: { pt: 'Interface', en: 'UI Paradigm' }, value: 'Terminal CRT + Bestiário' },
      { label: { pt: 'Easter Egg', en: 'Signature' }, value: '🦆 Patinho no Monitor' }
    ],
    coverImage: './media/cases/hellcome/01-abertura.jpg',
    caseBlocks: [
      { src: './media/cases/hellcome/01-abertura.jpg' },
      { src: './media/cases/hellcome/02-resumo.jpg' },
      {
        src: './media/cases/hellcome/04-chegada.webp',
        isGif: true,
        caption: {
          pt: 'Todo hóspede toca o sino e se apresenta no balcão.',
          en: 'Every guest rings the bell and introduces themselves.'
        }
      },
      { src: './media/cases/hellcome/05-prototipo.jpg' },
      { src: './media/cases/hellcome/06-vampiro.jpg' },
      { src: './media/cases/hellcome/07-estilos.jpg' },
      { src: './media/cases/hellcome/08-do-traco-ao-jogo.webp', isGif: true },
      { src: './media/cases/hellcome/09-elenco.jpg' },
      { src: './media/cases/hellcome/10-caricaturas.jpg' },
      { src: './media/cases/hellcome/11-anomalias.jpg' },
      {
        src: './media/cases/hellcome/12-lupa.webp',
        isGif: true,
        caption: {
          pt: 'A lupa revela o que o rosto tenta esconder.',
          en: 'The magnifying glass shows what the face hides.'
        }
      },
      { src: './media/cases/hellcome/13-boneca.jpg' },
      { src: './media/cases/hellcome/14-recepcao.jpg' },
      { src: './media/cases/hellcome/15-recepcao.jpg' },
      { src: './media/cases/hellcome/16-recepcao-viva.webp', isGif: true },
      { src: './media/cases/hellcome/17-itens.jpg' },
      { src: './media/cases/hellcome/18-ciclo.jpg' },
      {
        src: './media/cases/hellcome/19-ataque.webp',
        isGif: true,
        caption: {
          pt: 'Recusou o hóspede errado: espere o vermelho e atire.',
          en: 'You turned away the wrong one. Wait for the red, then shoot.'
        }
      },
      { src: './media/cases/hellcome/20-interface.jpg' },
      {
        src: './media/cases/hellcome/21-mercador.webp',
        isGif: true,
        caption: {
          pt: 'Noite sim, noite não, alguém abre uma maleta sobre o balcão.',
          en: 'Every other night, someone opens a suitcase on the counter.'
        }
      },
      { src: './media/cases/hellcome/22-trailer.jpg' },
      { src: './media/cases/hellcome/23-galeria.jpg' },
      { src: './media/cases/hellcome/24-final.jpg' }
    ],
    trailerYoutubeId: 'zLGyrUR9FPY',
    accentColor: '#FF6B1A',
    platforms: 'Windows · Web Demo',
    languages: { pt: 'PT-BR · EN', en: 'EN · PT-BR' },
    price: '$5',
    stack: ['Horror', 'Game UI', 'Art Direction', 'Character Design'],
    githubUrl: 'https://github.com/Patossaurus/hellcome-to-transylvania-jogo',
    itchUrl: 'https://patossaur.itch.io/hellcome-to-transylvania',
    demoUrl: 'https://patossaur.itch.io/hellcome-to-transylvania-demo',
    duckHint: { pt: '🦆 Patinho vigiando em cima do monitor esquerdo', en: '🦆 Rubber duck perched on the left monitor' }
  },
  {
    id: 'hatch-haggler',
    index: '02',
    title: 'THE HATCH & THE HAGGLER',
    year: '2026',
    status: 'early',
    category: 'diegetic',
    genre: { pt: 'Dungeon Crawler Roguelite · Art, UI & Process', en: 'Indie Dungeon Crawler · Art, UI & Process' },
    tagline: {
      pt: 'O mercador do Hellcome mudou de emprego. Agora ele tem loja própria, balcão e um alçapão no chão.',
      en: 'A dungeon crawler that starts at the counter. The merchant from Hellcome now has his own shop—and a hatch in the floor.'
    },
    summary: {
      pt: 'Um dungeon crawler roguelite que começa do lado do cliente no balcão do mercador. Escolha seu herói, arrume o que couber na mochila e desça pelo alçapão com uma tocha na mão. Este case abre o caderno completo: os seis testes de logo, os heróis em caricatura, a mesma adaga em quatro versões, as masmorras em 3D, a UI de combate em anel e até as artes que foram para a lixeira.',
      en: 'A dungeon crawler roguelite that starts at the counter. Pick a hero, pack everything you can carry, and drop down the hatch torch in hand. This case opens the full making-of sketchbook: six logo tests, hero caricatures, four versions of the same dagger, 3D dungeons, ring-combat UI, and the art that ended up in the bin.'
    },
    uxHighlight: {
      pt: 'Economia diegética + combate tátil em anel: acerte o branco, desvie do vermelho e mantenha o combo vivo enquanto tudo o que você vê sobre o balcão precisa caber fisicamente na sua mochila.',
      en: 'Diegetic counter economy + tactile ring combat: hit the white, dodge the red, keep the combo alive, and physically pack everything you buy straight into your bag.'
    },
    curiosities: {
      pt: [
        'Demo gratuita jogável direto no navegador cobrindo os três primeiros andares (e jogo completo em desenvolvimento para Windows e macOS).',
        'Making-of transparente: 6 estudos de logo, 4 ranks de itens, arenas em 3D e uma seção inteira com artes descartadas (incluindo a cavaleira com uma mão a mais).',
        'Spin-off direto do mercador misterioso de Hellcome to Transylvania.'
      ],
      en: [
        'Free playable browser demo covering the first three floors (plus full game in development for Windows & macOS with free updates).',
        'Transparent making-of: 6 logo studies, 4 item rank tiers, 3D arenas, and an entire bin section of scrapped art (including the knight with an extra hand).',
        'Direct spin-off starring the shady suitcase merchant from Hellcome to Transylvania.'
      ]
    },
    uxMetrics: [
      { label: { pt: 'Demo', en: 'Demo' }, value: 'Grátis no Navegador' },
      { label: { pt: 'Combate', en: 'Combat' }, value: 'Anel de Timing' },
      { label: { pt: 'Making-Of', en: 'Process' }, value: '23 Blocos de Processo' }
    ],
    coverImage: './media/cases/hatch/01-abertura.jpg',
    caseBlocks: [
      { src: './media/cases/hatch/01-abertura.jpg' },
      { src: './media/cases/hatch/02-resumo.jpg' },
      {
        src: './media/cases/hatch/03-masmorra.webp',
        isGif: true,
        caption: {
          pt: 'Alçapão abaixo, tocha na mão.',
          en: 'Down the hatch, torch in hand.'
        }
      },
      { src: './media/cases/hatch/04-origem.jpg' },
      { src: './media/cases/hatch/05-mercador.jpg' },
      { src: './media/cases/hatch/06-logo.jpg' },
      { src: './media/cases/hatch/07-do-traco-ao-jogo.webp', isGif: true },
      { src: './media/cases/hatch/08-herois.jpg' },
      { src: './media/cases/hatch/09-caricaturas.jpg' },
      { src: './media/cases/hatch/10-ranks.jpg' },
      {
        src: './media/cases/hatch/11-anel.webp',
        isGif: true,
        caption: {
          pt: 'Acerte o branco, desvie do vermelho e mantenha o combo vivo.',
          en: 'Hit the white, dodge the red, keep the combo going.'
        }
      },
      { src: './media/cases/hatch/12-anel.jpg' },
      { src: './media/cases/hatch/13-itens.jpg' },
      { src: './media/cases/hatch/14-lugares.jpg' },
      { src: './media/cases/hatch/15-arenas.jpg' },
      { src: './media/cases/hatch/16-monstros.jpg' },
      { src: './media/cases/hatch/17-loja-viva.webp', isGif: true },
      { src: './media/cases/hatch/18-ciclo.jpg' },
      {
        src: './media/cases/hatch/19-bau.webp',
        isGif: true,
        caption: {
          pt: 'Tudo o que você vê aqui, você precisa carregar.',
          en: 'Everything you see here, you have to carry.'
        }
      },
      { src: './media/cases/hatch/20-interface.jpg' },
      { src: './media/cases/hatch/21-lixeira.jpg' },
      { src: './media/cases/hatch/22-galeria.jpg' },
      { src: './media/cases/hatch/23-final.jpg' }
    ],
    accentColor: '#FFC83D',
    platforms: 'Web Demo · Windows · macOS',
    languages: { pt: 'PT-BR · EN', en: 'EN · PT-BR' },
    price: '$5',
    stack: ['Roguelite', 'Game UI', 'Art Direction', 'Dungeon Crawler'],
    githubUrl: 'https://github.com/Patossaurus/the-hatch-and-the-haggler-jogo',
    itchUrl: 'https://patossaur.itch.io/the-hatch-and-the-haggler',
    demoUrl: 'https://patossaur.itch.io/the-hatch-and-the-haggler-demo',
    demoBadge: { pt: 'DEMO NO NAVEGADOR', en: 'BROWSER DEMO' }
  },
  {
    id: 'monsters-gambit',
    index: '09',
    title: "MONSTER'S GAMBIT",
    year: '2026',
    status: 'shipped',
    category: 'diegetic',
    genre: { pt: 'Xadrez com Cartas · Marca, Arte & UI', en: 'Chess with Cards · Brand, Art & UI' },
    tagline: {
      pt: 'No xadrez, gambito é o peão que você oferece. Aqui, o peão morde.',
      en: 'In chess, a gambit is a pawn you offer. Here, the pawn bites back.'
    },
    summary: {
      pt: 'Xadrez de verdade em que as cartas mandam, à luz de vela, contra quatorze monstros que trapaceiam. Vire uma carta: ela diz quantas jogadas você faz, tira a sua vez ou gira o tabuleiro e troca os lados. O case mostra o caminho da marca, do peão comum ao peão que morde, e a interface que mora em cima da mesa.',
      en: 'Real chess where the cards rule, by candlelight, against fourteen monsters who cheat. Flip a card: it tells you how many moves you get, takes your turn away, or spins the board and trades sides. The case follows the brand from plain pawn to the pawn that bites, and an interface that lives on the table.'
    },
    uxHighlight: {
      pt: 'A interface senta à mesa: o tempo é um pavio, recusar uma carta custa uma vela e o xeque pede o sino. Só aparece botão para o que dá para fazer agora.',
      en: 'The interface sits at the table: time is a fuse, refusing a card costs a candle, and check asks for the bell. Only what you can do right now gets a button.'
    },
    curiosities: {
      pt: [
        'O apóstrofo do logo é uma presa, e o I de GAMBIT é o peão-símbolo.',
        'As cartas e os quinze selos de poder são da mesma família, com o mesmo contorno e a mesma luz.',
        'O jogo se chamava Xeque Maldito. Alguns hóspedes também moram no Hellcome to Transylvania.'
      ],
      en: [
        'The apostrophe in the logo is a fang, and the I in GAMBIT is the pawn mascot.',
        'The cards and the fifteen power seals are one family, with the same outline and the same light.',
        'The game was first called Xeque Maldito. Some guests also live in Hellcome to Transylvania.'
      ]
    },
    uxMetrics: [
      { label: { pt: 'Hóspedes', en: 'Guests' }, value: '14' },
      { label: { pt: 'Telas auditadas', en: 'Audited screens' }, value: '20 × 5' },
      { label: { pt: 'Selos de poder', en: 'Power seals' }, value: '15' }
    ],
    trailerYoutubeId: 'RbBTURBs5ac',
    coverImage: './media/cases/monsters-gambit/01-abertura.jpg',
    caseBlocks: [
      { src: './media/cases/monsters-gambit/01-abertura.jpg' },
      { src: './media/cases/monsters-gambit/02-ideia.jpg' },
      {
        src: './media/cases/monsters-gambit/03-entrada.webp',
        isGif: true,
        caption: {
          pt: 'A Baronesa chega como toda visita educada: em bando.',
          en: 'The Baroness arrives the way polite company does: in a swarm.'
        }
      },
      { src: './media/cases/monsters-gambit/04-regras.jpg' },
      { src: './media/cases/monsters-gambit/05-rascunho.jpg' },
      { src: './media/cases/monsters-gambit/06-logo.jpg' },
      { src: './media/cases/monsters-gambit/07-cor.jpg' },
      { src: './media/cases/monsters-gambit/08-letra.jpg' },
      { src: './media/cases/monsters-gambit/09-mesa.jpg' },
      { src: './media/cases/monsters-gambit/10-elenco.jpg' },
      { src: './media/cases/monsters-gambit/11-luz.jpg' },
      {
        src: './media/cases/monsters-gambit/12-troca.webp',
        isGif: true,
        caption: {
          pt: 'O Mercador troca uma peça sua por uma pior. Não olhe o estado.',
          en: 'The Merchant trades one of your pieces for a worse one. Never mind the condition.'
        }
      },
      { src: './media/cases/monsters-gambit/13-hud.jpg' },
      { src: './media/cases/monsters-gambit/14-antes.jpg' },
      { src: './media/cases/monsters-gambit/15-icones.jpg' },
      { src: './media/cases/monsters-gambit/16-conforto.jpg' },
      { src: './media/cases/monsters-gambit/17-poster.jpg' },
      { src: './media/cases/monsters-gambit/18-galeria.jpg' },
      { src: './media/cases/monsters-gambit/19-final.jpg' }
    ],
    accentColor: '#C81E34',
    platforms: 'Web Demo · Windows · macOS',
    languages: { pt: 'PT-BR · EN', en: 'EN · PT-BR' },
    price: '$5',
    stack: ['Chess', 'Card Game', 'Game UI', 'Branding'],
    githubUrl: 'https://github.com/Patossaurus/monsters-gambit-jogo',
    itchUrl: 'https://patossaur.itch.io/monsters-gambit',
    demoUrl: 'https://patossaur.itch.io/monsters-gambit-demo',
    demoBadge: { pt: 'DEMO NO NAVEGADOR', en: 'BROWSER DEMO' }
  },
  {
    id: 'hex-keys',
    index: '10',
    title: 'HEX KEYS',
    year: '2026',
    status: 'shipped',
    category: 'diegetic',
    genre: { pt: 'Digitação em Primeira Pessoa · Arte, UI & Trailer', en: 'First-Person Typing · Art, UI & Trailer' },
    tagline: {
      pt: 'Você digita a palavra e a horda queima. Errou uma letra, a palavra esvazia e você começa de novo.',
      en: 'You type the word and the horde burns. Miss one letter, the word empties and you start it again.'
    },
    summary: {
      pt: 'Um mago atrás da barricada e uma horda que vem andando da névoa. Digitar e fazer magia pedem a mesma coisa: as letras certas, na ordem certa, sem erro. O case mostra a ideia, as mãos que espelham as suas, os oito magos jogáveis, a horda, os três lugares saindo do rascunho, a interface, o som e o trailer.',
      en: 'A mage behind the barricade and a horde walking out of the fog. Typing and magic ask for the same thing: the right letters, in the right order, with no mistake. The case shows the idea, the hands that mirror yours, the eight playable mages, the horde, the three places leaving the sketch, the interface, the sound and the trailer.'
    },
    uxHighlight: {
      pt: 'A palavra é a interface: ouro é o que você já digitou, o traço marca a próxima letra e o vermelho manda recomeçar. A metade esquerda do teclado dispara da mão esquerda, a direita, da direita.',
      en: 'The word is the interface: gold is typed, the line marks the next letter and red means start again. The left half of the keyboard fires from the left hand, the right half from the right.'
    },
    curiosities: {
      pt: [
        'São três lugares, a rua, o metrô e o hospital, e 150 perks para escolher.',
        'São oito magos, e cada um premia um jeito de digitar. O Arquimago já vem aberto; os outros sete se ganham jogando.',
        'No trailer, a câmera entra na gravura e a luz vem dos feitiços.'
      ],
      en: [
        'There are three places, the street, the subway and the hospital, and 150 perks to choose from.',
        'There are eight mages, and each one rewards a different way of typing. The Archmage is there from the start; the other seven are earned by playing.',
        'In the trailer, the camera flies into the ink and the light comes from the spells.'
      ]
    },
    uxMetrics: [
      { label: { pt: 'Perks', en: 'Perks' }, value: '150' },
      { label: { pt: 'Magos', en: 'Mages' }, value: '8' },
      { label: { pt: 'Lugares', en: 'Places' }, value: '3' }
    ],
    coverImage: './media/cases/hex-keys/00-cover.jpg',
    trailerYoutubeId: 'bQl2un9ydeA',
    caseBlocks: [
      { src: './media/cases/hex-keys/01-eight-mages-cover.jpg' },
      { src: './media/cases/hex-keys/03-the-idea-archmage.jpg' },
      { src: './media/cases/hex-keys/04-the-hands.jpg' },
      {
        src: './media/cases/hex-keys/05-fireball.webp',
        isGif: true,
        caption: {
          pt: 'Oito letras certas e a horda pega fogo.',
          en: 'Eight right letters and the horde catches fire.'
        }
      },
      { src: './media/cases/hex-keys/06-one-wrong-letter.jpg' },
      {
        src: './media/cases/hex-keys/07-again.webp',
        isGif: true,
        caption: {
          pt: 'Errou, a palavra esvazia. Digite de novo e a tempestade cai.',
          en: 'Miss and the word empties. Type it again and the storm falls.'
        }
      },
      { src: './media/cases/hex-keys/08-eight-mages.jpg' },
      { src: './media/cases/hex-keys/08b-archmage.jpg' },
      { src: './media/cases/hex-keys/08c-sorceress.jpg' },
      { src: './media/cases/hex-keys/08d-warlock.jpg' },
      { src: './media/cases/hex-keys/08e-battlemage.jpg' },
      {
        src: './media/cases/hex-keys/08f-keyfall.webp',
        isGif: true,
        caption: {
          pt: 'Chuva de Teclas: a palavra cai em cima da horda.',
          en: 'Keyfall: the word lands on top of the horde.'
        }
      },
      { src: './media/cases/hex-keys/08g-druid.jpg' },
      { src: './media/cases/hex-keys/08h-chaosborn.jpg' },
      { src: './media/cases/hex-keys/08i-hexer.jpg' },
      { src: './media/cases/hex-keys/08j-scribe.jpg' },
      {
        src: './media/cases/hex-keys/08k-black-hole.webp',
        isGif: true,
        caption: {
          pt: 'Ponto Final: uma gota de tinta vira buraco negro.',
          en: 'Full Stop: one drop of ink becomes a black hole.'
        }
      },
      { src: './media/cases/hex-keys/09-the-light.jpg' },
      { src: './media/cases/hex-keys/10-the-horde.jpg' },
      { src: './media/cases/hex-keys/11-specials.jpg' },
      { src: './media/cases/hex-keys/11b-new-enemies.jpg' },
      { src: './media/cases/hex-keys/12-bosses.jpg' },
      { src: './media/cases/hex-keys/13-boss-rules.jpg' },
      { src: './media/cases/hex-keys/14-seven-spells.jpg' },
      { src: './media/cases/hex-keys/15-grave-street.jpg' },
      { src: './media/cases/hex-keys/16-subway.jpg' },
      { src: './media/cases/hex-keys/17-hospital.jpg' },
      { src: './media/cases/hex-keys/18-interface-1.3.jpg' },
      { src: './media/cases/hex-keys/19-sketch-to-screen.jpg' },
      { src: './media/cases/hex-keys/20-the-letters.jpg' },
      { src: './media/cases/hex-keys/21-150-perks.jpg' },
      {
        src: './media/cases/hex-keys/22-tree.webp',
        isGif: true,
        caption: {
          pt: 'A árvore de perks, do centro até os 150.',
          en: 'The perk tree, from the centre to all 150.'
        }
      },
      { src: './media/cases/hex-keys/23-icons.jpg' },
      {
        src: './media/cases/hex-keys/24-chaos.webp',
        isGif: true,
        caption: {
          pt: 'Onda 23, com a árvore inteira comprada.',
          en: 'Wave 23, with the whole tree bought.'
        }
      },
      { src: './media/cases/hex-keys/26-the-sound.jpg' },
      { src: './media/cases/hex-keys/28-numbers-1.3.jpg' },
      { src: './media/cases/hex-keys/29-play-mages.jpg' }
    ],
    accentColor: '#8B4DFF',
    platforms: 'Web Demo · Windows · macOS',
    languages: { pt: 'PT-BR · EN', en: 'EN · PT-BR' },
    price: '$5',
    stack: ['Typing Game', 'Horror', 'Game UI', 'Ink Art'],
    githubUrl: 'https://github.com/Patossaurus/hex-keys-jogo',
    itchUrl: 'https://patossaur.itch.io/hex-keys',
    demoUrl: 'https://patossaur.itch.io/hex-keys-demo',
    demoBadge: { pt: 'DEMO NO NAVEGADOR', en: 'BROWSER DEMO' }
  },
  {
    id: 'night-ward',
    index: '02',
    title: 'NIGHT WARD',
    year: '2026',
    status: 'shipped',
    category: 'diegetic',
    genre: { pt: 'Horror Clínico de Escrivaninha', en: 'Clinical Desk Horror' },
    tagline: {
      pt: 'Sete noites. Quarenta pacientes. Cinco finais. Todo o jogo acontece sobre uma mesa de plantão.',
      en: 'Seven nights. Forty patients. Five endings. The entire game unfolds across a night-shift clinic desk.'
    },
    summary: {
      pt: 'Você é Daniel, médico de plantão em uma clínica de bairro no Brasil enquanto uma nave paira silenciosa sobre a cidade há dezoito dias. Uma epidemia respiratória lota a sala de espera — mas parte de quem senta à sua frente já não é apenas quem diz ser. Examine pupilas com a lanterna clínica, meça, compare prontuários e assine quem vai para casa e quem passa pela porta blindada.',
      en: 'You are Daniel, night-shift doctor at a small Brazilian neighborhood clinic while a silent ship has hovered overhead for eighteen days. A respiratory outbreak packs the waiting room—yet some patients sitting across from you are no longer only who they claim to be. Test pupils with a penlight, measure, cross-check charts, and sign who goes home or behind the armored door.'
    },
    uxHighlight: {
      pt: 'Interface 100% diegética sobre o papel: clicar em qualquer linha vazia do prontuário faz Daniel perguntar e a resposta aparece na própria caligrafia manuscrita do médico — eliminando caixas de diálogo artificiais.',
      en: '100% diegetic paper interface: clicking any blank line on the chart makes Daniel ask the question, and the reply appears in his own handwritten script—eliminating artificial dialogue boxes.'
    },
    curiosities: {
      pt: [
        '735 ilustrações, com 46 retratos completos e close-ups de pupilas, garganta e ouvido.',
        'A letra do prontuário foi criada para o médico, e os pacientes falam em murmúrios.',
        'Jogável 100% no mouse ou inteiramente pelo teclado, com cinco finais distintos.'
      ],
      en: [
        '735 illustrations, including 46 full patient portraits with pupil, throat and ear close-ups.',
        'The handwriting on the charts was created for the doctor, and the patients speak in murmurs.',
        'Playable seamlessly with mouse or full keyboard navigation across five endings.'
      ]
    },
    uxMetrics: [
      { label: { pt: 'Arquitetura', en: 'Architecture' }, value: '100% Mesa Diegética' },
      { label: { pt: 'Escala', en: 'Content Scale' }, value: '40 Pacientes · 5 Finais' },
      { label: { pt: 'Arte', en: 'Crafted Assets' }, value: '735 Ilustrações' }
    ],
    coverImage: './media/night-ward-banner.png',
    secondaryImage: './media/night-ward.jpg',
    extraImages: [
      './media/night-ward-2.jpg',
      './media/night-ward-decision.jpg',
      './media/night-ward-ruler.jpg'
    ],
    gifPreview: './media/night-ward.webp',
    accentColor: '#3CF2B8',
    platforms: 'Windows',
    languages: { pt: 'PT-BR', en: 'PT-BR' },
    price: '$5',
    stack: ['Clinical Horror', 'Diegetic UI', 'Narrative', 'Handwriting'],
    githubUrl: 'https://github.com/Patossaurus/night-ward-jogo',
    itchUrl: 'https://patossaur.itch.io/night-ward'
  },
  {
    id: 'farmageddon',
    index: '11',
    title: 'FARMAGEDDON',
    year: '2026',
    status: 'wip',
    category: 'diegetic',
    genre: { pt: 'Terror com Humor Físico · Primeira Pessoa', en: 'Horror with Physical Comedy · First Person' },
    tagline: {
      pt: 'Uma fazenda no interior do Brasil. Os aliens descem à noite, e você precisa encher a caminhonete com eles até as cinco da manhã.',
      en: 'A farm in the Brazilian countryside. Aliens come down at night, and you have to fill the truck with them by five in the morning.'
    },
    summary: {
      pt: 'Cada noite tem uma cota em dinheiro. Você caça com uma frigideira, puxa o corpo com uma corda e joga na caçamba, e a placa em cima dela mostra quanto falta. Corpo que apanha no caminho vale menos. Entre as noites, a feira vende armas e melhorias, e três porteiras levam a fazendas diferentes. O jogo foi refeito do zero em dezembro de 2026. Hoje roda para uma pessoa; o cooperativo para até quatro está planejado.',
      en: 'Every night has a quota in cash. You hunt with a frying pan, pull the body with a rope and drop it in the truck, where a sign shows how much is missing. A body that takes knocks on the way is worth less. Between nights, a market sells weapons and upgrades, and three gates lead to different farms. The game was rebuilt from scratch in December 2026. Today it runs for one person; co-op for up to four is planned.'
    },
    uxHighlight: {
      pt: 'A cota fica numa placa acesa em cima da caçamba, visível de longe no escuro. Quem é derrubado não espera numa tela de fim: vira uma galinha e corre até a caminhonete para voltar.',
      en: 'The quota is on a lit sign above the truck bed, readable from far away in the dark. A player who goes down does not wait on a game over screen: they become a chicken and run to the truck to come back.'
    },
    curiosities: {
      pt: [
        'O pescoço dos fazendeiros é uma mola: gritar no microfone faz a cabeça subir, e os aliens também escutam.',
        'Um dos aliens parece um chapéu de palha no chão, até pular na sua cabeça.',
        'A logo é feita de tábuas pregadas; o O é a nave vista de baixo.'
      ],
      en: [
        'The farmers have a spring for a neck: shouting into the microphone sends the head up, and the aliens hear it too.',
        'One of the aliens looks like a straw hat on the ground, until it jumps on your head.',
        'The logo is made of nailed planks; the O is the ship seen from below.'
      ]
    },
    uxMetrics: [
      { label: { pt: 'Noite', en: 'Night' }, value: '16 min' },
      { label: { pt: 'Itens na feira', en: 'Market items' }, value: '24' },
      { label: { pt: 'Primeira cota', en: 'First quota' }, value: '$3.000' }
    ],
    coverImage: './media/farmageddon-cover.jpg',
    secondaryImage: './media/farmageddon-gray.jpg',
    extraImages: [
      './media/farmageddon.jpg',
      './media/farmageddon-truck.jpg',
      './media/farmageddon-chicken.jpg',
      './media/farmageddon-hat.jpg',
      './media/farmageddon-neck.jpg',
      './media/farmageddon-corn.jpg'
    ],
    gifPreview: './media/farmageddon.webp',
    accentColor: '#E8582E',
    platforms: 'macOS',
    languages: { pt: 'PT-BR', en: 'PT-BR' },
    price: '',
    stack: ['Unity', 'Horror', 'Physics', 'Game UI', 'Branding'],
    githubUrl: 'https://github.com/Patossaurus/farmageddon-jogo',
    itchUrl: 'https://patossaur.itch.io/farmageddon'
  },
  {
    id: 'last-stop',
    index: '03',
    title: 'LAST STOP',
    year: '2026',
    status: 'wip',
    category: 'diegetic',
    genre: { pt: 'Horror Psicológico · Cabine CRT', en: 'Psychological Inspection Horror · CRT' },
    tagline: {
      pt: 'Sete noites como condutor de um trem que não pode parar. Alguns passageiros voltaram da água.',
      en: 'Seven nights as conductor of a train that cannot stop. Some passengers came back from the water.'
    },
    summary: {
      pt: 'Dentro de uma cabine noturna sufocante, você cruza bilhetes picotados, o manifesto de bordo, anotações pessoais e câmeras de vigilância CRT nos vagões. Alguns passageiros retornaram da água com o mesmo rosto, o mesmo nome e o mesmo bilhete — e a alavanca vermelha que abre a porta externa está logo à sua direita.',
      en: 'Inside a claustrophobic night conductor cabin, you cross-reference punched tickets, the passenger manifest, personal notes, and flickering CRT wagon cameras. Some passengers returned from the water carrying the same face, name, and ticket—and the exterior door lever sits right at your side.'
    },
    uxHighlight: {
      pt: 'Fluxo de inspeção sob pressão inspirado em salas de controle reais: cruzar manifesto, câmeras e bilhetes acontece apenas por pistas físicas táteis, sem nenhuma barra ou seta flutuante.',
      en: 'High-pressure inspection workflow inspired by real control rooms: cross-referencing manifests, CCTV monitors, and punched tickets works purely through tactile physical cues.'
    },
    curiosities: {
      pt: [
        'A trilha sonora original é uma única valsa melancólica que perde notas gradualmente a cada noite que passa.',
        'A trilha, com 6 faixas, é gratuita no itch.io.',
        '🦆 O patinho amarelo aparece discretamente sentado em cima do monitor das câmeras de segurança.'
      ],
      en: [
        'Its soundtrack is a single melancholic waltz that gradually loses notes with each passing night.',
        'The 6-track soundtrack is free on itch.io.',
        '🦆 The yellow rubber duck sits quietly atop the CCTV security monitor inside the cabin.'
      ]
    },
    uxMetrics: [
      { label: { pt: 'Noites', en: 'Nights' }, value: '7' },
      { label: { pt: 'Trilha', en: 'Soundtrack' }, value: 'Valsa que Perde Notas' },
      { label: { pt: 'Easter Egg', en: 'Signature' }, value: '🦆 Patinho na Câmera' }
    ],
    coverImage: './media/last-stop-2.jpg',
    secondaryImage: './media/last-stop.jpg',
    extraImages: [
      './media/last-stop-manifest.jpg',
      './media/last-stop-notebook.jpg'
    ],
    gifPreview: './media/last-stop.webp',
    accentColor: '#FFC83D',
    platforms: 'Windows · macOS',
    languages: { pt: 'EN · PT-BR', en: 'EN · PT-BR' },
    price: '',
    stack: ['Psychological Horror', 'Inspection', 'CRT Look', 'Systems UX'],
    githubUrl: 'https://github.com/Patossaurus/last-stop-jogo',
    itchUrl: 'https://patossaur.itch.io/last-stop',
    soundtrackUrl: 'https://patossaur.itch.io/last-stop-soundtrack',
    duckHint: { pt: '🦆 Patinho escondido em cima do monitor de câmera', en: '🦆 Rubber duck spotted atop the CCTV monitor' }
  },
  {
    id: 'frequencia-nacional',
    index: '04',
    title: 'FREQUÊNCIA NACIONAL',
    year: '2026',
    status: 'wip',
    category: 'diegetic',
    genre: { pt: 'Estratégia Satírica · Brasil 1979', en: 'Satirical Strategy · Brazil 1979' },
    tagline: {
      pt: 'O Brasil não precisa ser conquistado à força. Basta controlar no que ele acredita.',
      en: 'Brazil doesn’t need to be conquered by force. You just need to control what it believes.'
    },
    summary: {
      pt: 'Varginha, 1979. Uma carta sem assinatura oferece emprego no subsolo de um shopping: triador de cartas da Rádio do Subsolo. Suba na hierarquia, compre emissoras de rádio e TV, manipule pautas e dispute os 27 estados brasileiros contra cinco organizações rivais — tudo de uma sala cheia de válvulas, fios e figuras estranhas descendo no elevador.',
      en: 'Varginha, 1979. An unsigned letter offers a basement job sorting mail for an underground radio station. Climb the ranks, acquire radio and TV networks, shape public narratives, and fight five rival factions across all 27 Brazilian states—from a room packed with vacuum tubes, cables, and odd visitors stepping out of the elevator.'
    },
    uxHighlight: {
      pt: 'Visualização de dados geopolíticos em escala: 27 estados, alcance, influência e triagem tátil de cartas com carimbo físico condensados em monitores CRT rápidos de escanear.',
      en: 'Geopolitical data visualization at scale: 27 states, reach metrics, faction influence, and tactile letter-stamping condensed into crisp, scannable CRT control screens.'
    },
    curiosities: {
      pt: [
        '89 ilustrações e 5 faixas originais, de bossa nova conspiratória a samba-rock de auditório.',
        'Começa com Seu Nonato segurando uma antena improvisada em Minas Gerais e escala até cobertura nacional.',
        'O jogo voltou para o desenvolvimento. A trilha sonora já está pronta e é gratuita.'
      ],
      en: [
        '89 illustrations and 5 original tracks, from conspiracy bossa nova to 70s samba-rock.',
        'Starts with Seu Nonato holding a makeshift antenna in Minas Gerais and scales nationwide.',
        'The game is back in development. The soundtrack is finished and free.'
      ]
    },
    uxMetrics: [
      { label: { pt: 'Escala', en: 'Geo Data' }, value: '27 Estados · 5 Facções' },
      { label: { pt: 'Ilustrações', en: 'Illustrations' }, value: '89' },
      { label: { pt: 'Faixas originais', en: 'Original tracks' }, value: '5' }
    ],
    coverImage: './media/frequencia.jpg',
    secondaryImage: './media/frequencia-brasil.jpg',
    extraImages: [
      './media/frequencia-2.jpg',
      './media/frequencia-mapa.jpg'
    ],
    accentColor: '#5CE1E6',
    platforms: 'Windows · macOS',
    languages: { pt: 'PT-BR', en: 'PT-BR' },
    price: '',
    stack: ['Satirical Strategy', 'Data Viz UX', 'Map UI', 'Sound Design'],
    githubUrl: 'https://github.com/Patossaurus/frequencia-nacional-jogo',
    itchUrl: 'https://patossaur.itch.io/frequencia-nacional',
    soundtrackUrl: 'https://patossaur.itch.io/frequencia-nacional-trilha'
  },
  {
    id: 'chestbound',
    index: '05',
    title: 'CHESTBOUND',
    year: '2026',
    status: 'shipped',
    category: 'systems',
    genre: { pt: 'Voxel Loot Roguelite', en: 'Voxel Loot Roguelite' },
    tagline: {
      pt: 'Ilhas voxel abarrotadas de baús, mímicos e uma árvore de talentos gigantesca de 556 nós.',
      en: 'Voxel islands packed with chests, mimics, and a colossal 556-node talent constellation.'
    },
    summary: {
      pt: 'Um roguelite voxel inteiramente sobre a dopamina de abrir baús: explore ilhas cheias de armadilhas e mímicos, enfrente o Rei Mímico e oito guardiões, encaixe relíquias no inventário espacial da mochila e trace sinergias absurdas em uma constelação de 556 talentos.',
      en: 'A voxel roguelite built around the pure rush of cracking open chests: explore islands swarming with mimics, defeat the Mimic King and eight guardians, optimize spatial backpack relics, and chart wild synergies across a 556-node talent constellation.'
    },
    uxHighlight: {
      pt: 'Arquitetura de informação em alta densidade: navegar uma árvore de 556 nós e um inventário espacial sem fricção aplica diretamente a disciplina de hierarquia visual de produtos SaaS complexos.',
      en: 'High-density information architecture: making a 556-node talent tree and spatial backpack effortless to scan directly applies complex SaaS visual hierarchy craft.'
    },
    curiosities: {
      pt: [
        'Árvore de talentos massiva com exatamente 556 nós interconectados e feedback visual instantâneo de rotas.',
        'Demo jogável gratuita de 20 minutos rodando direto no navegador no itch.io.',
        '8 chefes guardiões voxel com mecânicas próprias e números de dano cinéticos.'
      ],
      en: [
        'Massive 556-node interconnected talent constellation with instant path readability.',
        'Free 20-minute browser demo playable directly on itch.io.',
        '8 unique voxel guardian bosses and punchy kinetic damage feedback.'
      ]
    },
    uxMetrics: [
      { label: { pt: 'Sistemas', en: 'Skill Tree' }, value: '556 Talent Nodes' },
      { label: { pt: 'Chefes', en: 'Encounters' }, value: '8 Guardiões Voxel' },
      { label: { pt: 'Demo', en: 'Playable' }, value: 'Demo no Browser' }
    ],
    coverImage: './media/chestbound-banner.png',
    secondaryImage: './media/chestbound.jpg',
    extraImages: [
      './media/chestbound-2.jpg',
      './media/chestbound-combo.jpg',
      './media/chestbound-backpack.jpg'
    ],
    accentColor: '#FFC83D',
    platforms: 'Windows · macOS · Web Demo',
    languages: { pt: 'EN · PT-BR', en: 'EN · PT-BR' },
    price: '$1.90',
    stack: ['Loot Roguelite', 'Voxel Art', 'Systems UX', 'Skill Tree'],
    githubUrl: 'https://github.com/Patossaurus/chestbound-jogo',
    itchUrl: 'https://patossaur.itch.io/chestbound',
    demoUrl: 'https://patossaur.itch.io/chestbound-demo',
    demoBadge: { pt: 'DEMO NO BROWSER', en: 'BROWSER DEMO' }
  },
  {
    id: 'cinder-snake',
    index: '06',
    title: 'CINDER SNAKE',
    year: '2026',
    status: 'shipped',
    category: 'systems',
    genre: { pt: 'Snake Roguelite · Miniatura a Fogo', en: 'Snake Roguelite · Fire-Lit Miniature' },
    tagline: {
      pt: 'Roguelite de cobra em diorama iluminado por brasas: cresça, mute e enrole 10 chefes de santuário.',
      en: 'A fire-lit miniature snake roguelite: grow, mutate, and coil around 10 towering shrine bosses.'
    },
    summary: {
      pt: 'Com estética sombria de miniatura iluminada por fogo: deslize por 10 biomas (de Campos de Gelo a Grutas de Âmbar), combine mutações, desbloqueie 11 serpentes com habilidades únicas e feche laços ao redor de chefes gigantes como o Urso de Quartzo para derrubá-los.',
      en: 'In a fire-lit miniature diorama look: slither across 10 biomes (from Frostfield to Amber Grottoes), stack mutations, unlock 11 distinct snakes, and loop around colossal shrine bosses like the Quartz Bear to bring them down.'
    },
    uxHighlight: {
      pt: 'Leitura espacial instantânea: contraste térmico entre luz quente de brasa e sombras frias comunica zonas de perigo e raio de captura em alta velocidade sem poluir a tela.',
      en: 'Instant spatial readability: thermal contrast between warm ember light and cold shadows communicates threat zones and capture loops at high speed with zero HUD clutter.'
    },
    curiosities: {
      pt: [
        'As mutações se combinam: cada escolha muda o jeito de caçar.',
        '10 biomas, 10 chefes de santuário e 11 serpentes jogáveis.',
        'Visual de miniatura em que o fogo ilumina o rastro da serpente.'
      ],
      en: [
        'Mutations stack: every pick changes the way you hunt.',
        '10 biomes, 10 shrine bosses, and 11 playable snakes.',
        'A miniature look where ember light trails the snake.'
      ]
    },
    uxMetrics: [
      { label: { pt: 'Biomas', en: 'Biomes' }, value: '10' },
      { label: { pt: 'Chefes', en: 'Bosses' }, value: '10' },
      { label: { pt: 'Serpentes', en: 'Snakes' }, value: '11' }
    ],
    coverImage: './media/cinder-snake-cover.png',
    secondaryImage: './media/cinder-snake.jpg',
    extraImages: [
      './media/cinder-snake-2.jpg',
      './media/cinder-snake-adventure.jpg',
      './media/cinder-snake-banner.png'
    ],
    accentColor: '#FF8A1F',
    platforms: 'Windows · macOS',
    languages: { pt: 'EN · PT-BR', en: 'EN · PT-BR' },
    price: '$2.90',
    stack: ['Snake Roguelite', 'Miniature Look', 'Firelight', 'Combat UX'],
    githubUrl: 'https://github.com/Patossaurus/cinder-snake-jogo',
    itchUrl: 'https://patossaur.itch.io/cinder-snake'
  },
  {
    id: 'magus-vs-zombies',
    index: '07',
    title: 'MAGUS VS ZOMBIES',
    year: '2026',
    status: 'early',
    category: 'systems',
    genre: { pt: 'Cartoon Horror Horde Survivor', en: 'Cartoon Horror Horde Survivor' },
    tagline: {
      pt: 'Uma noite, um mago, mortos demais. Oito magos excêntricos e feitiços que se lançam sozinhos.',
      en: 'One night, one wizard, far too many dead. Eight odd wizards with auto-casting spell synergies.'
    },
    summary: {
      pt: 'Um horde survivor de terror cartunesco com senso de humor ácido: sobreviva até o amanhecer em cinco mapas góticos (cemitério, circo amaldiçoado, abadia de inverno, vila da praga e pântano), domine 8 magos distintos e encadeie sinergias de cartas contra 6 chefes impiedosos.',
      en: 'A cartoon horror horde survivor with sharp dark humor: survive until dawn across five gothic maps (cemetery, cursed circus, winter abbey, plague village, and bog), master 8 eccentric wizards, and chain spell-card synergies against 6 ruthless bosses.'
    },
    uxHighlight: {
      pt: 'Clareza sob caos máximo: cartas de level-up com codificação cromática clara e silhuetas de alto contraste permitem escolhas de build em menos de 1,5s mesmo com centenas de mortos-vivos na tela.',
      en: 'Clarity amidst chaos: color-coded level-up cards and crisp high-contrast silhouettes enable sub-1.5s build choices even with hundreds of undead flooding the arena.'
    },
    curiosities: {
      pt: [
        '8 magos jogáveis — incluindo a necromante Mórbida e Ezra, protagonista da demo gratuita de 10 minutos no cemitério.',
        '5 mapas temáticos e 6 chefes exclusivos como O Açougueiro.',
        'Disponível para Windows e macOS em inglês e português brasileiro.'
      ],
      en: [
        '8 playable wizards—including necromancer Mórbida and Ezra, star of the free 10-minute cemetery demo.',
        '5 gothic arenas and 6 unique bosses including The Butcher.',
        'Shipped for Windows & macOS in English and Brazilian Portuguese.'
      ]
    },
    uxMetrics: [
      { label: { pt: 'Elenco', en: 'Roster' }, value: '8 Magos · 6 Chefes' },
      { label: { pt: 'Mapas', en: 'Arenas' }, value: '5 Mapas Góticos' },
      { label: { pt: 'Demo', en: 'Trial' }, value: 'Demo Grátis' }
    ],
    coverImage: './media/magus-team-building-cor.jpg',
    secondaryImage: './media/magus-vs-zombies.jpg',
    extraImages: [
      './media/magus-banner.png',
      './media/magus-circus.jpg',
      './media/magus-cemetery.jpg',
      './media/magus-vs-zombies-2.jpg'
    ],
    gifPreview: './media/magus-vs-zombies.webp',
    accentColor: '#C96BFF',
    platforms: 'Windows · macOS',
    languages: { pt: 'EN · PT-BR', en: 'EN · PT-BR' },
    price: '$5',
    stack: ['Horde Survivor', 'Cartoon Horror', 'Card UI', 'VFX'],
    githubUrl: 'https://github.com/Patossaurus/magus-vs-zombies-jogo',
    itchUrl: 'https://patossaur.itch.io/magus-vs-zombies',
    demoUrl: 'https://patossaur.itch.io/magus-vs-zombies-demo',
    demoBadge: { pt: 'DEMO GRÁTIS', en: 'FREE DEMO' }
  },
  {
    id: 'torment-aliens',
    index: '08',
    title: 'TORMENT ALIENS',
    year: '2026',
    status: 'early',
    category: 'systems',
    genre: { pt: 'Horde-Survival · Fortaleza Medieval', en: 'Horde-Survival · Medieval Fortress' },
    tagline: {
      pt: 'Algo caiu do céu sobre Valterra. Toda noite os guardiões sobem do poço para segurar as muralhas.',
      en: 'Something fell from the sky on Valterra. Every night the guardians climb from the well to hold the walls.'
    },
    summary: {
      pt: 'Roguelite de sobrevivência ambientado em uma fortaleza medieval sitiada por invasores alienígenas. Segure o pátio contra enxames noturnos, encadeie habilidades arcanas e enfrente a Matriarca até o amanhecer.',
      en: 'A horde-survival roguelite set inside a medieval fortress besieged by alien swarms. Hold the courtyard through relentless nights, trigger arcane bursts, and face The Matriarch before dawn.'
    },
    uxHighlight: {
      pt: 'Combate legível: códigos cromáticos de área de efeito, hit-stop preciso e HUD enxuta mantêm o olhar do jogador 100% no posicionamento tático.',
      en: 'Readable combat: crisp color-coded AoE bursts, punchy hit-stop, and zero-clutter telemetry keep focus 100% on tactical positioning.'
    },
    curiosities: {
      pt: [
        'Trilha medieval sombria de 6 faixas, de graça no itch.io.',
        'A Matriarca é a última coisa entre os guardiões e o amanhecer.',
        'Combina armaduras medievais de placa com invasores alienígenas biomecânicos.'
      ],
      en: [
        'A dark medieval soundtrack of 6 tracks, free on itch.io.',
        'The Matriarch is the last thing between the guardians and the dawn.',
        'Blends plate-armored medieval knights with biomechanical alien swarms.'
      ]
    },
    uxMetrics: [
      { label: { pt: 'Cenário', en: 'Setting' }, value: 'Valterra' },
      { label: { pt: 'Faixas da trilha', en: 'Soundtrack' }, value: '6' },
      { label: { pt: 'Chefe', en: 'Boss' }, value: 'Matriarca' }
    ],
    coverImage: './media/torment-banner.png',
    secondaryImage: './media/torment-aliens.jpg',
    extraImages: [
      './media/torment-chains.jpg',
      './media/torment-matriarch.jpg'
    ],
    gifPreview: './media/torment-aliens.webp',
    accentColor: '#E63946',
    platforms: 'Windows · macOS',
    languages: { pt: 'EN · PT-BR', en: 'EN · PT-BR' },
    price: '$2.90',
    stack: ['Horde Survival', 'Dark Fantasy', 'Roguelite', 'Combat UX'],
    githubUrl: 'https://github.com/Patossaurus/torment-aliens-jogo',
    itchUrl: 'https://patossaur.itch.io/torment-aliens'
  }
];

export const WORKBENCH_PROJECTS: WorkbenchProject[] = [
  {
    id: 'lighthouse',
    code: 'EM PRODUÇÃO · PROTÓTIPO',
    title: 'THE LAST LIGHTHOUSE',
    status: { pt: 'NA BANCADA · EM DESENVOLVIMENTO', en: 'ON THE WORKBENCH' },
    genre: { pt: 'Horror Marítimo & Rádio · 7 Noites', en: 'Maritime Radio Horror · 7 Nights' },
    pitch: {
      pt: 'Sete noites mantendo o farol de Pedra Muda sob tempestade e neblina cerrada. Embarcações pedem passagem pelo rádio no meio da noite enquanto ondas batem nas pedras — e algumas dessas vozes realmente são pessoas.',
      en: 'Seven nights keeping the Pedra Muda lighthouse through fog and storm. Vessels request passage over the radio in the dead of night—and some of those voices actually belong to people.'
    },
    uxHighlight: {
      pt: 'Sinal luminoso, frequência de rádio e vigia na janela de vidro formam um painel tátil único onde cada decisão pode afundar um barco inocente — ou deixar algo subir a escada.',
      en: 'Beacon control, radio tuning, and the storm-lashed glass window form a single tactile desk where every decision either sinks an innocent vessel—or lets something climb the stairs.'
    },
    curiosities: {
      pt: [
        'Ambientado no farol fictício de Pedra Muda com atmosfera de neblina, vidro rachando e transmissões distorcidas.',
        'Explora tensão sonora e decisões irreversíveis sem combate tradicional.',
        'Atualmente em fase de prototipagem visual e narrativa na bancada.'
      ],
      en: [
        'Set at the fictional Pedra Muda lighthouse with storm fog, cracking glass, and distorted radio calls.',
        'Focuses on audio tension and irreversible judgment calls without traditional combat.',
        'Currently in visual and narrative prototyping on the workbench.'
      ]
    },
    coverImage: './media/lighthouse-cover.png',
    gif: './media/lighthouse.webp',
    accent: '#5CE1E6',
    stack: ['Narrative Horror', 'Radio UI', 'Prototype', 'WIP']
  },
  {
    id: 'arctic-station',
    code: 'EM PRODUÇÃO · 1986',
    title: 'ARCTIC STATION',
    status: { pt: 'NA BANCADA · EM DESENVOLVIMENTO', en: 'ON THE WORKBENCH' },
    genre: { pt: 'Horror de Inspeção · Antártida 1986', en: 'Inspection Horror · Antarctica 1986' },
    pitch: {
      pt: 'Antártida, 1986. Você controla a câmara de descompressão de uma estação isolada no gelo. Membros da expedição voltam da nevasca pedindo para entrar — mas quem volta lembra perfeitamente do que nunca viveu. A trava da porta está na sua mão.',
      en: 'Antarctica, 1986. You operate the airlock of an isolated polar research station. Expedition members return from the blizzard begging to come back inside—yet whoever returns vividly remembers things they never lived.'
    },
    uxHighlight: {
      pt: 'Interrogatório por intercomunicador e checagem de memória cruzada: a interface de descompressão de 1986 transforma contradições sutis em pistas visuais e sonoras.',
      en: 'Intercom interrogation and cross-checked memory logs: the 1986 airlock console turns subtle contradictions into chilling visual and audio clues.'
    },
    curiosities: {
      pt: [
        'Tagline original do protótipo: “Quem volta lembra do que nunca viveu.”',
        'Estética gelada dos anos 80 com dissolução em pixels quando uma anomalia falha no teste.',
        'Atualmente em desenvolvimento na bancada.'
      ],
      en: [
        'Original prototype tagline: “Whoever comes back remembers what they never lived.”',
        '1980s polar station aesthetic featuring pixel-dissolution glitches when an anomaly breaks.',
        'Currently in development on the workbench.'
      ]
    },
    coverImage: './media/arctic-station-cover.png',
    gif: './media/arctic-station.webp',
    accent: '#3CF2B8',
    stack: ['Inspection Horror', '1986 Console UI', 'Pixel Art', 'WIP']
  },
  {
    id: 'do-not-deliver',
    code: 'EM PRODUÇÃO · LOGÍSTICA',
    title: 'DO NOT DELIVER',
    status: { pt: 'NA BANCADA · EM DESENVOLVIMENTO', en: 'ON THE WORKBENCH' },
    genre: { pt: 'Horror Cósmico Incremental · CCTV', en: 'Incremental Cosmic Horror · CCTV' },
    pitch: {
      pt: 'Visto inteiro através de câmeras de segurança de corredor: um entregador noturno transforma o pior emprego do mundo em um império logístico cada vez mais eficiente — alimentando um prédio que cresce por conta própria.',
      en: 'Watched entirely through dim apartment security cameras: a night courier turns the worst job on earth into an ever-expanding logistics empire—feeding a building that grows on its own.'
    },
    uxHighlight: {
      pt: 'União direta entre gestão incremental/logística e vigilância por circuito fechado: acompanhar corredores escuros por múltiplas câmeras transforma otimização de entregas em horror cósmico.',
      en: 'Merges incremental logistics management with multi-camera CCTV surveillance—turning delivery optimization into creeping cosmic horror.'
    },
    curiosities: {
      pt: [
        'Mistura progressão viciante de jogo incremental com estética pixel art de câmera de segurança noturna.',
        'Quanto mais o seu império de entregas cresce, mais estranhos ficam os andares e moradores do edifício.',
        'Atualmente em desenvolvimento na bancada.'
      ],
      en: [
        'Blends addictive incremental progression with grainy night-shift CCTV pixel art.',
        'The faster your delivery empire scales, the stranger the building’s floors and tenants become.',
        'Currently in development on the workbench.'
      ]
    },
    coverImage: './media/do-not-deliver-cover.png',
    gif: './media/do-not-deliver.webp',
    accent: '#FF6B1A',
    stack: ['Incremental', 'Cosmic Horror', 'CCTV UI', 'WIP']
  }
];

export const SOUNDTRACK_PACKS: SoundtrackPack[] = [
  {
    id: 'radio-saudade',
    freq: '56.3 MHz',
    title: 'RÁDIO SAUDADE · Valsa da Recepção',
    game: 'Hellcome to Transylvania',
    tracks: 'Valsa 3/4 · Hotel Lobby',
    vibe: {
      pt: 'Valsa nostálgica em Ré menor tocando baixinho no rádio valvulado da recepção.',
      en: 'Nostalgic D-minor waltz playing softly from the front-desk tube radio.'
    },
    itchUrl: 'https://patossaur.itch.io/radio-saudade',
    baseHz: 220,
    chord: [1, 1.25, 1.5, 1.875]
  },
  {
    id: 'radio-bolero',
    freq: '56.5 MHz',
    title: 'RÁDIO SAUDADE · Bolero da Meia-Noite',
    game: 'Hellcome to Transylvania',
    tracks: 'Bolero · Hotel Saudade',
    vibe: {
      pt: 'Bolero lento com chiado de vinil e percussão suave para o turno da madrugada.',
      en: 'Slow midnight bolero with warm vinyl crackle for the graveyard front-desk shift.'
    },
    itchUrl: 'https://patossaur.itch.io/radio-saudade',
    baseHz: 220,
    chord: [1, 1.2, 1.5, 1.8]
  },
  {
    id: 'radio-tango',
    freq: '56.8 MHz',
    title: 'RÁDIO SAUDADE · Tango dos Hóspedes',
    game: 'Hellcome to Transylvania',
    tracks: 'Tango · Hotel Saudade',
    vibe: {
      pt: 'Tango dramático em Mi menor enquanto criaturas elegantes aguardam a chave do quarto.',
      en: 'Dramatic E-minor tango as suspiciously polite creatures wait for their room keys.'
    },
    itchUrl: 'https://patossaur.itch.io/radio-saudade',
    baseHz: 164.81,
    chord: [1, 1.2, 1.5, 1.875]
  },
  {
    id: 'radio-seresta',
    freq: '57.1 MHz',
    title: 'RÁDIO SAUDADE · Seresta do Elevador',
    game: 'Hellcome to Transylvania',
    tracks: 'Seresta · 6 WAV Grátis',
    vibe: {
      pt: 'Lounge noturno com baixo caminhante e acordes aveludados vindo dos corredores do hotel.',
      en: 'Velvet late-night lobby seresta echoing gently through the monster hotel corridors.'
    },
    itchUrl: 'https://patossaur.itch.io/radio-saudade',
    baseHz: 130.81,
    chord: [1, 1.2, 1.5, 1.78]
  },
  {
    id: 'last-stop-ost',
    freq: '88.7 MHz',
    title: 'LAST STOP · The Fading Waltz',
    game: 'LAST STOP',
    tracks: '6 WAV Loops · Free',
    vibe: {
      pt: 'Uma valsa melancólica que perde algumas notas a cada noite a bordo do trem.',
      en: 'One waltz that loses a few notes every night aboard the unstoppable train.'
    },
    itchUrl: 'https://patossaur.itch.io/last-stop-soundtrack',
    baseHz: 196,
    chord: [1, 1.189, 1.498, 1.782]
  },
  {
    id: 'frequencia-ost',
    freq: '101.9 MHz',
    title: 'FREQUÊNCIA NACIONAL · Basement FM',
    game: 'Frequência Nacional',
    tracks: '5 Seamless Loops · Free',
    vibe: {
      pt: 'De bossa nova conspiratória a samba-rock de programa de auditório dos anos 70.',
      en: 'From conspiracy bossa nova to 1970s game-show samba-rock.'
    },
    itchUrl: 'https://patossaur.itch.io/frequencia-nacional-trilha',
    baseHz: 246.94,
    chord: [1, 1.26, 1.498, 1.888]
  },
  {
    id: 'torment-ost',
    freq: '66.6 MHz',
    title: 'VALTERRA · Medieval Suite',
    game: 'Torment Aliens',
    tracks: '6 Dark Medieval Tracks · Free',
    vibe: {
      pt: 'Seis faixas medievais sombrias para segurar as muralhas até o amanhecer.',
      en: 'Six dark medieval tracks to hold the walls until dawn.'
    },
    itchUrl: 'https://patossaur.itch.io/torment-aliens-soundtrack',
    baseHz: 146.83,
    chord: [1, 1.189, 1.414, 1.782]
  }
];
