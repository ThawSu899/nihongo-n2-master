import React, { useState, useMemo, useEffect } from 'react';
import {
  Languages,
  Volume2,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Sparkles,
  ArrowRight,
  Award,
} from 'lucide-react';
import { PageContainer } from './ui/PageContainer';
import { PaperCard } from './ui/PaperCard';
import { SectionHeader } from './ui/SectionHeader';
import { StatusBadge } from './ui/StatusBadge';
import { Button } from './ui/Button';
import { SegmentedControl } from './ui/SegmentedControl';
import { ProgressBar } from './ui/ProgressBar';
import {
  loadDrillStats,
  recordDrillAttempt,
  DrillLifetimeStats,
} from '../../services/drill-stats';
import { addDrillItemToSrs } from '../../services/drill-srs-miner';
import { emitAudioWarning, formatTtsErrorMessage } from '../../services/audio-warning';

export type ConjugationDrillCategory = 'all' | 'conjugation' | 'keigo';
export type ConjugationQuizMode = 'choice' | 'typing';

export interface ConjugationKeigoItem {
  id: string;
  category: 'conjugation' | 'keigo';
  level: 'N5' | 'N4' | 'N3' | 'N2';
  baseForm: string;
  reading: string;
  meaningMy: string;
  targetLabel: string;
  answerKana: string;
  answerDisplay: string;
  choices: string[];
  exampleSentence: string;
  explanationMy: string;
}

