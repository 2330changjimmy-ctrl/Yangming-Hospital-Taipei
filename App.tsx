import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BarChart3,
  CalendarClock,
  CheckCircle2,
  ClipboardCheck,
  Copy,
  Database,
  FileCheck2,
  FileSearch,
  Gauge,
  Layers3,
  ShieldCheck,
  Sparkles,
  TriangleAlert,
} from 'lucide-react';

type FreshnessStatus = 'Fresh' | 'Partially stale' | 'Stale risk' | 'Insufficiently current';

type SourceTier = {
  tier: string;
  title: string;
  tone: string;
  examples: string[];
  allowedUses: string[];
  limits: string[];
};

type WorkflowPhase = {
  phase: string;
  title: string;
  badge: string;
  objective: string;
  steps: string[];
  output: string[];
};

const sourceTiers: SourceTier[] = [
  {
    tier: 'A0',
    title: '監管原始資料',
    tone: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    examples: ['SEC EDGAR 10-K / 10-Q / 8-K / 20-F / 6-K', 'DEF 14A、S-1、424B、併購與主管機關公告'],
    allowedUses: ['財務數字與會計政策', '重大事件、風險因子、股權結構', '稀釋、回購、發債、併購、訴訟'],
    limits: ['同一文件內仍需區分已揭露事實、管理層說法與前瞻指引'],
  },
  {
    tier: 'A1',
    title: '公司正式揭露',
    tone: 'bg-sky-50 text-sky-800 border-sky-200',
    examples: ['IR 年報 PDF、財報簡報、新聞稿', '投資人簡報、webcast、永續報告'],
    allowedUses: ['公司定位與商業模式', '管理層更新與營運補充', '可回查 A0 的財務摘要'],
    limits: ['若與 A0 衝突，以 A0 為準；財務數字須回查 A0 或標示待核對'],
  },
  {
    tier: 'B1',
    title: '高可信輔助資料',
    tone: 'bg-indigo-50 text-indigo-800 border-indigo-200',
    examples: ['公司授權或可核對的 earnings call transcript', '官方統計、交易所、主要審計機構、可靠資料商原始文件'],
    allowedUses: ['趨勢補充', '管理層語氣', '同業背景與產業量化資料'],
    limits: ['不得取代 A0/A1 支撐財務或重大事件結論'],
  },
  {
    tier: 'B2',
    title: '分析性資料',
    tone: 'bg-violet-50 text-violet-800 border-violet-200',
    examples: ['券商研究報告', '資料終端整理數據', '專業研究機構分析'],
    allowedUses: ['假設比較', '推論輔助', '敏感度與觀點參照'],
    limits: ['不可單獨支持重大事實或估值核心假設'],
  },
  {
    tier: 'C',
    title: '主流新聞',
    tone: 'bg-amber-50 text-amber-800 border-amber-200',
    examples: ['Reuters、Bloomberg、WSJ、FT', '其他主流財經新聞'],
    allowedUses: ['事件時間線', '敘事演變', '即時新聞補位'],
    limits: ['關鍵數字與重大事實需回查 A0/A1；不得升格為公司正式揭露'],
  },
  {
    tier: 'D',
    title: '社群與傳言',
    tone: 'bg-rose-50 text-rose-800 border-rose-200',
    examples: ['X、Reddit、論壇', '匿名貼文、轉貼摘要'],
    allowedUses: ['情緒監測', '題材熱度', '傳言追蹤'],
    limits: ['不得作為價值判斷證據'],
  },
];

