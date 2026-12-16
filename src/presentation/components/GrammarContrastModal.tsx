import React from 'react';
import { GitCompare } from 'lucide-react';
import { ModalShell } from './ui/ModalShell';
import { Button } from './ui/Button';
import { StatusBadge } from './ui/StatusBadge';
import { PaperCard } from './ui/PaperCard';

export interface GrammarContrastPair {
  id: string;
  level: 'N4' | 'N3' | 'N2';
  leftPattern: string;
  leftNuanceEn: string;
  leftNuanceMy: string;
  leftExampleJa: string;
  rightPattern: string;
  rightNuanceEn: string;
  rightNuanceMy: string;
  rightExampleJa: string;
}

export const GRAMMAR_CONTRAST_PAIRS: GrammarContrastPair[] = [
  {
    id: 'youni_suru_vs_naru',
    level: 'N4',
    leftPattern: '〜ようにする',
    leftNuanceEn: 'Conscious effort / habit you actively try to maintain',
    leftNuanceMy: 'မိမိကိုယ်တိုင် ကြိုးစား၍ အလေ့အကျင့်လုပ်သည်',
    leftExampleJa: '毎日日本語を話すようにしています。',
    rightPattern: '〜ようになる',
    rightNuanceEn: 'Gradual change in ability or state over time',
    rightNuanceMy: 'အချိန်ကြာလာသည်နှင့်အမျှ တတ်မြောက်/ပြောင်းလဲလာသည်',
    rightExampleJa: '漢字が少しずつ読めるようになりました。',
  },
  {
    id: 'tameni_vs_youni',
    level: 'N4',
    leftPattern: '〜ために',
    leftNuanceEn: 'Controllable goal or direct cause (volitional verb / noun+の)',
    leftNuanceMy: 'ရည်ရွယ်ချက် တိုက်ရိုက်ထိန်းချုပ်နိုင်သော အကြောင်းရင်း',
    leftExampleJa: 'N2に合格するために毎日勉強する。',
    rightPattern: '〜ように',
    rightNuanceEn: 'Desired outcome using potential / negative / non-volitional verbs',
    rightNuanceMy: 'ဖြစ်နိုင်/မဖြစ်နိုင်သော ရည်မှန်းချက် (〜နိုင်စေရန် / မဖြစ်စေရန်)',
    rightExampleJa: '忘れないようにメモを取っておく。',
  },
  {
    id: 'okagede_vs_seide',
    level: 'N3',
    leftPattern: '〜おかげで',
    leftNuanceEn: 'Thanks to (positive outcome & gratitude)',
    leftNuanceMy: 'ကျေးဇူးကြောင့် (ကောင်းမွန်သော ရလဒ်)',
    leftExampleJa: '先生のおかげでテストに合格できた。',
    rightPattern: '〜せいで',
    rightNuanceEn: 'Because of (negative outcome / blame)',
    rightNuanceMy: 'ကြောင့်မို့လို့ (မကောင်းသော ရလဒ်)',
    rightExampleJa: '寝不足のせいで頭痛がする。',
  },
  {
    id: 'wakeda_vs_wakedehanai',
    level: 'N3',
    leftPattern: '〜わけだ',
    leftNuanceEn: 'Logical conclusion / "no wonder..."',
    leftNuanceMy: 'ဒါကြောင့်ကိုး / ကျိုးကြောင်းဆီလျော်သော ကောက်ချက်',
    leftExampleJa: '10年も住んでいるなら、日本語が上手なわけだ。',
    rightPattern: '〜わけではない',
    rightNuanceEn: 'Partial negation / "it does not necessarily mean..."',
    rightNuanceMy: 'တစ်ထစ်ချ မဆိုလိုပါ (အမြဲတမ်းတော့ မဟုတ်ပါ)',
    rightExampleJa: '嫌いなわけではないが、今は食べたくない。',
  },
  {
    id: 'monoka_vs_monoda',
    level: 'N2',
    leftPattern: '〜ものだ',
    leftNuanceEn: 'General truth, social expectation, or nostalgic memory',
    leftNuanceMy: 'သဘာဝအမှန်တရား / လူ့ကျင့်ဝတ် / အတိတ်ကို သတိရခြင်း',
    leftExampleJa: '時間は本当に早く過ぎるものだ。',
    rightPattern: '〜ものか',
    rightNuanceEn: 'Strong refusal or rhetorical denial ("as if I would!")',
    rightNuanceMy: 'ဘယ်တော့မှ လုပ်မည်မဟုတ်ပါ (ပြင်းထန်စွာ ငြင်းဆိုခြင်း)',
    rightExampleJa: 'あんな不親切な店、二度と行くものか。',
  },
];

