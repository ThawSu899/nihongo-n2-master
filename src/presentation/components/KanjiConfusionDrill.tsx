import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Eye,
  Headphones,
  RotateCcw,
  Sparkles,
  Volume2,
  XCircle,
} from 'lucide-react';
import { Button } from './ui/Button';
import { PaperCard } from './ui/PaperCard';
import { SectionHeader } from './ui/SectionHeader';
import { StatusBadge } from './ui/StatusBadge';
import { NotebookLmBridgeModal } from './NotebookLmBridgeModal';
import { NOTEBOOKLM_OCR_GUARDRAIL_MY } from '../../services/notebooklm-bridge';
import { emitAudioWarning, formatTtsErrorMessage } from '../../services/audio-warning';

export interface KanjiConfusionSide {
  char: string;
  onyomi: string;
  kunyomi: string;
  meaningEn: string;
  meaningMy: string;
  exampleWord: string;
  exampleReading: string;
  visualClueMy: string;
}

export interface KanjiConfusionPair {
  id: string;
  level: 'N5-N4' | 'N3' | 'N2';
  pairTitle: string;
  left: KanjiConfusionSide;
  right: KanjiConfusionSide;
}

export const KANJI_CONFUSION_PAIRS: readonly KanjiConfusionPair[] = [
  {
    id: 'wait-hold',
    level: 'N5-N4',
    pairTitle: '待 vs 持',
    left: {
      char: '待',
      onyomi: 'タイ',
      kunyomi: 'ま.つ',
      meaningEn: 'wait',
      meaningMy: 'စောင့်သည်',
      exampleWord: '待つ',
      exampleReading: 'まつ',
      visualClueMy: 'ဘယ်ဘက် 彳 (လမ်းလျှောက်/သွား) = လမ်းမှာ ရပ်စောင့်',
    },
    right: {
      char: '持',
      onyomi: 'ジ',
      kunyomi: 'も.つ',
      meaningEn: 'hold / carry',
      meaningMy: 'ကိုင်သည် / သယ်ဆောင်သည်',
      exampleWord: '持つ',
      exampleReading: 'もつ',
      visualClueMy: 'ဘယ်ဘက် 扌 (လက်) = လက်နဲ့ ကိုင်ထား',
    },
  },
  {
    id: 'rest-body',
    level: 'N5-N4',
    pairTitle: '休 vs 体',
    left: {
      char: '休',
      onyomi: 'キュウ',
      kunyomi: 'やす.む',
      meaningEn: 'rest',
      meaningMy: 'အနားယူသည်',
      exampleWord: '休み',
      exampleReading: 'やすみ',
      visualClueMy: '亻 (လူ) + 木 (သစ်ပင်) = သစ်ပင်ရိပ်မှာ အနားယူ',
    },
    right: {
      char: '体',
      onyomi: 'タイ',
      kunyomi: 'からだ',
      meaningEn: 'body',
      meaningMy: 'ခန္ဓာကိုယ်',
      exampleWord: '体温',
      exampleReading: 'たいおん',
      visualClueMy: '亻 (လူ) + 本 (အခြေခံ/အောက်ခြေ) = လူ့ခန္ဓာကိုယ်',
    },
  },
  {
    id: 'notyet-end',
    level: 'N5-N4',
    pairTitle: '未 vs 末',
    left: {
      char: '未',
      onyomi: 'ミ',
      kunyomi: 'いま.だ',
      meaningEn: 'not yet',
      meaningMy: 'မ...သေး',
      exampleWord: '未来',
      exampleReading: 'みらい',
      visualClueMy: 'အပေါ်မျဉ်း တိုသည် = မကြီးပြင်းသေး/မဖြစ်သေး (future)',
    },
    right: {
      char: '末',
      onyomi: 'マツ',
      kunyomi: 'すえ',
      meaningEn: 'end / tip',
      meaningMy: 'အဆုံး / အဖျား',
      exampleWord: '月末',
      exampleReading: 'げつまつ',
      visualClueMy: 'အပေါ်မျဉ်း ရှည်သည် = ထိပ်ဖျား/အဆုံးသတ်',
    },
  },
  {
    id: 'lend-borrow',
    level: 'N5-N4',
    pairTitle: '貸 vs 借',
    left: {
      char: '貸',
      onyomi: 'タイ',
      kunyomi: 'か.す',
      meaningEn: 'lend',
      meaningMy: 'ငှားပေးသည်',
      exampleWord: '貸す',
      exampleReading: 'かす',
      visualClueMy: 'အပေါ် 代 (အစားထိုး/ငွေ) + အောက် 貝 = ပိုက်ဆံ/ပစ္စည်း ငှားပေး',
    },
    right: {
      char: '借',
      onyomi: 'シャク',
      kunyomi: 'か.りる',
      meaningEn: 'borrow',
      meaningMy: 'ချေးယူသည် / ငှားယူသည်',
      exampleWord: '借りる',
      exampleReading: 'かりる',
      visualClueMy: 'ဘယ်ဘက် 亻 (လူ) + 昔 = လူဆီက ပြန်ငှားယူ',
    },
  },
  {
    id: 'listen-job',
    level: 'N3',
    pairTitle: '聴 vs 職',
    left: {
      char: '聴',
      onyomi: 'チョウ',
      kunyomi: 'き.く',
      meaningEn: 'listen carefully',
      meaningMy: 'အာရုံစိုက်နားထောင်သည်',
      exampleWord: '聴解',
      exampleReading: 'ちょうかい',
      visualClueMy: '耳 (နား) + 心 (နှလုံးသား) = စိတ်ပါလက်ပါ နားထောင်',
    },
    right: {
      char: '職',
      onyomi: 'ショク',
      kunyomi: '—',
      meaningEn: 'employment / job',
      meaningMy: 'အလုပ်အကိုင် / ရာထူး',
      exampleWord: '職場',
      exampleReading: 'しょくば',
      visualClueMy: '耳 + 音 + 戈 = အလုပ်ခွင်တာဝန်/အသက်မွေးမှု',
    },
  },
  {
    id: 'install-explain',
    level: 'N3',
    pairTitle: '設 vs 説',
    left: {
      char: '設',
      onyomi: 'セツ',
      kunyomi: 'もう.ける',
      meaningEn: 'establish / set up',
      meaningMy: 'တည်ထောင်သည် / တပ်ဆင်သည်',
      exampleWord: '設定',
      exampleReading: 'せってい',
      visualClueMy: '言 + 殳 (လက်/ကိရိယာ) = စနစ်တည်ဆောက်/တပ်ဆင်',
    },
    right: {
      char: '説',
      onyomi: 'セツ',
      kunyomi: 'と.く',
      meaningEn: 'explain / theory',
      meaningMy: 'ရှင်းပြသည် / သီအိုရီ',
      exampleWord: '説明',
      exampleReading: 'せつめい',
      visualClueMy: '言 + 兌 (ပြောဆို) = စကားဖြင့် ရှင်းလင်းပြောပြ',
    },
  },
  {
    id: 'lesson-fruit',
    level: 'N3',
    pairTitle: '課 vs 果',
    left: {
      char: '課',
      onyomi: 'カ',
      kunyomi: '—',
      meaningEn: 'lesson / section',
      meaningMy: 'သင်ခန်းစာ / ဌာနခွဲ',
      exampleWord: '課題',
      exampleReading: 'かだい',
      visualClueMy: '言 (စကား) ပါသည် = စကားဖြင့် ပေးအပ်သော သင်ခန်းစာ/တာဝန်',
    },
    right: {
      char: '果',
      onyomi: 'カ',
      kunyomi: 'は.たす',
      meaningEn: 'fruit / result',
      meaningMy: 'အသီး / ရလဒ်',
      exampleWord: '結果',
      exampleReading: 'けっか',
      visualClueMy: 'သစ်ပင် (木) အပေါ် အသီး (田) ပုံစံ = အသီး/အကျိုးရလဒ်',
    },
  },
  {
    id: 'confer-receive',
    level: 'N3',
    pairTitle: '授 vs 受',
    left: {
      char: '授',
      onyomi: 'ジュ',
      kunyomi: 'さず.ける',
      meaningEn: 'give instruction / grant',
      meaningMy: 'သင်ကြားပေးသည် / ပေးအပ်သည်',
      exampleWord: '授業',
      exampleReading: 'じゅぎょう',
      visualClueMy: 'ဘယ်ဘက် 扌 (လက်) ထပ်ပါ = လက်ဖြင့် ပေးအပ်/သင်ပေး',
    },
    right: {
      char: '受',
      onyomi: 'ジュ',
      kunyomi: 'う.ける',
      meaningEn: 'receive / take exam',
      meaningMy: 'လက်ခံရယူသည် / စာမေးပွဲဖြေသည်',
      exampleWord: '受験',
      exampleReading: 'じゅけん',
      visualClueMy: '扌 မပါ = ကိုယ်တိုင် လက်ခံယူသည်',
    },
  },
  {
    id: 'protect-supplement',
    level: 'N2',
    pairTitle: '保 vs 補',
    left: {
      char: '保',
      onyomi: 'ホ',
      kunyomi: 'たも.つ',
      meaningEn: 'preserve / maintain',
      meaningMy: 'ထိန်းသိမ်းသည် / အာမခံသည်',
      exampleWord: '保証',
      exampleReading: 'ほしょう',
      visualClueMy: 'ဘယ်ဘက် 亻 (လူ) = လူကို ကာကွယ်ထိန်းသိမ်း',
    },
    right: {
      char: '補',
      onyomi: 'ホ',
      kunyomi: 'おぎな.う',
      meaningEn: 'compensate / supplement',
      meaningMy: 'ဖြည့်စွက်သည် / လျော်ကြေးပေးသည်',
      exampleWord: '補償',
      exampleReading: 'ほしょう',
      visualClueMy: 'ဘယ်ဘက် 衤 (အဝတ်) = အပေါက်ကို အဝတ်ဖာသလို ဖြည့်စွက်',
    },
  },
  {
    id: 'decrease-destroy',
    level: 'N2',
    pairTitle: '減 vs 滅',
    left: {
      char: '減',
      onyomi: 'ゲン',
      kunyomi: 'へ.る',
      meaningEn: 'decrease / reduce',
      meaningMy: 'လျော့နည်းသည် / လျှော့ချသည်',
      exampleWord: '減少',
      exampleReading: 'げんしょう',
      visualClueMy: 'ညာဘက် 咸 (口 ပါ) = ပမာဏ အနည်းငယ် လျော့',
    },
    right: {
      char: '滅',
      onyomi: 'メツ',
      kunyomi: 'ほろ.びる',
      meaningEn: 'destroy / extinguish',
      meaningMy: 'ပျက်စီးကွယ်ပျောက်သည် / ငြိမ်းသတ်သည်',
      exampleWord: '消滅',
      exampleReading: 'しょうめつ',
      visualClueMy: 'ညာဘက် 火 (မီး) ပါ = မီးငြိမ်းသလို လုံးဝ ပျက်သုဉ်း',
    },
  },
  {
    id: 'deliberate-meaning',
    level: 'N2',
    pairTitle: '議 vs 義',
    left: {
      char: '議',
      onyomi: 'ギ',
      kunyomi: '—',
      meaningEn: 'deliberation / meeting',
      meaningMy: 'ဆွေးနွေးတိုင်ပင်မှု / အစည်းအဝေး',
      exampleWord: '会議',
      exampleReading: 'かいぎ',
      visualClueMy: 'ဘယ်ဘက် 言 (စကား) ပါ = စကားဖြင့် ဆွေးနွေး',
    },
    right: {
      char: '義',
      onyomi: 'ギ',
      kunyomi: '—',
      meaningEn: 'meaning / righteousness',
      meaningMy: 'အဓိပ္ပာယ် / တရားမျှတမှု / တာဝန်',
      exampleWord: '義務',
      exampleReading: 'ぎむ',
      visualClueMy: '言 မပါ = အနှစ်သာရ အဓိပ္ပာယ် / ကျင့်ဝတ်တာဝန်',
    },
  },
  {
    id: 'complex-return',
    level: 'N2',
    pairTitle: '複 vs 復',
    left: {
      char: '複',
      onyomi: 'フク',
      kunyomi: '—',
      meaningEn: 'multiple / duplicate',
      meaningMy: 'များပြား/ရှုပ်ထွေး / မိတ္တူ',
      exampleWord: '複雑',
      exampleReading: 'ふくざつ',
      visualClueMy: 'ဘယ်ဘက် 衤 (အဝတ်အထပ်ထပ်) = ထပ်ဆင့်/ရှုပ်ထွေး',
    },
    right: {
      char: '復',
      onyomi: 'フク',
      kunyomi: '—',
      meaningEn: 'restore / review',
      meaningMy: 'ပြန်လည်ပြုပြင် / ပြန်လေ့လာ',
      exampleWord: '復習',
      exampleReading: 'ふくしゅう',
      visualClueMy: 'ဘယ်ဘက် 彳 (ခြေလှမ်း) = ပြန်သွား/ပြန်လေ့ကျင့်',
    },
  },
  {
    id: 'inspect-danger',
    level: 'N2',
    pairTitle: '検 vs 険',
    left: {
      char: '検',
      onyomi: 'ケン',
      kunyomi: '—',
      meaningEn: 'inspect / examine',
      meaningMy: 'စစ်ဆေးသည်',
      exampleWord: '検査',
      exampleReading: 'けんさ',
      visualClueMy: 'ဘယ်ဘက် 木 (သစ်သား/စာရင်း) = စစ်ဆေးကြည့်ရှု',
    },
    right: {
      char: '険',
      onyomi: 'ケン',
      kunyomi: 'けわ.しい',
      meaningEn: 'steep / dangerous',
      meaningMy: 'အန္တရာယ်များ / မတ်စောက်',
      exampleWord: '危険',
      exampleReading: 'きけん',
      visualClueMy: 'ဘယ်ဘက် 阝 (တောင်ကမ်းပါး) = မတ်စောက်အန္တရာယ်',
    },
  },
  {
    id: 'feature-subtle',
    level: 'N2',
    pairTitle: '徴 vs 微',
    left: {
      char: '徴',
      onyomi: 'チョウ',
      kunyomi: '—',
      meaningEn: 'characteristic / collect',
      meaningMy: 'ထူးခြားချက် / ကောက်ခံသည်',
      exampleWord: '特徴',
      exampleReading: 'とくちょう',
      visualClueMy: 'အလယ် 山 + 王 (ကြီးထင်ရှား) = ထင်ရှားသော လက္ခဏာ',
    },
    right: {
      char: '微',
      onyomi: 'ビ',
      kunyomi: '—',
      meaningEn: 'subtle / tiny',
      meaningMy: 'သိမ်မွေ့ / အနည်းငယ်မျှ',
      exampleWord: '微妙',
      exampleReading: 'びみょう',
      visualClueMy: 'အလယ် 山 + 兀 (သေးငယ်မှု) = မသိမသာ သိမ်မွေ့',
    },
  },
];

