'use client';

import { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Flame,
  Info,
  Link2,
  RotateCw,
  Scale,
  Snowflake,
  ZoomIn,
} from 'lucide-react';
import { ACCENT_PALETTES, formatArabicDate } from '@/src/config/site';
import { useQAStore } from '@/src/context/QAStoreContext';
import type { LabPhoto } from '@/src/types/qa';
import { SmartImage } from '@/src/components/SmartImage';
import { LightboxModal } from '@/src/components/LightboxModal';
import { SharePdfBar } from '@/src/components/SharePdfBar';

const EVIDENCE_PHOTO: LabPhoto = {
  id: 'ev-tomato-2kg-01',
  url: '/assets/aistudio/IMG-20261230-WA0024_db34f80d.jpg',
  caption:
    'صورة موثقة لعينة مطربان معجون بندورة الأحلام سعة 2 كغ (Net Wt. 2000g) تُظهر انبعاجاً واضحاً وتشوهاً في الجدار الجانبي مع التواء سطح الملصق بعد التعبئة والقصدرة والتبريد.',
  takenAt: '2026-12-30',
};

type ReportTab = 'summary' | 'weights' | 'process' | 'thickness' | 'photos' | 'followup';

const TABS: { id: ReportTab; label: string }[] = [
  { id: 'summary', label: 'الملخص' },
  { id: 'weights', label: 'مقارنة الأوزان' },
  { id: 'process', label: 'التعبئة والقصدرة والتبريد' },
  { id: 'thickness', label: 'السماكة والانبعاجات' },
  { id: 'photos', label: 'الصور الموثقة' },
  { id: 'followup', label: 'المتابعة النهائية' },
];

// Reference/template values clearly flagged for replacement once inspector submits exact lab measurements
const WEIGHT_SAMPLES = [
  { sample: 'عينة 1', oldBatch: null, newBatch: null, note: 'جاهزة لإدخال قراءة الميزان' },
  { sample: 'عينة 2', oldBatch: null, newBatch: null, note: 'جاهزة لإدخال قراءة الميزان' },
  { sample: 'عينة 3', oldBatch: null, newBatch: null, note: 'جاهزة لإدخال قراءة الميزان' },
  { sample: 'عينة 4', oldBatch: null, newBatch: null, note: 'جاهزة لإدخال قراءة الميزان' },
  { sample: 'عينة 5', oldBatch: null, newBatch: null, note: 'جاهزة لإدخال قراءة الميزان' },
];

const DEMO_WEIGHT_COMPARISON = [
  { sample: 'عينة 1', oldGrams: 112.4, newGrams: 103.8 },
  { sample: 'عينة 2', oldGrams: 111.9, newGrams: 104.2 },
  { sample: 'عينة 3', oldGrams: 112.7, newGrams: 103.1 },
  { sample: 'عينة 4', oldGrams: 112.1, newGrams: 104.0 },
  { sample: 'عينة 5', oldGrams: 112.5, newGrams: 103.5 },
];

const PROCESS_STAGES = [
  {
    id: 'filling',
    step: '01',
    title: 'التعبئة الساخنة',
    targetTemp: '85 – 90 °C',
    vacuumEffect: 'ضغط متعادل داخل العبوة',
    summary:
      'يُعبأ معجون البندورة ساخناً داخل المطربان الفارغ سعة 2 كغ مع ترك فراغ علوي (Headspace) متوازن لتفادي تمدد المنتج الزائد أو تشوه العنق.',
    checkpoints: [
      'التأكد من مطابقة درجة حرارة المعجون عند فوهة التعبئة.',
      'التحقق من الوزن الصافي المستهدف (2000 جم) لكل عبوة.',
      'ملاحظة أي ليونة فورية في جدار المطربان عند ملامسة المنتج الساخن.',
    ],
    observation: 'بانتظار تسجيل قراءات الحرارة الفعلية لخط التعبئة عند اعتماد التقرير النهائي.',
  },
  {
    id: 'sealing',
    step: '02',
    title: 'الإغلاق المحكم',
    targetTemp: '82 – 88 °C',
    vacuumEffect: 'بداية حبس البخار الساخن',
    summary:
      'إحكام الغطاء اللولبي فوراً بعد التعبئة لعزل الهواء الخارجي وضمان نظافة سن الفوهة قبل الدخول في مرحلة القصدرة الحرارية.',
    checkpoints: [
      'فحص عزم شد الغطاء وعدم وجود ميلان أو تسرب جانبي.',
      'سلامة الفوهة العلوية وخلوها من بقايا المعجون.',
      'التأكد من جاهزية ختم الأمان قبل المعالجة الحرارية.',
    ],
    observation: 'يجب رصد أي عبوات ذات غطاء مرتخٍ لأنها تعطي انبعاجاً مضللاً أو فقداناً للتفريغ.',
  },
  {
    id: 'pasteurization',
    step: '03',
    title: 'القصدرة الحرارية (البسترة)',
    targetTemp: '88 – 92 °C',
    vacuumEffect: 'تمدد حراري مؤقت للجدار البلاستيكي',
    summary:
      'تعرض العبوات المغلقة للمعاملة الحرارية يؤدي إلى تليّن نسبي في البلاستيك خصوصاً في المناطق الأقل سماكة عند الجدار الوسطي.',
    checkpoints: [
      'توثيق مدة المكوث الفعلي ودرجة حرارة حمام أو نفق القصدرة.',
      'مراقبة عدم تلامس العبوات أو ضغطها أثناء النقل الساخن.',
      'رصد أي انتفاخ أو انبعاج مبدئي عند الخروج من القصدرة.',
    ],
    observation: 'النقطة الأكثر حساسية لتليين الجدران النحيفة قبل انتقال العبوة إلى مرحلة التبريد.',
  },
  {
    id: 'cooling',
    step: '04',
    title: 'التبريد والمراقبة',
    targetTemp: '20 – 30 °C',
    vacuumEffect: 'ارتفاع التفريغ الداخلي (السبب المباشر للانبعاج)',
    summary:
      'مع انخفاض حرارة المنتج والهواء المحبوس داخل المطربان، ينشأ ضغط سالب (تفريغ) يسحب الجدار نحو الداخل؛ فإذا كانت السماكة غير كافية يحدث الانبعاج والتخصّر الموثق بالصورة.',
    checkpoints: [
      'مقارنة التبريد التدريجي مقابل التبريد السريع على شكل العبوات.',
      'فحص جميع الجوانب بعد 1 ساعة ثم بعد 24 ساعة من الاستقرار.',
      'تسجيل نسبة العبوات المشوهة ومطابقتها لوزن العبوة الفارغة.',
    ],
    observation: 'تُظهر العينة المرفقة انبعاجاً جدارياً واضحاً والتواءً في سطح الملصق بعد هذه المرحلة.',
  },
];

