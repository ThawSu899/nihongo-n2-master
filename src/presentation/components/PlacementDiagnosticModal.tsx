import React, { useState } from 'react';
import { Compass, CheckCircle2, ArrowRight } from 'lucide-react';
import { ModalShell } from './ui/ModalShell';
import { Button } from './ui/Button';
import { StatusBadge } from './ui/StatusBadge';
import { PaperCard } from './ui/PaperCard';

export interface PlacementQuestion {
  id: string;
  targetLevel: 'N5' | 'N4' | 'N3' | 'N2';
  prompt: string;
  choices: string[];
  correctAnswer: string;
  explanationMy: string;
}

export const PLACEMENT_DIAGNOSTIC_QUESTIONS: PlacementQuestion[] = [
  {
    id: 'pl_1',
    targetLevel: 'N5',
    prompt: 'わたし（　）がくせいです。',
    choices: ['は', 'を', 'に', 'で'],
    correctAnswer: 'は',
    explanationMy: 'Topic marker 「は」 ကို သုံးရပါမည်။',
  },
  {
    id: 'pl_2',
    targetLevel: 'N5',
    prompt: 'まいにち ７じ（　）おきます。',
    choices: ['に', 'で', 'を', 'へ'],
    correctAnswer: 'に',
    explanationMy: 'တိကျသော အချိန်နာရီနောက်တွင် 「に」 ထည့်ရပါမည်။',
  },
  {
    id: 'pl_3',
    targetLevel: 'N5',
    prompt: 'きのう ともだちに あい（　）。',
    choices: ['ました', 'ます', 'ません', 'ましょう'],
    correctAnswer: 'ました',
    explanationMy: 'きのう (မနေ့က) အတိတ်ကာလအတွက် 「ました」 သုံးပါသည်။',
  },
  {
    id: 'pl_4',
    targetLevel: 'N4',
    prompt: 'わすれない（　）メモを とっておきます。',
    choices: ['ように', 'ために', 'ながら', 'ばかり'],
    correctAnswer: 'ように',
    explanationMy: 'မမေ့စေရန် (negative/non-volitional target) တွင် 「〜ように」 သုံးပါသည်။',
  },
  {
    id: 'pl_5',
    targetLevel: 'N4',
    prompt: 'あした 雨が ふったら、ピクニックは（　）つもりです。',
    choices: ['やめる', 'やめ', 'やめた', 'やめよう'],
    correctAnswer: 'やめる',
    explanationMy: 'つもりです ရှေ့တွင် Dictionary form (やめる) လိုက်ရပါမည်။',
  },
  {
    id: 'pl_6',
    targetLevel: 'N4',
    prompt: 'にほんごが 少しずつ はなせる（　）なりました。',
    choices: ['ように', 'ことに', 'そうに', 'みたいに'],
    correctAnswer: 'ように',
    explanationMy: 'စွမ်းရည်တိုးတက်ပြောင်းလဲလာခြင်းကို 「〜ようになる」 ဖြင့် ဖော်ပြသည်။',
  },
  {
    id: 'pl_7',
    targetLevel: 'N3',
    prompt: 'せんせいの（　）、テストに ごうかくできました。',
    choices: ['おかげで', 'せいで', 'ばかりに', 'くせに'],
    correctAnswer: 'おかげで',
    explanationMy: 'ကောင်းသောရလဒ် ကျေးဇူးကြောင့် ဖြစ်လျှင် 「〜おかげで」 သုံးပါသည်။',
  },
  {
    id: 'pl_8',
    targetLevel: 'N3',
    prompt: 'かれは にほんに １０年も すんでいる（　）、漢字をよく知っている。',
    choices: ['だけあって', 'わりには', 'ものなら', 'どころか'],
    correctAnswer: 'だけあって',
    explanationMy: '「〜だけあって」 သည် အခြေအနေနှင့် ထိုက်တန်စွာ ဟု အဓိပ္ပာယ်ရသည်။',
  },
  {
    id: 'pl_9',
    targetLevel: 'N2',
    prompt: 'どんなに いそがしくても、けんこうを むしする（　）。',
    choices: ['わけにはいかない', 'ものがある', 'どころではない', 'にすぎない'],
    correctAnswer: 'わけにはいかない',
    explanationMy: 'ကျင့်ဝတ်/သဘာဝအရ မလုပ်သင့်/မဖြစ်နိုင်ကြောင်း 「〜わけにはいかない」 ဖြင့် ပြသည်။',
  },
  {
    id: 'pl_10',
    targetLevel: 'N2',
    prompt: 'けいけんがない（　）、よく がんばっていると思う。',
    choices: ['わりには', 'につれて', 'にしたら', 'こととて'],
    correctAnswer: 'わりには',
    explanationMy: 'အတွေ့အကြုံမရှိသည့်တိုင် မျှော်မှန်းသည်ထက် ပိုကြိုးစားကြောင်း 「〜わりには」 သုံးပါသည်။',
  },
];

