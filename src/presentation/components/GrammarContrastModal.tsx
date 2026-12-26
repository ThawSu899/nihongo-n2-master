import React, { useState, useMemo } from 'react';
import { GitCompare, Search } from 'lucide-react';
import { ModalShell } from './ui/ModalShell';
import { Button } from './ui/Button';
import { StatusBadge } from './ui/StatusBadge';
import { PaperCard } from './ui/PaperCard';

export interface GrammarContrastPair {
  id: string;
  level: 'N5' | 'N4' | 'N3' | 'N2';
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
  {
    id: 'ha_vs_ga',
    level: 'N5',
    leftPattern: '〜は',
    leftNuanceEn: 'Topic marker & known contrast ("As for X...")',
    leftNuanceMy: 'ခေါင်းစဉ်/အကြောင်းအရာ ညွှန်ပြသော particle',
    leftExampleJa: '象は鼻が長いです。',
    rightPattern: '〜が',
    rightNuanceEn: 'Identifies new subject, focus, or natural state',
    rightNuanceMy: 'ပြုလုပ်သူ/အဓိက ကတ္တားသစ်ကို အလေးပေးသော particle',
    rightExampleJa: '誰が来ますか。— 田中さんが来ます。',
  },
  {
    id: 'de_vs_ni_place',
    level: 'N5',
    leftPattern: '〜で (Action Place)',
    leftNuanceEn: 'Marks location where an active event takes place',
    leftNuanceMy: 'လုပ်ဆောင်ချက် တစ်ခုခု ပြုလုပ်ရာ နေရာ',
    leftExampleJa: '図書館で本を読みます。',
    rightPattern: '〜に (Existence)',
    rightNuanceEn: 'Marks static location of existence (いる・ある) or destination',
    rightNuanceMy: 'တည်ရှိရာနေရာ (ရှိသည်) သို့မဟုတ် ဦးတည်ရာ',
    rightExampleJa: '部屋に机があります。',
  },
  {
    id: 'kotonisuru_vs_kotoninaru',
    level: 'N4',
    leftPattern: '〜ことにする',
    leftNuanceEn: 'Personal conscious decision ("I decided to...")',
    leftNuanceMy: 'မိမိကိုယ်တိုင် ဆုံးဖြတ်လိုက်သည်',
    leftExampleJa: '来月から毎日運動することにします。',
    rightPattern: '〜ことになる',
    rightNuanceEn: 'External rule, schedule, or outcome decided for you',
    rightNuanceMy: 'စည်းမျဉ်း/အခြေအနေအရ ဆုံးဖြတ်ပြီး ဖြစ်သွားသည်',
    rightExampleJa: '来月大阪へ転勤することになりました。',
  },
  {
    id: 'teshimau_vs_teoku',
    level: 'N4',
    leftPattern: '〜てしまう',
    leftNuanceEn: 'Completion or regrettable accidental action',
    leftNuanceMy: 'ပြီးဆုံးသွားခြင်း သို့မဟုတ် မတော်တဆ ဖြစ်သွားခြင်း',
    leftExampleJa: '財布を電車に忘れてしまった。',
    rightPattern: '〜ておく',
    rightNuanceEn: 'Intentional advance preparation for later',
    rightNuanceMy: 'နောက်အတွက် ကြိုတင်ပြင်ဆင်ထားသည်',
    rightExampleJa: '旅行の前にホテルを予約しておきます。',
  },
  {
    id: 'souda_vs_youda',
    level: 'N4',
    leftPattern: '〜そうだ (Appearance/Hearsay)',
    leftNuanceEn: 'Direct visual guess ("looks like...") or reported rumor',
    leftNuanceMy: 'မျက်မြင် ခန့်မှန်းချက် သို့မဟုတ် တစ်ဆင့်ကြားသတင်း',
    leftExampleJa: '今にも雨が降りそうです。',
    rightPattern: '〜ようだ',
    rightNuanceEn: 'Inference based on evidence or figurative simile',
    rightNuanceMy: 'သက်သေအထောက်အထားအရ ယူဆချက် (ပုံပေါ်သည်)',
    rightExampleJa: '外は濡れているから、雨が降ったようだ。',
  },
  {
    id: 'nagara_vs_tsutsu',
    level: 'N3',
    leftPattern: '〜ながら',
    leftNuanceEn: 'Everyday simultaneous actions or mild contrast',
    leftNuanceMy: 'နေ့စဉ်သုံး တစ်ပြိုင်နက် လုပ်ဆောင်မှု',
    leftExampleJa: '音楽を聞きながら勉強します。',
    rightPattern: '〜つつ',
    rightNuanceEn: 'Formal written simultaneous action or internal conflict',
    rightNuanceMy: 'စာပေသုံး တစ်ပြိုင်နက်/ဆန့်ကျင်ဘက် ခံစားမှု',
    rightExampleJa: '悪いと知りつつ、甘い物を食べてしまう。',
  },
  {
    id: 'hazu_vs_wakeda',
    level: 'N3',
    leftPattern: '〜はずだ',
    leftNuanceEn: 'Reasonable expectation ("supposed to be...")',
    leftNuanceMy: 'ဖြစ်သင့်/ဖြစ်ရမည်ဟု မျှော်လင့်ယူဆချက်',
    leftExampleJa: '彼は昨日出発したから、もう着いたはずだ。',
    rightPattern: '〜わけだ',
    rightNuanceEn: 'Logical conclusion explaining why something is true',
    rightNuanceMy: 'အကြောင်းရင်းကြောင့် ဒီလိုဖြစ်နေတာကိုး (ကောက်ချက်)',
    rightExampleJa: '半額なら、みんなが並ぶわけだ。',
  },
  {
    id: 'tebakari_vs_bakari',
    level: 'N3',
    leftPattern: '〜てばかりいる',
    leftNuanceEn: 'Repeatedly doing the same thing (criticism)',
    leftNuanceMy: 'အဲဒါချည်းပဲ ထပ်ခါထပ်ခါ လုပ်နေသည် (ဝေဖန်ခြင်း)',
    leftExampleJa: '弟はゲームをしてばかりいる。',
    rightPattern: '〜たばかりだ',
    rightNuanceEn: 'Action just completed recently in speaker feel',
    rightNuanceMy: 'အခုလေးတင် ပြီးစီးသွားခါစ ဖြစ်သည်',
    rightExampleJa: 'さっき昼ご飯を食べたばかりです。',
  },
  {
    id: 'nimokakawarazu_vs_kuseni',
    level: 'N2',
    leftPattern: '〜にもかかわらず',
    leftNuanceEn: 'Objective formal concession ("in spite of...")',
    leftNuanceMy: 'ဖြစ်သော်လည်းပဲ (တရားဝင် ယဉ်ကျေးသော အသုံး)',
    leftExampleJa: '大雨にもかかわらず、試合は行われた。',
    rightPattern: '〜くせに',
    rightNuanceEn: 'Blunt criticism/contempt ("even though you...")',
    rightNuanceMy: 'ဖြစ်နေလျက်သားနဲ့ (အပြစ်တင် ဝေဖန်သည့်အသုံး)',
    rightExampleJa: '自分でできないくせに、文句ばかり言う。',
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
  const [searchQuery, setSearchQuery] = useState('');
  const [levelFilter, setLevelFilter] = useState<'ALL' | 'N5' | 'N4' | 'N3' | 'N2'>('ALL');

  const filteredPairs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return GRAMMAR_CONTRAST_PAIRS.filter((pair) => {
      if (levelFilter !== 'ALL' && pair.level !== levelFilter) return false;
      if (!q) return true;
      return (
        pair.leftPattern.toLowerCase().includes(q) ||
        pair.rightPattern.toLowerCase().includes(q) ||
        pair.leftNuanceEn.toLowerCase().includes(q) ||
        pair.rightNuanceEn.toLowerCase().includes(q) ||
        pair.leftNuanceMy.includes(q) ||
        pair.rightNuanceMy.includes(q)
      );
    });
  }, [searchQuery, levelFilter]);

  return (
    <ModalShell
      isOpen={isOpen}
      onClose={onClose}
      size="lg"
      icon={<GitCompare className="w-4 h-4 text-[var(--tone-indigo-fg)]" />}
      title="ဆင်တူသဒ္ဒါ နှိုင်းယှဉ်ချက် (Grammar Contrast Lookup)"
      subtitle="High-confusion JLPT N5→N2 grammar pairs side by side"
      footer={
        <div className="flex justify-end w-full">
          <Button type="button" variant="secondary" size="xs" onClick={onClose}>
            Close
          </Button>
        </div>
      }
    >
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="relative flex-1">
            <Search className="w-3.5 h-3.5 text-muted-foreground absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              data-testid="grammar-contrast-search"
              aria-label="Search grammar pattern or meaning"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search grammar pattern or meaning..."
              className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-border bg-card text-xs text-foreground"
            />
          </div>
          <div className="flex items-center gap-1 flex-wrap">
            {(['ALL', 'N5', 'N4', 'N3', 'N2'] as const).map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => setLevelFilter(lvl)}
                className={`px-2 py-1 rounded-lg text-[11px] font-mono border cursor-pointer transition ${
                  levelFilter === lvl
                    ? 'bg-primary text-primary-foreground border-primary font-bold'
                    : 'bg-card text-muted-foreground border-border hover:text-foreground'
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>
        </div>

        <div data-testid="grammar-contrast-modal" className="space-y-3 max-h-[60vh] overflow-y-auto pr-1">
          {filteredPairs.map((pair) => (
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
      </div>
    </ModalShell>
  );
};