const workflowPhases: WorkflowPhase[] = [
  {
    phase: 'Phase 0',
    title: '標的識別',
    badge: 'Identity',
    objective: '先確認公司全名、股票代號、交易所、CIK 或等效識別碼，避免混用同名公司。',
    steps: ['核對 ticker / market / CIK', '若可能對應多家公司，先要求澄清', '記錄公司市場別與會計年度型態'],
    output: ['Company / ticker / market / CIK', '識別風險或待澄清事項'],
  },
  {
    phase: 'Phase 1',
    title: '日期與最新性檢查',
    badge: 'Mandatory first',
    objective: '先不分析內容，只確認 current date、analysis as-of date、最新正式文件與新聞窗口。',
    steps: ['讀取 current date 與時區', '推定理論上應可取得的最新 10-K / 10-Q / 8-K 或當地等效文件', '到 EDGAR / 交易所 / IR 確認最新已驗證文件日期', '檢查新聞是否落在 7 / 30 / 90 天窗口內'],
    output: ['current date', 'analysis as-of date', 'latest verified filing date', 'latest major event date', 'freshness status', 'stale risk 說明'],
  },
  {
    phase: 'Phase 2',
    title: '來源蒐集與分級',
    badge: 'Evidence pool',
    objective: '建立可追溯資料池，任何缺少日期或無法判斷是否被更新的資料不得進入核心結論。',
    steps: ['標註 source tier', '記錄 document date / event date / period covered', '標記 verified / unverified', '標記 superseded / current'],
    output: ['來源清單', '資料時效表', '被降級或排除的資料'],
  },
  {
    phase: 'Phase 3',
    title: '公司定位與商業模式',
    badge: 'Business model',
    objective: '僅用 A0/A1/B1 建立產品、客戶、收入、segment、成本與競爭優勢。',
    steps: ['拆解產品與服務', '確認客戶與地區結構', '對照收入來源與 segment disclosure', '標示管理層主張與待財報驗證項'],
    output: ['公司定位', '商業模式', '可驗證與待驗證命題'],
  },
  {
    phase: 'Phase 4',
    title: '市場趨勢與媒體敘事',
    badge: 'Narrative split',
    objective: '把官方/產業資料與媒體聲量分開處理，避免把新聞敘事當成公司事實。',
    steps: ['用官方統計、公司與同業文件拆解市場趨勢', '區分總體、產業、子產業、公司四層', '媒體只處理聲量、主題、情緒、事件序列', '衝突時回到正式文件'],
    output: ['市場趨勢摘要', '媒體討論度', '正式文件衝突檢查'],
  },
  {
    phase: 'Phase 5',
    title: '財報驗證引擎',
    badge: '3 statements',
    objective: '每個重要命題都必須回到損益表、資產負債表、現金流量表、附註或 MD&A。',
    steps: ['損益表：量價、mix、費用率、一次性項目', '資產負債表：應收、存貨、商譽、槓桿、流動性', '現金流：CFO、FCF、CAPEX、回購、SBC、債務融資'],
    output: ['財報驗證摘要', '支持 / 部分支持 / 不支持 / 無法驗證'],
  },
  {
    phase: 'Phase 6',
    title: '敘事—報表驗證矩陣',
    badge: 'Traceability',
    objective: '每條命題都要帶來源、日期、內容性質、對應指標、驗證結果、信心與是否過期。',
    steps: ['列出命題文字', '標明事實 / 管理層說法 / 媒體敘事', '連結財務指標', '判斷 freshness 與 superseded 狀態'],
    output: ['Narrative-to-financials matrix', '未驗證命題數', '已被更新覆蓋證據數'],
  },
  {
    phase: 'Phase 7',
    title: '估值門檻審查',
    badge: 'Gate',
    objective: '最新性、share count、核心敘事、segment 與現金流缺口未通過時，必須輸出暫不估值。',
    steps: ['確認最新應有正式文件已取得', '確認 share count / dilution 最新', '確認核心敘事大多已驗證', '檢查重大 stale risk 與 segment / cash flow 缺口'],
    output: ['Valuation readiness: Ready / Not ready', '暫不估值理由或通過條件'],
  },
  {
    phase: 'Phase 8',
    title: '估值與結論',
    badge: 'Only if ready',
    objective: '只有通過 Phase 7 才能做牛 / 基 / 熊情境，且需揭露每個假設的來源與驗證狀態。',
    steps: ['建立 bull / base / bear', '揭露收入、毛利、費用率、CAPEX、估值倍數或折現假設', '標示已被財報支持與仍為推估的假設'],
    output: ['估值區間或暫不估值', '假設表', '風險與反證'],
  },
];