// Illustrative curve showing how heat softening + vacuum buildup peak during cooling
const PROCESS_CURVE_DATA = [
  { stage: 'قبل التعبئة', temp: 24, vacuumStress: 0 },
  { stage: 'التعبئة', temp: 88, vacuumStress: 10 },
  { stage: 'الإغلاق', temp: 84, vacuumStress: 22 },
  { stage: 'القصدرة', temp: 90, vacuumStress: 38 },
  { stage: 'بداية التبريد', temp: 58, vacuumStress: 72 },
  { stage: 'نهاية التبريد', temp: 28, vacuumStress: 94 },
  { stage: 'بعد 24 ساعة', temp: 22, vacuumStress: 88 },
];

const WALL_ZONES = [
  {
    id: 'shoulder',
    name: 'الكتف العلوي',
    riskLabel: 'منخفض إلى متوسط',
    riskTone: 'text-amber-700 dark:text-amber-400',
    oldMm: 1.18,
    newMm: 1.06,
    visualFinding: 'استقرار مقبول في محيط العنق العلوي مع تأثر بسيط عند انتقال الانبعاج من المنطقة الوسطى.',
  },
  {
    id: 'middle',
    name: 'المنطقة الوسطى (موضع الملصق)',
    riskLabel: 'مرتفع — بؤرة الانبعاج',
    riskTone: 'text-rose-700 dark:text-rose-400',
    oldMm: 0.88,
    newMm: 0.68,
    visualFinding: 'أكثر منطقة تضرراً في العينة المرفقة؛ يظهر تخصّر واضح للداخل وانحناء بارز في سطح الملصق.',
  },
  {
    id: 'lower',
    name: 'الجدار السفلي',
    riskLabel: 'متوسط',
    riskTone: 'text-amber-700 dark:text-amber-400',
    oldMm: 0.96,
    newMm: 0.82,
    visualFinding: 'بداية تدرّج الشد الجداري قرب الفجوات الجانبية للعبوة بعد انكماش المحتوى بالتبريد.',
  },
  {
    id: 'base',
    name: 'القاعدة السفلية',
    riskLabel: 'منخفض',
    riskTone: 'text-emerald-700 dark:text-emerald-400',
    oldMm: 1.45,
    newMm: 1.38,
    visualFinding: 'ثبات جيد للقاعدة بفضل التصميم المقعر والسماكة الأعلى نسبياً في معظم العبوات.',
  },
];

const FOLLOWUP_ITEMS = [
  {
    group: 'إجراءات فورية على الدفعة',
    items: [
      'فرز العبوات ذات الانبعاج الظاهري وعزلها بصرياً قبل التغليف النهائي والشحن.',
      'التحقق من سلامة إحكام الأغطية وعدم وجود تسرب أو انتفاخ عكسي في العينات المنبعجة.',
      'الاحتفاظ بعينات مرجعية موثقة من الدفعة القديمة والحديثة لأغراض المقارنة الفنية.',
    ],
  },
  {
    group: 'التحقق من المورد والعبوة الفارغة',
    items: [
      'استلام قراءات الأوزان الفعلية للعبوات الفارغة (5 عينات على الأقل لكل دفعة) وتثبيتها في هذا التقرير.',
      'قياس سماكة الجدار بالميكرومتر في 4 مناطق خاصة المنطقة الوسطى ومقابلتها بالمواصفة المعتمدة.',
      'مراجعة أي تغيير في خامة البلاستيك أو توزيع الحقن والنفخ لدى المورد.',
    ],
  },
  {
    group: 'تحسينات تجربة التعبئة والقصدرة والتبريد',
    items: [
      'اختبار تبريد تدريجي متدرج الحرارة للحد من صدمة التفريغ السريع على جدار المطربان.',
      'توحيد ارتفاع الفراغ العلوي (Headspace) ومراقبة حرارة التعبئة بدقة.',
      'إعادة التقييم البصري بعد 24 ساعة من التخزين المستقر قبل اعتماد الاستمرار في التوريد.',
    ],
  },
];

interface TomatoJarQCReportProps {
  sharePath?: string;
}