export function scoreToPlacementRecommendation(score: number): {
  level: 'N5' | 'N4' | 'N3' | 'N2';
  lessonId: string;
  labelMy: string;
} {
  if (score >= 8) {
    return { level: 'N2', lessonId: 'n2.l01', labelMy: 'JLPT N2 Track (အဆင့်မြင့်) မှ စတင်သင့်ပါသည်' };
  }
  if (score >= 6) {
    return { level: 'N3', lessonId: 'n3.l01', labelMy: 'JLPT N3 Track (အလယ်အလတ်) မှ စတင်သင့်ပါသည်' };
  }
  if (score >= 4) {
    return { level: 'N4', lessonId: 'n4.l01', labelMy: 'JLPT N4 Track (အခြေခံ-၂) မှ စတင်သင့်ပါသည်' };
  }
  return { level: 'N5', lessonId: 'n5.l01', labelMy: 'JLPT N5 Track (အခြေခံ-၁) မှ စနစ်တကျ စတင်သင့်ပါသည်' };
}

interface PlacementDiagnosticModalProps {
  isOpen: boolean;
  onClose: () => void;
  onApplyRecommendation: (level: 'N5' | 'N4' | 'N3' | 'N2', lessonId: string) => void;
}

export const PlacementDiagnosticModal: React.FC<PlacementDiagnosticModalProps> = ({
  isOpen,
  onClose,
  onApplyRecommendation,
}) => {
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [finished, setFinished] = useState(false);

  const q = PLACEMENT_DIAGNOSTIC_QUESTIONS[idx];
  const score = PLACEMENT_DIAGNOSTIC_QUESTIONS.filter(
    (item) => answers[item.id] === item.correctAnswer
  ).length;
  const recommendation = scoreToPlacementRecommendation(score);

  const handleReset = () => {
    setIdx(0);
    setAnswers({});
    setFinished(false);
  };

  return (
    <ModalShell
      isOpen={isOpen}
      onClose={onClose}
      size="md"
      icon={<Compass className="w-4 h-4 text-primary" />}
      title="JLPT Level Placement Diagnostic (10 Questions)"
      subtitle="N5 မှ N2 အထိ သင့်တော်သော စတင်ရာ Track ကို မိနစ်ပိုင်းအတွင်း တိုင်းတာပေးမည်။"
      bodyClassName="space-y-4"
    >
      {!finished && q ? (
        <div className="space-y-4" data-testid="placement-quiz-body">
          <div className="flex items-center justify-between text-xs font-mono text-muted-foreground">
            <StatusBadge tone="indigo" size="xs">
              Target: {q.targetLevel}
            </StatusBadge>
            <span>Question {idx + 1} / {PLACEMENT_DIAGNOSTIC_QUESTIONS.length}</span>
          </div>

          <PaperCard variant="subtle" padding="md" className="space-y-2">
            <p className="text-base font-japanese font-bold text-foreground">{q.prompt}</p>
            {answers[q.id] && (
              <p className="text-xs font-myanmar text-muted-foreground leading-[1.68] py-0.5">
                {q.explanationMy}
              </p>
            )}
          </PaperCard>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {q.choices.map((choice) => {
              const selected = answers[q.id] === choice;
              return (
                <button
                  key={choice}
                  type="button"
                  onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: choice }))}
                  className={`p-3 rounded-xl border text-left text-sm font-japanese transition cursor-pointer ${
                    selected
                      ? 'bg-[var(--tone-indigo-bg)] border-[var(--tone-indigo-border)] text-[var(--tone-indigo-fg)] font-bold'
                      : 'bg-card border-border text-foreground hover:bg-muted'
                  }`}
                >
                  {choice}
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-border">
            <Button
              type="button"
              variant="secondary"
              size="xs"
              disabled={idx === 0}
              onClick={() => setIdx((p) => Math.max(0, p - 1))}
            >
              Prev
            </Button>
            {idx < PLACEMENT_DIAGNOSTIC_QUESTIONS.length - 1 ? (
              <Button
                type="button"
                variant="primary"
                size="sm"
                disabled={!answers[q.id]}
                onClick={() => setIdx((p) => p + 1)}
                rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
              >
                Next
              </Button>
            ) : (
              <Button
                type="button"
                data-testid="placement-finish-btn"
                variant="primary"
                size="sm"
                disabled={!answers[q.id]}
                onClick={() => setFinished(true)}
                leftIcon={<CheckCircle2 className="w-3.5 h-3.5" />}
              >
                See Recommendation
              </Button>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-4 text-center py-2" data-testid="placement-result-panel">
          <StatusBadge tone="emerald" size="md" className="font-mono font-bold">
            Score: {score} / {PLACEMENT_DIAGNOSTIC_QUESTIONS.length} · Recommended {recommendation.level}
          </StatusBadge>
          <p className="text-sm font-bold text-foreground font-myanmar leading-[1.68] py-0.5">
            {recommendation.labelMy}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
            <Button type="button" variant="secondary" size="sm" onClick={handleReset}>
              Retake
            </Button>
            <Button
              type="button"
              data-testid="placement-apply-btn"
              variant="primary"
              size="sm"
              onClick={() => {
                onApplyRecommendation(recommendation.level, recommendation.lessonId);
                onClose();
              }}
            >
              Start {recommendation.level} ({recommendation.lessonId.toUpperCase()})
            </Button>
          </div>
        </div>
      )}
    </ModalShell>
  );
};