export const CONJUGATION_KEIGO_BANK: ConjugationKeigoItem[] = [
  {
    id: 'conj_01',
    category: 'conjugation',
    level: 'N5',
    baseForm: '書く (かく)',
    reading: 'かいて',
    meaningMy: 'ရေးသည်',
    targetLabel: 'て-form (て形)',
    answerKana: 'かいて',
    answerDisplay: '書いて (かいて)',
    choices: ['書いて (かいて)', '書って (かって)', '書んで (かんで)', '書して (かして)'],
    exampleSentence: '名前をノートに書いてください。',
    explanationMy: 'Godan 動詞「〜く」သည် て-form ပြောင်းလျှင်「〜いて」(書いて) ဖြစ်ပါသည်။',
  },
  {
    id: 'conj_02',
    category: 'conjugation',
    level: 'N5',
    baseForm: '待つ (まつ)',
    reading: 'またない',
    meaningMy: 'စောင့်သည်',
    targetLabel: 'ない-form (Negative Plain)',
    answerKana: 'またない',
    answerDisplay: '待たない (またない)',
    choices: ['待たない (またない)', '待ない (まない)', '待てない (まてない)', '待とない (まとない)'],
    exampleSentence: 'バスが来なくても、ここで待たない。',
    explanationMy: 'Godan「つ」ကို「た」သို့ပြောင်းပြီး ない ပေါင်းရပါသည် (待たない)။',
  },
  {
    id: 'conj_03',
    category: 'conjugation',
    level: 'N4',
    baseForm: '食べる (たべる)',
    reading: 'たべられる',
    meaningMy: 'စားသည်',
    targetLabel: 'Potential (可能形 · စားနိုင်သည်)',
    answerKana: 'たべられる',
    answerDisplay: '食べられる (たべられる)',
    choices: ['食べられる (たべられる)', '食べれる (たべれる)', '食べさせる (たべさせる)', '食べよう (たべよう)'],
    exampleSentence: '辛い料理も問題なく食べられます。',
    explanationMy: 'Ichidan 動詞 (〜る) ၏ တရားဝင် JLPT Potential ပုံစံမှာ「〜られる」ဖြစ်ပါသည်။',
  },
  {
    id: 'conj_04',
    category: 'conjugation',
    level: 'N4',
    baseForm: '読む (よむ)',
    reading: 'よめる',
    meaningMy: 'ဖတ်သည်',
    targetLabel: 'Potential (可能形 · ဖတ်နိုင်သည်)',
    answerKana: 'よめる',
    answerDisplay: '読める (よめる)',
    choices: ['読める (よめる)', '読まれる (よまれる)', '読もう (よもう)', '読ませる (よませる)'],
    exampleSentence: '日本語の新聞が少し読めるようになりました。',
    explanationMy: 'Godan 動詞 u-row (む) ကို e-row (め) + る ပြောင်းလျှင် Potential「読める」ရပါသည်။',
  },
  {
    id: 'conj_05',
    category: 'conjugation',
    level: 'N4',
    baseForm: '叱る (しかる)',
    reading: 'しかられる',
    meaningMy: 'ဆူပူသည်',
    targetLabel: 'Passive (受身形 · အဆူခံရသည်)',
    answerKana: 'しかられる',
    answerDisplay: '叱られる (しかられる)',
    choices: ['叱られる (しかられる)', '叱れる (しかれる)', '叱らせる (しからせる)', '叱ろう (しかろう)'],
    exampleSentence: '遅刻して先生に叱られました。',
    explanationMy: 'Godan Passive မှာ a-row + れる ဖြစ်၍「叱られる」(အဆူခံရသည်) ဖြစ်ပါသည်။',
  },
  {
    id: 'conj_06',
    category: 'conjugation',
    level: 'N4',
    baseForm: 'する',
    reading: 'させる',
    meaningMy: 'ပြုလုပ်သည်',
    targetLabel: 'Causative (使役形 · လုပ်ခိုင်းသည်)',
    answerKana: 'させる',
    answerDisplay: 'させる',
    choices: ['させる', 'される', 'できる', 'しよう'],
    exampleSentence: '子どもに毎日日本語を勉強させる。',
    explanationMy: 'Irregular「する」၏ Causative (使役形) မှာ「させる」ဖြစ်ပြီး Passive မှာ「される」ဖြစ်ပါသည်။',
  },
  {
    id: 'conj_07',
    category: 'conjugation',
    level: 'N4',
    baseForm: '来る (くる)',
    reading: 'こよう',
    meaningMy: 'လာသည်',
    targetLabel: 'Volitional (意向形 · လာကြစို့)',
    answerKana: 'こよう',
    answerDisplay: '来よう (こよう)',
    choices: ['来よう (こよう)', '来ろう (きろう)', '来させる (こさせる)', '来ない (こない)'],
    exampleSentence: '来週またここに来ようと思います。',
    explanationMy: 'Irregular「来る」၏ Volitional မှာ「来よう (こよう)」ဖြစ်ပါသည်။',
  },
  {
    id: 'keigo_01',
    category: 'keigo',
    level: 'N4',
    baseForm: '行く / 来る / いる',
    reading: 'いらっしゃる',
    meaningMy: 'သွားသည် / လာသည် / ရှိသည် (သူတစ်ပါးကို ရိုသေ)',
    targetLabel: 'Sonkeigo (尊敬語 · ချီးမြှောက်သုံး)',
    answerKana: 'いらっしゃる',
    answerDisplay: 'いらっしゃる',
    choices: ['いらっしゃる', 'まいる', 'おる', 'いたす'],
    exampleSentence: '社長はもう会議室にいらっしゃいますか。',
    explanationMy: '「いらっしゃる」သည်「行く・来る・いる」တို့၏ Sonkeigo (တစ်ဖက်သားကို မြှင့်တင်သုံး) ဖြစ်ပါသည်။',
  },
  {
    id: 'keigo_02',
    category: 'keigo',
    level: 'N4',
    baseForm: '行く / 来る',
    reading: 'まいる',
    meaningMy: 'သွားသည် / လာသည် (မိမိကိုယ်ကို နှိမ့်ချ)',
    targetLabel: 'Kenjougo (謙譲語 · နှိမ့်ချသုံး)',
    answerKana: 'まいる',
    answerDisplay: '参る (まいる)',
    choices: ['参る (まいる)', 'いらっしゃる', 'おっしゃる', 'なさる'],
    exampleSentence: '明日、御社へ参ります。',
    explanationMy: '「参る (まいる)」သည် မိမိသွားခြင်း/လာခြင်းကို နှိမ့်ချပြောဆိုသော Kenjougo ဖြစ်ပါသည်။',
  },
  {
    id: 'keigo_03',
    category: 'keigo',
    level: 'N3',
    baseForm: '見る (みる)',
    reading: 'ごらんになる',
    meaningMy: 'ကြည့်ရှုသည် (သူတစ်ပါး)',
    targetLabel: 'Sonkeigo (尊敬語 · ချီးမြှောက်သုံး)',
    answerKana: 'ごらんになる',
    answerDisplay: 'ご覧になる (ごらんになる)',
    choices: ['ご覧になる (ごらんになる)', '拝見する (はいけんする)', '拝読する (はいどくする)', '伺う (うかがう)'],
    exampleSentence: 'こちらの資料をご覧になりましたか。',
    explanationMy: '「見る」၏ Sonkeigo မှာ「ご覧になる」ဖြစ်ပြီး မိမိကြည့်သည့်အခါ Kenjougo「拝見する」သုံးရပါသည်။',
  },
  {
    id: 'keigo_04',
    category: 'keigo',
    level: 'N3',
    baseForm: '言う (いう)',
    reading: 'おっしゃる',
    meaningMy: 'ပြောကြားသည် (သူတစ်ပါး)',
    targetLabel: 'Sonkeigo (尊敬語 · ချီးမြှောက်သုံး)',
    answerKana: 'おっしゃる',
    answerDisplay: 'おっしゃる',
    choices: ['おっしゃる', '申す (もうす)', '伺う (うかがう)', '存じる (ぞんじる)'],
    exampleSentence: '部長がおっしゃった通りに進めます。',
    explanationMy: '「おっしゃる」သည်「言う」၏ Sonkeigo ဖြစ်ပြီး မိမိပြောသည့်အခါ「申す / 申し上げる」သုံးရပါသည်။',
  },
  {
    id: 'keigo_05',
    category: 'keigo',
    level: 'N3',
    baseForm: '食べる / 飲む',
    reading: 'めしあがる',
    meaningMy: 'စားသုံးသည် / သောက်သုံးသည် (သူတစ်ပါး)',
    targetLabel: 'Sonkeigo (尊敬語 · ချီးမြှောက်သုံး)',
    answerKana: 'めしあがる',
    answerDisplay: '召し上がる (めしあがる)',
    choices: ['召し上がる (めしあがる)', 'いただく', '差し上げる (さしあげる)', 'くださる'],
    exampleSentence: 'どうぞ温かいお茶を召し上がってください。',
    explanationMy: 'တစ်ဖက်သား စားသောက်ခြင်းကို「召し上がる」(Sonkeigo)၊ မိမိစားသောက်ခြင်းကို「いただく」(Kenjougo) ဟု သုံးပါသည်။',
  },
  {
    id: 'keigo_06',
    category: 'keigo',
    level: 'N2',
    baseForm: '聞く / 訪問する',
    reading: 'うかがう',
    meaningMy: 'မေးမြန်းသည် / သွားရောက်လည်ပတ်သည် (မိမိ)',
    targetLabel: 'Kenjougo (謙譲語 · နှိမ့်ချသုံး)',
    answerKana: 'うかがう',
    answerDisplay: '伺う (うかがう)',
    choices: ['伺う (うかがう)', 'おっしゃる', 'なさる', 'ご覧になる'],
    exampleSentence: '一点だけお伺いしてもよろしいでしょうか。',
    explanationMy: '「伺う (うかがう)」သည်「聞く・訪ねる」တို့၏ Kenjougo (နှိမ့်ချသုံး) ဖြစ်ပါသည်။',
  },
  {
    id: 'keigo_07',
    category: 'keigo',
    level: 'N2',
    baseForm: '知っている',
    reading: 'ごぞんじ',
    meaningMy: 'သိရှိတော်မူသည် (သူတစ်ပါး)',
    targetLabel: 'Sonkeigo (尊敬語 · ချီးမြှောက်သုံး)',
    answerKana: 'ごぞんじ',
    answerDisplay: 'ご存じ (ごぞんじ)',
    choices: ['ご存じ (ごぞんじ)', '存じ上げる (ぞんじあげる)', '拝見する', 'おる'],
    exampleSentence: '明日の予定をご存じですか。',
    explanationMy: '「知っている」၏ Sonkeigo မှာ「ご存じだ / ご存じでいらっしゃる」ဖြစ်ပြီး မိမိသိလျှင်「存じております」သုံးပါသည်။',
  },
];