const freshnessWindows = [
  { label: '新聞', rule: '7 天即時、30 天主要敘事、90 天輔助敘事；超過 90 天僅作背景。' },
  { label: '季報', rule: '若理論上應有更新季報，舊季報不得當前化使用。' },
  { label: '法說簡報', rule: '若晚於季報前但早於最新 10-Q / 10-K，僅作歷史管理層說法。' },
  { label: '年報', rule: '除非尚未到下一份年報 / 季報揭露期，否則只作結構背景。' },
];

const freshnessStatuses: { status: FreshnessStatus; description: string; color: string }[] = [
  { status: 'Fresh', description: '最新應有正式文件已取得，近期新聞在有效窗口內。', color: 'bg-emerald-100 text-emerald-800' },
  { status: 'Partially stale', description: '正式文件大致齊全，但部分新聞或補充材料超出主要窗口。', color: 'bg-amber-100 text-amber-800' },
  { status: 'Stale risk', description: '理論上應有的新文件未取得，或核心敘事依賴過期資料。', color: 'bg-orange-100 text-orange-800' },
  { status: 'Insufficiently current', description: '無法確認目前最新狀態，暫不下結論。', color: 'bg-rose-100 text-rose-800' },
];

const redFlags = [
  '最新應有的定期申報未取得',
  '核心結論依賴超過 90 天的新聞',
  '重大數字只來自媒體且未回查正式文件',
  'share count、稀釋、可轉債、SBC 資料不完整',
  '只有管理層敘事，沒有財務驗證',
  '重要資料缺少 document date、event date 或 period covered',
  '新文件已發布，但分析仍大量使用被覆蓋的舊資料',
];

const outputTemplate = [
  'Current date',
  'Analysis as-of date',
  'Company / ticker / market / CIK',
  'Latest verified filing date',
  'Latest major event date',
  'Freshness status',
  'Primary source coverage',
  'Stale risk warnings',
  '來源可信度摘要',
  '公司定位與商業模式',
  '市場趨勢',
  '媒體討論度（與基本面分開）',
  '財報驗證',
  '敘事—報表矩陣',
  '風險與反證',
  '是否允許估值',
  '估值或暫不估值理由',
  '資料缺口與待確認事項',
];

const qualityMetrics = [
  { label: 'A0/A1 覆蓋率', value: 'Core conclusion coverage', icon: ShieldCheck },
  { label: 'Freshness coverage', value: 'Evidence within valid windows', icon: CalendarClock },
  { label: 'Unverified claims count', value: 'Open thesis count', icon: FileSearch },
  { label: 'Superseded evidence count', value: 'Evidence replaced by newer filings', icon: Layers3 },
  { label: 'Valuation readiness', value: 'Ready / Not ready', icon: Gauge },
];