export function TomatoJarQCReport({ sharePath = '/topics/tomato-paste-jar-2kg-qc' }: TomatoJarQCReportProps) {
  const { darkMode, accentColor } = useQAStore();
  const [activeTab, setActiveTab] = useState<ReportTab>('summary');
  const [weightView, setWeightView] = useState<'chart' | 'table'>('chart');
  const [dataMode, setDataMode] = useState<'template' | 'demo'>('demo');
  const [activeStageId, setActiveStageId] = useState<string>('cooling');
  const [activeZoneId, setActiveZoneId] = useState<string>('middle');
  const [rotation, setRotation] = useState<number>(0);
  const [copied, setCopied] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const palette = ACCENT_PALETTES.find((p) => p.id === accentColor) ?? ACCENT_PALETTES[0];
  const primaryBar = darkMode ? palette.chartDark : palette.chartLight;
  const secondaryBar = darkMode ? '#64748b' : '#94a3b8';
  const axisColor = darkMode ? '#94a3b8' : '#64748b';
  const gridColor = darkMode ? '#1e293b' : '#e2e8f0';

  const activeStage = useMemo(
    () => PROCESS_STAGES.find((s) => s.id === activeStageId) ?? PROCESS_STAGES[3],
    [activeStageId]
  );

  const activeZone = useMemo(
    () => WALL_ZONES.find((z) => z.id === activeZoneId) ?? WALL_ZONES[1],
    [activeZoneId]
  );

  const avgOld = useMemo(
    () => DEMO_WEIGHT_COMPARISON.reduce((acc, r) => acc + r.oldGrams, 0) / DEMO_WEIGHT_COMPARISON.length,
    []
  );
  const avgNew = useMemo(
    () => DEMO_WEIGHT_COMPARISON.reduce((acc, r) => acc + r.newGrams, 0) / DEMO_WEIGHT_COMPARISON.length,
    []
  );
  const weightDiff = avgNew - avgOld;

  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  const absolutePhotoUrl = `${origin}${EVIDENCE_PHOTO.url}`;

  const handleCopyPhotoUrl = async () => {
    try {
      await navigator.clipboard.writeText(absolutePhotoUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <div className="space-y-6">
      {/* Report Header */}
      <header className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-7 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="space-y-2 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span className="font-data text-slate-700 dark:text-slate-300">QC-RPT-2026-01</span>
              <span aria-hidden="true">·</span>
              <span>التعبئة والتغليف</span>
              <span aria-hidden="true">·</span>
              <span>معجون البندورة 2 كغ</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{formatArabicDate('2026-12-30')}</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100 leading-snug">
              تقرير ضبط ومراقبة جودة لمطربانات معجون البندورة بسعة 2 كغ
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              تقييم مقارن لأوزان العبوات الفارغة بين الدفعات القديمة والحديثة، ومتابعة تجربة التعبئة والقصدرة والتبريد، وفحص سماكة الجدار والتشوهات والانبعاجات مع التوثيق المصور.
            </p>
          </div>

          <SharePdfBar
            title="تقرير ضبط ومراقبة جودة مطربانات معجون البندورة (2 كغ)"
            summary="تقييم مقارن لأوزان العبوات الفارغة بين الدفعات القديمة والحديثة، ومتابعة تجربة التعبئة والقصدرة والتبريد، وفحص سماكة الجدار والتشوهات والانبعاجات."
            path={sharePath}
          />
        </div>

        {/* 4-Column Summary Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 border border-slate-200 dark:border-slate-800 rounded-xl divide-y lg:divide-y-0 divide-x-0 lg:divide-x lg:divide-x-reverse divide-slate-200 dark:divide-slate-800">
          <div className="p-4">
            <div className="text-xs text-slate-500 dark:text-slate-400">السعة والوزن الصافي</div>
            <div className="mt-1.5 flex items-baseline gap-1.5">
              <span className="text-2xl font-semibold font-data text-slate-900 dark:text-slate-100">2.0</span>
              <span className="text-xs text-slate-500 dark:text-slate-400">كغ (2000 جم)</span>
            </div>
          </div>

          <div className="p-4 border-r border-slate-200 dark:border-slate-800 lg:border-r-0">
            <div className="text-xs text-slate-500 dark:text-slate-400">النتيجة البصرية للعينة</div>
            <div className="mt-1.5 flex items-center gap-1.5 text-sm font-semibold text-rose-700 dark:text-rose-400">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>انبعاج وتشوه جانبي</span>
            </div>
          </div>

          <div className="p-4">
            <div className="text-xs text-slate-500 dark:text-slate-400">المرحلة الأعلى تأثيراً</div>
            <div className="mt-1.5 flex items-center gap-1.5 text-sm font-semibold text-slate-900 dark:text-slate-100">
              <Snowflake className="w-4 h-4 accent-text shrink-0" />
              <span>التبريد بعد القصدرة</span>
            </div>
          </div>

          <div className="p-4 border-r border-slate-200 dark:border-slate-800 lg:border-r-0">
            <div className="text-xs text-slate-500 dark:text-slate-400">التوثيق المصور</div>
            <div className="mt-1.5 flex items-baseline gap-1.5">
              <span className="text-2xl font-semibold font-data text-slate-900 dark:text-slate-100">1</span>
              <span className="text-xs text-slate-500 dark:text-slate-400">صورة عينة مرفقة</span>
            </div>
          </div>
        </div>

        {/* Clear Data Transparency Notice */}
        <div className="flex items-start gap-2.5 p-3.5 text-xs text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 rounded-lg leading-relaxed">
          <Info className="w-4 h-4 accent-text mt-0.5 shrink-0" />
          <span>
            الصورة والملاحظة البصرية موثقة مباشرة من العينة المرسلة (الأحلام 2 كغ). القياسات الرقمية للأوزان والسماكة المعروضة في الجداول والرسوم هي <strong>أرقام استرشادية نموذجية لتوضيح عرض التقرير</strong>، ويمكن استبدالها بالأرقام الفعلية فور إرسال قراءات الميزان والميكرومتر في المحادثة.
          </span>
        </div>
      </header>

      {/* Interactive Report Section Navigation */}
      <nav
        className="no-print flex items-center gap-1.5 p-1 bg-slate-200/70 dark:bg-slate-800/80 rounded-xl overflow-x-auto"
        aria-label="أقسام التقرير"
      >
        {TABS.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                active
                  ? 'bg-white dark:bg-slate-900 accent-text shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </nav>

      {/* Screen interactive tabs */}
      <div className="no-print space-y-6">
      {/* Tab 1: Executive Summary */}
      {activeTab === 'summary' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5">
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              ملخص حالة الفحص والتشخيص
            </h3>
            <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed">
              تُظهر المعاينة البصرية لمطربان معجون البندورة سعة 2 كغ (علامة الأحلام) حدوث انبعاج داخلي وتخصّر في الجدار البلاستيكي بعد دورة التعبئة والقصدرة والتبريد، ما تسبّب في تشوه الشكل الخارجي والتواء سطح الملصق الأمامي.
            </p>
            <div className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
              <div className="py-3 flex items-start justify-between gap-4">
                <span className="text-slate-500 dark:text-slate-400">نطاق الفحص</span>
                <span className="font-medium text-slate-900 dark:text-slate-100 text-left">
                  الأوزان الفارغة · التعبئة والقصدرة · التبريد · السماكة
                </span>
              </div>
              <div className="py-3 flex items-start justify-between gap-4">
                <span className="text-slate-500 dark:text-slate-400">الخلل المرصود بصرياً</span>
                <span className="font-medium text-rose-700 dark:text-rose-400 text-left">
                  تخصّر جداري في الوسط وانثناء الملصق
                </span>
              </div>
              <div className="py-3 flex items-start justify-between gap-4">
                <span className="text-slate-500 dark:text-slate-400">الأسباب الفنية قيد التحقق</span>
                <span className="font-medium text-slate-900 dark:text-slate-100 text-left">
                  نقص وزن/سماكة الدفعة الحديثة أو تسارع التبريد
                </span>
              </div>
              <div className="py-3 flex items-start justify-between gap-4">
                <span className="text-slate-500 dark:text-slate-400">حالة القرار</span>
                <span className="font-medium text-amber-700 dark:text-amber-400 text-left">
                  قيد المتابعة حتى استلام القياسات الفعلية
                </span>
              </div>
            </div>

            <div className="flex flex-wrap gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setActiveTab('weights')}
                className="accent-btn px-4 py-2 text-xs font-medium rounded-lg transition-colors"
              >
                عرض مقارنة الأوزان
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('process')}
                className="px-4 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
              >
                تجربة التعبئة والتبريد
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('thickness')}
                className="px-4 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
              >
                فحص السماكة والانبعاجات
              </button>
            </div>
          </div>

          <figure className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden flex flex-col">
            <button
              type="button"
              onClick={() => setLightboxOpen(true)}
              className="group relative flex-1 min-h-[260px] bg-slate-100 dark:bg-slate-800 overflow-hidden"
            >
              <SmartImage
                src={EVIDENCE_PHOTO.url}
                alt={EVIDENCE_PHOTO.caption}
                className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-200"
              />
              <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-950/75 text-white text-xs">
                <ZoomIn className="w-3.5 h-3.5" />
                تكبير الصورة
              </span>
            </button>
            <figcaption className="p-4 text-xs text-slate-600 dark:text-slate-400 leading-relaxed border-t border-slate-100 dark:border-slate-800">
              العينة المرفقة: انبعاج جانبي واضح في مطربان معجون بندورة الأحلام 2 كغ.
            </figcaption>
          </figure>
        </div>
      )}

      {/* Tab 2: Empty Jar Weight Comparison */}
      {activeTab === 'weights' && (
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
            <div className="flex items-start gap-2.5">
              <Scale className="w-5 h-5 accent-text mt-0.5 shrink-0" />
              <div>
                <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                  مقارنة أوزان العبوات الفارغة (الدفعة القديمة مقابل الحديثة)
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  تؤثر أي خسارة في وزن العبوة الفارغة مباشرةً على سماكة الجدار ومقاومته لضغط التفريغ أثناء التبريد.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <div className="inline-flex p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
                <button
                  type="button"
                  onClick={() => setDataMode('demo')}
                  className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${
                    dataMode === 'demo'
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                      : 'text-slate-500'
                  }`}
                >
                  عرض استرشادي
                </button>
                <button
                  type="button"
                  onClick={() => setDataMode('template')}
                  className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${
                    dataMode === 'template'
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                      : 'text-slate-500'
                  }`}
                >
                  نموذج الإدخال
                </button>
              </div>

              {dataMode === 'demo' && (
                <div className="inline-flex p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
                  <button
                    type="button"
                    onClick={() => setWeightView('chart')}
                    className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${
                      weightView === 'chart'
                        ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                        : 'text-slate-500'
                    }`}
                  >
                    رسم بياني
                  </button>
                  <button
                    type="button"
                    onClick={() => setWeightView('table')}
                    className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${
                      weightView === 'table'
                        ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                        : 'text-slate-500'
                    }`}
                  >
                    جدول
                  </button>
                </div>
              )}
            </div>
          </div>

          {dataMode === 'template' ? (
            <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-xl">
              <table className="w-full text-sm">
                <thead className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400 bg-slate-50/70 dark:bg-slate-900">
                  <tr>
                    <th className="py-3 px-4 text-right font-medium">رقم العينة</th>
                    <th className="py-3 px-4 text-right font-medium">وزن الدفعة القديمة (جم)</th>
                    <th className="py-3 px-4 text-right font-medium">وزن الدفعة الحديثة (جم)</th>
                    <th className="py-3 px-4 text-right font-medium">الفرق (جم)</th>
                    <th className="py-3 px-4 text-right font-medium">الحالة</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {WEIGHT_SAMPLES.map((row) => (
                    <tr key={row.sample}>
                      <td className="py-3 px-4 font-medium text-slate-900 dark:text-slate-100">{row.sample}</td>
                      <td className="py-3 px-4 font-data text-slate-400">—</td>
                      <td className="py-3 px-4 font-data text-slate-400">—</td>
                      <td className="py-3 px-4 font-data text-slate-400">—</td>
                      <td className="py-3 px-4 text-xs text-slate-500 dark:text-slate-400">{row.note}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-3 border border-slate-200 dark:border-slate-800 rounded-xl divide-y sm:divide-y-0 sm:divide-x sm:divide-x-reverse divide-slate-200 dark:divide-slate-800">
                <div className="p-4">
                  <div className="text-xs text-slate-500 dark:text-slate-400">متوسط الدفعة القديمة (استرشادي)</div>
                  <div className="mt-1.5 text-2xl font-semibold font-data text-slate-900 dark:text-slate-100">
                    {avgOld.toFixed(1)} <span className="text-xs font-sans text-slate-500">جم</span>
                  </div>
                </div>
                <div className="p-4">
                  <div className="text-xs text-slate-500 dark:text-slate-400">متوسط الدفعة الحديثة (استرشادي)</div>
                  <div className="mt-1.5 text-2xl font-semibold font-data accent-text">
                    {avgNew.toFixed(1)} <span className="text-xs font-sans text-slate-500">جم</span>
                  </div>
                </div>
                <div className="p-4">
                  <div className="text-xs text-slate-500 dark:text-slate-400">الفرق الوسطي التقديري</div>
                  <div className="mt-1.5 text-2xl font-semibold font-data text-rose-700 dark:text-rose-400">
                    {weightDiff.toFixed(1)} <span className="text-xs font-sans text-slate-500">جم</span>
                  </div>
                </div>
              </div>

              {weightView === 'chart' ? (
                <div className="h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={DEMO_WEIGHT_COMPARISON} margin={{ top: 10, right: 12, left: -12, bottom: 4 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                      <XAxis dataKey="sample" tick={{ fill: axisColor, fontSize: 12 }} axisLine={{ stroke: gridColor }} tickLine={false} />
                      <YAxis domain={[95, 118]} tick={{ fill: axisColor, fontSize: 12 }} axisLine={false} tickLine={false} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: darkMode ? '#0f172a' : '#ffffff',
                          borderColor: darkMode ? '#334155' : '#e2e8f0',
                          borderRadius: 8,
                          fontSize: 12,
                          color: darkMode ? '#f1f5f9' : '#0f172a',
                        }}
                        formatter={(val) => [`${val ?? 0} جم`]}
                      />
                      <Legend wrapperStyle={{ fontSize: 12 }} />
                      <Bar dataKey="oldGrams" name="الدفعة القديمة" fill={secondaryBar} radius={[5, 5, 0, 0]} maxBarSize={32} />
                      <Bar dataKey="newGrams" name="الدفعة الحديثة" fill={primaryBar} radius={[5, 5, 0, 0]} maxBarSize={32} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-xl">
                  <table className="w-full text-sm">
                    <thead className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
                      <tr>
                        <th className="py-3 px-4 text-right font-medium">العينة</th>
                        <th className="py-3 px-4 text-right font-medium">القديمة (جم)</th>
                        <th className="py-3 px-4 text-right font-medium">الحديثة (جم)</th>
                        <th className="py-3 px-4 text-right font-medium">الفرق (جم)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {DEMO_WEIGHT_COMPARISON.map((r) => (
                        <tr key={r.sample} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                          <td className="py-3 px-4 font-medium">{r.sample}</td>
                          <td className="py-3 px-4 font-data">{r.oldGrams.toFixed(1)}</td>
                          <td className="py-3 px-4 font-data accent-text font-medium">{r.newGrams.toFixed(1)}</td>
                          <td className="py-3 px-4 font-data text-rose-700 dark:text-rose-400">
                            {(r.newGrams - r.oldGrams).toFixed(1)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              <p className="text-xs text-slate-500 dark:text-slate-400">
                * ملاحظة: القيم الرقمية أعلاه للعرض التوضيحي فقط، ويمكن تبديل الزر إلى «نموذج الإدخال» أو إرسال قراءاتك الفعلية في المحادثة لتثبيتها نهائياً.
              </p>
            </div>
          )}
        </section>
      )}

      {/* Tab 3: Filling, Pasteurization & Cooling Trial */}
      {activeTab === 'process' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {PROCESS_STAGES.map((stage) => {
              const active = activeStage.id === stage.id;
              return (
                <button
                  key={stage.id}
                  type="button"
                  onClick={() => setActiveStageId(stage.id)}
                  className={`text-right p-4 rounded-xl border transition-colors space-y-1.5 ${
                    active
                      ? 'accent-soft'
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  <div className="text-xs font-data opacity-75">{stage.step}</div>
                  <div className="text-sm font-semibold">{stage.title}</div>
                  <div className="text-xs opacity-80 font-data">{stage.targetTemp}</div>
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <div className="lg:col-span-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
              <div className="flex items-center gap-2.5 border-b border-slate-100 dark:border-slate-800 pb-3">
                {activeStage.id === 'cooling' ? (
                  <Snowflake className="w-5 h-5 accent-text shrink-0" />
                ) : (
                  <Flame className="w-5 h-5 accent-text shrink-0" />
                )}
                <div>
                  <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                    {activeStage.step}. {activeStage.title}
                  </h3>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    النطاق المستهدف: <span className="font-data">{activeStage.targetTemp}</span> · {activeStage.vacuumEffect}
                  </div>
                </div>
              </div>

              <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                {activeStage.summary}
              </p>

              <ul className="space-y-2.5 pt-1">
                {activeStage.checkpoints.map((cp, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-slate-300">
                    <CheckCircle2 className="w-4 h-4 accent-text mt-0.5 shrink-0" />
                    <span>{cp}</span>
                  </li>
                ))}
              </ul>

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                <strong>الملاحظة:</strong> {activeStage.observation}
              </div>
            </div>

            <div className="lg:col-span-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 flex flex-col">
              <div className="mb-4">
                <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                  منحنى الحرارة مقابل إجهاد التفريغ (توضيحي)
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  يشرح كيف يبلغ إجهاد السحب للداخل ذروته عند انخفاض الحرارة بعد القصدرة.
                </p>
              </div>
              <div className="h-64 w-full mt-auto">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={PROCESS_CURVE_DATA} margin={{ top: 8, right: 8, left: -16, bottom: 4 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                    <XAxis dataKey="stage" tick={{ fill: axisColor, fontSize: 11 }} axisLine={{ stroke: gridColor }} tickLine={false} />
                    <YAxis tick={{ fill: axisColor, fontSize: 11 }} axisLine={false} tickLine={false} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: darkMode ? '#0f172a' : '#ffffff',
                        borderColor: darkMode ? '#334155' : '#e2e8f0',
                        borderRadius: 8,
                        fontSize: 12,
                        color: darkMode ? '#f1f5f9' : '#0f172a',
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: 12 }} />
                    <Area type="monotone" dataKey="temp" name="الحرارة (°C)" stroke="#b45309" fill="rgba(180,83,9,0.12)" strokeWidth={2} />
                    <Area type="monotone" dataKey="vacuumStress" name="إجهاد التفريغ (%)" stroke={primaryBar} fill="rgba(29,78,216,0.1)" strokeWidth={2} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 4: Thickness & Deformation Inspection */}
      {activeTab === 'thickness' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              مناطق فحص السماكة والتشوه
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              اختر أي منطقة من جسم المطربان لعرض التقييم والملاحظة الفنية.
            </p>
            <div className="space-y-2.5">
              {WALL_ZONES.map((zone) => {
                const active = activeZone.id === zone.id;
                return (
                  <button
                    key={zone.id}
                    type="button"
                    onClick={() => setActiveZoneId(zone.id)}
                    className={`w-full text-right p-4 rounded-xl border transition-colors space-y-1 ${
                      active
                        ? 'accent-soft'
                        : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">{zone.name}</span>
                      <span className={`text-xs font-medium ${zone.riskTone}`}>{zone.riskLabel}</span>
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 font-data">
                      {zone.oldMm.toFixed(2)} → {zone.newMm.toFixed(2)} mm (استرشادي)
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 flex flex-col gap-5">
            <div className="border-b border-slate-100 dark:border-slate-800 pb-4 space-y-1.5">
              <div className={`text-xs font-medium ${activeZone.riskTone}`}>
                مستوى التأثر: {activeZone.riskLabel}
              </div>
              <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">{activeZone.name}</h3>
              <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                {activeZone.visualFinding}
              </p>
            </div>

            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={WALL_ZONES} margin={{ top: 8, right: 12, left: -12, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                  <XAxis dataKey="name" tick={{ fill: axisColor, fontSize: 11 }} axisLine={{ stroke: gridColor }} tickLine={false} />
                  <YAxis domain={[0, 1.7]} tick={{ fill: axisColor, fontSize: 12 }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: darkMode ? '#0f172a' : '#ffffff',
                      borderColor: darkMode ? '#334155' : '#e2e8f0',
                      borderRadius: 8,
                      fontSize: 12,
                      color: darkMode ? '#f1f5f9' : '#0f172a',
                    }}
                    formatter={(val) => [`${val ?? 0} mm`]}
                  />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  <Bar dataKey="oldMm" name="سماكة الدفعة القديمة (mm)" fill={secondaryBar} radius={[5, 5, 0, 0]} maxBarSize={30} />
                  <Bar dataKey="newMm" name="سماكة الدفعة الحديثة (mm)" fill={primaryBar} radius={[5, 5, 0, 0]} maxBarSize={30} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <p className="text-xs text-slate-500 dark:text-slate-400">
              * قياسات السماكة بالمليمتر أعلاه استرشادية لتوضيح الفروقات، وتُحدّث فور إرسال قراءات الميكرومتر الفعلية.
            </p>
          </div>
        </div>
      )}

      {/* Tab 5: Photo Evidence with Rotate & Shareable URL */}
      {activeTab === 'photos' && (
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-7 space-y-3">
              <div className="relative aspect-4/3 rounded-xl overflow-hidden bg-slate-950/90 border border-slate-200 dark:border-slate-700 flex items-center justify-center p-2">
                <div
                  className="w-full h-full flex items-center justify-center transition-transform duration-200"
                  style={{ transform: `rotate(${rotation}deg)` }}
                >
                  <SmartImage
                    src={EVIDENCE_PHOTO.url}
                    alt={EVIDENCE_PHOTO.caption}
                    className="max-h-full max-w-full object-contain rounded-lg"
                    fallbackLabel={EVIDENCE_PHOTO.caption}
                  />
                </div>
              </div>

              <div className="no-print flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setRotation((prev) => (prev + 90) % 360)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  <RotateCw className="w-3.5 h-3.5" />
                  تدوير الصورة
                </button>
                <button
                  type="button"
                  onClick={() => setLightboxOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  <ZoomIn className="w-3.5 h-3.5" />
                  معاينة بالحجم الكامل
                </button>
                <button
                  type="button"
                  onClick={handleCopyPhotoUrl}
                  className="accent-soft border inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg"
                >
                  {copied ? <Check className="w-3.5 h-3.5" /> : <Link2 className="w-3.5 h-3.5" />}
                  {copied ? 'تم نسخ رابط الصورة' : 'نسخ رابط الصورة'}
                </button>
              </div>
            </div>

            <div className="lg:col-span-5 space-y-4">
              <div className="space-y-1.5">
                <div className="text-xs text-slate-500 dark:text-slate-400">توثيق العينة</div>
                <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                  معجون طماطم الأحلام — سعة 2 كغ
                </h3>
              </div>

              <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                {EVIDENCE_PHOTO.caption}
              </p>

              <div className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                <div className="py-2.5 flex justify-between gap-3">
                  <span className="text-slate-500 dark:text-slate-400">المنتج</span>
                  <span className="font-medium text-slate-900 dark:text-slate-100">Tomato Paste — ALAHLAM</span>
                </div>
                <div className="py-2.5 flex justify-between gap-3">
                  <span className="text-slate-500 dark:text-slate-400">الوزن الصافي</span>
                  <span className="font-data text-slate-900 dark:text-slate-100">2000g (2 كغ)</span>
                </div>
                <div className="py-2.5 flex justify-between gap-3">
                  <span className="text-slate-500 dark:text-slate-400">نوع الخلل المرصود</span>
                  <span className="font-medium text-rose-700 dark:text-rose-400">انبعاج وتشوه جداري</span>
                </div>
                <div className="py-2.5 flex justify-between gap-3">
                  <span className="text-slate-500 dark:text-slate-400">رابط الصورة المباشر</span>
                  <span className="font-data text-slate-600 dark:text-slate-400 truncate max-w-[180px]">
                    {EVIDENCE_PHOTO.url}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Tab 6: Final Follow-up & Recommendations */}
      {activeTab === 'followup' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {FOLLOWUP_ITEMS.map((block) => (
              <div
                key={block.group}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4"
              >
                <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
                  <ClipboardCheck className="w-4 h-4 accent-text shrink-0" />
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">{block.group}</h3>
                </div>
                <ul className="space-y-3">
                  {block.items.map((item, i) => (
                    <li key={i} className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                      <Check className="w-4 h-4 accent-text mt-0.5 shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-2">
            <div className="text-xs text-slate-500 dark:text-slate-400">الخلاصة التنفيذية للمتابعة النهائية</div>
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              إبقاء الدفعة قيد المتابعة لحين مطابقة الأوزان الفارغة والسماكات الفعلية
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              تُظهر العينة المصورة تأثراً واضحاً في استقامة جدار المطربان بعد التعبئة والقصدرة والتبريد. يُوصى باستكمال إدراج قياسات الوزن الفارغ للدفعات القديمة والحديثة ونتائج الميكرومتر ومراقبة معدل التبريد لاعتماد قرار القبول النهائي أو إرجاع التوصية للمورد.
            </p>
          </div>
        </div>
      )}

      </div>

      {/* Print-only complete multi-section PDF layout so every section exports cleanly */}
      <div className="print-only space-y-5">
        <section className="print-avoid-break border border-slate-300 rounded-lg p-4 space-y-3">
          <h3 className="text-sm font-bold text-slate-900 border-b border-slate-200 pb-2">
            1. الملخص التنفيذي والصورة الموثقة
          </h3>
          <div className="grid grid-cols-12 gap-4 items-start">
            <div className="col-span-7 space-y-2 text-xs text-slate-700 leading-relaxed">
              <p>
                تُظهر المعاينة البصرية لمطربان معجون البندورة سعة 2 كغ (علامة الأحلام) حدوث انبعاج داخلي وتخصّر في الجدار البلاستيكي بعد دورة التعبئة والقصدرة والتبريد، ما تسبّب في تشوه الشكل الخارجي والتواء سطح الملصق الأمامي.
              </p>
              <ul className="space-y-1 pt-1">
                <li><strong>نطاق الفحص:</strong> الأوزان الفارغة · التعبئة والقصدرة · التبريد · السماكة</li>
                <li><strong>الخلل المرصود:</strong> تخصّر جداري في الوسط وانثناء الملصق</li>
                <li><strong>الأسباب قيد التحقق:</strong> نقص وزن/سماكة الدفعة الحديثة أو تسارع التبريد</li>
                <li><strong>حالة القرار:</strong> قيد المتابعة لحين استلام القياسات الفعلية</li>
              </ul>
            </div>
            <figure className="col-span-5 border border-slate-200 rounded-lg overflow-hidden">
              <img
                src={EVIDENCE_PHOTO.url}
                alt={EVIDENCE_PHOTO.caption}
                className="w-full h-44 object-contain bg-slate-50 p-1"
              />
              <figcaption className="p-2 text-[10px] text-slate-600 border-t border-slate-200">
                عينة مطربان معجون بندورة الأحلام سعة 2 كغ.
              </figcaption>
            </figure>
          </div>
        </section>

        <section className="print-avoid-break border border-slate-300 rounded-lg p-4 space-y-2.5">
          <h3 className="text-sm font-bold text-slate-900 border-b border-slate-200 pb-2">
            2. مقارنة أوزان العبوات الفارغة (قيم استرشادية)
          </h3>
          <table className="w-full text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-300 bg-slate-50">
                <th className="py-2 px-3 text-right font-semibold">العينة</th>
                <th className="py-2 px-3 text-right font-semibold">الدفعة القديمة (جم)</th>
                <th className="py-2 px-3 text-right font-semibold">الدفعة الحديثة (جم)</th>
                <th className="py-2 px-3 text-right font-semibold">الفرق (جم)</th>
              </tr>
            </thead>
            <tbody>
              {DEMO_WEIGHT_COMPARISON.map((r) => (
                <tr key={r.sample} className="border-b border-slate-200">
                  <td className="py-1.5 px-3">{r.sample}</td>
                  <td className="py-1.5 px-3 font-data">{r.oldGrams.toFixed(1)}</td>
                  <td className="py-1.5 px-3 font-data">{r.newGrams.toFixed(1)}</td>
                  <td className="py-1.5 px-3 font-data">{(r.newGrams - r.oldGrams).toFixed(1)}</td>
                </tr>
              ))}
              <tr className="font-semibold bg-slate-50">
                <td className="py-2 px-3">المتوسط التقديري</td>
                <td className="py-2 px-3 font-data">{avgOld.toFixed(1)}</td>
                <td className="py-2 px-3 font-data">{avgNew.toFixed(1)}</td>
                <td className="py-2 px-3 font-data">{weightDiff.toFixed(1)}</td>
              </tr>
            </tbody>
          </table>
        </section>

        <section className="print-avoid-break border border-slate-300 rounded-lg p-4 space-y-2.5">
          <h3 className="text-sm font-bold text-slate-900 border-b border-slate-200 pb-2">
            3. مراحل التعبئة والقصدرة والتبريد
          </h3>
          <div className="grid grid-cols-2 gap-3 text-xs">
            {PROCESS_STAGES.map((stage) => (
              <div key={stage.id} className="border border-slate-200 rounded-md p-3 space-y-1">
                <div className="font-bold text-slate-900">
                  {stage.step}. {stage.title} (<span className="font-data">{stage.targetTemp}</span>)
                </div>
                <div className="text-[11px] text-slate-600">{stage.vacuumEffect}</div>
                <p className="text-[11px] text-slate-700 leading-relaxed">{stage.summary}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="print-avoid-break border border-slate-300 rounded-lg p-4 space-y-2.5">
          <h3 className="text-sm font-bold text-slate-900 border-b border-slate-200 pb-2">
            4. فحص السماكة ومناطق الانبعاج (قيم استرشادية بالمليمتر)
          </h3>
          <table className="w-full text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-300 bg-slate-50">
                <th className="py-2 px-3 text-right font-semibold">المنطقة</th>
                <th className="py-2 px-3 text-right font-semibold">القديمة (mm)</th>
                <th className="py-2 px-3 text-right font-semibold">الحديثة (mm)</th>
                <th className="py-2 px-3 text-right font-semibold">مستوى التأثر</th>
              </tr>
            </thead>
            <tbody>
              {WALL_ZONES.map((z) => (
                <tr key={z.id} className="border-b border-slate-200">
                  <td className="py-1.5 px-3 font-medium">{z.name}</td>
                  <td className="py-1.5 px-3 font-data">{z.oldMm.toFixed(2)}</td>
                  <td className="py-1.5 px-3 font-data">{z.newMm.toFixed(2)}</td>
                  <td className="py-1.5 px-3">{z.riskLabel}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section className="print-avoid-break border border-slate-300 rounded-lg p-4 space-y-2.5">
          <h3 className="text-sm font-bold text-slate-900 border-b border-slate-200 pb-2">
            5. خطة المتابعة النهائية
          </h3>
          <div className="grid grid-cols-3 gap-3 text-[11px]">
            {FOLLOWUP_ITEMS.map((block) => (
              <div key={block.group} className="space-y-1.5">
                <div className="font-bold text-slate-900">{block.group}</div>
                <ul className="list-disc pr-4 space-y-1 text-slate-700 leading-relaxed">
                  {block.items.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      </div>

      {lightboxOpen && (
        <LightboxModal
          photos={[EVIDENCE_PHOTO]}
          currentIndex={0}
          onClose={() => setLightboxOpen(false)}
          onChangeIndex={() => {}}
        />
      )}
    </div>
  );
}
