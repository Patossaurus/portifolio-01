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
  category: 'diegetic' | 'systems';
  genre: LocalizedText;
  tagline: LocalizedText;
  summary: LocalizedText;
  uxHighlight: LocalizedText;
  uxMetrics: { label: LocalizedText; value: string }[];
  coverImage: string;
  secondaryImage?: string;
  extraImages?: string[];
  gifPreview?: string;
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
  pitch: LocalizedText;
  gif: string;
  accent: string;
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
    id: 'night-ward',
    index: '01',
    title: 'NIGHT WARD',
    year: '2026',
    category: 'diegetic',
    genre: { pt: 'Horror Clínico de Escrivaninha', en: 'Clinical Desk Horror' },
    tagline: {
      pt: 'Sete noites. Quarenta pacientes. Cinco finais. Todo o jogo acontece sobre uma mesa de plantão.',
      en: 'Seven nights. Forty patients. Five endings. The entire game unfolds across a night-shift clinic desk.'
    },
    summary: {
      pt: 'Você é Daniel, médico de plantão em uma clínica sob uma nave silenciosa. Converse, examine pupilas com lanterna clínica, compare prontuários manuscritos e decida quem vai para casa e quem passa pela porta blindada.',
      en: 'You are Daniel, night-shift doctor at a small clinic beneath a silent ship. Talk, test pupil response with a penlight, cross-check handwritten charts and decide who goes home—and who goes behind the armored door.'
    },
    uxHighlight: {
      pt: 'UX 100% diegética: zero barras flutuantes. Cada clique em uma linha vazia do prontuário dispara a pergunta e a resposta surge na própria caligrafia do médico — reduzindo fricção cognitiva em alta carga textual.',
      en: '100% diegetic UX: zero floating HUD bars. Clicking any blank chart line triggers the question and writes the answer in Daniel’s own handwriting—eliminating UI friction under dense narrative load.'
    },
    uxMetrics: [
      { label: { pt: 'Arquitetura', en: 'Architecture' }, value: '100% Diegetic Desk' },
      { label: { pt: 'Escala', en: 'Content Scale' }, value: '40 Patients · 5 Endings' },
      { label: { pt: 'Ativos', en: 'Crafted Assets' }, value: '735 Painted Frames' }
    ],
    coverImage: './media/night-ward.jpg',
    secondaryImage: './media/night-ward-2.jpg',
    gifPreview: './media/night-ward.gif',
    accentColor: '#3CF2B8',
    platforms: 'Windows',
    languages: { pt: 'PT-BR', en: 'PT-BR' },
    price: '$5.00',
    stack: ['Unity 6', 'C#', 'Diegetic UI', 'Handwritten UX'],
    githubUrl: 'https://github.com/Patossaurus/night-ward-jogo',
    itchUrl: 'https://patossaur.itch.io/night-ward'
  },
  {
    id: 'last-stop',
    index: '02',
    title: 'LAST STOP',
    year: '2026',
    category: 'diegetic',
    genre: { pt: 'Horror Psicológico · CRT', en: 'Psychological Inspection Horror · CRT' },
    tagline: {
      pt: 'Sete noites como condutor de um trem que não pode parar. Alguns passageiros voltaram da água.',
      en: 'Seven nights as conductor of a train that cannot stop. Some passengers came back from the water.'
    },
    summary: {
      pt: 'Inspecione bilhetes, monitores de câmera CRT e cadernos de bordo em uma cabine noturna sufocante. Impostores carregam o mesmo rosto, o mesmo nome e o mesmo bilhete — e a alavanca da porta está ao alcance da sua mão.',
      en: 'Inspect tickets, flickering CRT camera monitors, and manifests inside a claustrophobic night cabin. Impostors carry the same face, name, and ticket—and the exterior door lever sits right beside you.'
    },
    uxHighlight: {
      pt: 'Fluxo de decisão sob pressão: o jogador cruza manifesto, bilhete e câmeras usando apenas pistas físicas e retorno sonoro — a mesma disciplina de clareza aplicada em softwares operacionais.',
      en: 'High-pressure decision flow: players cross-check manifests, tickets, and CCTV feeds through physical cues and tactile audio—applying the exact clarity discipline of industrial operations software.'
    },
    uxMetrics: [
      { label: { pt: 'Visual', en: 'Visual System' }, value: 'Custom CRT Shader' },
      { label: { pt: 'Interação', en: 'Interaction' }, value: 'Tactile Cabin Controls' },
      { label: { pt: 'Easter Egg', en: 'Signature' }, value: '🦆 Rubber Duck on CCTV' }
    ],
    coverImage: './media/last-stop.jpg',
    secondaryImage: './media/last-stop-2.jpg',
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
    id: 'hellcome',
    index: '03',
    title: 'HELLCOME TO TRANSYLVANIA',
    year: '2026',
    category: 'diegetic',
    genre: { pt: 'Recepção de Horror · Hotel de Monstros', en: 'Front-Desk Monster Hotel Horror' },
    tagline: {
      pt: 'Todo monstro é bem-vindo. Nem todo hóspede é um monstro.',
      en: 'Every monster is welcome. Not every guest is a monster.'
    },
    summary: {
      pt: 'Assuma a recepção do único hotel da Transilvânia para criaturas da noite. Consulte o terminal antigo, teste itens de balcão nos hóspedes, abra o bestiário e decida antes que o pavio da bomba acabe.',
      en: 'Run the front desk of Transylvania’s monsters-only hotel. Query the vintage terminal, test desk gadgets on suspicious guests, consult the bestiary, and decide before the bomb fuse burns out.'
    },
    uxHighlight: {
      pt: 'Microinterações táteis de balcão: pegar a chave no quadro, entregar na mão da criatura e bater no botão verde ou vermelho cria um ciclo motor inesquecível sem nenhum tutorial intrusivo.',
      en: 'Tactile front-desk microinteractions: grabbing the room key from the pegboard, placing it in the guest’s hand, and slamming green or red builds an unforgettable motor loop with zero intrusive tutorials.'
    },
    uxMetrics: [
      { label: { pt: 'Loop', en: 'Core Loop' }, value: '10 Nights + Endless' },
      { label: { pt: 'Interface', en: 'UI Paradigm' }, value: 'Retro OS + Bestiary' },
      { label: { pt: 'Easter Egg', en: 'Signature' }, value: '🦆 Duck on Left Monitor' }
    ],
    coverImage: './media/hellcome-banner.jpg',
    secondaryImage: './media/hellcome-merchant.jpg',
    extraImages: ['./media/hellcome-keys.jpg'],
    gifPreview: './media/hellcome.gif',
    accentColor: '#FF6B1A',
    platforms: 'Windows',
    languages: { pt: 'EN · PT-BR', en: 'EN · PT-BR' },
    price: '$2.75',
    stack: ['Unity 6', 'C#', 'CRT UI', 'Web Landing'],
    githubUrl: 'https://github.com/Patossaurus/hellcome-to-transylvania-jogo',
    itchUrl: 'https://patossaur.itch.io/hellcome-to-transylvania',
    duckHint: { pt: '🦆 Patinho vigiando em cima do monitor esquerdo', en: '🦆 Rubber duck perched on the left monitor' }
  },
  {
    id: 'frequencia-nacional',
    index: '04',
    title: 'FREQUÊNCIA NACIONAL',
    year: '2026',
    category: 'diegetic',
    genre: { pt: 'Estratégia Satírica · Telemetria 1979', en: 'Satirical Strategy · 1979 Telemetry' },
    tagline: {
      pt: 'O Brasil não precisa ser conquistado à força. Basta controlar no que ele acredita.',
      en: 'Brazil doesn’t need to be conquered by force. You just need to control what it believes.'
    },
    summary: {
      pt: 'Varginha, 1979. Comece triando cartas no subsolo de um shopping e escale uma rede de emissoras de rádio e TV para disputar os 27 estados brasileiros contra cinco organizações rivais.',
      en: 'Varginha, 1979. Start sorting listener letters in a mall basement and scale a radio & TV broadcast empire to battle five rival factions across all 27 Brazilian states.'
    },
    uxHighlight: {
      pt: 'Visualização de dados em escala: 27 estados, audiência, influência e triagem rápida sintetizados em painéis CRT claros, rápidos de ler e cheios de personalidade.',
      en: 'Data visualization at scale: 27 states, reach metrics, and rapid letter sorting distilled into crisp, legible CRT dashboards bursting with personality.'
    },
    uxMetrics: [
      { label: { pt: 'Escala', en: 'Geo Data' }, value: '27 States · 5 Factions' },
      { label: { pt: 'Visual', en: 'Art Direction' }, value: '89 Illustrations + CRT' },
      { label: { pt: 'Versão', en: 'Release' }, value: 'v2.0 Win & macOS' }
    ],
    coverImage: './media/frequencia.jpg',
    secondaryImage: './media/frequencia-2.jpg',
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
    category: 'systems',
    genre: { pt: 'Voxel Loot Roguelite', en: 'Voxel Loot Roguelite' },
    tagline: {
      pt: 'Ilhas voxel abarrotadas de baús, mímicos e uma árvore de talentos gigantesca de 556 nós.',
      en: 'Voxel islands packed with chests, mimics, and a colossal 556-node talent constellation.'
    },
    summary: {
      pt: 'Quebre centenas de baús em ilhas procedurais, enfrente o Rei Mímico e oito guardiões, gerencie seu inventário tático e construa sinergias absurdas em uma árvore de 556 nós.',
      en: 'Crack open hundreds of chests across procedural voxel islands, battle the Mimic King and eight guardians, optimize spatial backpack loot, and chart wild builds across 556 talent nodes.'
    },
    uxHighlight: {
      pt: 'Arquitetura de informação em alta densidade: navegar 556 talentos e inventário espacial sem sobrecarregar o jogador nasce da mesma base de hierarquia e escaneabilidade de produtos SaaS complexos.',
      en: 'High-density information architecture: making a 556-node talent tree and spatial backpack effortless to scan builds on the exact visual hierarchy principles of complex SaaS products.'
    },
    uxMetrics: [
      { label: { pt: 'Sistemas', en: 'Skill Tree' }, value: '556 Talent Nodes' },
      { label: { pt: 'Chefes', en: 'Encounters' }, value: '8 Voxel Guardians' },
      { label: { pt: 'Demo', en: 'Playable' }, value: 'Free Browser Demo' }
    ],
    coverImage: './media/chestbound.jpg',
    secondaryImage: './media/chestbound-2.jpg',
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
    category: 'systems',
    genre: { pt: 'Snake Roguelite · Three.js', en: 'Snake Roguelite · Three.js' },
    tagline: {
      pt: 'Um roguelite de cobra em miniatura iluminada por brasas. Cresça, mute e enrole chefes gigantes.',
      en: 'A fire-lit miniature snake roguelite. Grow, mutate, and coil around colossal shrine bosses.'
    },
    summary: {
      pt: 'Construído com Three.js em estética diorama sombria iluminada por fogo: explore 10 biomas procedurais, domine 11 serpentes distintas e enrole ao redor de 10 chefes de santuário para derrubá-los.',
      en: 'Built with Three.js in a fire-lit miniature diorama aesthetic: slither through 10 procedural biomes, unlock 11 distinct snakes, and coil around 10 towering shrine bosses to shatter them.'
    },
    uxHighlight: {
      pt: 'Leitura espacial instantânea em Three.js: contraste térmico (fogo quente vs sombras frias) guia o olhar do jogador em alta velocidade, transformando perigo e área de captura em sinais visuais puros.',
      en: 'Instant spatial readability in Three.js: thermal contrast (ember warmth vs cold shadows) guides the eye at high velocity, turning threat zones and coil radius into pure visual affordance.'
    },
    uxMetrics: [
      { label: { pt: 'Engine', en: 'Tech' }, value: 'Three.js · WebGL' },
      { label: { pt: 'Conteúdo', en: 'World' }, value: '10 Biomes · 10 Bosses' },
      { label: { pt: 'Builds', en: 'Roster' }, value: '11 Playable Snakes' }
    ],
    coverImage: './media/cinder-snake.jpg',
    secondaryImage: './media/cinder-snake-2.jpg',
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
    category: 'systems',
    genre: { pt: 'Cartoon Horror Horde Survivor', en: 'Cartoon Horror Horde Survivor' },
    tagline: {
      pt: 'Uma noite, um mago, mortos demais. Oito magos excêntricos e feitiços que se lançam sozinhos.',
      en: 'One night, one wizard, far too many dead. Eight odd wizards with auto-casting spell synergies.'
    },
    summary: {
      pt: 'Sobreviva até o amanhecer em cinco mapas góticos cheios de humor macabro. Domine 8 magos com estilos radicais, enfrente 6 chefes e combine cartas de upgrade em hordas frenéticas.',
      en: 'Survive until dawn across five gothic maps laced with dark humor. Master 8 eccentric wizards, defeat 6 bosses, and chain explosive upgrade cards against relentless undead swarms.'
    },
    uxHighlight: {
      pt: 'Clareza sob caos visual: cartas de level-up com codificação por cor, silhuetas de alto contraste e feedback cinético garantem decisões em menos de 1,5 segundo mesmo com centenas de inimigos na tela.',
      en: 'Clarity amidst visual chaos: color-coded level-up cards, high-contrast silhouettes, and punchy kinetic feedback enable sub-1.5s build decisions even with hundreds of enemies on screen.'
    },
    uxMetrics: [
      { label: { pt: 'Elenco', en: 'Roster' }, value: '8 Wizards · 6 Bosses' },
      { label: { pt: 'Mapas', en: 'Arenas' }, value: '5 Gothic Maps' },
      { label: { pt: 'Demo', en: 'Trial' }, value: 'Free Demo Available' }
    ],
    coverImage: './media/magus-vs-zombies.jpg',
    secondaryImage: './media/magus-vs-zombies-2.jpg',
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
    category: 'systems',
    genre: { pt: 'Horde-Survival 2.5D · Fortaleza Medieval', en: '2.5D Horde-Survival · Medieval Fortress' },
    tagline: {
      pt: 'Algo caiu do céu sobre Valterra. Toda noite os guardiões sobem do poço para segurar as muralhas.',
      en: 'Something fell from the sky on Valterra. Every night the guardians climb from the well to hold the walls.'
    },
    summary: {
      pt: 'Roguelite de sobrevivência em 2.5D dentro de uma fortaleza medieval sitiada por invasores alienígenas. Trilha medieval sombria sintetizada ao vivo pela própria engine em JavaScript.',
      en: 'A 2.5D horde-survival roguelite inside a besieged medieval fortress overrun by alien swarms. Features a dark medieval soundtrack synthesized live by the game’s own JavaScript engine.'
    },
    uxHighlight: {
      pt: 'Engine enxuta em JavaScript + áudio procedural: feedback de combate imediato, habilidades com código cromático legível e telemetria minimalista mantêm 100% do foco na ação.',
      en: 'Lean JavaScript engine + live procedural audio: crisp combat hit-stop, color-coded skill bursts, and zero-clutter HUD keep 100% focus on tactical positioning.'
    },
    uxMetrics: [
      { label: { pt: 'Engine', en: 'Runtime' }, value: 'Custom JS 2.5D' },
      { label: { pt: 'Áudio', en: 'Audio' }, value: 'Live Engine Synth' },
      { label: { pt: 'Plataformas', en: 'Build' }, value: 'Win & macOS' }
    ],
    coverImage: './media/torment-aliens.jpg',
    gifPreview: './media/torment-aliens.gif',
    accentColor: '#E63946',
    platforms: 'Windows · macOS',
    languages: { pt: 'EN · PT-BR', en: 'EN · PT-BR' },
    price: '$1.59',
    stack: ['JavaScript', '2.5D Rendering', 'Web Audio Synth', 'Combat UX'],
    githubUrl: 'https://github.com/Patossaurus/torment-aliens-jogo',
    itchUrl: 'https://patossaur.itch.io/torment-aliens'
  }
];