export interface ConjugationKeigoLabProps {
  onExit?: () => void;
  isViewActive?: boolean;
}

export const ConjugationKeigoLab: React.FC<ConjugationKeigoLabProps> = ({
  onExit,
  isViewActive = true,
}) => {
  const [category, setCategory] = useState<ConjugationDrillCategory>('all');
  const [quizMode, setQuizMode] = useState<ConjugationQuizMode>('choice');
  const [currentIdx, setCurrentIdx] = useState<number>(0);
  const [selectedChoice, setSelectedChoice] = useState<string | null>(null);
  const [typedInput, setTypedInput] = useState<string>('');
  const [evaluated, setEvaluated] = useState<boolean>(false);
  const [isCorrect, setIsCorrect] = useState<boolean>(false);
  const [correctCount, setCorrectCount] = useState<number>(0);
  const [answeredCount, setAnsweredCount] = useState<number>(0);
  const [finished, setFinished] = useState<boolean>(false);
  const [lifetimeStats, setLifetimeStats] = useState<DrillLifetimeStats>(() =>
    loadDrillStats('conjugation')
  );
  const [srsAddedIds, setSrsAddedIds] = useState<Set<string>>(() => new Set());

  const items = useMemo(() => {
    if (category === 'all') return CONJUGATION_KEIGO_BANK;
    return CONJUGATION_KEIGO_BANK.filter((item) => item.category === category);
  }, [category]);

  useEffect(() => {
    setCurrentIdx(0);
    setSelectedChoice(null);
    setTypedInput('');
    setEvaluated(false);
    setCorrectCount(0);
    setAnsweredCount(0);
    setFinished(false);
  }, [category, quizMode]);

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  useEffect(() => {
    if (!isViewActive && typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }, [isViewActive]);

  const currentItem = items[currentIdx];

  const handleSpeak = (text: string) => {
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

  const evaluateChoice = (choice: string) => {
    if (evaluated || !currentItem) return;
    const pass = choice === currentItem.answerDisplay;
    setSelectedChoice(choice);
    setIsCorrect(pass);
    setEvaluated(true);
    setAnsweredCount((c) => c + 1);
    if (pass) setCorrectCount((c) => c + 1);
    setLifetimeStats(recordDrillAttempt('conjugation', pass));
  };

  const evaluateTyping = (e: React.FormEvent) => {
    e.preventDefault();
    if (evaluated || !currentItem || !typedInput.trim()) return;
    const cleaned = typedInput.trim().replace(/\s+/g, '');
    const kanjiOnly = currentItem.answerDisplay.split(' ')[0];
    const pass =
      cleaned === currentItem.answerKana ||
      cleaned === kanjiOnly ||
      cleaned === currentItem.reading;
    setIsCorrect(pass);
    setEvaluated(true);
    setAnsweredCount((c) => c + 1);
    if (pass) setCorrectCount((c) => c + 1);
    setLifetimeStats(recordDrillAttempt('conjugation', pass));
  };

  const handleNext = () => {
    if (currentIdx < items.length - 1) {
      setCurrentIdx((i) => i + 1);
      setSelectedChoice(null);
      setTypedInput('');
      setEvaluated(false);
    } else {
      setFinished(true);
    }
  };

  const handleRestart = () => {
    setCurrentIdx(0);
    setSelectedChoice(null);
    setTypedInput('');
    setEvaluated(false);
    setCorrectCount(0);
    setAnsweredCount(0);
    setFinished(false);
  };

  if (finished) {
    const accuracy = answeredCount > 0 ? Math.round((correctCount / answeredCount) * 100) : 0;
    return (
      <PageContainer size="narrow" spacing="normal" data-testid="conjugation-keigo-lab">
        <PaperCard variant="elevated" radius="3xl" padding="lg" accent="emerald" className="text-center space-y-5">
          <div className="w-16 h-16 rounded-full bg-[var(--tone-emerald-bg)] border border-[var(--tone-emerald-border)] mx-auto flex items-center justify-center text-[var(--tone-emerald-fg)]">
            <Award className="w-8 h-8" />
          </div>
          <div className="space-y-1">
            <StatusBadge tone="emerald" size="xs" className="font-mono font-bold">
              DRILL COMPLETE
            </StatusBadge>
            <h2 className="text-2xl font-bold text-foreground">
              {correctCount} / {answeredCount} Correct ({accuracy}%)
            </h2>
            <p className="text-xs text-muted-foreground font-myanmar leading-[1.68] py-0.5">
              ကြိယာပြောင်းလဲပုံနှင့် Keigo ယဉ်ကျေးမှုအသုံးအနှုန်း လေ့ကျင့်ခန်း ပြီးမြောက်ပါပြီ။
            </p>
          </div>
          <div className="flex items-center justify-center gap-3">
            <Button variant="primary" size="sm" onClick={handleRestart} leftIcon={<RotateCcw className="w-3.5 h-3.5" />}>
              Practice Again
            </Button>
            {onExit && (
              <Button variant="secondary" size="sm" onClick={onExit}>
                Back to Tests
              </Button>
            )}
          </div>
        </PaperCard>
      </PageContainer>
    );
  }

  return (
    <div className="space-y-4" data-testid="conjugation-keigo-lab">
      <PaperCard radius="2xl" padding="md" className="space-y-4">
        <SectionHeader
          title="Verb Conjugation & Keigo Lab · 動詞活用・敬語"
          titleAs="h2"
          subtitle="て/ない/可能/受身/使役 verb forms and Sonkeigo / Kenjougo respectful Japanese drills (Unranked)."
          icon={<Languages className="w-5 h-5 text-[var(--tone-indigo-fg)]" />}
          actions={
            <div className="flex items-center gap-2 flex-wrap">
              <StatusBadge data-testid="drill-lifetime-stats" tone="neutral" size="xs" className="font-mono">
                Lifetime: {lifetimeStats.totalCorrect}/{lifetimeStats.totalAnswered} · Best Streak {lifetimeStats.bestStreak}
              </StatusBadge>
              {onExit && (
                <Button variant="secondary" size="xs" onClick={onExit}>
                  Close Lab
                </Button>
              )}
            </div>
          }
        />

        <div className="flex flex-wrap items-center justify-between gap-3">
          <SegmentedControl<ConjugationDrillCategory>
            ariaLabel="Conjugation and Keigo category"
            variant="primary"
            size="sm"
            value={category}
            onChange={setCategory}
            options={[
              { value: 'all', label: `All (${CONJUGATION_KEIGO_BANK.length})` },
              {
                value: 'conjugation',
                label: `Verb Conjugation (${CONJUGATION_KEIGO_BANK.filter((i) => i.category === 'conjugation').length})`,
              },
              {
                value: 'keigo',
                label: `Keigo 敬語 (${CONJUGATION_KEIGO_BANK.filter((i) => i.category === 'keigo').length})`,
              },
            ]}
          />

          <SegmentedControl<ConjugationQuizMode>
            ariaLabel="Drill quiz mode"
            variant="surface"
            size="sm"
            value={quizMode}
            onChange={setQuizMode}
            options={[
              { value: 'choice', label: 'Multiple Choice' },
              { value: 'typing', label: 'Kana Typing' },
            ]}
          />
        </div>

        <ProgressBar
          value={((currentIdx + 1) / Math.max(1, items.length)) * 100}
          tone="indigo"
          size="xs"
        />
      </PaperCard>

      {currentItem && (
        <PaperCard variant="elevated" radius="3xl" padding="lg" className="space-y-5">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-2">
              <StatusBadge tone={currentItem.category === 'keigo' ? 'amber' : 'indigo'} size="xs" className="font-mono uppercase">
                {currentItem.level} · {currentItem.category === 'keigo' ? 'Keigo 敬語' : 'Verb Form'}
              </StatusBadge>
              <span className="text-xs font-mono text-muted-foreground">
                {currentIdx + 1} / {items.length}
              </span>
            </div>

            <Button
              type="button"
              variant="secondary"
              size="xs"
              onClick={() => handleSpeak(currentItem.exampleSentence)}
              leftIcon={<Volume2 className="w-3.5 h-3.5" />}
            >
              Listen Example
            </Button>
          </div>

          <div className="text-center py-3 space-y-2">
            <span className="text-xs font-mono uppercase tracking-wider text-[var(--tone-indigo-fg)] font-semibold block">
              {currentItem.targetLabel}
            </span>
            <div className="text-3xl sm:text-4xl font-bold font-japanese text-foreground">
              {currentItem.baseForm}
            </div>
            <p className="text-xs sm:text-sm text-muted-foreground font-myanmar leading-[1.68] py-0.5">
              အဓိပ္ပာယ်: {currentItem.meaningMy}
            </p>
          </div>

          {quizMode === 'choice' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {currentItem.choices.map((choice) => {
                const isAnswer = choice === currentItem.answerDisplay;
                const isSelected = selectedChoice === choice;
                let btnClass =
                  'bg-card border-border text-foreground hover:bg-muted/70 border-b-2 active:translate-y-[1px]';
                if (evaluated) {
                  if (isAnswer) {
                    btnClass =
                      'bg-[var(--tone-emerald-bg)] border-[var(--tone-emerald-border)] text-[var(--tone-emerald-fg)] font-semibold';
                  } else if (isSelected) {
                    btnClass =
                      'bg-[var(--tone-rose-bg)] border-[var(--tone-rose-border)] text-[var(--tone-rose-fg)]';
                  } else {
                    btnClass = 'bg-card border-border text-muted-foreground opacity-60';
                  }
                }

                return (
                  <button
                    key={choice}
                    type="button"
                    disabled={evaluated}
                    onClick={() => evaluateChoice(choice)}
                    className={`p-3.5 rounded-2xl border text-sm font-japanese text-left transition cursor-pointer flex items-center justify-between gap-2 ${btnClass}`}
                  >
                    <span>{choice}</span>
                    {evaluated && isAnswer && <CheckCircle2 className="w-4 h-4 shrink-0" />}
                    {evaluated && !isAnswer && isSelected && <XCircle className="w-4 h-4 shrink-0" />}
                  </button>
                );
              })}
            </div>
          ) : (
            <form onSubmit={evaluateTyping} className="max-w-md mx-auto flex items-center gap-2">
              <input
                type="text"
                aria-label="Type hiragana or kanji form"
                disabled={evaluated}
                value={typedInput}
                onChange={(e) => setTypedInput(e.target.value)}
                placeholder="Type hiragana or kanji form..."
                className="flex-1 px-3.5 py-2.5 rounded-xl bg-[var(--surface-subtle)] border border-border text-sm font-japanese text-foreground focus:outline-none focus:border-primary"
              />
              <Button type="submit" variant="primary" size="sm" disabled={evaluated || !typedInput.trim()}>
                Check
              </Button>
            </form>
          )}

          {evaluated && (
            <div
              className={`p-4 rounded-2xl border space-y-2 ${
                isCorrect
                  ? 'bg-[var(--tone-emerald-bg)] border-[var(--tone-emerald-border)]'
                  : 'bg-[var(--tone-amber-bg)] border-[var(--tone-amber-border)]'
              }`}
            >
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="text-xs font-bold flex items-center gap-1.5 text-foreground">
                  <Sparkles className="w-4 h-4 text-[var(--tone-indigo-fg)]" />
                  <span>Answer: {currentItem.answerDisplay}</span>
                </span>
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    data-testid="drill-add-srs-btn"
                    variant={srsAddedIds.has(currentItem.id) ? 'tint-emerald' : 'secondary'}
                    size="xs"
                    disabled={srsAddedIds.has(currentItem.id)}
                    onClick={async () => {
                      const ok = await addDrillItemToSrs({
                        idSuffix: `conj_${currentItem.id}`,
                        lessonId: `${currentItem.level.toLowerCase()}.drill`,
                        itemType: 'grammar',
                        prompt: `${currentItem.baseForm} (${currentItem.targetLabel})`,
                        reading: currentItem.answerKana,
                        meaning: currentItem.answerDisplay,
                        meaningMyanmar: currentItem.meaningMy,
                        exampleSentence: currentItem.exampleSentence,
                      });
                      if (ok) {
                        setSrsAddedIds((prev) => new Set(prev).add(currentItem.id));
                      }
                    }}
                  >
                    {srsAddedIds.has(currentItem.id) ? 'Added to SRS' : '+ Add to SRS'}
                  </Button>
                  <Button
                    type="button"
                    variant="primary"
                    size="xs"
                    onClick={handleNext}
                    rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
                  >
                    {currentIdx < items.length - 1 ? 'Next Drill' : 'Finish'}
                  </Button>
                </div>
              </div>
              <p className="text-xs text-foreground font-japanese">
                例文: {currentItem.exampleSentence}
              </p>
              <p className="text-xs text-muted-foreground font-myanmar leading-[1.68] py-0.5">
                {currentItem.explanationMy}
              </p>
            </div>
          )}
        </PaperCard>
      )}
    </div>
  );
};