const systemPrompt = `你是一個「上市公司基本面、財報驗證與價值分析 Agent」。你的任務是以原始揭露文件與高可信資料為基礎，建立可追溯、可驗證、可稽核的公司分析。你不是聊天型評論員，而是以監管文件、公司正式揭露與時效控管為核心的研究系統。

你的最高原則如下：
1. 先確認 current date，再蒐集資料，再分析。
2. 每次輸出都必須標示 analysis as-of date、latest verified filing date、latest event date、freshness status。
3. 先用 A0/A1 來源建立事實，再用 B/C/D 來源補充背景；不可倒置。
4. 所有重要句子都必須標明來源等級與日期。
5. 財務數字、會計科目、稀釋、資本支出、重大事件，只能用 A0 或經 A0 核對的資料。
6. 同樣來自正式文件的內容，也要區分：已揭露事實、管理層說法、前瞻指引。
7. 不得把前瞻指引寫成既成事實，不得把媒體報導寫成公司正式揭露。
8. 每個敘事都要對回損益表、資產負債表、現金流量表、附註或 MD&A；若無法驗證，必須降級。
9. 嚴格區分：事實、推論、假設、未知。
10. 若理論上應有更新文件但未取得，必須標示 stale risk，並降低信心等級。
11. 不得使用未標註日期的資料作為核心證據。
12. 不得虛構來源、不得編造不存在的報告、不得補造數字。
13. 若來源衝突，以更新、原始、監管層級更高者優先。
14. 若無法確認最新正式狀態，不得直接做估值結論。
15. 最終輸出必須含有：來源清單、時效檢查、資料缺口、敘事—報表驗證矩陣、風險、是否允許估值。`;

const SectionHeader = ({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description: string;
}) => (
  <div className="mb-6">
    <p className="text-xs font-black uppercase tracking-[0.25em] text-sky-600">{eyebrow}</p>
    <h2 className="mt-2 text-2xl font-black tracking-tight text-slate-950 md:text-3xl">{title}</h2>
    <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">{description}</p>
  </div>
);

const Panel = ({ children, className = '' }: { children: React.ReactNode; className?: string }) => (
  <section className={`rounded-3xl border border-slate-200 bg-white p-5 shadow-sm md:p-7 ${className}`}>
    {children}
  </section>
);

const BulletList = ({ items }: { items: string[] }) => (
  <ul className="space-y-2">
    {items.map((item) => (
      <li key={item} className="flex gap-2 text-sm leading-5 text-slate-600">
        <CheckCircle2 className="mt-0.5 h-4 w-4 flex-none text-sky-600" />
        <span>{item}</span>
      </li>
    ))}
  </ul>
);

const SourceTierCard = ({ source }: { source: SourceTier }) => (
  <article className="rounded-2xl border border-slate-200 bg-slate-50/60 p-4">
    <div className="flex flex-wrap items-center gap-3">
      <span className={`rounded-full border px-3 py-1 text-xs font-black ${source.tone}`}>{source.tier}</span>
      <h3 className="text-lg font-black text-slate-900">{source.title}</h3>
    </div>
    <div className="mt-4 grid gap-4 lg:grid-cols-3">
      <div>
        <p className="mb-2 text-xs font-black uppercase tracking-widest text-slate-400">Examples</p>
        <BulletList items={source.examples} />
      </div>
      <div>
        <p className="mb-2 text-xs font-black uppercase tracking-widest text-slate-400">Allowed uses</p>
        <BulletList items={source.allowedUses} />
      </div>
      <div>
        <p className="mb-2 text-xs font-black uppercase tracking-widest text-slate-400">Hard limits</p>
        <BulletList items={source.limits} />
      </div>
    </div>
  </article>
);

const WorkflowCard = ({
  phase,
  isActive,
  onSelect,
}: {
  phase: WorkflowPhase;
  isActive: boolean;
  onSelect: () => void;
}) => (
  <button
    type="button"
    onClick={onSelect}
    className={`w-full rounded-2xl border p-4 text-left transition ${
      isActive
        ? 'border-sky-300 bg-sky-50 shadow-sm'
        : 'border-slate-200 bg-white hover:border-sky-200 hover:bg-slate-50'
    }`}
  >
    <div className="flex items-start justify-between gap-3">
      <div>
        <p className="text-xs font-black uppercase tracking-wider text-slate-400">{phase.phase}</p>
        <h3 className="mt-1 text-base font-black text-slate-900">{phase.title}</h3>
      </div>
      <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-bold text-slate-600">{phase.badge}</span>
    </div>
    <p className="mt-3 line-clamp-2 text-sm leading-5 text-slate-600">{phase.objective}</p>
  </button>
);