export function findMatchingGrammarContrastPair(text: string): GrammarContrastPair | undefined {
  const clean = text.trim();
  if (!clean) return undefined;
  return GRAMMAR_CONTRAST_PAIRS.find((pair) => {
    const leftCore = pair.leftPattern.replace(/^[〜~]+/, '');
    const rightCore = pair.rightPattern.replace(/^[〜~]+/, '');
    return clean.includes(leftCore) || clean.includes(rightCore);
  });
}

interface GrammarContrastModalProps {
  isOpen: boolean;
  onClose: () => void;
  highlightPairId?: string;
}

export const GrammarContrastModal: React.FC<GrammarContrastModalProps> = ({
  isOpen,
  onClose,
  highlightPairId,
}) => {
  return (
    <ModalShell
      isOpen={isOpen}
      onClose={onClose}
      size="lg"
      icon={<GitCompare className="w-4 h-4 text-[var(--tone-indigo-fg)]" />}
      title="ဆင်တူသဒ္ဒါ နှိုင်းယှဉ်ချက် (Grammar Contrast Lookup)"
      subtitle="High-confusion JLPT N4→N2 grammar pairs side by side"
      footer={
        <div className="flex justify-end w-full">
          <Button type="button" variant="secondary" size="xs" onClick={onClose}>
            Close
          </Button>
        </div>
      }
    >
      <div data-testid="grammar-contrast-modal" className="space-y-3 max-h-[65vh] overflow-y-auto pr-1">
        {GRAMMAR_CONTRAST_PAIRS.map((pair) => (
          <PaperCard
            key={pair.id}
            variant="subtle"
            padding="sm"
            radius="2xl"
            accent={highlightPairId === pair.id ? 'indigo' : 'none'}
            className="space-y-2"
          >
            <div className="flex items-center justify-between">
              <StatusBadge tone="indigo" size="xs" className="font-mono font-bold">
                {pair.level} Contrast
              </StatusBadge>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
              <div className="p-2.5 rounded-xl bg-card border border-border space-y-1">
                <div className="font-bold text-[var(--tone-emerald-fg)] font-japanese text-sm">
                  {pair.leftPattern}
                </div>
                <div className="text-[11px] text-muted-foreground">{pair.leftNuanceEn}</div>
                <div className="text-[11px] text-foreground font-myanmar leading-[1.68] py-0.5">
                  {pair.leftNuanceMy}
                </div>
                <div className="text-[11px] font-japanese text-muted-foreground pt-1 border-t border-border/60">
                  {pair.leftExampleJa}
                </div>
              </div>

              <div className="p-2.5 rounded-xl bg-card border border-border space-y-1">
                <div className="font-bold text-[var(--tone-rose-fg)] font-japanese text-sm">
                  {pair.rightPattern}
                </div>
                <div className="text-[11px] text-muted-foreground">{pair.rightNuanceEn}</div>
                <div className="text-[11px] text-foreground font-myanmar leading-[1.68] py-0.5">
                  {pair.rightNuanceMy}
                </div>
                <div className="text-[11px] font-japanese text-muted-foreground pt-1 border-t border-border/60">
                  {pair.rightExampleJa}
                </div>
              </div>
            </div>
          </PaperCard>
        ))}
      </div>
    </ModalShell>
  );
};
