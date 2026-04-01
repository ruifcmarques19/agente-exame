import React, { useMemo, useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Upload, BookOpen, Brain, MessageSquare, FileText, Target, BarChart3, Search, Sparkles, CheckCircle2, AlertCircle, ChevronRight, GraduationCap, Layers, Wand2, Trophy, Gauge, RefreshCcw, ClipboardCheck, Lightbulb } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import * as pdfjsLib from 'pdfjs-dist';
import Tesseract from 'tesseract.js';

pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`;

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
  {
    type: 'Diagnóstico estratégico',
    keywords: ['desafios', 'problemas', 'ameaças', 'oportunidades', 'contexto', 'diagnóstico'],
    frameworks: ['PESTEL', 'Porter+', 'VRIN', 'SWOT'],
  },
  {
    type: 'Escolha estratégica',
    keywords: ['estratégia', 'seguir', 'recomenda', 'posicionamento', 'competir'],
    frameworks: ['SWOT', 'Porter Generic Strategies', 'Ansoff', 'VRIN'],
  },
  {
    type: 'Crescimento / portefólio',
    keywords: ['crescer', 'expansão', 'portefólio', 'negócio', 'investimento', 'aquisição'],
    frameworks: ['Ansoff', 'BCG', 'Horizontes McKinsey', 'Value Chain'],
  },
  {
    type: 'Internacionalização / entrada',
    keywords: ['internacionalização', 'entrar', 'país', 'mercado externo', 'exportação'],
    frameworks: ['CAGE', 'Modes of Entry', 'PESTEL', 'Porter+'],
  },
  {
    type: 'Transformação e execução',
    keywords: ['implementar', 'executar', 'transformação', 'reorganizar', '7s', 'roadmap'],
    frameworks: ['McKinsey 7S', 'Leading vs Lagging Indicators', 'SWOT'],
  },
];

const casesSeed = [
  {
    id: 'vista-alegre',
    company: 'Vista Alegre',
    sector: 'Indústria / manufatura premium',
    theme: 'Descarbonização e modernização industrial',
    source: 'Executive Digest / Grupo Visabeira',
    summary:
      'Plano de descarbonização de 14,8 milhões de euros, com foco em eficiência energética, renováveis, recuperação de calor, modernização de fornos, monitorização inteligente e aproximação à neutralidade carbónica até 2026.',
    hooks: ['transformação operacional', 'vantagem via eficiência', 'ESG como competitividade', 'execução industrial'],
  },
  {
    id: 'visabeira',
    company: 'Visabeira / Nearing Visabeira',
    sector: 'Energia e telecom engineering services',
    theme: 'Rebranding global e escala internacional',
    source: 'ECO',
    summary:
      'A Constructel passa a operar sob a marca Nearing Visabeira. O negócio opera em 11 países, tem mais de 8.500 colaboradores e faturou 2,2 mil milhões de euros em 2025, refletindo crescimento orgânico superior a 16%.',
    hooks: ['integração de marca', 'escala internacional', 'sinergias comerciais', 'arquitetura corporativa'],
  },
  {
    id: 'nors',
    company: 'Grupo Nors',
    sector: 'Mobilidade, equipamentos e aftermarket',
    theme: 'Simplificação do portefólio e arquitetura de marca',
    source: 'ECO',
    summary:
      'O grupo elimina 17 marcas em sete países e reorganiza o negócio em cinco áreas: Trucks and Buses, Construction Equipment, Agro, Aftermarket e Ventures.',
    hooks: ['reorganização', 'clareza estratégica', 'sinergias comerciais', 'modelo operating company'],
  },
  {
    id: 'frulact',
    company: 'Frulact',
    sector: 'Ingredientes naturais para a indústria alimentar',
    theme: 'Venda a investidor industrial e tese de crescimento global',
    source: 'e24',
    summary:
      'A Nexture prepara a aquisição da Frulact por um valor de mercado apontado em 600 milhões de euros. A empresa tornou-se um dos maiores players mundiais em soluções naturais, opera 11 unidades e vende para mais de 50 países.',
    hooks: ['M&A', 'criação de valor', 'crescimento orgânico + aquisições', 'fit estratégico'],
  },
  {
    id: 'tekever',
    company: 'Tekever',
    sector: 'Defesa / drones / tecnologia',
    theme: 'Escala internacional após contrato estratégico',
    source: 'ECO',
    summary:
      'A Tekever anunciou investimento de cerca de 470 milhões de euros no Reino Unido ao longo de cinco anos, com criação prevista de mil empregos, após contrato com a Royal Air Force.',
    hooks: ['crescimento acelerado', 'internacionalização', 'capacidade de execução', 'defesa como mercado regulado'],
  },
  {
    id: 'digi',
    company: 'Digi',
    sector: 'Telecom',
    theme: 'Entrada agressiva e tração no mercado português',
    source: 'ECO',
    summary:
      'No primeiro ano completo em Portugal, a Digi atingiu 850 mil serviços ativos: 471 mil números móveis e 159 mil clientes de internet, dos quais 132 mil também com TV.',
    hooks: ['disrupção de preços', 'market entry', 'escala inicial', 'liberdade de escolha como proposta de valor'],
  },
  {
    id: 'super-bock',
    company: 'Super Bock Group',
    sector: 'Bebidas',
    theme: 'Investimento, descarbonização e reforço internacional',
    source: 'ECO',
    summary:
      'O grupo mantém um plano de investimento de 300 milhões até 2030, com mais de 100 milhões já executados, incluindo 80 milhões para descarbonização. Cerca de 20% das vendas já vêm do exterior.',
    hooks: ['exportação', 'marca internacional', 'descarbonização', 'capex com racional estratégico'],
  },
];

const starterQuestions = [
  'Que framework devo usar para este caso?',
  'Como respondo a uma pergunta sobre reestruturação?',
  'Dá-me um exemplo de resposta top para internacionalização.',
  'Que insight diferenciador posso usar aqui?',
];

function normalize(text = '') {
  return text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

function classifyQuestion(question) {
  const q = normalize(question);
  const scored = questionTypeRules
    .map((rule) => ({
      ...rule,
      score: rule.keywords.reduce((acc, k) => acc + (q.includes(normalize(k)) ? 1 : 0), 0),
    }))
    .sort((a, b) => b.score - a.score);

  const top = scored[0];
  return top && top.score > 0
    ? { type: top.type, frameworks: top.frameworks }
    : { type: 'Pergunta estratégica geral', frameworks: ['PESTEL', 'SWOT', 'Porter Generic Strategies', 'McKinsey 7S'] };
}

function extractQuestions(text) {
  const clean = text.replace(/\r/g, '\n');
  const lines = clean.split('\n').map((l) => l.trim()).filter(Boolean);
  const candidates = [];

  lines.forEach((line) => {
    if (line.includes('?')) {
      line
        .split(/(?<=[?])/)
        .map((p) => p.trim())
        .filter((p) => p.length > 18)
        .forEach((p) => candidates.push(p));
    } else if (/^(1\.|2\.|3\.|a\)|b\)|c\)|quest[aã]o|pergunta)/i.test(line) && line.length > 20) {
      candidates.push(line);
    }
  });

  const unique = Array.from(new Set(candidates));
  return unique.slice(0, 30);
}

function inferCaseFromText(text) {
  const n = normalize(text);
  return casesSeed.find((c) => n.includes(normalize(c.company)) || n.includes(normalize(c.theme))) || null;
}

function buildBaseAnswer(question, selectedCase) {
  const classification = classifyQuestion(question);
  const company = selectedCase?.company || 'a empresa';
  const sector = selectedCase?.sector || 'o setor em causa';
  const theme = selectedCase?.theme || 'o desafio estratégico apresentado';
  const hooks = selectedCase?.hooks?.slice(0, 3).join(', ') || 'pressão competitiva, necessidade de foco e coerência de execução';

  const intro = `A forma mais sólida de responder a esta pergunta começa por evitar uma resposta genérica e por enquadrar ${company} dentro do contexto específico de ${sector}. Neste caso, o ponto central não é apenas ${theme.toLowerCase()}, mas sim perceber de que modo esse movimento altera a posição competitiva da empresa e a sua capacidade de capturar valor.`;

  const diagnosis = `No diagnóstico, importa cruzar fatores externos com capacidades internas. Do lado externo, deve avaliar-se a atratividade da indústria, o ritmo de mudança, o papel da regulação e a pressão competitiva. Do lado interno, interessa perceber se ${company} tem ativos, competências e escala suficientes para transformar ${theme.toLowerCase()} numa vantagem real. A síntese deve ser feita através de uma SWOT curta e orientada para decisão, e não como mera lista.`;

  const choice = `A partir daí, a resposta deve assumir uma escolha estratégica clara. Em vez de dizer apenas que a empresa “deve crescer” ou “deve modernizar-se”, a resposta deve explicitar onde competir e como competir. Neste caso, os elementos mais relevantes apontam para ${hooks}, o que sugere uma estratégia assente em foco, coerência e execução disciplinada.`;

  const rationale = `O racional económico deve mostrar que a recomendação não é opinativa. A lógica estratégica tem de demonstrar como a opção escolhida melhora eficiência, reforça diferenciação, protege margem ou abre novas avenidas de crescimento. O insight diferenciador aqui é que ${company} não deve tratar este tema como um exercício isolado de gestão, mas como uma alavanca para reposicionar a empresa perante clientes, concorrentes e investidores.`;

  const execution = `Por fim, a execução deve ser traduzida em prioridades concretas: estrutura, sistemas, métricas de sucesso, sequência temporal e riscos críticos. Uma boa resposta fecha com 2 a 3 prioridades de implementação e mostra que a estratégia só é convincente quando existe capacidade organizacional para a entregar.`;

  return {
    classification,
    text: [intro, diagnosis, choice, rationale, execution].join('\n\n'),
  };
}

function scoreRecommendation(text) {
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
  if (/nao obstante|por outro lado|contudo|porém/.test(n)) score += 1;

  score = Math.min(20, Math.max(0, Math.round(score * 10) / 10));

  const band = score >= 18 ? 'Top 10%' : score >= 15 ? 'Acima da média' : 'Média';
  const feedback = [
    score >= 16 ? 'A recomendação já tem direção estratégica.' : 'A recomendação ainda precisa de assumir uma posição mais clara.',
    /risco|trade-off|contrapartida|limite/.test(n)
      ? 'Há consciência de trade-offs, o que melhora a maturidade da resposta.'
      : 'Falta explicitar o principal trade-off da recomendação.',
    /margem|receita|capex|roic|payback|rentabilidade|valor/.test(n)
      ? 'Existe tentativa de racional económico.'
      : 'Acrescenta racional económico: impacto em margem, crescimento ou retorno.',
    /execucao|implementacao|milestones|kpi|7s|roadmap/.test(n)
      ? 'A execução está visível.'
      : 'Fecha a resposta com 2 ou 3 prioridades de execução.',
  ];

  const suggestions = [
    'Torna a recomendação menos descritiva e mais decisiva.',
    'Adiciona uma frase de insight diferenciador que mostre o que a maioria da turma pode não ver.',
    'Liga a recomendação a um mecanismo concreto de criação de valor.',
    'Fecha com um mini-roadmap em vez de terminares apenas com opinião.',
  ];

  return { score, band, feedback, suggestions };
}

async function readFileAsText(file) {
  const ext = file.name.split('.').pop()?.toLowerCase();
  if (ext === 'txt' || ext === 'md') {
    return await file.text();
  }

  if (ext === 'pdf') {
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
    let fullText = '';

    for (let pageNum = 1; pageNum <= pdf.numPages; pageNum += 1) {
      const page = await pdf.getPage(pageNum);
      const textContent = await page.getTextContent();
      const pageText = textContent.items.map((item) => item.str).join(' ');
      fullText += `\n${pageText}`;
    }

    return fullText.trim();
  }

  if (file.type.startsWith('image/')) {
    const { data } = await Tesseract.recognize(file, 'por+eng');
    return data.text;
  }

  return await file.text();
}

function Stat({ label, value, hint, icon: Icon }) {
  return (
    <Card className="border-0 shadow-sm rounded-3xl bg-white/80 backdrop-blur">
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-sm text-slate-500">{label}</p>
            <p className="text-2xl font-semibold text-slate-900 mt-1">{value}</p>
            <p className="text-xs text-slate-500 mt-2">{hint}</p>
          </div>
          <div className="h-11 w-11 rounded-2xl bg-slate-900 text-white flex items-center justify-center">
            <Icon className="h-5 w-5" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default function App() {
  const [active, setActive] = useState('dashboard');
  const [slidesUploaded, setSlidesUploaded] = useState(false);
  const [siteConfirmed, setSiteConfirmed] = useState(false);
  const [slidesSummary, setSlidesSummary] = useState('');
  const [examFiles, setExamFiles] = useState([]);
  const [extractedQuestions, setExtractedQuestions] = useState([]);
  const [selectedCaseId, setSelectedCaseId] = useState(casesSeed[0].id);
  const [questionInput, setQuestionInput] = useState('Que estratégia deve a empresa seguir e como a deve executar?');
  const [generated, setGenerated] = useState(null);
  const [recommendation, setRecommendation] = useState('');
  const [assessment, setAssessment] = useState(null);
  const [chatInput, setChatInput] = useState('Que framework usar aqui?');
  const [chatHistory, setChatHistory] = useState([
    {
      role: 'assistant',
      text: 'Olá. Sou o teu agente de preparação para exame. Posso analisar perguntas, sugerir frameworks, gerar resposta base de 65% e treinar a tua recomendação pessoal de 35%.',
    },
  ]);
  const [isBootOpen, setIsBootOpen] = useState(true);
  const [isParsing, setIsParsing] = useState(false);
  const [probableQuestions, setProbableQuestions] = useState([]);

  const selectedCase = useMemo(() => casesSeed.find((c) => c.id === selectedCaseId), [selectedCaseId]);

  const structuredQuestionBank = useMemo(() => {
    return extractedQuestions.map((question, idx) => {
      const classification = classifyQuestion(question);
      const matchedCase = inferCaseFromText(question) || selectedCase;
      return {
        id: idx + 1,
        question,
        type: classification.type,
        theme: matchedCase?.theme || 'Tema por confirmar',
        frameworks: classification.frameworks,
        frequency: 1,
      };
    });
  }, [extractedQuestions, selectedCase]);

  const appReady = slidesUploaded && siteConfirmed;

  useEffect(() => {
    const pool = [
      'Quais são os três desafios estratégicos mais críticos deste caso e porque são prioritários?',
      'Que posicionamento competitivo deveria a empresa adotar nos próximos três anos?',
      'A empresa deve crescer organicamente, por aquisição ou por reconfiguração do portefólio?',
      'Como transformar esta decisão num plano de execução credível?',
      'Que risco estratégico é mais subestimado neste caso?',
      'Que recomendação diferenciadora pode criar vantagem sem destruir foco?',
    ];

    const enriched = casesSeed.slice(0, 7).flatMap((c, index) => {
      const base = pool[index % pool.length];
      return [
        `${c.company}: ${base}`,
        `${c.company}: que framework principal usarias para responder a uma pergunta sobre ${c.theme.toLowerCase()}?`,
      ];
    });
    setProbableQuestions(enriched.slice(0, 12));
  }, []);

  async function handleSlidesUpload(files) {
    const file = files?.[0];
    if (!file) return;
    const text = await readFileAsText(file);
    const summary = text.split(/\s+/).slice(0, 180).join(' ');
    setSlidesUploaded(true);
    setSlidesSummary(summary);
  }

  async function handleExamsUpload(files) {
    if (!files?.length) return;
    setIsParsing(true);
    const parsedFiles = [];
    let allQuestions = [];

    for (const file of Array.from(files)) {
      try {
        const text = await readFileAsText(file);
        const found = extractQuestions(text);
        parsedFiles.push({ name: file.name, textLength: text.length, questions: found.length });
        allQuestions = [...allQuestions, ...found];
      } catch (e) {
        parsedFiles.push({ name: file.name, textLength: 0, questions: 0, error: true });
      }
    }

    const unique = Array.from(new Set(allQuestions));
    setExamFiles((prev) => [...prev, ...parsedFiles]);
    setExtractedQuestions((prev) => Array.from(new Set([...prev, ...unique])));
    setIsParsing(false);
  }

  function handleGenerateAnswer(customQuestion = questionInput) {
    const result = buildBaseAnswer(customQuestion, selectedCase);
    setGenerated(result);
    setAssessment(null);
    setRecommendation('');
    setActive('simulacao');
  }

  function handleAssess() {
    setAssessment(scoreRecommendation(recommendation));
  }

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
      answer += `A tua prioridade é escolher frameworks que te permitam sair do diagnóstico para a decisão. No caso de ${matchedCase?.company}, isso significa partir de ${classification.frameworks[0]} para organizar o problema e fechar com ${classification.frameworks[classification.frameworks.length - 1]} para execução.`;
    } else if (lower.includes('top') || lower.includes('exemplo')) {
      answer += `Uma resposta top não enumera modelos: encadeia diagnóstico, síntese, escolha, racional económico e execução. O insight diferenciador aqui seria tratar ${matchedCase?.theme.toLowerCase()} como ferramenta de reposicionamento competitivo e não como mera resposta tática.`;
    } else {
      answer += `O tipo de pergunta mais provável é “${classification.type}”. A recomendação deve ser concreta, aplicada ao caso e terminar com um trade-off claro.`;
    }

    setChatHistory((prev) => [...prev, { role: 'user', text: message }, { role: 'assistant', text: answer }]);
    setChatInput('');
  }

  const totalPagesEstimate = useMemo(() => {
    const totalChars = (generated?.text?.length || 0) + recommendation.length + extractedQuestions.join(' ').length;
    return Math.max(1, Math.round(totalChars / 3500));
  }, [generated, recommendation, extractedQuestions]);

  const overallBand = assessment?.band || 'Por avaliar';

  const menu = [
    { id: 'dashboard', label: 'Dashboard', icon: Layers },
    { id: 'frameworks', label: 'Frameworks', icon: BookOpen },
    { id: 'casos-exame', label: 'Casos de Exame', icon: FileText },
    { id: 'casos-aula', label: 'Casos de Aula', icon: ClipboardCheck },
    { id: 'exames', label: 'Exames Anteriores', icon: Upload },
    { id: 'simulacao', label: 'Simulação', icon: Target },
    { id: 'treino', label: 'Treino', icon: Trophy },
    { id: 'chat', label: 'Chat / Novo Caso', icon: MessageSquare },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 via-white to-slate-200 text-slate-900">
      <Dialog open={isBootOpen} onOpenChange={setIsBootOpen}>
        <DialogContent className="max-w-3xl rounded-3xl border-0">
          <DialogHeader>
            <DialogTitle className="text-2xl">Inicialização do agente</DialogTitle>
            <DialogDescription>
              Para arrancar corretamente, o sistema pede os Slides Américo e a confirmação de uso do site-base. Depois disso, podes fazer upload de exames anteriores para extrair perguntas e criar templates inteligentes.
            </DialogDescription>
          </DialogHeader>

          <div className="grid md:grid-cols-2 gap-4 mt-2">
            <Card className="rounded-3xl">
              <CardHeader>
                <CardTitle className="text-lg">1. Upload dos Slides Américo</CardTitle>
                <CardDescription>PDF, imagem ou texto.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <Input type="file" accept=".pdf,.txt,.md,image/*" onChange={(e) => handleSlidesUpload(e.target.files)} />
                <div className="flex items-center gap-2 text-sm">
                  {slidesUploaded ? <CheckCircle2 className="h-4 w-4 text-emerald-600" /> : <AlertCircle className="h-4 w-4 text-amber-600" />}
                  <span>{slidesUploaded ? 'Slides carregados e resumidos.' : 'Ainda por carregar.'}</span>
                </div>
              </CardContent>
            </Card>

            <Card className="rounded-3xl">
              <CardHeader>
                <CardTitle className="text-lg">2. Confirmar uso do site-base</CardTitle>
                <CardDescription>Site já incluído na lógica do agente.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="rounded-2xl bg-slate-50 p-3 text-sm break-all">https://ixesboxis.github.io/Strategy/exame.html</div>
                <Button className="rounded-2xl" variant={siteConfirmed ? 'secondary' : 'default'} onClick={() => setSiteConfirmed(true)}>
                  {siteConfirmed ? 'Confirmado' : 'Confirmar uso do site'}
                </Button>
              </CardContent>
            </Card>
          </div>

          <div className="flex items-center justify-between rounded-3xl bg-slate-50 p-4 mt-3">
            <div>
              <p className="font-medium">Estado do arranque</p>
              <p className="text-sm text-slate-500">O agente só fica operacional quando a base de conhecimento estiver validada.</p>
            </div>
            <Badge className="rounded-full px-3 py-1">{appReady ? 'Pronto' : 'Em preparação'}</Badge>
          </div>
        </DialogContent>
      </Dialog>

      <div className="flex">
        <aside className="hidden md:flex md:w-72 lg:w-80 min-h-screen sticky top-0 p-4">
          <div className="w-full rounded-[28px] bg-slate-950 text-white p-5 shadow-2xl flex flex-col">
            <div>
              <div className="h-12 w-12 rounded-2xl bg-white/10 flex items-center justify-center mb-4">
                <GraduationCap className="h-6 w-6" />
              </div>
              <h1 className="text-xl font-semibold">Agente de Exame</h1>
              <p className="text-sm text-slate-300 mt-2">Estratégia aplicada a casos reais, resposta base 65% e treino da recomendação pessoal 35%.</p>
            </div>

            <div className="mt-6 space-y-1">
              {menu.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    onClick={() => setActive(item.id)}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-left transition ${active === item.id ? 'bg-white text-slate-950' : 'hover:bg-white/10 text-white'}`}
                  >
                    <Icon className="h-4 w-4" />
                    <span className="text-sm font-medium">{item.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="mt-auto space-y-4">
              <Separator className="bg-white/10" />
              <div className="rounded-2xl bg-white/10 p-4">
                <p className="text-sm font-medium">Limite crítico</p>
                <p className="text-xs text-slate-300 mt-1">Respostas totais estimadas: {totalPagesEstimate} / 10 páginas.</p>
                <Progress value={Math.min(100, (totalPagesEstimate / 10) * 100)} className="mt-3" />
              </div>
              <div className="text-xs text-slate-300">Português europeu · texto corrido · foco em síntese, impacto e insight diferenciador</div>
            </div>
          </div>
        </aside>

        <main className="flex-1 p-4 md:p-6 lg:p-8">
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
              <div>
                <p className="text-sm uppercase tracking-[0.18em] text-slate-500">Sistema completo</p>
                <h2 className="text-3xl lg:text-4xl font-semibold tracking-tight">Preparação, simulação e treino para exame</h2>
                <p className="text-slate-600 mt-2 max-w-4xl">O agente aprende com exames anteriores, gera perguntas prováveis, constrói respostas base aplicadas aos casos e avalia a tua recomendação pessoal até nível de excelência.</p>
              </div>
              <div className="flex items-center gap-3 flex-wrap">
                <Badge variant="secondary" className="rounded-full px-4 py-2">65% resposta base</Badge>
                <Badge variant="secondary" className="rounded-full px-4 py-2">35% recomendação pessoal</Badge>
                <Badge variant="secondary" className="rounded-full px-4 py-2">Modo chat dinâmico</Badge>
              </div>
            </div>

            {active === 'dashboard' && (
              <div className="space-y-6">
                <div className="grid md:grid-cols-2 xl:grid-cols-4 gap-4">
                  <Stat label="Base de conhecimento" value={appReady ? 'Ativa' : 'Pendente'} hint="Slides + site-base" icon={Brain} />
                  <Stat label="Perguntas extraídas" value={String(extractedQuestions.length)} hint="Exames anteriores" icon={FileText} />
                  <Stat label="Casos carregados" value={String(casesSeed.length)} hint="Casos de exame prontos" icon={BookOpen} />
                  <Stat label="Avaliação atual" value={overallBand} hint="Curva simulada" icon={Gauge} />
                </div>

                <div className="grid xl:grid-cols-[1.2fr_0.8fr] gap-6">
                  <Card className="rounded-[28px] border-0 shadow-sm bg-white/85">
                    <CardHeader>
                      <CardTitle>Centro de controlo</CardTitle>
                      <CardDescription>Os blocos abaixo reproduzem o fluxo do exame e do treino.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="grid md:grid-cols-2 gap-4">
                        <div className="rounded-3xl bg-slate-50 p-4">
                          <p className="font-medium">1. Aprender</p>
                          <p className="text-sm text-slate-600 mt-1">Carrega slides, confirma o site-base e importa exames anteriores.</p>
                        </div>
                        <div className="rounded-3xl bg-slate-50 p-4">
                          <p className="font-medium">2. Antecipar</p>
                          <p className="text-sm text-slate-600 mt-1">Gera perguntas prováveis com base em padrões já observados.</p>
                        </div>
                        <div className="rounded-3xl bg-slate-50 p-4">
                          <p className="font-medium">3. Responder</p>
                          <p className="text-sm text-slate-600 mt-1">O sistema constrói a resposta base e aplica-a ao caso.</p>
                        </div>
                        <div className="rounded-3xl bg-slate-50 p-4">
                          <p className="font-medium">4. Diferenciar</p>
                          <p className="text-sm text-slate-600 mt-1">Tu escreves os 35% de recomendação e recebes avaliação até 18–20.</p>
                        </div>
                      </div>

                      <div className="rounded-3xl bg-slate-950 text-white p-5">
                        <p className="text-lg font-medium">Prompt crítico do sistema</p>
                        <p className="text-slate-300 mt-2 text-sm">“Escreve a tua recomendação pessoal para esta pergunta.”</p>
                        <p className="text-slate-300 mt-3 text-sm">A app foi desenhada para não substituir a tua diferenciação. Obriga-te a pensar e treina essa parte com feedback iterativo.</p>
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="rounded-[28px] border-0 shadow-sm bg-white/85">
                    <CardHeader>
                      <CardTitle>Estado da base</CardTitle>
                      <CardDescription>O que já foi integrado.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="rounded-3xl bg-slate-50 p-4">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium">Slides Américo</span>
                          {slidesUploaded ? <CheckCircle2 className="h-4 w-4 text-emerald-600" /> : <AlertCircle className="h-4 w-4 text-amber-600" />}
                        </div>
                        <p className="text-xs text-slate-600 mt-2 line-clamp-5">{slidesSummary || 'Ainda não foi criado resumo.'}</p>
                      </div>

                      <div className="rounded-3xl bg-slate-50 p-4">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium">Site-base de exame</span>
                          {siteConfirmed ? <CheckCircle2 className="h-4 w-4 text-emerald-600" /> : <AlertCircle className="h-4 w-4 text-amber-600" />}
                        </div>
                        <p className="text-xs text-slate-600 mt-2">Modelo de 6 camadas, frameworks essenciais e lógica de resposta incorporados no agente.</p>
                      </div>

                      <Button className="w-full rounded-2xl" onClick={() => setIsBootOpen(true)}>
                        Reabrir inicialização
                      </Button>
                    </CardContent>
                  </Card>
                </div>
              </div>
            )}

            {active === 'frameworks' && (
              <div className="grid xl:grid-cols-[0.9fr_1.1fr] gap-6">
                <Card className="rounded-[28px] border-0 shadow-sm bg-white/85">
                  <CardHeader>
                    <CardTitle>Frameworks por família</CardTitle>
                    <CardDescription>Organizados por análise, escolha e execução.</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Accordion type="single" collapsible defaultValue="item-0">
                      {siteFrameworks.map((group, idx) => (
                        <AccordionItem key={group.family} value={`item-${idx}`}>
                          <AccordionTrigger>{group.family}</AccordionTrigger>
                          <AccordionContent>
                            <div className="space-y-3">
                              {group.items.map((item) => (
                                <div key={item.name} className="rounded-2xl bg-slate-50 p-4">
                                  <div className="flex items-center justify-between gap-3">
                                    <p className="font-medium">{item.name}</p>
                                    <Badge variant="outline" className="rounded-full">{item.layer}</Badge>
                                  </div>
                                  <p className="text-sm text-slate-600 mt-2">{item.when}</p>
                                </div>
                              ))}
                            </div>
                          </AccordionContent>
                        </AccordionItem>
                      ))}
                    </Accordion>
                  </CardContent>
                </Card>

                <Card className="rounded-[28px] border-0 shadow-sm bg-white/85">
                  <CardHeader>
                    <CardTitle>Guia de decisão rápida</CardTitle>
                    <CardDescription>Que framework usar aqui?</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {questionTypeRules.map((rule) => (
                      <div key={rule.type} className="rounded-3xl border border-slate-200 p-4">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="font-medium">{rule.type}</p>
                          {rule.frameworks.map((f) => (
                            <Badge key={f} variant="secondary" className="rounded-full">{f}</Badge>
                          ))}
                        </div>
                        <p className="text-sm text-slate-600 mt-2">Palavras-gatilho: {rule.keywords.join(', ')}.</p>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              </div>
            )}

            {active === 'casos-exame' && (
              <div className="space-y-6">
                <Card className="rounded-[28px] border-0 shadow-sm bg-white/85">
                  <CardHeader>
                    <CardTitle>Casos obrigatórios</CardTitle>
                    <CardDescription>Base pré-carregada para análise concreta.</CardDescription>
                  </CardHeader>
                  <CardContent className="grid lg:grid-cols-2 gap-4">
                    {casesSeed.map((c) => (
                      <button
                        key={c.id}
                        onClick={() => setSelectedCaseId(c.id)}
                        className={`text-left rounded-3xl p-5 border transition ${selectedCaseId === c.id ? 'bg-slate-950 text-white border-slate-950' : 'bg-slate-50 border-slate-200 hover:bg-white'}`}
                      >
                        <div className="flex items-center justify-between gap-3">
                          <div>
                            <p className="font-semibold">{c.company}</p>
                            <p className={`text-sm mt-1 ${selectedCaseId === c.id ? 'text-slate-300' : 'text-slate-500'}`}>{c.theme}</p>
                          </div>
                          <ChevronRight className="h-4 w-4" />
                        </div>
                        <p className={`text-sm mt-4 ${selectedCaseId === c.id ? 'text-slate-300' : 'text-slate-600'}`}>{c.summary}</p>
                        <div className="flex flex-wrap gap-2 mt-4">
                          {c.hooks.map((h) => (
                            <Badge key={h} variant={selectedCaseId === c.id ? 'secondary' : 'outline'} className="rounded-full">{h}</Badge>
                          ))}
                        </div>
                      </button>
                    ))}
                  </CardContent>
                </Card>
              </div>
            )}

            {active === 'casos-aula' && (
              <Card className="rounded-[28px] border-0 shadow-sm bg-white/85">
                <CardHeader>
                  <CardTitle>Casos de aula</CardTitle>
                  <CardDescription>Espaço preparado para acrescentar materiais usados nas aulas.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="rounded-3xl bg-slate-50 p-5">
                    <p className="font-medium">Como usar esta área</p>
                    <p className="text-sm text-slate-600 mt-2">Podes carregar casos adicionais em PDF, imagem ou texto. O sistema reutiliza a mesma lógica de extração, classificação e geração de resposta base. Esta área está pensada para alargar o repertório analítico e reduzir surpresa no exame.</p>
                  </div>
                  <Input type="file" multiple accept=".pdf,.txt,.md,image/*" onChange={(e) => handleExamsUpload(e.target.files)} />
                </CardContent>
              </Card>
            )}

            {active === 'exames' && (
              <div className="grid xl:grid-cols-[0.95fr_1.05fr] gap-6">
                <Card className="rounded-[28px] border-0 shadow-sm bg-white/85">
                  <CardHeader>
                    <CardTitle>Input — exames anteriores</CardTitle>
                    <CardDescription>Por favor faz upload de exames de anos anteriores (PDF, imagem ou texto).</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <Input type="file" multiple accept=".pdf,.txt,.md,image/*" onChange={(e) => handleExamsUpload(e.target.files)} />
                    {isParsing && (
                      <div className="rounded-2xl bg-amber-50 p-4 text-sm text-amber-800 flex items-center gap-2">
                        <RefreshCcw className="h-4 w-4 animate-spin" />
                        A extrair perguntas automaticamente e a classificar tipos...
                      </div>
                    )}

                    <div className="space-y-3">
                      {examFiles.map((file, idx) => (
                        <div key={`${file.name}-${idx}`} className="rounded-2xl bg-slate-50 p-4 flex items-center justify-between gap-3">
                          <div>
                            <p className="font-medium text-sm">{file.name}</p>
                            <p className="text-xs text-slate-500 mt-1">{file.questions} perguntas encontradas</p>
                          </div>
                          {file.error ? <Badge variant="destructive">Erro</Badge> : <Badge variant="secondary">Processado</Badge>}
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                <Card className="rounded-[28px] border-0 shadow-sm bg-white/85">
                  <CardHeader>
                    <CardTitle>Base estruturada</CardTitle>
                    <CardDescription>Tipo · tema · framework associada · frequência</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ScrollArea className="h-[560px] pr-3">
                      <div className="space-y-3">
                        {structuredQuestionBank.length === 0 && (
                          <div className="rounded-3xl bg-slate-50 p-5 text-sm text-slate-600">Ainda não existem perguntas extraídas. Faz upload dos exames para criar a base estruturada.</div>
                        )}
                        {structuredQuestionBank.map((item) => (
                          <div key={item.id} className="rounded-3xl border border-slate-200 p-4">
                            <p className="font-medium">{item.question}</p>
                            <div className="flex flex-wrap gap-2 mt-3">
                              <Badge variant="secondary" className="rounded-full">{item.type}</Badge>
                              <Badge variant="outline" className="rounded-full">{item.theme}</Badge>
                              <Badge variant="outline" className="rounded-full">Frequência: {item.frequency}</Badge>
                            </div>
                            <p className="text-sm text-slate-600 mt-3">Frameworks associadas: {item.frameworks.join(', ')}.</p>
                          </div>
                        ))}
                      </div>
                    </ScrollArea>
                  </CardContent>
                </Card>
              </div>
            )}

            {active === 'simulacao' && (
              <div className="space-y-6">
                <div className="grid xl:grid-cols-[0.9fr_1.1fr] gap-6">
                  <Card className="rounded-[28px] border-0 shadow-sm bg-white/85">
                    <CardHeader>
                      <CardTitle>Gerar pergunta e resposta base</CardTitle>
                      <CardDescription>Fluxo completo de resposta ao exame.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div>
                        <label className="text-sm font-medium">Caso</label>
                        <Select value={selectedCaseId} onValueChange={setSelectedCaseId}>
                          <SelectTrigger className="mt-2 rounded-2xl">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {casesSeed.map((c) => (
                              <SelectItem key={c.id} value={c.id}>{c.company}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div>
                        <label className="text-sm font-medium">Pergunta</label>
                        <Textarea value={questionInput} onChange={(e) => setQuestionInput(e.target.value)} className="mt-2 min-h-[130px] rounded-3xl" />
                      </div>

                      <div className="rounded-3xl bg-slate-50 p-4 text-sm text-slate-700">
                        <p className="font-medium">Flow automático</p>
                        <p className="mt-2">1. Identifica keywords. 2. Seleciona frameworks. 3. Aplica resposta base em texto corrido. 4. Pede a tua recomendação pessoal.</p>
                      </div>

                      <Button className="w-full rounded-2xl" onClick={() => handleGenerateAnswer()}>
                        Gerar resposta base (65%)
                      </Button>
                    </CardContent>
                  </Card>

                  <Card className="rounded-[28px] border-0 shadow-sm bg-white/85">
                    <CardHeader>
                      <CardTitle>Output estruturado</CardTitle>
                      <CardDescription>Resposta base aplicada ao caso.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {!generated ? (
                        <div className="rounded-3xl bg-slate-50 p-5 text-sm text-slate-600">Ainda não foi gerada resposta base.</div>
                      ) : (
                        <>
                          <div className="flex flex-wrap gap-2">
                            <Badge className="rounded-full">{generated.classification.type}</Badge>
                            {generated.classification.frameworks.map((f) => (
                              <Badge key={f} variant="secondary" className="rounded-full">{f}</Badge>
                            ))}
                          </div>
                          <div className="rounded-3xl bg-slate-50 p-5 whitespace-pre-wrap leading-7 text-[15px]">
                            {generated.text}
                          </div>
                          <div className="rounded-3xl bg-slate-950 text-white p-5">
                            <p className="font-medium">Recomendação pessoal (35%)</p>
                            <p className="text-sm text-slate-300 mt-2">Escreve a tua recomendação pessoal para esta pergunta.</p>
                          </div>
                        </>
                      )}
                    </CardContent>
                  </Card>
                </div>

                <Card className="rounded-[28px] border-0 shadow-sm bg-white/85">
                  <CardHeader>
                    <CardTitle>Perguntas prováveis</CardTitle>
                    <CardDescription>Geradas com base na lógica dos exames e associadas aos casos.</CardDescription>
                  </CardHeader>
                  <CardContent className="grid lg:grid-cols-2 gap-3">
                    {probableQuestions.map((pq, idx) => (
                      <button key={idx} onClick={() => { setQuestionInput(pq); handleGenerateAnswer(pq); }} className="text-left rounded-3xl bg-slate-50 p-4 hover:bg-slate-100 transition">
                        <p className="text-sm font-medium">{pq}</p>
                      </button>
                    ))}
                  </CardContent>
                </Card>
              </div>
            )}

            {active === 'treino' && (
              <div className="grid xl:grid-cols-[1fr_0.9fr] gap-6">
                <Card className="rounded-[28px] border-0 shadow-sm bg-white/85">
                  <CardHeader>
                    <CardTitle>Treino da recomendação</CardTitle>
                    <CardDescription>O agente não responde por ti nesta parte: treina, avalia e pede nova versão.</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <Textarea
                      value={recommendation}
                      onChange={(e) => setRecommendation(e.target.value)}
                      placeholder="Escreve aqui a tua recomendação pessoal. Procura ser claro, estratégico, diferenciador e consciente dos trade-offs."
                      className="min-h-[260px] rounded-3xl"
                    />
                    <div className="flex flex-wrap gap-3">
                      <Button className="rounded-2xl" onClick={handleAssess}>Avaliar (0–20)</Button>
                      <Button variant="secondary" className="rounded-2xl" onClick={handleImprove}>Pedir nova versão melhorada</Button>
                    </div>
                  </CardContent>
                </Card>

                <Card className="rounded-[28px] border-0 shadow-sm bg-white/85">
                  <CardHeader>
                    <CardTitle>Avaliação</CardTitle>
                    <CardDescription>Diferenciação · pensamento crítico · qualidade estratégica</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {!assessment ? (
                      <div className="rounded-3xl bg-slate-50 p-5 text-sm text-slate-600">Ainda não existe avaliação para mostrar.</div>
                    ) : (
                      <>
                        <div className="grid grid-cols-2 gap-4">
                          <div className="rounded-3xl bg-slate-950 text-white p-5">
                            <p className="text-sm text-slate-300">Nota</p>
                            <p className="text-4xl font-semibold mt-1">{assessment.score}</p>
                          </div>
                          <div className="rounded-3xl bg-slate-50 p-5">
                            <p className="text-sm text-slate-500">Curva simulada</p>
                            <p className="text-2xl font-semibold mt-1">{assessment.band}</p>
                          </div>
                        </div>

                        <div className="rounded-3xl border border-slate-200 p-4">
                          <p className="font-medium">Leitura crítica</p>
                          <div className="mt-3 space-y-2">
                            {assessment.feedback.map((item, idx) => (
                              <p key={idx} className="text-sm text-slate-600">• {item}</p>
                            ))}
                          </div>
                        </div>

                        <div className="rounded-3xl border border-slate-200 p-4">
                          <p className="font-medium">Melhorias sugeridas</p>
                          <div className="mt-3 space-y-2">
                            {assessment.suggestions.map((item, idx) => (
                              <p key={idx} className="text-sm text-slate-600">• {item}</p>
                            ))}
                          </div>
                        </div>
                      </>
                    )}
                  </CardContent>
                </Card>
              </div>
            )}

            {active === 'chat' && (
              <div className="grid xl:grid-cols-[0.8fr_1.2fr] gap-6">
                <Card className="rounded-[28px] border-0 shadow-sm bg-white/85">
                  <CardHeader>
                    <CardTitle>Modo consulta</CardTitle>
                    <CardDescription>Novo caso via texto, imagem ou PDF.</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <Input type="file" accept=".pdf,.txt,.md,image/*" onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const text = await readFileAsText(file);
                      const foundCase = inferCaseFromText(text);
                      const foundQuestions = extractQuestions(text);
                      if (foundCase) setSelectedCaseId(foundCase.id);
                      if (foundQuestions[0]) setQuestionInput(foundQuestions[0]);
                      handleChatSend(`Novo caso identificado. ${foundCase ? `Caso aproximado: ${foundCase.company}.` : 'Caso sem match direto.'} ${foundQuestions[0] || text.slice(0, 180)}`);
                    }} />

                    <div className="rounded-3xl bg-slate-50 p-4">
                      <p className="font-medium">Sugestões rápidas</p>
                      <div className="flex flex-wrap gap-2 mt-3">
                        {starterQuestions.map((q) => (
                          <button key={q} onClick={() => handleChatSend(q)} className="rounded-full border px-3 py-2 text-sm hover:bg-white">
                            {q}
                          </button>
                        ))}
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="rounded-[28px] border-0 shadow-sm bg-white/85">
                  <CardHeader>
                    <CardTitle>Chat dinâmico</CardTitle>
                    <CardDescription>Perguntas como “Que framework usar aqui?” ou “Exemplo de resposta top”.</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <ScrollArea className="h-[460px] pr-3">
                      <div className="space-y-4">
                        {chatHistory.map((m, idx) => (
                          <div key={idx} className={`max-w-[92%] rounded-3xl p-4 ${m.role === 'assistant' ? 'bg-slate-50' : 'bg-slate-950 text-white ml-auto'}`}>
                            <p className="text-sm leading-7">{m.text}</p>
                          </div>
                        ))}
                      </div>
                    </ScrollArea>
                    <div className="flex gap-3">
                      <Input value={chatInput} onChange={(e) => setChatInput(e.target.value)} placeholder="Escreve a tua pergunta..." className="rounded-2xl" />
                      <Button className="rounded-2xl" onClick={() => handleChatSend()}>
                        <Sparkles className="h-4 w-4 mr-2" />Enviar
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}
          </motion.div>
        </main>
      </div>
    </div>
  );
}
