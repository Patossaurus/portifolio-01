# CLAUDE.md — Portfólio Pedro Alves (`patossaurus.com.br`)

Guia de contexto para continuar este projeto no Claude Code (macOS / Windows) sem perder nenhuma decisão de design, arquitetura ou deploy.

## Produção & Deploy
- **Domínio live**: `https://patossaurus.com.br` (também `www.patossaurus.com.br` e `https://patossaurus.vercel.app`)
- **Hospedagem**: Vercel — time `duckvibe`, projeto `portifolio`
- **Build & Preview local**:
  - `npm install`
  - `npm run dev` (dev server Vite)
  - `npm run build` (`tsc && vite build`, gera `dist/` sem sourcemaps e sem `console`/`debugger`)
  - `npm run preview` (testa o bundle de produção localmente)
- **Publicar em produção (na primeira vez no MacBook)**:
  1. `npx vercel login`
  2. `npx vercel link` → vincular ao time `duckvibe`, projeto `portifolio`
  3. `npx vercel --prod --yes` (faz build e atualiza automaticamente `https://patossaurus.com.br`)

## Branches no Git (`Patossaurus/portifolio-01`)
- **`portifolio-02-crt`** *(ativa / em produção)*: versão atual inspirada em `jesperlandberg.com` — cards full-bleed arredondados com onda S 3D em repouso, scroll horizontal infinito com deformação limitada (`tanh`), ripple 3D localizado no hover, vórtice cromático no `PROFILE` e `RÁDIO 56.3` com 4 patinhos 3D (2 pretos + 2 amarelos) que pulsam a distorção central ao clicar, e ficha editorial com galeria infinita na direita e scroll independente na esquerda.
- **`portifolio-02-crt-3d-bege`**: versão preservada com monitores CRT 3D hard-surface PBR em plástico ABS bege (`src/webgl/StudioCrtUnit.ts`).
- **`main`**: preserva o `portifolio-01` original intacto (não sobrescrever).

## Stack & Mapa de Arquivos
- **Stack**: Vite 6 + TypeScript + Three.js (WebGL2 + shaders GLSL customizados) + CSS puro (`src/styles/crt.css`) + Web Audio API procedural (`SoundEngine.ts`).
- **[index.html](index.html)**: estrutura mínima (canvas WebGL2 full-bleed, HUD dos 4 cantos, overlays `PROFILE` / `RÁDIO 56.3`, view `/full`, container da ficha de projeto, favicon do patinho `public/favicon.svg`).
- **[src/main.ts](src/main.ts)**: bootstrap, ordem do carrossel (`FEATURED_ORDER`), alternância PT-BR / EN, navegação de HUD, osciloscópio da Rádio 56.3 e fechamento de overlays ao clicar fora do vórtice.
- **[src/data/projects.ts](src/data/projects.ts)**: catálogo completo dos **12 projetos**, com `status` igual ao README do perfil no GitHub: `shipped` (à venda), `early` (à venda e em desenvolvimento) e `wip` (sem jogo para baixar, card com tarja). São 9 com jogo para baixar (3 deles `early`) e 3 `wip`. Preço do site = preço cheio do README. Sequência: `01 Hellcome` → `02 The Hatch & The Haggler` → `03 Magus vs Zombies` → demais jogos → em desenvolvimento.
- **[src/webgl/CrtGalleryWorld.ts](src/webgl/CrtGalleryWorld.ts)**: cena Three.js WebGL2, carrossel horizontal infinito com inércia livre, raycasting de hover/clique, ripple localizado sob o cursor, vórtice FBO, 4 patinhos 3D com mola amortecida no pulso central e fechamento ao clicar fora do anel (`radialDist > 0.43`).
- **[src/webgl/crtShaders.ts](src/webgl/crtShaders.ts)**: shaders GLSL do piso em grade, onda S 3D com limitador `softCap` (`tanh`) + normais analíticas por diferenças finitas + pós-processamento do vórtice gravitacional cromático.
- **[src/webgl/DuckBuilder.ts](src/webgl/DuckBuilder.ts)**: geometria 3D low-poly dos patinhos (sem aro/halo).
- **[src/ui/ProjectSheet.ts](src/ui/ProjectSheet.ts)**: ficha do projeto com expansão FLIP, modo storyboard contínuo (`isStoryboard` / `caseBlocks`), **scroll vertical infinito** na coluna direita com reset automático da rosca de progresso a cada volta completa, scroll independente na coluna esquerda e cápsula de paginação (`← 01 / 12 →`).
- **[src/ui/magnetic.ts](src/ui/magnetic.ts)**: atração magnética leve para botões da ficha e da Rádio.
- **[src/ui/FullIndex.ts](src/ui/FullIndex.ts)**: visualização `/full` em nuvem tipográfica com preview translúcido acompanhando o mouse.
- **[src/audio/SoundEngine.ts](src/audio/SoundEngine.ts)**: sintetizador procedural da *Rádio Saudade* (4 composições de hotel anos 1940: Valsa, Bolero, Tango e Seresta + EQ de rádio valvulado e estalo de vinil).
- **[src/styles/crt.css](src/styles/crt.css)**: todos os estilos, hovers inspirados no `jesperlandberg.com` e responsividade.
- **[vercel.json](vercel.json)**: headers de segurança OWASP A+ (CSP com `script-src 'self'` e `frame-src https://www.youtube-nocookie.com`, HSTS preload, `X-Frame-Options: DENY`, `nosniff`, COOP/CORP, `Permissions-Policy`) + rewrites SPA.