export const WORKBENCH_PROJECTS: WorkbenchProject[] = [
  {
    id: 'hatch-haggler',
    code: 'LAB-01 // v0.1',
    title: 'THE HATCH & THE HAGGLER',
    status: { pt: 'EM AJUSTE DE CHEFES (7/10)', en: 'BOSS TUNING (7/10)' },
    pitch: {
      pt: 'Um dungeon crawler que começa no balcão do mercador. Arrume a mochila, pechinche e desça o alçapão: dez masmorras e um anel de combate em tempo real que pune erro de timing.',
      en: 'A dungeon crawler that starts at the merchant’s counter. Pack your bag, haggle, and descend the hatch: ten dungeons and a precision combat ring that punishes bad timing.'
    },
    gif: './media/hatch-haggler.gif',
    accent: '#FFC83D',
    repoUrl: 'https://github.com/Patossaurus/the-hatch-and-the-haggler-jogo'
  },
  {
    id: 'lighthouse',
    code: 'LAB-02 // PROTOTYPE',
    title: 'THE LAST LIGHTHOUSE',
    status: { pt: 'NA BANCADA', en: 'ON THE WORKBENCH' },
    pitch: {
      pt: 'Sete noites mantendo o farol de Pedra Muda. Barcos pedem passagem pelo rádio no meio da neblina. Alguns deles são pessoas.',
      en: 'Seven nights keeping the Pedra Muda lighthouse. Boats request passage over the radio through the fog. Some of them are people.'
    },
    gif: './media/lighthouse.gif',
    accent: '#5CE1E6'
  },
  {
    id: 'arctic-station',
    code: 'LAB-03 // 1986',
    title: 'ARCTIC STATION',
    status: { pt: 'NA BANCADA', en: 'ON THE WORKBENCH' },
    pitch: {
      pt: 'Horror de inspeção em uma câmara de descompressão antártica em 1986. Quem volta lembra do que nunca viveu. Você decide quem entra.',
      en: 'Inspection horror at an Antarctic airlock, 1986. Whoever comes back remembers what they never lived. You decide who gets back inside.'
    },
    gif: './media/arctic-station.gif',
    accent: '#3CF2B8'
  },
  {
    id: 'do-not-deliver',
    code: 'LAB-04 // LOGISTICS',
    title: 'DO NOT DELIVER',
    status: { pt: 'NA BANCADA', en: 'ON THE WORKBENCH' },
    pitch: {
      pt: 'Horror cósmico incremental visto por câmeras de segurança: um entregador noturno transforma o pior emprego do mundo em um império logístico que alimenta um prédio vivo.',
      en: 'Incremental cosmic horror seen through security cameras: a night courier turns the worst job on earth into a logistics empire feeding a building that grows on its own.'
    },
    gif: './media/do-not-deliver.gif',
    accent: '#FF6B1A'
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
