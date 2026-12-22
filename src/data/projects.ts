export type Lang = 'pt' | 'en';

export type ProjectCategory = 'all' | 'diegetic' | 'systems';

export interface LocalizedText {
  pt: string;
  en: string;
}

export interface ShippedProject {
  id: string;
  index: string;
  title: string;
  year: string;
  status?: 'shipped' | 'wip';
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
  gifPreview?: string;
  trailerYoutubeId?: string;
  accentColor: string;
  platforms: string;
  languages: LocalizedText;
  price: string;
  stack: string[];
  githubUrl: string;
  itchUrl: string;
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
      pt: 'Você assume o balcão do único hotel da Transilvânia exclusivo para criaturas da noite. Vampiros, lobisomens, múmias e bruxas pagam em dia — o problema são os impostores, que copiam o rosto de um hóspede real e esperam educadamente você entregar a chave. Consulte o terminal, teste itens de balcão, folheie o bestiário e decida antes que o pavio da bomba acabe.',
      en: 'Run the front desk of Transylvania’s only hotel exclusively for creatures of the night. Vampires, werewolves, mummies, and witches pay on time—the trouble is the impostors copying real guests’ faces and politely waiting for a room key. Query the vintage terminal, test desk gadgets, check the bestiary, and decide before the bomb fuse burns out.'
    },
    uxHighlight: {
      pt: 'Zero tutoriais invasivos: o jogador aprende pelo gesto físico — tirar a chave certa do quadro de caixões, entregar na mão da criatura e bater no botão verde ou vermelho sob a pressão do pavio queimando.',
      en: 'Zero intrusive tutorials: players learn through physical gesture—pulling the right coffin-tagged key off the pegboard, placing it in the guest’s hand, and slamming green or red while the bomb fuse ticks down.'
    },
    curiosities: {
      pt: [
        '10 noites de contrato, mercador misterioso a cada duas noites e modo Turno Infinito para sobreviventes.',
        'Rádio 56.3 (Rádio Saudade): 6 faixas autorais de valsa, bolero e tango lançadas gratuitamente em WAV.',
        '🦆 Easter egg clássico: o patinho amarelo sem nome vigia o balcão em cima do monitor esquerdo.'
      ],
      en: [
        '10 contract nights, a shady merchant every other night, plus Endless Shift for survivors.',
        'Station 56.3 (Rádio Saudade): 6 original old-time radio waltz, bolero & tango tracks released free in WAV.',
        '🦆 Signature easter egg: the unnamed yellow rubber duck watches over the desk atop the left monitor.'
      ]
    },
    uxMetrics: [
      { label: { pt: 'Estrutura', en: 'Loop' }, value: '10 Noites + Infinito' },
      { label: { pt: 'Interface', en: 'UI Paradigm' }, value: 'Terminal CRT + Bestiário' },
      { label: { pt: 'Easter Egg', en: 'Signature' }, value: '🦆 Patinho no Monitor' }
    ],
    coverImage: './media/hellcome-trailer.jpg',
    secondaryImage: './media/hellcome-compartilhar.jpg',
    extraImages: [
      './media/hellcome-computador.jpg',
      './media/hellcome-loja.jpg',
      './media/hellcome-libera.jpg',
      './media/hellcome-lupa.jpg',
      './media/hellcome-radio.jpg'
    ],
    gifPreview: './media/hellcome.gif',
    trailerYoutubeId: 'zLGyrUR9FPY',
    accentColor: '#FF6B1A',
    platforms: 'Windows',
    languages: { pt: 'PT-BR · EN', en: 'EN · PT-BR' },
    price: '$2.75',
    stack: ['Unity 6', 'C#', 'CRT UI', 'Sound Design'],
    githubUrl: 'https://github.com/Patossaurus/hellcome-to-transylvania-jogo',
    itchUrl: 'https://patossaur.itch.io/hellcome-to-transylvania',
    duckHint: { pt: '🦆 Patinho vigiando em cima do monitor esquerdo', en: '🦆 Rubber duck perched on the left monitor' }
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
        '735 ilustrações pintadas à mão — incluindo 46 retratos completos com close-ups de pupilas, garganta e ouvido.',
        'Fonte tipográfica customizada desenhada a partir da caligrafia do médico + 40 sílabas de murmúrio e 69 efeitos sonoros.',
        'Jogável 100% no mouse ou inteiramente pelo teclado, com cinco finais distintos.'
      ],
      en: [
        '735 hand-painted frames—including 46 full patient portraits with dedicated pupil, throat, and ear close-ups.',
        'Custom doctor’s handwriting font created specifically for the charts, plus 40 murmur syllables & 69 SFX.',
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
    gifPreview: './media/night-ward.gif',
    accentColor: '#3CF2B8',
    platforms: 'Windows',
    languages: { pt: 'PT-BR', en: 'PT-BR' },
    price: '$5.00',
    stack: ['Unity 6', 'C#', 'Diegetic UI', 'Custom Font'],
    githubUrl: 'https://github.com/Patossaurus/night-ward-jogo',
    itchUrl: 'https://patossaur.itch.io/night-ward'
  },
  {
    id: 'last-stop',
    index: '03',
    title: 'LAST STOP',
    year: '2026',
    status: 'shipped',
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
        '6 faixas em loop contínuo (WAV) disponibilizadas gratuitamente no itch.io.',
        '🦆 O patinho amarelo aparece discretamente sentado em cima do monitor das câmeras de segurança.'
      ],
      en: [
        'Its soundtrack is a single melancholic waltz that gradually loses notes with each passing night.',
        '6 seamless WAV loop tracks released free on itch.io.',
        '🦆 The yellow rubber duck sits quietly atop the CCTV security monitor inside the cabin.'
      ]
    },
    uxMetrics: [
      { label: { pt: 'Visual', en: 'Visual System' }, value: 'Custom CRT Shader' },
      { label: { pt: 'Trilha', en: 'Soundtrack' }, value: 'Valsa que Perde Notas' },
      { label: { pt: 'Easter Egg', en: 'Signature' }, value: '🦆 Patinho na Câmera' }
    ],
    coverImage: './media/last-stop-2.jpg',
    secondaryImage: './media/last-stop.jpg',
    extraImages: [
      './media/last-stop-manifest.jpg',
      './media/last-stop-notebook.jpg'
    ],
    gifPreview: './media/last-stop.gif',
    accentColor: '#FFC83D',
    platforms: 'Windows · macOS',
    languages: { pt: 'EN · PT-BR', en: 'EN · PT-BR' },
    price: '$2.75',
    stack: ['Unity 6', 'CRT Shaders', 'Spatial Audio', 'Systems UX'],
    githubUrl: 'https://github.com/Patossaurus/last-stop-jogo',
    itchUrl: 'https://patossaur.itch.io/last-stop',
    duckHint: { pt: '🦆 Patinho escondido em cima do monitor de câmera', en: '🦆 Rubber duck spotted atop the CCTV monitor' }
  },
  {
    id: 'frequencia-nacional',
    index: '04',
    title: 'FREQUÊNCIA NACIONAL',
    year: '2026',
    status: 'shipped',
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
        '89 ilustrações autorais + 74 efeitos sonoros + 5 faixas originais (de bossa nova conspiratória a samba-rock de auditório).',
        'Começa com Seu Nonato segurando uma antena improvisada em Minas Gerais e escala até cobertura nacional.',
        'Versão 2.0 publicada para Windows e macOS com trilha gratuita em WAV.'
      ],
      en: [
        '89 original illustrations, 74 sound effects, and 5 seamless music loops (conspiracy bossa nova to 70s samba-rock).',
        'Starts with Seu Nonato holding a makeshift antenna in Minas Gerais and scales nationwide.',
        'Version 2.0 shipped for Windows & macOS alongside a free WAV soundtrack pack.'
      ]
    },
    uxMetrics: [
      { label: { pt: 'Escala', en: 'Geo Data' }, value: '27 Estados · 5 Facções' },
      { label: { pt: 'Arte', en: 'Art Direction' }, value: '89 Ilustrações + CRT' },
      { label: { pt: 'Versão', en: 'Release' }, value: 'v2.0 Win & macOS' }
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
    price: '$2.75',
    stack: ['Unity 6', 'Data Viz UX', 'Geo Maps', 'Sound Design'],
    githubUrl: 'https://github.com/Patossaurus/frequencia-nacional-jogo',
    itchUrl: 'https://patossaur.itch.io/frequencia-nacional'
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
      pt: 'Um roguelite voxel inteiramente sobre a dopamina de abrir baús: explore ilhas procedurais cheias de armadilhas e mímicos, enfrente o Rei Mímico e oito guardiões, encaixe relíquias no inventário espacial da mochila e trace sinergias absurdas em uma constelação de 556 talentos.',
      en: 'A voxel roguelite built around the pure rush of cracking open chests: explore procedural islands swarming with mimics, defeat the Mimic King and eight guardians, optimize spatial backpack relics, and chart wild synergies across a 556-node talent constellation.'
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
    price: '$1.04',
    stack: ['Voxel 3D', 'Systems UX', '556-Node Graph', 'WebGL Demo'],
    githubUrl: 'https://github.com/Patossaurus/chestbound-jogo',
    itchUrl: 'https://patossaur.itch.io/chestbound',
    demoBadge: { pt: 'DEMO NO BROWSER', en: 'BROWSER DEMO' }
  },
  {
    id: 'cinder-snake',
    index: '06',
    title: 'CINDER SNAKE',
    year: '2026',
    status: 'shipped',
    category: 'systems',
    genre: { pt: 'Snake Roguelite · Three.js', en: 'Snake Roguelite · Three.js' },
    tagline: {
      pt: 'Roguelite de cobra em diorama iluminado por brasas: cresça, mute e enrole 10 chefes de santuário.',
      en: 'A fire-lit miniature snake roguelite: grow, mutate, and coil around 10 towering shrine bosses.'
    },
    summary: {
      pt: 'Construído em Three.js com estética sombria de miniatura iluminada por fogo: deslize por 10 biomas procedurais (de Campos de Gelo a Grutas de Âmbar), combine mutações, desbloqueie 11 serpentes com habilidades únicas e feche laços ao redor de chefes gigantes como o Urso de Quartzo para derrubá-los.',
      en: 'Built with Three.js in a fire-lit miniature diorama look: slither across 10 procedural biomes (from Frostfield to Amber Grottoes), stack mutations, unlock 11 distinct snakes, and loop around colossal shrine bosses like the Quartz Bear to bring them down.'
    },
    uxHighlight: {
      pt: 'Leitura espacial instantânea em WebGL: contraste térmico entre luz quente de brasa e sombras frias comunica zonas de perigo e raio de captura em alta velocidade sem poluir a tela.',
      en: 'Instant spatial readability in WebGL: thermal contrast between warm ember light and cold shadows communicates threat zones and capture loops at high speed with zero HUD clutter.'
    },
    curiosities: {
      pt: [
        'Engine autoral em Three.js/WebGL empacotada nativamente para Windows e macOS.',
        '10 biomas procedurais, 10 chefes de santuário e 11 serpentes jogáveis.',
        'Visual de miniatura tátil onde o fogo dinâmico ilumina o rastro da serpente em tempo real.'
      ],
      en: [
        'Custom Three.js/WebGL engine packaged natively for Windows and macOS.',
        '10 procedural biomes, 10 shrine bosses, and 11 playable snakes.',
        'Tactile fire-lit miniature look where dynamic ember light trails the snake in real time.'
      ]
    },
    uxMetrics: [
      { label: { pt: 'Engine', en: 'Tech' }, value: 'Three.js · WebGL' },
      { label: { pt: 'Conteúdo', en: 'World' }, value: '10 Biomas · 10 Chefes' },
      { label: { pt: 'Builds', en: 'Roster' }, value: '11 Serpentes' }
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
    price: '$1.59',
    stack: ['Three.js', 'WebGL', 'Procedural World', 'Shaders'],
    githubUrl: 'https://github.com/Patossaurus/cinder-snake-jogo',
    itchUrl: 'https://patossaur.itch.io/cinder-snake'
  },
  {
    id: 'magus-vs-zombies',
    index: '07',
    title: 'MAGUS VS ZOMBIES',
    year: '2026',
    status: 'shipped',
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
        '5 mapas temáticos desenhados à mão e 6 chefes exclusivos como O Açougueiro.',
        'Disponível para Windows e macOS em inglês e português brasileiro.'
      ],
      en: [
        '8 playable wizards—including necromancer Mórbida and Ezra, star of the free 10-minute cemetery demo.',
        '5 hand-crafted gothic arenas and 6 unique bosses including The Butcher.',
        'Shipped for Windows & macOS in English and Brazilian Portuguese.'
      ]
    },
    uxMetrics: [
      { label: { pt: 'Elenco', en: 'Roster' }, value: '8 Magos · 6 Chefes' },
      { label: { pt: 'Mapas', en: 'Arenas' }, value: '5 Mapas Góticos' },
      { label: { pt: 'Demo', en: 'Trial' }, value: 'Demo Grátis' }
    ],
    coverImage: './media/magus-banner.png',
    secondaryImage: './media/magus-vs-zombies.jpg',
    extraImages: [
      './media/magus-circus.jpg',
      './media/magus-cemetery.jpg',
      './media/magus-vs-zombies-2.jpg'
    ],
    gifPreview: './media/magus-vs-zombies.gif',
    accentColor: '#C96BFF',
    platforms: 'Windows · macOS',
    languages: { pt: 'EN · PT-BR', en: 'EN · PT-BR' },
    price: '$2.75',
    stack: ['Unity 6', 'Card UI', 'Horde Systems', 'VFX'],
    githubUrl: 'https://github.com/Patossaurus/magus-vs-zombies-jogo',
    itchUrl: 'https://patossaur.itch.io/magus-vs-zombies',
    demoBadge: { pt: 'DEMO GRÁTIS', en: 'FREE DEMO' }
  },
  {
    id: 'torment-aliens',
    index: '08',
    title: 'TORMENT ALIENS',
    year: '2026',
    status: 'shipped',
    category: 'systems',
    genre: { pt: 'Horde-Survival 2.5D · Fortaleza Medieval', en: '2.5D Horde-Survival · Medieval Fortress' },
    tagline: {
      pt: 'Algo caiu do céu sobre Valterra. Toda noite os guardiões sobem do poço para segurar as muralhas.',
      en: 'Something fell from the sky on Valterra. Every night the guardians climb from the well to hold the walls.'
    },
    summary: {
      pt: 'Roguelite de sobrevivência em 2.5D ambientado em uma fortaleza medieval sitiada por invasores alienígenas. Segure o pátio contra enxames noturnos, encadeie habilidades arcanas e enfrente a Matriarca até o amanhecer — em uma engine própria feita em JavaScript.',
      en: 'A 2.5D horde-survival roguelite set inside a medieval fortress besieged by alien swarms. Hold the courtyard through relentless nights, trigger arcane bursts, and face The Matriarch before dawn—powered by a custom JavaScript engine.'
    },
    uxHighlight: {
      pt: 'Combate legível em 2.5D: códigos cromáticos de área de efeito, hit-stop preciso e HUD enxuta mantêm o olhar do jogador 100% no posicionamento tático.',
      en: 'Readable 2.5D combat: crisp color-coded AoE bursts, punchy hit-stop, and zero-clutter telemetry keep focus 100% on tactical positioning.'
    },
    curiosities: {
      pt: [
        'Trilha medieval sombria de 6 faixas sintetizada AO VIVO pelo próprio código da engine (disponível grátis em WAV).',
        'Renderização 2.5D customizada em JavaScript empacotada para Windows e macOS.',
        'Combina armaduras medievais de placa com invasores alienígenas biomecânicos.'
      ],
      en: [
        '6 dark medieval tracks synthesized LIVE by the game’s own engine code (released free in WAV).',
        'Custom 2.5D JavaScript renderer packaged natively for Windows & macOS.',
        'Blends plate-armored medieval knights with biomechanical alien swarms.'
      ]
    },
    uxMetrics: [
      { label: { pt: 'Engine', en: 'Runtime' }, value: 'Custom JS 2.5D' },
      { label: { pt: 'Áudio', en: 'Audio' }, value: 'Synth ao Vivo na Engine' },
      { label: { pt: 'Build', en: 'Platforms' }, value: 'Win & macOS' }
    ],
    coverImage: './media/torment-banner.png',
    secondaryImage: './media/torment-aliens.jpg',
    extraImages: [
      './media/torment-chains.jpg',
      './media/torment-matriarch.jpg'
    ],
    gifPreview: './media/torment-aliens.gif',
    accentColor: '#E63946',
    platforms: 'Windows · macOS',
    languages: { pt: 'EN · PT-BR', en: 'EN · PT-BR' },
    price: '$1.59',
    stack: ['JavaScript', '2.5D Engine', 'Live Audio Synth', 'Combat UX'],
    githubUrl: 'https://github.com/Patossaurus/torment-aliens-jogo',
    itchUrl: 'https://patossaur.itch.io/torment-aliens'
  }
];

