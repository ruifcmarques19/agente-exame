'use client';

import React, { useMemo, useState, useEffect } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import Tesseract from 'tesseract.js';

pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`;

// ─── Data ────────────────────────────────────────────────────────────────────

const siteFrameworks = [
  {
    family: 'Diagnóstico',
    items: [
      { name: 'PESTEL', when: 'Contexto macro, regulação, tendências e internacionalização.', layer: 'Diagnóstico Externo' },
      { name: 'Porter+', when: 'Atratividade da indústria, pressão competitiva e barreiras.', layer: 'Diagnóstico Externo' },
      { name: 'VRIN', when: 'Recursos e capacidades que sustentam vantagem.', layer: 'Diagnóstico Interno' },
      { name: 'Value Chain', when: 'Onde está a margem, custo e diferenciação.', layer: 'Diagnóstico Interno' },
      { name: 'Cultural Web', when: 'Barreiras culturais à mudança.', layer: 'Diagnóstico Interno' },
    ],
  },
  {
    family: 'Síntese e Escolha',
    items: [
      { name: 'SWOT', when: 'Síntese entre recursos internos e contexto externo.', layer: 'Síntese' },
      { name: 'Porter Generic Strategies', when: 'Escolha explícita entre custo, diferenciação ou foco.', layer: 'Escolha Estratégica' },
      { name: 'Ansoff', when: 'Decidir como crescer: mercado, produto ou diversificação.', layer: 'Escolha Estratégica' },
      { name: 'BCG', when: 'Portefólio, investimento e desinvestimento.', layer: 'Escolha Estratégica' },
      { name: 'Horizontes McKinsey', when: 'Equilibrar core, adjacências e futuro.', layer: 'Escolha Estratégica' },
    ],
  },
  {
    family: 'Execução',
    items: [
      { name: 'McKinsey 7S', when: 'Traduzir estratégia em execução.', layer: 'Execução' },
      { name: 'Leading vs Lagging Indicators', when: 'Criar métricas e milestones.', layer: 'Execução' },
      { name: 'Modes of Entry', when: 'Internacionalização: exportação, JV, aquisição, greenfield.', layer: 'Escolha + Execução' },
      { name: 'CAGE', when: 'Distância entre países e fricções de entrada.', layer: 'Diagnóstico Externo' },
    ],
  },
];

const questionTypeRules = [
  { type: 'Diagnóstico estratégico', keywords: ['desafios', 'problemas', 'ameaças', 'oportunidades', 'contexto', 'diagnóstico'], frameworks: ['PESTEL', 'Porter+', 'VRIN', 'SWOT'] },
  { type: 'Escolha estratégica', keywords: ['estratégia', 'seguir', 'recomenda', 'posicionamento', 'competir'], frameworks: ['SWOT', 'Porter Generic Strategies', 'Ansoff', 'VRIN'] },
  { type: 'Crescimento / portefólio', keywords: ['crescer', 'expansão', 'portefólio', 'negócio', 'investimento', 'aquisição'], frameworks: ['Ansoff', 'BCG', 'Horizontes McKinsey', 'Value Chain'] },
  { type: 'Internacionalização / entrada', keywords: ['internacionalização', 'entrar', 'país', 'mercado externo', 'exportação'], frameworks: ['CAGE', 'Modes of Entry', 'PESTEL', 'Porter+'] },
  { type: 'Transformação e execução', keywords: ['implementar', 'executar', 'transformação', 'reorganizar', '7s', 'roadmap'], frameworks: ['McKinsey 7S', 'Leading vs Lagging Indicators', 'SWOT'] },
];

const casesSeed = [
  { id: 'vista-alegre', company: 'Vista Alegre', sector: 'Indústria / manufatura premium', theme: 'Descarbonização e modernização industrial', source: 'Executive Digest / Grupo Visabeira', summary: 'Plano de descarbonização de 14,8 milhões de euros, com foco em eficiência energética, renováveis, recuperação de calor, modernização de fornos, monitorização inteligente e aproximação à neutralidade carbónica até 2026.', hooks: ['transformação operacional', 'vantagem via eficiência', 'ESG como competitividade', 'execução industrial'] },
  { id: 'visabeira', company: 'Visabeira / Nearing Visabeira', sector: 'Energia e telecom engineering services', theme: 'Rebranding global e escala internacional', source: 'ECO', summary: 'A Constructel passa a operar sob a marca Nearing Visabeira. O negócio opera em 11 países, tem mais de 8.500 colaboradores e faturou 2,2 mil milhões de euros em 2025.', hooks: ['integração de marca', 'escala internacional', 'sinergias comerciais', 'arquitetura corporativa'] },
  { id: 'nors', company: 'Grupo Nors', sector: 'Mobilidade, equipamentos e aftermarket', theme: 'Simplificação do portefólio e arquitetura de marca', source: 'ECO', summary: 'O grupo elimina 17 marcas em sete países e reorganiza o negócio em cinco áreas: Trucks and Buses, Construction Equipment, Agro, Aftermarket e Ventures.', hooks: ['reorganização', 'clareza estratégica', 'sinergias comerciais', 'modelo operating company'] },
  { id: 'frulact', company: 'Frulact', sector: 'Ingredientes naturais para a indústria alimentar', theme: 'Venda a investidor industrial e tese de crescimento global', source: 'e24', summary: 'A Nexture prepara a aquisição da Frulact por um valor de mercado apontado em 600 milhões de euros.', hooks: ['M&A', 'criação de valor', 'crescimento orgânico + aquisições', 'fit estratégico'] },
  { id: 'tekever', company: 'Tekever', sector: 'Defesa / drones / tecnologia', theme: 'Escala internacional após contrato estratégico', source: 'ECO', summary: 'A Tekever anunciou investimento de cerca de 470 milhões de euros no Reino Unido ao longo de cinco anos, com criação prevista de mil empregos.', hooks: ['crescimento acelerado', 'internacionalização', 'capacidade de execução', 'defesa como mercado regulado'] },
  { id: 'digi', company: 'Digi', sector: 'Telecom', theme: 'Entrada agressiva e tração no mercado português', source: 'ECO', summary: 'No primeiro ano completo em Portugal, a Digi atingiu 850 mil serviços ativos: 471 mil números móveis e 159 mil clientes de internet.', hooks: ['disrupção de preços', 'market entry', 'escala inicial', 'liberdade de escolha como proposta de valor'] },
  { id: 'super-bock', company: 'Super Bock Group', sector: 'Bebidas', theme: 'Investimento, descarbonização e reforço internacional', source: 'ECO', summary: 'O grupo mantém um plano de investimento de 300 milhões até 2030, com mais de 100 milhões já executados.', hooks: ['exportação', 'marca internacional', 'descarbonização', 'capex com racional estratégico'] },
];

const starterQuestions = [
  'Que framework devo usar para este caso?',
  'Como respondo a uma pergunta sobre reestruturação?',
  'Dá-me um exemplo de resposta top para internacionalização.',
  'Que insight diferenciador posso usar aqui?',
];

// ─── Helpers ──────────────────────────────────────────────────────────────────

function normalize(text = '') {
  return text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

function classifyQuestion(question: string) {
  const q = normalize(question);
  const scored = questionTypeRules
    .map((rule) => ({ ...rule, score: rule.keywords.reduce((acc, k) => acc + (q.includes(normalize(k)) ? 1 : 0), 0) }))
    .sort((a, b) => b.score - a.score);
  const top = scored[0];
  return top && top.score > 0
    ? { type: top.type, frameworks: top.frameworks }
    : { type: 'Pergunta estratégica geral', frameworks: ['PESTEL', 'SWOT', 'Porter Generic Strategies', 'McKinsey 7S'] };
}

function extractQuestions(text: string) {
  const clean = text.replace(/\r/g, '\n');
  const lines = clean.split('\n').map((l) => l.trim()).filter(Boolean);
  const candidates: string[] = [];
  lines.forEach((line) => {
    if (line.includes('?')) {
      line.split(/(?<=[?])/).map((p) => p.trim()).filter((p) => p.length > 18).forEach((p) => candidates.push(p));
    } else if (/^(1\.|2\.|3\.|a\)|b\)|c\)|quest[aã]o|pergunta)/i.test(line) && line.length > 20) {
      candidates.push(line);
    }
  });
  return Array.from(new Set(candidates)).slice(0, 30);
}

function inferCaseFromText(text: string) {
  const n = normalize(text);
  return casesSeed.find((c) => n.includes(normalize(c.company)) || n.includes(normalize(c.theme))) || null;
}

function buildBaseAnswer(question: string, selectedCase: typeof casesSeed[0] | null) {
  const classification = classifyQuestion(question);
  const company = selectedCase?.company || 'a empresa';
  const sector = selectedCase?.sector || 'o setor em causa';
  const theme = selectedCase?.theme || 'o desafio estratégico apresentado';
  const hooks = selectedCase?.hooks?.slice(0, 3).join(', ') || 'pressão competitiva, necessidade de foco e coerência de execução';

  const intro = `A forma mais sólida de responder a esta pergunta começa por evitar uma resposta genérica e por enquadrar ${company} dentro do contexto específico de ${sector}. Neste caso, o ponto central não é apenas ${theme.toLowerCase()}, mas sim perceber de que modo esse movimento altera a posição competitiva da empresa.`;
  const diagnosis = `No diagnóstico, importa cruzar fatores externos com capacidades internas. A síntese deve ser feita através de uma SWOT curta e orientada para decisão.`;
  const choice = `A partir daí, a resposta deve assumir uma escolha estratégica clara. Os elementos mais relevantes apontam para ${hooks}, o que sugere uma estratégia assente em foco, coerência e execução disciplinada.`;
  const rationale = `O racional económico deve mostrar que a recomendação não é opinativa. A lógica estratégica tem de demonstrar como a opção escolhida melhora eficiência, reforça diferenciação, protege margem ou abre novas avenidas de crescimento.`;
  const execution = `Por fim, a execução deve ser traduzida em prioridades concretas: estrutura, sistemas, métricas de sucesso, sequência temporal e riscos críticos.`;

  return { classification, text: [intro, diagnosis, choice, rationale, execution].join('\n\n') };
}

function scoreRecommendation(text: string) {
  const n = normalize(text);
  let score = 8;
  if (text.length > 350) score += 2;
  if (text.length > 650) score += 1;
  if (/recomendo|defendo|proponho/.test(n)) score += 1.5;
  if (/porque|dado que|uma vez que|logo|assim/.test(n)) score += 1.5;
  if (/risco|trade-off|contrapartida|limite/.test(n)) score += 1.5;
  if (/margem|receita|capex|roic|payback|rentabilidade|valor/.test(n)) score += 1.5;
  if (/execucao|implementacao|milestones|kpi|7s|roadmap/.test(n)) score += 1.5;
  if (/diferenciacao|posicionamento|vantagem|segmento|escala/.test(n)) score += 1.5;
  score = Math.min(20, Math.max(0, Math.round(score * 10) / 10));
  const band = score >= 18 ? 'Top 10%' : score >= 15 ? 'Acima da média' : 'Média';
  const feedback = [
    score >= 16 ? 'A recomendação já tem direção estratégica.' : 'A recomendação ainda precisa de assumir uma posição mais clara.',
    /risco|trade-off/.test(n) ? 'Há consciência de trade-offs.' : 'Falta explicitar o principal trade-off.',
    /margem|receita|capex/.test(n) ? 'Existe tentativa de racional económico.' : 'Acrescenta racional económico.',
    /execucao|implementacao/.test(n) ? 'A execução está visível.' : 'Fecha a resposta com 2–3 prioridades de execução.',
  ];
  const suggestions = [
    'Torna a recomendação menos descritiva e mais decisiva.',
    'Adiciona um insight diferenciador que mostre o que a maioria pode não ver.',
    'Liga a recomendação a um mecanismo concreto de criação de valor.',
    'Fecha com um mini-roadmap em vez de terminares apenas com opinião.',
  ];
  return { score, band, feedback, suggestions };
}

async function readFileAsText(file: File) {
  const ext = file.name.split('.').pop()?.toLowerCase();
  if (ext === 'txt' || ext === 'md') return await file.text();
  if (ext === 'pdf') {
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
    let fullText = '';
    for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
      const page = await pdf.getPage(pageNum);
      const textContent = await page.getTextContent();
      fullText += '\n' + (textContent.items as { str: string }[]).map((i) => i.str).join(' ');
    }
    return fullText.trim();
  }
  if (file.type.startsWith('image/')) {
    const { data } = await Tesseract.recognize(file, 'por+eng');
    return data.text;
  }
  return await file.text();
}

// ─── Win2000 Primitive Components ────────────────────────────────────────────

function Win2kTitleBar({ title, onClose }: { title: string; onClose?: () => void }) {
  return (
    <div
      style={{
        background: 'linear-gradient(to right, #0a246a, #a6b8e8)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '3px 4px 3px 6px',
        userSelect: 'none',
      }}
    >
      <span style={{ color: '#fff', fontSize: 11, fontWeight: 'bold', letterSpacing: 0.3 }}>{title}</span>
      {onClose && (
        <button onClick={onClose} style={win2kBtnStyle} title="Fechar">
          ✕
        </button>
      )}
    </div>
  );
}

const win2kBtnStyle: React.CSSProperties = {
  fontFamily: 'Tahoma, Arial, sans-serif',
  fontSize: 11,
  background: '#d4d0c8',
  border: '1px solid',
  borderColor: '#ffffff #808080 #808080 #ffffff',
  boxShadow: '1px 1px 0 #000 inset, -1px -1px 0 #dfdfdf inset',
  cursor: 'pointer',
  padding: '1px 6px',
  minWidth: 20,
  minHeight: 18,
  color: '#000',
  lineHeight: '14px',
};

const win2kBtnPrimaryStyle: React.CSSProperties = {
  ...win2kBtnStyle,
  padding: '3px 12px',
  minHeight: 23,
};

function Win2kButton({ children, onClick, style, disabled }: { children: React.ReactNode; onClick?: () => void; style?: React.CSSProperties; disabled?: boolean }) {
  return (
    <button onClick={onClick} disabled={disabled} style={{ ...win2kBtnPrimaryStyle, opacity: disabled ? 0.5 : 1, ...style }}>
      {children}
    </button>
  );
}

function Win2kInput({ value, onChange, placeholder, type = 'text' }: { value?: string; onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void; placeholder?: string; type?: string }) {
  return (
    <input
      type={type}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      style={{
        fontFamily: 'Tahoma, Arial, sans-serif',
        fontSize: 11,
        background: '#fff',
        border: '1px solid',
        borderColor: '#808080 #dfdfdf #dfdfdf #808080',
        padding: '2px 4px',
        width: '100%',
        boxSizing: 'border-box',
        color: '#000',
        outline: 'none',
      }}
    />
  );
}

function Win2kTextarea({ value, onChange, placeholder, rows = 6 }: { value?: string; onChange?: (e: React.ChangeEvent<HTMLTextAreaElement>) => void; placeholder?: string; rows?: number }) {
  return (
    <textarea
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      rows={rows}
      style={{
        fontFamily: 'Tahoma, Arial, sans-serif',
        fontSize: 11,
        background: '#fff',
        border: '1px solid',
        borderColor: '#808080 #dfdfdf #dfdfdf #808080',
        padding: '3px 4px',
        width: '100%',
        boxSizing: 'border-box',
        resize: 'vertical',
        color: '#000',
        outline: 'none',
      }}
    />
  );
}

function Win2kPanel({ children, style }: { children: React.ReactNode; style?: React.CSSProperties }) {
  return (
    <div
      style={{
        background: '#d4d0c8',
        border: '2px solid',
        borderColor: '#ffffff #808080 #808080 #ffffff',
        padding: 8,
        ...style,
      }}
    >
      {children}
    </div>
  );
}

function Win2kGroupBox({ label, children, style }: { label: string; children: React.ReactNode; style?: React.CSSProperties }) {
  return (
    <fieldset
      style={{
        border: '1px solid',
        borderColor: '#808080 #dfdfdf #dfdfdf #808080',
        padding: '8px 10px 10px',
        marginBottom: 8,
        ...style,
      }}
    >
      <legend style={{ fontFamily: 'Tahoma, Arial, sans-serif', fontSize: 11, fontWeight: 'bold', padding: '0 4px', background: '#d4d0c8' }}>
        {label}
      </legend>
      {children}
    </fieldset>
  );
}

function Win2kWindow({ title, children, onClose, style }: { title: string; children: React.ReactNode; onClose?: () => void; style?: React.CSSProperties }) {
  return (
    <div
      style={{
        background: '#d4d0c8',
        border: '2px solid',
        borderColor: '#ffffff #808080 #808080 #ffffff',
        boxShadow: '2px 2px 4px rgba(0,0,0,0.5)',
        ...style,
      }}
    >
      <Win2kTitleBar title={title} onClose={onClose} />
      <div style={{ padding: 8 }}>{children}</div>
    </div>
  );
}

function Win2kSelect({ value, onChange, children }: { value: string; onChange: (v: string) => void; children: React.ReactNode }) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      style={{
        fontFamily: 'Tahoma, Arial, sans-serif',
        fontSize: 11,
        background: '#fff',
        border: '1px solid',
        borderColor: '#808080 #dfdfdf #dfdfdf #808080',
        padding: '2px 4px',
        color: '#000',
        outline: 'none',
        cursor: 'pointer',
      }}
    >
      {children}
    </select>
  );
}

function Win2kBadge({ children }: { children: React.ReactNode }) {
  return (
    <span
      style={{
        fontFamily: 'Tahoma, Arial, sans-serif',
        fontSize: 10,
        background: '#0a246a',
        color: '#fff',
        padding: '1px 5px',
        marginRight: 3,
        border: '1px solid #001',
        display: 'inline-block',
      }}
    >
      {children}
    </span>
  );
}

function Win2kProgressBar({ value }: { value: number }) {
  return (
    <div style={{ background: '#fff', border: '1px solid #808080', height: 14, position: 'relative', overflow: 'hidden' }}>
      <div style={{ width: `${Math.min(100, value)}%`, height: '100%', background: '#0a246a', transition: 'width 0.3s' }} />
    </div>
  );
}

function Win2kStatusBar({ text }: { text: string }) {
  return (
    <div style={{ background: '#d4d0c8', borderTop: '1px solid #808080', padding: '2px 6px', fontSize: 10, fontFamily: 'Tahoma, Arial, sans-serif', color: '#000', display: 'flex', alignItems: 'center', gap: 6 }}>
      <span style={{ border: '1px inset #808080', padding: '0 6px', minWidth: 80 }}>{text}</span>
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ display: 'flex', gap: 6, marginBottom: 4, fontSize: 11, fontFamily: 'Tahoma, Arial, sans-serif' }}>
      <span style={{ fontWeight: 'bold', minWidth: 120 }}>{label}:</span>
      <span>{value}</span>
    </div>
  );
}

// ─── Boot/Init Dialog ─────────────────────────────────────────────────────────

function BootDialog({ open, onClose, slidesUploaded, siteConfirmed, onSlidesUpload, onSiteConfirm, appReady }: {
  open: boolean; onClose: () => void; slidesUploaded: boolean; siteConfirmed: boolean;
  onSlidesUpload: (files: FileList | null) => void; onSiteConfirm: () => void; appReady: boolean;
}) {
  if (!open) return null;
  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <Win2kWindow title="Agente de Exame — Inicialização do Sistema" onClose={onClose} style={{ width: 560, maxWidth: '95vw' }}>
        <p style={{ fontSize: 11, fontFamily: 'Tahoma, Arial, sans-serif', marginBottom: 10 }}>
          Para arrancar corretamente, o sistema necessita dos Slides Américo e da confirmação do site-base.
        </p>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 10 }}>
          <Win2kGroupBox label="1. Slides Américo">
            <p style={{ fontSize: 11, fontFamily: 'Tahoma, Arial, sans-serif', marginBottom: 6, color: '#444' }}>PDF, imagem ou texto.</p>
            <input type="file" accept=".pdf,.txt,.md,image/*" onChange={(e) => onSlidesUpload(e.target.files)}
              style={{ fontSize: 11, fontFamily: 'Tahoma, Arial, sans-serif', marginBottom: 6, display: 'block', width: '100%' }} />
            <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, fontFamily: 'Tahoma, Arial, sans-serif' }}>
              <span style={{ fontSize: 14 }}>{slidesUploaded ? '✔' : '⚠'}</span>
              <span style={{ color: slidesUploaded ? '#006400' : '#cc6600' }}>{slidesUploaded ? 'Slides carregados.' : 'Ainda por carregar.'}</span>
            </div>
          </Win2kGroupBox>

          <Win2kGroupBox label="2. Site-base de exame">
            <p style={{ fontSize: 11, fontFamily: 'Tahoma, Arial, sans-serif', marginBottom: 4, color: '#444', wordBreak: 'break-all' }}>
              https://ixesboxis.github.io/Strategy/exame.html
            </p>
            <Win2kButton onClick={onSiteConfirm} style={{ marginTop: 4 }}>
              {siteConfirmed ? '✔ Confirmado' : 'Confirmar Site'}
            </Win2kButton>
          </Win2kGroupBox>
        </div>

        <Win2kGroupBox label="Estado do arranque">
          <InfoRow label="Estado" value={appReady ? 'PRONTO — Base de conhecimento validada' : 'EM PREPARAÇÃO — Complete os passos acima'} />
        </Win2kGroupBox>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 6, marginTop: 8 }}>
          <Win2kButton onClick={onClose}>OK</Win2kButton>
          <Win2kButton onClick={onClose}>Cancelar</Win2kButton>
        </div>
      </Win2kWindow>
    </div>
  );
}

// ─── Main App ─────────────────────────────────────────────────────────────────

export default function App() {
  const [active, setActive] = useState('dashboard');
  const [slidesUploaded, setSlidesUploaded] = useState(false);
  const [siteConfirmed, setSiteConfirmed] = useState(false);
  const [slidesSummary, setSlidesSummary] = useState('');
  const [examFiles, setExamFiles] = useState<{ name: string; textLength: number; questions: number; error?: boolean }[]>([]);
  const [extractedQuestions, setExtractedQuestions] = useState<string[]>([]);
  const [selectedCaseId, setSelectedCaseId] = useState(casesSeed[0].id);
  const [questionInput, setQuestionInput] = useState('Que estratégia deve a empresa seguir e como a deve executar?');
  const [generated, setGenerated] = useState<{ classification: { type: string; frameworks: string[] }; text: string } | null>(null);
  const [recommendation, setRecommendation] = useState('');
  const [assessment, setAssessment] = useState<{ score: number; band: string; feedback: string[]; suggestions: string[] } | null>(null);
  const [chatInput, setChatInput] = useState('Que framework usar aqui?');
  const [chatHistory, setChatHistory] = useState<{ role: string; text: string }[]>([
    { role: 'assistant', text: 'Olá. Sou o teu agente de preparação para exame. Posso analisar perguntas, sugerir frameworks, gerar resposta base de 65% e treinar a tua recomendação pessoal de 35%.' },
  ]);
  const [isBootOpen, setIsBootOpen] = useState(true);
  const [isParsing, setIsParsing] = useState(false);
  const [probableQuestions, setProbableQuestions] = useState<string[]>([]);
  const [expandedFramework, setExpandedFramework] = useState<string | null>('Diagnóstico');

  const selectedCase = useMemo(() => casesSeed.find((c) => c.id === selectedCaseId) ?? null, [selectedCaseId]);

  const structuredQuestionBank = useMemo(() =>
    extractedQuestions.map((question, idx) => {
      const classification = classifyQuestion(question);
      const matchedCase = inferCaseFromText(question) || selectedCase;
      return { id: idx + 1, question, type: classification.type, theme: matchedCase?.theme || 'Tema por confirmar', frameworks: classification.frameworks, frequency: 1 };
    }),
    [extractedQuestions, selectedCase],
  );

  const appReady = slidesUploaded && siteConfirmed;

  const totalPagesEstimate = useMemo(() => {
    const total = (generated?.text?.length || 0) + recommendation.length + extractedQuestions.join(' ').length;
    return Math.max(1, Math.round(total / 3500));
  }, [generated, recommendation, extractedQuestions]);

  const overallBand = assessment?.band || 'Por avaliar';

  useEffect(() => {
    const pool = [
      'Quais são os três desafios estratégicos mais críticos deste caso?',
      'Que posicionamento competitivo deveria a empresa adotar nos próximos três anos?',
      'A empresa deve crescer organicamente, por aquisição ou por reconfiguração do portefólio?',
      'Como transformar esta decisão num plano de execução credível?',
      'Que risco estratégico é mais subestimado neste caso?',
      'Que recomendação diferenciadora pode criar vantagem sem destruir foco?',
    ];
    const enriched = casesSeed.slice(0, 7).flatMap((c, i) => [
      `${c.company}: ${pool[i % pool.length]}`,
      `${c.company}: que framework principal usarias para responder sobre ${c.theme.toLowerCase()}?`,
    ]);
    setProbableQuestions(enriched.slice(0, 12));
  }, []);

  async function handleSlidesUpload(files: FileList | null) {
    const file = files?.[0];
    if (!file) return;
    const text = await readFileAsText(file);
    setSlidesUploaded(true);
    setSlidesSummary(text.split(/\s+/).slice(0, 180).join(' '));
  }

  async function handleExamsUpload(files: FileList | null) {
    if (!files?.length) return;
    setIsParsing(true);
    const parsedFiles: typeof examFiles = [];
    let allQuestions: string[] = [];
    for (const file of Array.from(files)) {
      try {
        const text = await readFileAsText(file);
        const found = extractQuestions(text);
        parsedFiles.push({ name: file.name, textLength: text.length, questions: found.length });
        allQuestions = [...allQuestions, ...found];
      } catch {
        parsedFiles.push({ name: file.name, textLength: 0, questions: 0, error: true });
      }
    }
    setExamFiles((prev) => [...prev, ...parsedFiles]);
    setExtractedQuestions((prev) => Array.from(new Set([...prev, ...allQuestions])));
    setIsParsing(false);
  }

  function handleGenerateAnswer(customQuestion = questionInput) {
    const result = buildBaseAnswer(customQuestion, selectedCase);
    setGenerated(result);
    setAssessment(null);
    setRecommendation('');
    setActive('simulacao');
  }

  function handleAssess() { setAssessment(scoreRecommendation(recommendation)); }

  function handleImprove() {
    const improvement = `${recommendation}\n\nReforço a recomendação com uma escolha mais explícita, um trade-off assumido e um mini-roadmap de execução com métricas.`;
    setRecommendation(improvement.trim());
    setAssessment(scoreRecommendation(improvement));
  }

  function handleChatSend(message = chatInput) {
    if (!message.trim()) return;
    const lower = normalize(message);
    const classification = classifyQuestion(message);
    const matchedCase = inferCaseFromText(message) || selectedCase;
    let answer = `Para esta pergunta, eu começaria por ${classification.frameworks.slice(0, 2).join(' + ')}. `;
    if (lower.includes('framework')) {
      answer += `No caso de ${matchedCase?.company}, isso significa partir de ${classification.frameworks[0]} para organizar o problema e fechar com ${classification.frameworks[classification.frameworks.length - 1]} para execução.`;
    } else if (lower.includes('top') || lower.includes('exemplo')) {
      answer += `Uma resposta top encadeia diagnóstico, síntese, escolha, racional económico e execução. O insight diferenciador aqui seria tratar ${matchedCase?.theme?.toLowerCase()} como ferramenta de reposicionamento.`;
    } else {
      answer += `O tipo de pergunta mais provável é "${classification.type}". A recomendação deve ser concreta e terminar com um trade-off claro.`;
    }
    setChatHistory((prev) => [...prev, { role: 'user', text: message }, { role: 'assistant', text: answer }]);
    setChatInput('');
  }

  const menu = [
    { id: 'dashboard', label: 'Dashboard' },
    { id: 'frameworks', label: 'Frameworks' },
    { id: 'casos-exame', label: 'Casos de Exame' },
    { id: 'casos-aula', label: 'Casos de Aula' },
    { id: 'exames', label: 'Exames Anteriores' },
    { id: 'simulacao', label: 'Simulação' },
    { id: 'treino', label: 'Treino' },
    { id: 'chat', label: 'Chat / Novo Caso' },
  ];

  const baseFont: React.CSSProperties = { fontFamily: 'Tahoma, Arial, sans-serif', fontSize: 11 };

  return (
    <div style={{ ...baseFont, background: '#008080', minHeight: '100vh', color: '#000' }}>
      <BootDialog
        open={isBootOpen}
        onClose={() => setIsBootOpen(false)}
        slidesUploaded={slidesUploaded}
        siteConfirmed={siteConfirmed}
        onSlidesUpload={handleSlidesUpload}
        onSiteConfirm={() => setSiteConfirmed(true)}
        appReady={appReady}
      />

      {/* Taskbar */}
      <div style={{ background: '#d4d0c8', borderBottom: '1px solid #808080', padding: '2px 6px', display: 'flex', alignItems: 'center', gap: 4, position: 'sticky', top: 0, zIndex: 100 }}>
        <button
          onClick={() => setIsBootOpen(true)}
          style={{ ...win2kBtnPrimaryStyle, background: '#d4d0c8', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: 4 }}
        >
          <span style={{ fontSize: 14 }}>🖥</span> Start
        </button>
        <div style={{ width: 1, background: '#808080', height: 20, margin: '0 4px' }} />
        {menu.map((item) => (
          <button
            key={item.id}
            onClick={() => setActive(item.id)}
            style={{
              ...win2kBtnPrimaryStyle,
              background: active === item.id ? '#b0a8a0' : '#d4d0c8',
              boxShadow: active === item.id
                ? '1px 1px 0 #fff inset, -1px -1px 0 #808080 inset'
                : '1px 1px 0 #fff inset, -1px -1px 0 #808080 inset',
              border: active === item.id ? '1px inset #808080' : '1px solid',
              borderColor: active === item.id ? '#808080' : '#fff #808080 #808080 #fff',
            }}
          >
            {item.label}
          </button>
        ))}
        <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 8, fontSize: 10 }}>
          <span>Páginas: {totalPagesEstimate}/10</span>
          <span style={{ background: '#d4d0c8', border: '1px inset #808080', padding: '1px 6px' }}>
            {new Date().toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit' })}
          </span>
        </div>
      </div>

      {/* Main Window */}
      <div style={{ padding: 12 }}>
        <Win2kWindow title="Agente de Exame — Preparação, Simulação e Treino" style={{ background: '#d4d0c8' }}>
          {/* Header bar */}
          <div style={{ background: '#d4d0c8', padding: '6px 0 8px', borderBottom: '1px solid #808080', marginBottom: 10 }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
              <div>
                <div style={{ fontSize: 14, fontWeight: 'bold', color: '#0a246a' }}>Preparação, Simulação e Treino para Exame</div>
                <div style={{ fontSize: 11, color: '#444', marginTop: 2 }}>
                  O agente aprende com exames anteriores, gera perguntas prováveis, constrói respostas base aplicadas aos casos e avalia a tua recomendação pessoal.
                </div>
              </div>
              <div style={{ marginLeft: 'auto', display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                <Win2kBadge>65% resposta base</Win2kBadge>
                <Win2kBadge>35% recomendação pessoal</Win2kBadge>
                <Win2kBadge>Chat dinâmico</Win2kBadge>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 10 }}>
            {/* Left Sidebar */}
            <div style={{ width: 180, flexShrink: 0 }}>
              <Win2kPanel style={{ padding: 0 }}>
                <Win2kTitleBar title="Navegação" />
                <div style={{ padding: 4 }}>
                  {menu.map((item) => (
                    <button
                      key={item.id}
                      onClick={() => setActive(item.id)}
                      style={{
                        ...baseFont,
                        display: 'block',
                        width: '100%',
                        textAlign: 'left',
                        padding: '3px 8px',
                        background: active === item.id ? '#0a246a' : 'transparent',
                        color: active === item.id ? '#fff' : '#000',
                        border: 'none',
                        cursor: 'pointer',
                        marginBottom: 1,
                      }}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </Win2kPanel>

              <Win2kPanel style={{ marginTop: 8 }}>
                <div style={{ fontSize: 10, fontWeight: 'bold', marginBottom: 4 }}>Limite crítico</div>
                <div style={{ fontSize: 10, marginBottom: 4, color: '#444' }}>Páginas estimadas:</div>
                <Win2kProgressBar value={(totalPagesEstimate / 10) * 100} />
                <div style={{ fontSize: 10, marginTop: 2, textAlign: 'right' }}>{totalPagesEstimate} / 10</div>
              </Win2kPanel>

              <Win2kPanel style={{ marginTop: 8 }}>
                <div style={{ fontSize: 10, fontWeight: 'bold', marginBottom: 4 }}>Estado da base</div>
                <div style={{ fontSize: 10, display: 'flex', alignItems: 'center', gap: 4, marginBottom: 3 }}>
                  <span>{slidesUploaded ? '✔' : '○'}</span> Slides Américo
                </div>
                <div style={{ fontSize: 10, display: 'flex', alignItems: 'center', gap: 4, marginBottom: 6 }}>
                  <span>{siteConfirmed ? '✔' : '○'}</span> Site-base
                </div>
                <Win2kButton onClick={() => setIsBootOpen(true)} style={{ width: '100%', fontSize: 10 }}>
                  Inicialização...
                </Win2kButton>
              </Win2kPanel>
            </div>

            {/* Content Area */}
            <div style={{ flex: 1, minWidth: 0 }}>

              {/* ── Dashboard ── */}
              {active === 'dashboard' && (
                <div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 8, marginBottom: 10 }}>
                    {[
                      { label: 'Base de conhecimento', value: appReady ? 'Ativa' : 'Pendente', hint: 'Slides + site-base' },
                      { label: 'Perguntas extraídas', value: String(extractedQuestions.length), hint: 'Exames anteriores' },
                      { label: 'Casos carregados', value: String(casesSeed.length), hint: 'Casos prontos' },
                      { label: 'Avaliação atual', value: overallBand, hint: 'Curva simulada' },
                    ].map((s) => (
                      <Win2kPanel key={s.label}>
                        <div style={{ fontSize: 10, color: '#444', marginBottom: 2 }}>{s.label}</div>
                        <div style={{ fontSize: 16, fontWeight: 'bold', color: '#0a246a' }}>{s.value}</div>
                        <div style={{ fontSize: 10, color: '#666', marginTop: 2 }}>{s.hint}</div>
                      </Win2kPanel>
                    ))}
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: 10 }}>
                    <Win2kPanel>
                      <Win2kTitleBar title="Centro de Controlo" />
                      <div style={{ padding: '8px 0 0' }}>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, marginBottom: 8 }}>
                          {[
                            { step: '1. Aprender', desc: 'Carrega slides, confirma o site-base e importa exames anteriores.' },
                            { step: '2. Antecipar', desc: 'Gera perguntas prováveis com base em padrões já observados.' },
                            { step: '3. Responder', desc: 'O sistema constrói a resposta base e aplica-a ao caso.' },
                            { step: '4. Diferenciar', desc: 'Tu escreves os 35% de recomendação e recebes avaliação até 18–20.' },
                          ].map((item) => (
                            <Win2kGroupBox key={item.step} label={item.step}>
                              <p style={{ fontSize: 11, color: '#444', margin: 0 }}>{item.desc}</p>
                            </Win2kGroupBox>
                          ))}
                        </div>
                        <Win2kGroupBox label="Prompt crítico do sistema">
                          <p style={{ fontSize: 11, fontStyle: 'italic', margin: '0 0 4px' }}>"Escreve a tua recomendação pessoal para esta pergunta."</p>
                          <p style={{ fontSize: 11, color: '#444', margin: 0 }}>A app foi desenhada para não substituir a tua diferenciação. Obriga-te a pensar e treina essa parte com feedback iterativo.</p>
                        </Win2kGroupBox>
                      </div>
                    </Win2kPanel>

                    <Win2kPanel>
                      <Win2kTitleBar title="Estado da Base" />
                      <div style={{ padding: '8px 0 0' }}>
                        <Win2kGroupBox label="Slides Américo">
                          <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginBottom: 4, fontSize: 11 }}>
                            <span>{slidesUploaded ? '✔' : '⚠'}</span>
                            <span style={{ color: slidesUploaded ? '#006400' : '#cc6600' }}>{slidesUploaded ? 'Carregado' : 'Pendente'}</span>
                          </div>
                          <p style={{ fontSize: 10, color: '#444', margin: 0, maxHeight: 60, overflow: 'hidden' }}>
                            {slidesSummary || 'Ainda não foi criado resumo.'}
                          </p>
                        </Win2kGroupBox>
                        <Win2kGroupBox label="Site-base de exame">
                          <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginBottom: 4, fontSize: 11 }}>
                            <span>{siteConfirmed ? '✔' : '⚠'}</span>
                            <span style={{ color: siteConfirmed ? '#006400' : '#cc6600' }}>{siteConfirmed ? 'Confirmado' : 'Pendente'}</span>
                          </div>
                          <p style={{ fontSize: 10, color: '#444', margin: 0 }}>Modelo de 6 camadas, frameworks essenciais e lógica de resposta incorporados no agente.</p>
                        </Win2kGroupBox>
                        <Win2kButton onClick={() => setIsBootOpen(true)} style={{ width: '100%' }}>
                          Reabrir Inicialização
                        </Win2kButton>
                      </div>
                    </Win2kPanel>
                  </div>
                </div>
              )}

              {/* ── Frameworks ── */}
              {active === 'frameworks' && (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                  <Win2kPanel>
                    <Win2kTitleBar title="Frameworks por Família" />
                    <div style={{ padding: '8px 0 0' }}>
                      {siteFrameworks.map((group) => (
                        <div key={group.family} style={{ marginBottom: 6 }}>
                          <button
                            onClick={() => setExpandedFramework(expandedFramework === group.family ? null : group.family)}
                            style={{ ...win2kBtnPrimaryStyle, width: '100%', textAlign: 'left', fontWeight: 'bold' }}
                          >
                            {expandedFramework === group.family ? '▼' : '▶'} {group.family}
                          </button>
                          {expandedFramework === group.family && (
                            <div style={{ border: '1px solid #808080', background: '#fff', padding: 6 }}>
                              {group.items.map((item) => (
                                <div key={item.name} style={{ borderBottom: '1px solid #e0e0e0', padding: '4px 0', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                                  <div>
                                    <div style={{ fontSize: 11, fontWeight: 'bold' }}>{item.name}</div>
                                    <div style={{ fontSize: 10, color: '#444', marginTop: 2 }}>{item.when}</div>
                                  </div>
                                  <Win2kBadge>{item.layer}</Win2kBadge>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </Win2kPanel>

                  <Win2kPanel>
                    <Win2kTitleBar title="Guia de Decisão Rápida" />
                    <div style={{ padding: '8px 0 0' }}>
                      {questionTypeRules.map((rule) => (
                        <Win2kGroupBox key={rule.type} label={rule.type}>
                          <div style={{ marginBottom: 4 }}>
                            {rule.frameworks.map((f) => <Win2kBadge key={f}>{f}</Win2kBadge>)}
                          </div>
                          <div style={{ fontSize: 10, color: '#444' }}>Palavras-gatilho: {rule.keywords.join(', ')}.</div>
                        </Win2kGroupBox>
                      ))}
                    </div>
                  </Win2kPanel>
                </div>
              )}

              {/* ── Casos de Exame ── */}
              {active === 'casos-exame' && (
                <Win2kPanel>
                  <Win2kTitleBar title="Casos Obrigatórios — Base pré-carregada" />
                  <div style={{ padding: '8px 0 0', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                    {casesSeed.map((c) => (
                      <button
                        key={c.id}
                        onClick={() => setSelectedCaseId(c.id)}
                        style={{
                          ...baseFont,
                          textAlign: 'left',
                          background: selectedCaseId === c.id ? '#0a246a' : '#fff',
                          color: selectedCaseId === c.id ? '#fff' : '#000',
                          border: '1px solid',
                          borderColor: selectedCaseId === c.id ? '#001090' : '#808080 #fff #fff #808080',
                          padding: 8,
                          cursor: 'pointer',
                        }}
                      >
                        <div style={{ fontWeight: 'bold', marginBottom: 2 }}>{c.company}</div>
                        <div style={{ fontSize: 10, color: selectedCaseId === c.id ? '#a0b8e8' : '#666', marginBottom: 4 }}>{c.theme}</div>
                        <div style={{ fontSize: 10, color: selectedCaseId === c.id ? '#c0d0f0' : '#444', marginBottom: 4 }}>{c.summary.slice(0, 120)}...</div>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 3 }}>
                          {c.hooks.map((h) => (
                            <span key={h} style={{ fontSize: 9, background: selectedCaseId === c.id ? '#1a3680' : '#e0e0e0', color: selectedCaseId === c.id ? '#c0d0f0' : '#333', padding: '1px 4px', border: '1px solid', borderColor: selectedCaseId === c.id ? '#2040a0' : '#b0b0b0' }}>
                              {h}
                            </span>
                          ))}
                        </div>
                      </button>
                    ))}
                  </div>
                </Win2kPanel>
              )}

              {/* ── Casos de Aula ── */}
              {active === 'casos-aula' && (
                <Win2kPanel>
                  <Win2kTitleBar title="Casos de Aula" />
                  <div style={{ padding: '8px 0 0' }}>
                    <Win2kGroupBox label="Como usar esta área">
                      <p style={{ fontSize: 11, color: '#444', margin: 0 }}>
                        Podes carregar casos adicionais em PDF, imagem ou texto. O sistema reutiliza a mesma lógica de extração, classificação e geração de resposta base. Esta área está pensada para alargar o repertório analítico e reduzir surpresa no exame.
                      </p>
                    </Win2kGroupBox>
                    <div style={{ marginTop: 8 }}>
                      <label style={{ fontSize: 11, display: 'block', marginBottom: 4 }}>Carregar ficheiro:</label>
                      <input type="file" multiple accept=".pdf,.txt,.md,image/*" onChange={(e) => handleExamsUpload(e.target.files)}
                        style={{ ...baseFont, display: 'block' }} />
                    </div>
                  </div>
                </Win2kPanel>
              )}

              {/* ── Exames Anteriores ── */}
              {active === 'exames' && (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                  <Win2kPanel>
                    <Win2kTitleBar title="Input — Exames Anteriores" />
                    <div style={{ padding: '8px 0 0' }}>
                      <Win2kGroupBox label="Upload de Exames">
                        <input type="file" multiple accept=".pdf,.txt,.md,image/*" onChange={(e) => handleExamsUpload(e.target.files)}
                          style={{ ...baseFont, display: 'block', marginBottom: 6 }} />
                        {isParsing && (
                          <div style={{ fontSize: 11, color: '#cc6600', display: 'flex', alignItems: 'center', gap: 4 }}>
                            <span>⟳</span> A extrair perguntas automaticamente e a classificar tipos...
                          </div>
                        )}
                      </Win2kGroupBox>
                      {examFiles.length > 0 && (
                        <Win2kGroupBox label="Ficheiros Processados">
                          {examFiles.map((file, idx) => (
                            <div key={`${file.name}-${idx}`} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '3px 0', borderBottom: '1px solid #e0e0e0', fontSize: 11 }}>
                              <div>
                                <div style={{ fontWeight: 'bold' }}>{file.name}</div>
                                <div style={{ fontSize: 10, color: '#444' }}>{file.questions} perguntas encontradas</div>
                              </div>
                              <Win2kBadge>{file.error ? 'Erro' : 'OK'}</Win2kBadge>
                            </div>
                          ))}
                        </Win2kGroupBox>
                      )}
                    </div>
                  </Win2kPanel>

                  <Win2kPanel>
                    <Win2kTitleBar title="Base Estruturada de Perguntas" />
                    <div style={{ padding: '8px 0 0', maxHeight: 500, overflowY: 'auto' }}>
                      {structuredQuestionBank.length === 0 ? (
                        <div style={{ fontSize: 11, color: '#666', padding: 8, background: '#fff', border: '1px inset #808080' }}>
                          Ainda não existem perguntas extraídas. Faz upload dos exames para criar a base estruturada.
                        </div>
                      ) : (
                        structuredQuestionBank.map((item) => (
                          <Win2kGroupBox key={item.id} label={`Pergunta ${item.id}`}>
                            <p style={{ fontSize: 11, margin: '0 0 4px', fontWeight: 'bold' }}>{item.question}</p>
                            <div style={{ marginBottom: 4 }}>
                              <Win2kBadge>{item.type}</Win2kBadge>
                              <Win2kBadge>{item.theme}</Win2kBadge>
                            </div>
                            <div style={{ fontSize: 10, color: '#444' }}>Frameworks: {item.frameworks.join(', ')}</div>
                          </Win2kGroupBox>
                        ))
                      )}
                    </div>
                  </Win2kPanel>
                </div>
              )}

              {/* ── Simulação ── */}
              {active === 'simulacao' && (
                <div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 10 }}>
                    <Win2kPanel>
                      <Win2kTitleBar title="Gerar Pergunta e Resposta Base" />
                      <div style={{ padding: '8px 0 0' }}>
                        <Win2kGroupBox label="Caso selecionado">
                          <Win2kSelect value={selectedCaseId} onChange={setSelectedCaseId}>
                            {casesSeed.map((c) => <option key={c.id} value={c.id}>{c.company}</option>)}
                          </Win2kSelect>
                        </Win2kGroupBox>
                        <Win2kGroupBox label="Pergunta">
                          <Win2kTextarea value={questionInput} onChange={(e) => setQuestionInput(e.target.value)} rows={5} />
                        </Win2kGroupBox>
                        <Win2kGroupBox label="Flow automático">
                          <p style={{ fontSize: 11, color: '#444', margin: 0 }}>
                            1. Identifica keywords → 2. Seleciona frameworks → 3. Aplica resposta base → 4. Pede recomendação pessoal.
                          </p>
                        </Win2kGroupBox>
                        <Win2kButton onClick={() => handleGenerateAnswer()} style={{ width: '100%', marginTop: 4 }}>
                          Gerar Resposta Base (65%)
                        </Win2kButton>
                      </div>
                    </Win2kPanel>

                    <Win2kPanel>
                      <Win2kTitleBar title="Output Estruturado — Resposta Base" />
                      <div style={{ padding: '8px 0 0', maxHeight: 380, overflowY: 'auto' }}>
                        {!generated ? (
                          <div style={{ fontSize: 11, color: '#666', padding: 8, background: '#fff', border: '1px inset #808080' }}>
                            Ainda não foi gerada resposta base. Define a pergunta e clica em &quot;Gerar&quot;.
                          </div>
                        ) : (
                          <>
                            <div style={{ marginBottom: 8 }}>
                              <Win2kBadge>{generated.classification.type}</Win2kBadge>
                              {generated.classification.frameworks.map((f) => <Win2kBadge key={f}>{f}</Win2kBadge>)}
                            </div>
                            <div style={{ fontSize: 11, background: '#fff', border: '1px inset #808080', padding: 8, whiteSpace: 'pre-wrap', lineHeight: 1.6 }}>
                              {generated.text}
                            </div>
                            <Win2kGroupBox label="Recomendação Pessoal (35%)" style={{ marginTop: 8 }}>
                              <p style={{ fontSize: 11, color: '#444', margin: 0 }}>Escreve a tua recomendação pessoal para esta pergunta no separador &quot;Treino&quot;.</p>
                            </Win2kGroupBox>
                          </>
                        )}
                      </div>
                    </Win2kPanel>
                  </div>

                  <Win2kPanel>
                    <Win2kTitleBar title="Perguntas Prováveis — Geradas a partir de padrões" />
                    <div style={{ padding: '8px 0 0', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
                      {probableQuestions.map((pq, idx) => (
                        <button
                          key={idx}
                          onClick={() => { setQuestionInput(pq); handleGenerateAnswer(pq); }}
                          style={{ ...baseFont, textAlign: 'left', background: '#fff', border: '1px solid #808080', padding: '5px 8px', cursor: 'pointer' }}
                          onMouseEnter={(e) => { (e.target as HTMLButtonElement).style.background = '#e8e8ff'; }}
                          onMouseLeave={(e) => { (e.target as HTMLButtonElement).style.background = '#fff'; }}
                        >
                          {pq}
                        </button>
                      ))}
                    </div>
                  </Win2kPanel>
                </div>
              )}

              {/* ── Treino ── */}
              {active === 'treino' && (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                  <Win2kPanel>
                    <Win2kTitleBar title="Treino da Recomendação" />
                    <div style={{ padding: '8px 0 0' }}>
                      <Win2kGroupBox label="A tua recomendação pessoal (35%)">
                        <Win2kTextarea
                          value={recommendation}
                          onChange={(e) => setRecommendation(e.target.value)}
                          placeholder="Escreve aqui a tua recomendação pessoal. Procura ser claro, estratégico, diferenciador e consciente dos trade-offs."
                          rows={12}
                        />
                      </Win2kGroupBox>
                      <div style={{ display: 'flex', gap: 6, marginTop: 4 }}>
                        <Win2kButton onClick={handleAssess}>Avaliar (0–20)</Win2kButton>
                        <Win2kButton onClick={handleImprove}>Pedir nova versão melhorada</Win2kButton>
                      </div>
                    </div>
                  </Win2kPanel>

                  <Win2kPanel>
                    <Win2kTitleBar title="Avaliação — Diferenciação e Qualidade Estratégica" />
                    <div style={{ padding: '8px 0 0' }}>
                      {!assessment ? (
                        <div style={{ fontSize: 11, color: '#666', padding: 8, background: '#fff', border: '1px inset #808080' }}>
                          Ainda não existe avaliação. Escreve a tua recomendação e clica em &quot;Avaliar&quot;.
                        </div>
                      ) : (
                        <>
                          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 8 }}>
                            <Win2kGroupBox label="Nota">
                              <div style={{ fontSize: 32, fontWeight: 'bold', color: '#0a246a', textAlign: 'center' }}>{assessment.score}</div>
                            </Win2kGroupBox>
                            <Win2kGroupBox label="Curva simulada">
                              <div style={{ fontSize: 18, fontWeight: 'bold', textAlign: 'center', marginTop: 6 }}>{assessment.band}</div>
                            </Win2kGroupBox>
                          </div>
                          <Win2kGroupBox label="Leitura crítica">
                            {assessment.feedback.map((item, idx) => (
                              <div key={idx} style={{ fontSize: 11, padding: '2px 0', borderBottom: '1px solid #e0e0e0' }}>• {item}</div>
                            ))}
                          </Win2kGroupBox>
                          <Win2kGroupBox label="Melhorias sugeridas">
                            {assessment.suggestions.map((item, idx) => (
                              <div key={idx} style={{ fontSize: 11, padding: '2px 0', borderBottom: '1px solid #e0e0e0' }}>• {item}</div>
                            ))}
                          </Win2kGroupBox>
                        </>
                      )}
                    </div>
                  </Win2kPanel>
                </div>
              )}

              {/* ── Chat ── */}
              {active === 'chat' && (
                <div style={{ display: 'grid', gridTemplateColumns: '0.8fr 1.2fr', gap: 10 }}>
                  <Win2kPanel>
                    <Win2kTitleBar title="Modo Consulta — Novo Caso" />
                    <div style={{ padding: '8px 0 0' }}>
                      <Win2kGroupBox label="Carregar ficheiro">
                        <input
                          type="file"
                          accept=".pdf,.txt,.md,image/*"
                          style={{ ...baseFont, display: 'block', marginBottom: 4 }}
                          onChange={async (e) => {
                            const file = e.target.files?.[0];
                            if (!file) return;
                            const text = await readFileAsText(file);
                            const foundCase = inferCaseFromText(text);
                            const foundQuestions = extractQuestions(text);
                            if (foundCase) setSelectedCaseId(foundCase.id);
                            if (foundQuestions[0]) setQuestionInput(foundQuestions[0]);
                            handleChatSend(`Novo caso identificado. ${foundCase ? `Caso: ${foundCase.company}.` : 'Sem match direto.'} ${foundQuestions[0] || text.slice(0, 180)}`);
                          }}
                        />
                      </Win2kGroupBox>
                      <Win2kGroupBox label="Sugestões rápidas">
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                          {starterQuestions.map((q) => (
                            <button
                              key={q}
                              onClick={() => handleChatSend(q)}
                              style={{ ...baseFont, textAlign: 'left', background: '#fff', border: '1px solid #808080', padding: '3px 6px', cursor: 'pointer' }}
                            >
                              {q}
                            </button>
                          ))}
                        </div>
                      </Win2kGroupBox>
                    </div>
                  </Win2kPanel>

                  <Win2kPanel>
                    <Win2kTitleBar title="Chat Dinâmico — Agente de Exame" />
                    <div style={{ padding: '8px 0 0' }}>
                      <div style={{ background: '#fff', border: '1px inset #808080', height: 380, overflowY: 'auto', padding: 6, marginBottom: 8 }}>
                        {chatHistory.map((m, idx) => (
                          <div
                            key={idx}
                            style={{
                              maxWidth: '90%',
                              marginLeft: m.role === 'user' ? 'auto' : 0,
                              marginBottom: 6,
                              padding: '4px 8px',
                              background: m.role === 'assistant' ? '#e8e8e8' : '#0a246a',
                              color: m.role === 'assistant' ? '#000' : '#fff',
                              border: '1px solid',
                              borderColor: m.role === 'assistant' ? '#b0b0b0' : '#1a3680',
                              fontSize: 11,
                              lineHeight: 1.6,
                            }}
                          >
                            {m.text}
                          </div>
                        ))}
                      </div>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <div style={{ flex: 1 }}>
                          <Win2kInput
                            value={chatInput}
                            onChange={(e) => setChatInput(e.target.value)}
                            placeholder="Escreve a tua pergunta..."
                          />
                        </div>
                        <Win2kButton onClick={() => handleChatSend()}>Enviar</Win2kButton>
                      </div>
                    </div>
                  </Win2kPanel>
                </div>
              )}

            </div>
          </div>

          <Win2kStatusBar text={`Módulo ativo: ${menu.find((m) => m.id === active)?.label ?? active} | ${appReady ? 'Sistema pronto' : 'A aguardar inicialização'}`} />
        </Win2kWindow>
      </div>
    </div>
  );
}
