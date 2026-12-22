import { Lang } from '../data/projects';
import { soundEngine } from '../audio/SoundEngine';

interface ProcessStep {
  num: string;
  title: { pt: string; en: string };
  summary: { pt: string; en: string };
  deliverables: { pt: string[]; en: string[] };
  focus: { pt: string; en: string };
}

const STEPS: ProcessStep[] = [
  {
    num: '01',
    title: { pt: 'Discovery & Domínio', en: 'Discovery & Domain' },
    summary: {
      pt: 'Entendimento profundo da operação industrial, regras de negócio, gargalos reais e rotina de quem usa o sistema todos os dias antes de desenhar uma única tela.',
      en: 'Deep immersion into industrial operations, business rules, real bottlenecks, and the daily routine of operators before drawing a single screen.'
    },
    deliverables: {
      pt: ['Entrevistas com usuários e stakeholders', 'Mapeamento de jornadas críticas', 'Diagnóstico de fricção operacional'],
      en: ['User & stakeholder interviews', 'Critical journey mapping', 'Operational friction audit']
    },
    focus: { pt: 'FOCO · CLAREZA DO PROBLEMA', en: 'FOCUS · PROBLEM CLARITY' }
  },
  {
    num: '02',
    title: { pt: 'Arquitetura & Fluxos', en: 'Architecture & Flows' },
    summary: {
      pt: 'Organização de grandes volumes de informação, permissões, estados e fluxos multi-etapas em estruturas previsíveis que reduzem carga cognitiva.',
      en: 'Structuring dense datasets, permissions, edge states, and multi-step workflows into predictable architectures that lower cognitive load.'
    },
    deliverables: {
      pt: ['Arquitetura de informação e navegação', 'Fluxos de decisão e casos de borda', 'Protótipos navegáveis para validação'],
      en: ['Information architecture & navigation', 'Decision flows & edge cases', 'Interactive validation prototypes']
    },
    focus: { pt: 'FOCO · VELOCIDADE DE DECISÃO', en: 'FOCUS · DECISION SPEED' }
  },
  {
    num: '03',
    title: { pt: 'UI & Design Systems', en: 'UI & Design Systems' },
    summary: {
      pt: 'Construção de interfaces legíveis, hierarquia tipográfica precisa e bibliotecas escaláveis em Figma que mantêm consistência entre squads e produtos.',
      en: 'Crafting legible interfaces, sharp typographic hierarchy, and scalable Figma libraries that keep squads and products consistent.'
    },
    deliverables: {
      pt: ['Design Tokens e variáveis semânticas', 'Biblioteca de componentes documentada', 'Padrões de visualização de dados e tabelas'],
      en: ['Semantic design tokens & variables', 'Documented component library', 'Data visualization & table patterns']
    },
    focus: { pt: 'FOCO · ESCALA E CONSISTÊNCIA', en: 'FOCUS · SCALE & CONSISTENCY' }
  },
  {
    num: '04',
    title: { pt: 'Engenharia & Evolução', en: 'Engineering & Iteration' },
    summary: {
      pt: 'Trabalho lado a lado com engenharia (eu mesmo programo meus jogos e protótipos), garantindo fidelidade de implementação, microinterações e evolução contínua.',
      en: 'Working hand-in-hand with engineering (I code my own games and prototypes), ensuring faithful execution, microinteractions, and continuous iteration.'
    },
    deliverables: {
      pt: ['Especificação técnica e estados de UI', 'Design QA próximo ao time de dev', 'Testes com usuários e refinamento pós-release'],
      en: ['Technical UI specs & interaction states', 'Hands-on Design QA with engineering', 'Post-release usability refinement']
    },
    focus: { pt: 'FOCO · ENTREGA REAL EM PRODUÇÃO', en: 'FOCUS · REAL PRODUCTION CRAFT' }
  }
];

export class SaasProcess {
  private container: HTMLElement;
  private activeIdx = 0;
  private lang: Lang = 'pt';

  constructor(container: HTMLElement) {
    this.container = container;
    this.render();
  }

  public setLang(lang: Lang): void {
    this.lang = lang;
    this.render();
  }

  private render(): void {
    const L = this.lang;
    const step = STEPS[this.activeIdx];

    this.container.innerHTML = `
      <div class="process-shell">
        <div class="process-tabs" role="tablist">
          ${STEPS.map(
            (s, i) => `
            <button
              class="process-tab ${i === this.activeIdx ? 'is-active' : ''}"
              data-step="${i}"
              role="tab"
              aria-selected="${i === this.activeIdx}"
              data-cursor="STEP"
            >
              <span class="ptab-num">${s.num}</span>
              <span class="ptab-title">${s.title[L]}</span>
            </button>
          `
          ).join('')}
        </div>

        <div class="process-stage">
          <div class="process-main">
            <span class="mono-pill pill-cyan">${step.focus[L]}</span>
            <h3>${step.num} · ${step.title[L]}</h3>
            <p>${step.summary[L]}</p>
          </div>

          <div class="process-deliverables">
            <span class="deliv-label">${L === 'pt' ? 'ENTREGÁVEIS & PRÁTICA' : 'DELIVERABLES & PRACTICE'}</span>
            <ul>
              ${step.deliverables[L].map((d) => `<li>${d}</li>`).join('')}
            </ul>
          </div>
        </div>

        <div class="nda-strip">
          <div class="nda-copy">
            <span class="nda-badge">NDA</span>
            <p>
              ${
                L === 'pt'
                  ? 'Grande parte dos projetos SaaS corporativos está protegida por sigilo contratual. Apresento estudos de caso completos em conversa privada.'
                  : 'Most enterprise SaaS projects are protected under NDA. Full case study walkthroughs are available in a private call.'
              }
            </p>
          </div>
          <a href="#contact" class="nda-cta magnetic" data-cursor="NDA">
            ${L === 'pt' ? 'SOLICITAR APRESENTAÇÃO PRIVADA ↗' : 'REQUEST PRIVATE WALKTHROUGH ↗'}
          </a>
        </div>
      </div>
    `;

    this.container.querySelectorAll<HTMLButtonElement>('.process-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.step || 0);
        if (idx !== this.activeIdx) {
          this.activeIdx = idx;
          soundEngine.playClick();
          this.render();
        }
      });
    });
  }
}