export const WORKBENCH_PROJECTS: WorkbenchProject[] = [
  {
    id: 'hatch-haggler',
    code: 'EM PRODUÇÃO · v0.1',
    title: 'THE HATCH & THE HAGGLER',
    status: { pt: 'EM PRODUÇÃO · 7/10 CHEFES', en: 'IN DEVELOPMENT · 7/10 BOSSES' },
    genre: { pt: 'Dungeon Crawler CRT · Primeira Pessoa', en: 'First-Person CRT Dungeon Crawler' },
    pitch: {
      pt: 'Um dungeon crawler roguelite que começa do lado do cliente no balcão do mercador. Escolha seu herói no espelho da loja, encaixe o que couber na mochila, pechinche e desça o alçapão no piso da loja: dez masmorras em primeira pessoa com um anel de combate por timing que pune qualquer vacilo. Quando você cai, o Zé te arrasta de volta — e o mercador cobra pelo resgate.',
      en: 'A first-person CRT roguelite that starts on the customer’s side of the merchant’s counter. Pick a hero in the shop mirror, pack what fits in the bag, haggle, and descend the hatch in the shop floor: ten dungeons with a timing-based combat ring that punishes mistakes. When you fall, Zé drags you back up—and the merchant charges for the rescue.'
    },
    uxHighlight: {
      pt: 'Economia diegética + combate tátil em anel: a transição entre o balcão aconchegante do mercador e o mergulho claustrofóbico nas tochas cria tensão pura sem telas de menu burocráticas.',
      en: 'Diegetic shop economy + tactile ring combat: seamless transition between the warm merchant counter and torchlit first-person dungeon delves.'
    },
    curiosities: {
      pt: [
        'Protótipo, balcão, descida e anel de combate já concluídos; 7 de 10 chefes implementados e em fase de balanceamento.',
        'Na pilha de ideias do roadmap: mais mímicos, um gato na loja e a górgona trapaceando no anel.',
        'Construído em Unity 6 com estética CRT em primeira pessoa.'
      ],
      en: [
        'Prototype, counter, descent, and combat ring complete; 7 of 10 bosses built and currently in balance tuning.',
        'On the hand-sketched idea pile: more mimics, a cat in the shop, and the gorgon cheating on the ring.',
        'Built in Unity 6 with a moody first-person CRT aesthetic.'
      ]
    },
    coverImage: './media/hatch-haggler.jpg',
    extraImages: [
      './media/hatch-mirror.jpg',
      './media/hatch-backpack.jpg',
      './media/hatch-torch.jpg',
      './media/hatch-roadmap.png'
    ],
    gif: './media/hatch-haggler.gif',
    accent: '#FFC83D',
    stack: ['Unity 6', 'First-Person CRT', 'Ring Combat', 'WIP'],
    repoUrl: 'https://github.com/Patossaurus/the-hatch-and-the-haggler-jogo'
  },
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
    gif: './media/lighthouse.gif',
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
    gif: './media/arctic-station.gif',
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
    gif: './media/do-not-deliver.gif',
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
    itchUrl: 'https://patossaur.itch.io',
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
    title: 'VALTERRA · Live Engine Synth',
    game: 'Torment Aliens',
    tracks: '6 Dark Medieval Tracks · Free',
    vibe: {
      pt: 'Seis faixas medievais sombrias sintetizadas ao vivo pela própria engine.',
      en: 'Six dark medieval tracks synthesized live by the game’s own engine.'
    },
    itchUrl: 'https://patossaur.itch.io',
    baseHz: 146.83,
    chord: [1, 1.189, 1.414, 1.782]
  }
];