export function buildKanjiConfusionMarkdown(pairs: readonly KanjiConfusionPair[]): string {
  const lines: string[] = [
    '# JLPT Look-Alike Kanji Confusion Pairs Clinic',
    `- **Total Pairs:** ${pairs.length}`,
    '',
    `> ⚠️ ${NOTEBOOKLM_OCR_GUARDRAIL_MY}`,
    '',
  ];
  for (const p of pairs) {
    lines.push(`## [${p.level}] ${p.pairTitle}`);
    lines.push(
      `- **${p.left.char}** (${p.left.onyomi} / ${p.left.kunyomi}) — EN: ${p.left.meaningEn} | MY: ${p.left.meaningMy} | Example: ${p.left.exampleWord} (${p.left.exampleReading}) | Clue: ${p.left.visualClueMy}`
    );
    lines.push(
      `- **${p.right.char}** (${p.right.onyomi} / ${p.right.kunyomi}) — EN: ${p.right.meaningEn} | MY: ${p.right.meaningMy} | Example: ${p.right.exampleWord} (${p.right.exampleReading}) | Clue: ${p.right.visualClueMy}`
    );
    lines.push('');
  }
  return lines.join('\n').trim() + '\n';
}

export interface KanjiConfusionDrillProps {
  onExit?: () => void;
}