## Celular
- **Tela em pé** (`isCompact()`, proporção < 0,9): o carrossel vira uma **fita vertical infinita** (`deformVertical` no shader, `uVertical`), que segue o dedo e desacelera com o embalo do gesto. Deitado e no computador continua horizontal.
- O alvo do toque sai do próprio evento (`updatePointer`): toque não gera `pointermove` antes. Dedo não tem hover (`touchMode`).
- Botão voltar do celular fecha a ficha (`history.pushState` em `main.ts`). No fim das imagens há o botão "Próximo jogo".
- Estilos no fim de `crt.css`, seção "CELULAR: PENTE FINO". Alvos de toque com 42 px ou mais.
- **Mídias:** depois de trocar ou adicionar imagens, rode `python3 scripts/midia.py` (Pillow, `cwebp`, `gif2webp`). Ele gera `media/cards/<id>.webp`, as versões `-m.webp`, converte GIF em WebP e atualiza `src/data/mediaInfo.ts`.

## Como Adicionar os Próximos Cases do Repo `Patossaurus/portifolios`
Hellcome e The Hatch & The Haggler já usam o formato de storyboard completo vindo de `https://github.com/Patossaurus/portifolios`:
1. Copie `capa.jpg` e os arquivos de `blocos/` (exceto `.mp4` pesados; prefira YouTube embed no topo com `trailerYoutubeId` quando houver trailer) para `public/media/cases/<slug>/`.
2. Em `src/data/projects.ts`, atualize `coverImage` para `./media/cases/<slug>/01-abertura.jpg` e preencha `caseBlocks: [{ src: './media/cases/<slug>/...', isGif?, caption? }, ...]` na ordem do `TEXTO DO POST.md`.
3. Ajuste a posição do jogo em `FEATURED_ORDER` dentro de `src/main.ts`.
4. Rode `npm run build` e `npx vercel --prod --yes`.

## Diretrizes de Design & Conteúdo do Pedro
- **Posicionamento**: Pedro Alves (`@patossaurus`), Senior UX/UI Designer experiente em produtos SaaS complexos para grandes indústrias + criador de jogos indie (Sorocaba, SP). Evitar "frufrú", textos genéricos, métricas inventadas ou clichês tipo "TOP 10".
- **Identidade**: manter o minimalismo galeria-preta (`#000`), cards full-bleed sem moldura pesada, curvatura S já visível parado com limite saudável no scroll, 2 patinhos pretos + 2 amarelos sem aro, sem toast ao clicar nos patinhos (apenas pulso na distorção central) e hovers limpos (aura cromática suave + tração magnética como no botão `×`, sem deformar o botão em oval nem borrar texto).
- **Segurança**: preservar todos os headers de `vercel.json`, `sourcemap: false` em `vite.config.ts` e zero erros no console/WebGL.