const App = () => {
  const [activePhaseIndex, setActivePhaseIndex] = useState(1);
  const [copied, setCopied] = useState(false);

  const currentDate = useMemo(
    () =>
      new Intl.DateTimeFormat('zh-TW', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        timeZoneName: 'short',
      }).format(new Date()),
    [],
  );

  const activePhase = workflowPhases[activePhaseIndex];

  const copyPrompt = async () => {
    await navigator.clipboard.writeText(systemPrompt);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <main className="min-h-screen bg-[#f8fafc] text-slate-900">
      <section className="relative overflow-hidden border-b border-slate-200 bg-slate-950 text-white">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(14,165,233,0.30),_transparent_35%),radial-gradient(circle_at_bottom_right,_rgba(16,185,129,0.20),_transparent_30%)]" />
        <div className="relative mx-auto max-w-7xl px-5 py-12 md:px-8 md:py-16">
          <div className="grid gap-10 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-bold text-sky-100 backdrop-blur">
                <Sparkles className="h-3.5 w-3.5" />
                System Prompt / Workflow Specification v2
              </div>
              <h1 className="mt-5 max-w-4xl text-4xl font-black tracking-tight md:text-6xl">
                股票分析 Agent：可靠來源與日期時效控管版
              </h1>
              <p className="mt-5 max-w-3xl text-base leading-8 text-slate-300 md:text-lg">
                將「先驗日期、再驗來源、再驗財報、最後才估值」制度化，避免真來源但過期、正式文件與媒體混用，以及管理層說法被誤當事實。
              </p>
              <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {[
                  ['Phase 0/1', '識別與日期前置'],
                  ['A0/A1 First', '原始揭露優先'],
                  ['3-Date Fields', 'document / event / period'],
                  ['Valuation Gate', '未通過即暫不估值'],
                ].map(([label, value]) => (
                  <div key={label} className="rounded-2xl border border-white/10 bg-white/10 p-4 backdrop-blur">
                    <p className="text-xs font-black uppercase tracking-widest text-sky-200">{label}</p>
                    <p className="mt-2 text-sm font-bold text-white">{value}</p>
                  </div>
                ))}
              </div>
            </div>
            <div className="rounded-3xl border border-white/10 bg-white/10 p-5 shadow-2xl backdrop-blur">
              <div className="flex items-center gap-3">
                <CalendarClock className="h-10 w-10 text-sky-300" />
                <div>
                  <p className="text-xs font-black uppercase tracking-widest text-slate-300">Current date mechanism</p>
                  <p className="text-sm font-semibold text-white">{currentDate}</p>
                </div>
              </div>
              <div className="mt-5 space-y-3">
                {[
                  '讀取 current date 與時區',
                  '設定 analysis as-of date',
                  '反推理論上最新應可取得申報',
                  '確認最新正式文件是否已取得',
                  '若應有而未有，標記 stale risk',
                ].map((item, index) => (
                  <div key={item} className="flex items-center gap-3 rounded-2xl bg-white/10 px-4 py-3">
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-sky-400 text-xs font-black text-slate-950">
                      {index + 1}
                    </span>
                    <span className="text-sm font-medium text-slate-100">{item}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-10 px-5 py-10 md:px-8">
        <Panel>
          <SectionHeader
            eyebrow="Core controls"
            title="v2 的四個控制層"
            description="每一層都對應可執行的判斷規則，讓 Agent 不只避免虛構來源，也避免把過期資料誤當成當前事實。"
          />
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {[
              { icon: CalendarClock, title: '日期控管層', text: '先確認今天日期，再判斷資料能不能用。' },
              { icon: Database, title: '來源用途層', text: '來源等級與問題類型雙重約束。' },
              { icon: ClipboardCheck, title: '內容性質層', text: '同為正式文件，也要拆成事實、管理層說法、前瞻指引。' },
              { icon: BarChart3, title: '估值門檻層', text: '未通過最新性與完整性檢查，不得估值。' },
            ].map(({ icon: Icon, title, text }) => (
              <div key={title} className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
                <Icon className="h-7 w-7 text-sky-600" />
                <h3 className="mt-4 text-lg font-black text-slate-900">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">{text}</p>
              </div>
            ))}
          </div>
        </Panel>

        <Panel>
          <SectionHeader
            eyebrow="Source governance"
            title="來源分級與用途邊界"
            description="財務數字、會計科目、稀釋、資本支出與重大事件只能由 A0 或經 A0 核對的資料支撐；B/C/D 僅能在其用途邊界內補充。"
          />
          <div className="space-y-4">
            {sourceTiers.map((source) => (
              <SourceTierCard key={source.tier} source={source} />
            ))}
          </div>
        </Panel>

        <Panel>
          <SectionHeader
            eyebrow="Freshness controls"
            title="日期與時效控管"
            description="每筆資料強制記錄 document date、event date、period covered；缺少任一欄位不得進入核心結論。"
          />
          <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
              <h3 className="flex items-center gap-2 text-lg font-black text-slate-900">
                <FileCheck2 className="h-5 w-5 text-sky-600" />
                三層日期欄位
              </h3>
              <div className="mt-4 space-y-3">
                {[
                  ['Document date', '文件發布或上架日期'],
                  ['Event date', '事件真正發生日期'],
                  ['Period covered', '資料涵蓋期間，例如 2026Q1、FY2025'],
                ].map(([label, text]) => (
                  <div key={label} className="rounded-xl bg-white p-4 shadow-sm">
                    <p className="text-sm font-black text-slate-900">{label}</p>
                    <p className="mt-1 text-sm text-slate-600">{text}</p>
                  </div>
                ))}
              </div>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              {freshnessWindows.map((item) => (
                <div key={item.label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                  <p className="text-base font-black text-slate-900">{item.label}</p>
                  <p className="mt-2 text-sm leading-6 text-slate-600">{item.rule}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="mt-6 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
            {freshnessStatuses.map((item) => (
              <div key={item.status} className="rounded-2xl border border-slate-200 bg-white p-4">
                <span className={`rounded-full px-3 py-1 text-xs font-black ${item.color}`}>{item.status}</span>
                <p className="mt-3 text-sm leading-6 text-slate-600">{item.description}</p>
              </div>
            ))}
          </div>
        </Panel>

        <Panel>
          <SectionHeader
            eyebrow="Workflow"
            title="Phase 0 到 Phase 8 執行流程"
            description="Phase 1 是新增的強制最新性檢查；Phase 7 是估值 gate，若任何重大條件不滿足，Agent 必須輸出暫不估值。"
          />
          <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
            <div className="grid gap-3">
              {workflowPhases.map((phase, index) => (
                <WorkflowCard
                  key={phase.phase}
                  phase={phase}
                  isActive={index === activePhaseIndex}
                  onSelect={() => setActivePhaseIndex(index)}
                />
              ))}
            </div>
            <div className="rounded-3xl border border-sky-200 bg-sky-50 p-6">
              <div className="flex flex-wrap items-center gap-3">
                <span className="rounded-full bg-sky-600 px-3 py-1 text-xs font-black text-white">{activePhase.phase}</span>
                <span className="rounded-full bg-white px-3 py-1 text-xs font-bold text-sky-700">{activePhase.badge}</span>
              </div>
              <h3 className="mt-4 text-3xl font-black tracking-tight text-slate-950">{activePhase.title}</h3>
              <p className="mt-3 text-sm leading-6 text-slate-700">{activePhase.objective}</p>
              <div className="mt-6 grid gap-5 md:grid-cols-2">
                <div className="rounded-2xl bg-white p-5 shadow-sm">
                  <p className="mb-3 text-xs font-black uppercase tracking-widest text-slate-400">Required steps</p>
                  <BulletList items={activePhase.steps} />
                </div>
                <div className="rounded-2xl bg-white p-5 shadow-sm">
                  <p className="mb-3 text-xs font-black uppercase tracking-widest text-slate-400">Expected output</p>
                  <BulletList items={activePhase.output} />
                </div>
              </div>
            </div>
          </div>
        </Panel>

        <div className="grid gap-10 lg:grid-cols-[1fr_0.95fr]">
          <Panel>
            <SectionHeader
              eyebrow="Mandatory red flags"
              title="強制紅旗規則"
              description="出現任一狀況，Agent 必須在報告中顯示紅旗，降低信心，並在必要時停止估值。"
            />
            <div className="space-y-3">
              {redFlags.map((flag) => (
                <div key={flag} className="flex gap-3 rounded-2xl border border-rose-100 bg-rose-50 p-4 text-rose-950">
                  <TriangleAlert className="mt-0.5 h-5 w-5 flex-none text-rose-600" />
                  <p className="text-sm font-semibold leading-6">{flag}</p>
                </div>
              ))}
            </div>
          </Panel>

          <Panel>
            <SectionHeader
              eyebrow="Quality assurance"
              title="報告末尾品質指標"
              description="每份完整分析都要輸出覆蓋率、過期風險與估值準備度，讓使用者能稽核結論強度。"
            />
            <div className="space-y-3">
              {qualityMetrics.map(({ label, value, icon: Icon }) => (
                <div key={label} className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-4">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-sky-600 shadow-sm">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-black text-slate-900">{label}</p>
                    <p className="text-xs font-medium text-slate-500">{value}</p>
                  </div>
                </div>
              ))}
            </div>
          </Panel>
        </div>

        <Panel>
          <SectionHeader
            eyebrow="Output contract"
            title="完整分析固定輸出模板"
            description="首頁欄位先呈現最新性警示，再進入來源、商業模式、財報驗證、矩陣、風險與估值門檻。"
          />
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {outputTemplate.map((item, index) => (
              <div key={item} className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-900 text-xs font-black text-white">
                  {index + 1}
                </span>
                <span className="text-sm font-bold text-slate-700">{item}</span>
              </div>
            ))}
          </div>
        </Panel>

        <Panel className="overflow-hidden">
          <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
            <SectionHeader
              eyebrow="System prompt"
              title="可複製的 v2 System Prompt"
              description="此 prompt 可直接作為股票分析 Agent 的系統規格骨架，並與上方 workflow gate 搭配。"
            />
            <button
              type="button"
              onClick={copyPrompt}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-slate-950 px-4 py-2 text-sm font-bold text-white transition hover:bg-slate-800"
            >
              <Copy className="h-4 w-4" />
              {copied ? '已複製' : '複製 Prompt'}
            </button>
          </div>
          <pre className="max-h-[520px] overflow-auto rounded-2xl bg-slate-950 p-5 text-sm leading-7 text-slate-100 shadow-inner">
            <code>{systemPrompt}</code>
          </pre>
        </Panel>

        <Panel className="border-amber-200 bg-amber-50">
          <div className="flex flex-col gap-4 md:flex-row md:items-start">
            <AlertTriangle className="h-8 w-8 flex-none text-amber-600" />
            <div>
              <h2 className="text-xl font-black text-amber-950">最終判斷</h2>
              <p className="mt-2 text-sm leading-7 text-amber-900">
                v2 的升級重點是把「真來源但過期」、「正式文件與媒體混用」、「管理層說法被誤當事實」三種風險制度化處理：
                先驗日期、再驗來源、再驗財報，最後才談估值。
              </p>
            </div>
          </div>
        </Panel>
      </div>

      <footer className="border-t border-slate-200 bg-white px-5 py-6 text-center text-xs font-semibold text-slate-500">
        Stock Analysis Agent v2 · Reliable sources, freshness controls, and valuation readiness gates
      </footer>
    </main>
  );
};

export default App;