export const KanjiConfusionDrill: React.FC<KanjiConfusionDrillProps> = ({ onExit }) => {
  const [levelFilter, setLevelFilter] = useState<'ALL' | 'N5-N4' | 'N3' | 'N2'>('ALL');
  const [mode, setMode] = useState<'study' | 'quiz'>('study');
  const [quizIdx, setQuizIdx] = useState<number>(0);
  const [askRightSide, setAskRightSide] = useState<boolean>(false);
  const [pickedChar, setPickedChar] = useState<string | null>(null);
  const [correctCount, setCorrectCount] = useState<number>(0);
  const [answeredCount, setAnsweredCount] = useState<number>(0);
  const [isNotebookLmOpen, setIsNotebookLmOpen] = useState<boolean>(false);

  const filteredPairs = useMemo(
    () =>
      levelFilter === 'ALL'
        ? KANJI_CONFUSION_PAIRS
        : KANJI_CONFUSION_PAIRS.filter((p) => p.level === levelFilter),
    [levelFilter]
  );

  const activePair = filteredPairs[quizIdx % Math.max(1, filteredPairs.length)] || KANJI_CONFUSION_PAIRS[0];
  const targetSide = askRightSide ? activePair.right : activePair.left;

  const speakWord = (text: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      emitAudioWarning(formatTtsErrorMessage('unsupported'));
      return;
    }
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'ja-JP';
    u.rate = 0.9;
    u.onerror = (e) => {
      if (e.error !== 'canceled' && e.error !== 'interrupted') {
        emitAudioWarning(formatTtsErrorMessage(e.error));
      }
    };
    window.speechSynthesis.speak(u);
  };

  const handlePick = (char: string) => {
    if (pickedChar !== null) return;
    setPickedChar(char);
    setAnsweredCount((c) => c + 1);
    if (char === targetSide.char) {
      setCorrectCount((c) => c + 1);
    }
  };

  const handleNextQuiz = () => {
    setPickedChar(null);
    setQuizIdx((i) => (i + 1) % Math.max(1, filteredPairs.length));
    setAskRightSide((prev) => !prev);
  };

  const handleResetQuiz = () => {
    setQuizIdx(0);
    setPickedChar(null);
    setCorrectCount(0);
    setAnsweredCount(0);
    setAskRightSide(false);
  };

  return (
    <div data-testid="kanji-confusion-drill" className="space-y-4">
      <PaperCard variant="default" radius="2xl" padding="md" className="space-y-4">
        <SectionHeader
          title="Kanji Confusion Pairs (似ている漢字)"
          titleAs="h2"
          subtitle="ပုံစံတူ ခန်းဂျီးအတွဲများကို Radical အရိပ်အမြွက်၊ အသံထွက်နှင့် မြန်မာအနက်ဖြင့် ခွဲခြားလေ့ကျင့်ပါ။"
          icon={<Eye className="w-5 h-5 text-[var(--tone-indigo-fg)]" />}
          actions={
            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                variant="tint-indigo"
                size="xs"
                data-testid="kanji-confusion-notebooklm-btn"
                onClick={() => setIsNotebookLmOpen(true)}
                leftIcon={<Headphones className="w-3.5 h-3.5" />}
              >
                NotebookLM
              </Button>
              {onExit && (
                <Button type="button" variant="secondary" size="xs" onClick={onExit}>
                  Back
                </Button>
              )}
            </div>
          }
        />

        {/* Level Filter & Mode Switch */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {(['ALL', 'N5-N4', 'N3', 'N2'] as const).map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => {
                  setLevelFilter(lvl);
                  setQuizIdx(0);
                  setPickedChar(null);
                }}
                className={`px-2.5 py-1 rounded-lg text-xs font-mono border cursor-pointer transition ${
                  levelFilter === lvl
                    ? 'bg-primary text-primary-foreground border-primary'
                    : 'bg-[var(--surface-subtle)] text-foreground border-border hover:bg-muted'
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            <Button
              type="button"
              variant={mode === 'study' ? 'primary' : 'secondary'}
              size="xs"
              data-testid="kanji-confusion-study-mode-btn"
              onClick={() => setMode('study')}
            >
              Study Cards
            </Button>
            <Button
              type="button"
              variant={mode === 'quiz' ? 'primary' : 'secondary'}
              size="xs"
              data-testid="kanji-confusion-quiz-mode-btn"
              onClick={() => setMode('quiz')}
              leftIcon={<Sparkles className="w-3 h-3" />}
            >
              Quick Quiz
            </Button>
          </div>
        </div>
      </PaperCard>

      {mode === 'study' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {filteredPairs.map((pair) => (
            <PaperCard
              key={pair.id}
              variant="default"
              radius="2xl"
              padding="sm"
              className="space-y-3"
            >
              <div className="flex items-center justify-between gap-2 border-b border-border/70 pb-2">
                <span className="font-japanese font-bold text-sm text-foreground">
                  {pair.pairTitle}
                </span>
                <StatusBadge tone="indigo" size="xs" className="font-mono">
                  {pair.level}
                </StatusBadge>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                {[pair.left, pair.right].map((side) => (
                  <div
                    key={side.char}
                    className="rounded-xl border border-border bg-[var(--surface-subtle)] p-2.5 space-y-1 min-w-0"
                  >
                    <div className="flex items-start justify-between gap-1">
                      <span className="text-3xl font-japanese font-bold text-foreground leading-none">
                        {side.char}
                      </span>
                      <button
                        type="button"
                        aria-label={`Play pronunciation for ${side.exampleWord}`}
                        onClick={() => speakWord(side.exampleReading)}
                        className="p-1 rounded-lg bg-card border border-border text-muted-foreground hover:text-foreground cursor-pointer shrink-0"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="text-[11px] font-mono text-[var(--tone-indigo-fg)] break-words">
                      {side.onyomi} / {side.kunyomi}
                    </div>
                    <div className="text-xs font-semibold text-foreground">{side.meaningEn}</div>
                    <div className="text-[11px] font-myanmar leading-[1.68] py-0.5 text-foreground break-words">
                      {side.meaningMy}
                    </div>
                    <div className="text-[11px] font-japanese text-muted-foreground break-words">
                      例: {side.exampleWord} ({side.exampleReading})
                    </div>
                    <div className="text-[10px] font-myanmar leading-[1.68] py-0.5 text-muted-foreground break-words">
                      {side.visualClueMy}
                    </div>
                  </div>
                ))}
              </div>
            </PaperCard>
          ))}
        </div>
      ) : (
        <PaperCard variant="default" radius="2xl" padding="md" className="space-y-4 max-w-xl mx-auto">
          <div className="flex items-center justify-between gap-2 text-xs font-mono">
            <StatusBadge tone="indigo" size="xs">
              {activePair.level} • {quizIdx + 1} / {filteredPairs.length}
            </StatusBadge>
            <div className="flex items-center gap-2">
              <span className="text-muted-foreground">
                Score: <strong className="text-foreground">{correctCount}/{answeredCount}</strong>
              </span>
              <button
                type="button"
                onClick={handleResetQuiz}
                aria-label="Reset quiz score"
                className="p-1 rounded-lg border border-border bg-[var(--surface-subtle)] hover:bg-muted cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="text-center space-y-1.5 py-2">
            <div className="text-xs text-muted-foreground font-myanmar leading-[1.68] py-0.5">
              အောက်ပါ အနက်နှင့် ကိုက်ညီသော ခန်းဂျီးကို ရွေးပါ
            </div>
            <div className="text-lg font-bold text-foreground font-myanmar leading-[1.68] py-0.5">
              {targetSide.meaningMy}
            </div>
            <div className="text-sm text-muted-foreground">
              {targetSide.meaningEn} · <span className="font-mono">{targetSide.exampleReading}</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {[activePair.left, activePair.right].map((opt) => {
              const isPicked = pickedChar === opt.char;
              const isTarget = opt.char === targetSide.char;
              let cls = 'bg-card border-border text-foreground hover:bg-[var(--surface-subtle)]';
              if (pickedChar !== null && isTarget) {
                cls = 'bg-[var(--tone-emerald-bg)] border-[var(--tone-emerald-border)] text-[var(--tone-emerald-fg)]';
              } else if (isPicked && !isTarget) {
                cls = 'bg-[var(--tone-rose-bg)] border-[var(--tone-rose-border)] text-[var(--tone-rose-fg)]';
              }
              return (
                <button
                  key={opt.char}
                  type="button"
                  data-testid={`kanji-confusion-choice-${opt.char}`}
                  disabled={pickedChar !== null}
                  onClick={() => handlePick(opt.char)}
                  className={`py-6 rounded-2xl border-2 text-5xl font-japanese font-bold transition cursor-pointer disabled:cursor-default ${cls}`}
                >
                  {opt.char}
                </button>
              );
            })}
          </div>

          {pickedChar !== null && (
            <div className="rounded-xl border border-border bg-[var(--surface-subtle)] p-3 space-y-2">
              <div className="flex items-center gap-2 text-xs font-semibold font-myanmar leading-[1.68] py-0.5">
                {pickedChar === targetSide.char ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-[var(--tone-emerald-fg)] shrink-0" />
                    <span className="text-[var(--tone-emerald-fg)]">မှန်ကန်ပါသည်!</span>
                  </>
                ) : (
                  <>
                    <XCircle className="w-4 h-4 text-[var(--tone-rose-fg)] shrink-0" />
                    <span className="text-[var(--tone-rose-fg)]">
                      အဖြေမှန်: {targetSide.char} ({targetSide.exampleWord})
                    </span>
                  </>
                )}
              </div>
              <p className="text-[11px] font-myanmar leading-[1.68] py-0.5 text-foreground">
                {targetSide.visualClueMy}
              </p>
              <Button type="button" variant="primary" size="sm" fullWidth onClick={handleNextQuiz}>
                Next Pair →
              </Button>
            </div>
          )}
        </PaperCard>
      )}

      <NotebookLmBridgeModal
        isOpen={isNotebookLmOpen}
        onClose={() => setIsNotebookLmOpen(false)}
        customSource={{
          title: `Kanji Confusion Pairs (${filteredPairs.length} pairs)`,
          level: levelFilter === 'ALL' ? 'N2' : levelFilter === 'N5-N4' ? 'N4' : levelFilter,
          filename: 'kanji-confusion-pairs.md',
          markdown: buildKanjiConfusionMarkdown(filteredPairs),
          defaultMode: 'kanji',
        }}
      />
    </div>
  );
};
