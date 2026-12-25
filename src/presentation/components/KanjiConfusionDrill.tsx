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
  // --- Expanded N5-N4 (+6) ---
  {
    id: 'cow-noon',
    level: 'N5-N4',
    pairTitle: '牛 vs 午',
    left: {
      char: '牛',
      onyomi: 'ギュウ',
      kunyomi: 'うし',
      meaningEn: 'cow / beef',
      meaningMy: 'နွား',
      exampleWord: '牛乳',
      exampleReading: 'ぎゅうにゅう',
      visualClueMy: 'အလယ်မျဉ်း အပေါ်သို့ ထိုးထွက် = နွားချို ပါ',
    },
    right: {
      char: '午',
      onyomi: 'ゴ',
      kunyomi: '—',
      meaningEn: 'noon',
      meaningMy: 'မွန်းတည့် / နေ့လယ်',
      exampleWord: '午前',
      exampleReading: 'ごぜん',
      visualClueMy: 'အပေါ်မျဉ်းက အပြားအတိုင်း ပိတ် = မွန်းတည့်ချိန်',
    },
  },
  {
    id: 'right-left',
    level: 'N5-N4',
    pairTitle: '右 vs 左',
    left: {
      char: '右',
      onyomi: 'ウ・ユウ',
      kunyomi: 'みぎ',
      meaningEn: 'right',
      meaningMy: 'ညာဘက်',
      exampleWord: '右側',
      exampleReading: 'みぎがわ',
      visualClueMy: 'အောက်မှာ 口 (ပါးစပ်) = ထမင်းစားတဲ့ ညာလက်',
    },
    right: {
      char: '左',
      onyomi: 'サ',
      kunyomi: 'ひだり',
      meaningEn: 'left',
      meaningMy: 'ဘယ်ဘက်',
      exampleWord: '左折',
      exampleReading: 'させつ',
      visualClueMy: 'အောက်မှာ 工 (ကိရိယာ) = အလုပ်ကူကိုင်တဲ့ ဘယ်လက်',
    },
  },
  {
    id: 'enter-person',
    level: 'N5-N4',
    pairTitle: '入 vs 人',
    left: {
      char: '入',
      onyomi: 'ニュウ',
      kunyomi: 'はい.る',
      meaningEn: 'enter',
      meaningMy: 'ဝင်သည်',
      exampleWord: '入口',
      exampleReading: 'いりぐち',
      visualClueMy: 'ညာဘက်စောင်းက အပေါ်က ပိုမြင့် = အထဲကို ဝင်သွား',
    },
    right: {
      char: '人',
      onyomi: 'ジン・ニン',
      kunyomi: 'ひと',
      meaningEn: 'person',
      meaningMy: 'လူ',
      exampleWord: '日本人',
      exampleReading: 'にほんじん',
      visualClueMy: 'ဘယ်ဘက်စောင်းက အပေါ်က ပိုမြင့် = လူရပ်နေပုံ',
    },
  },
  {
    id: 'power-sword',
    level: 'N5-N4',
    pairTitle: '力 vs 刀',
    left: {
      char: '力',
      onyomi: 'リョク・リキ',
      kunyomi: 'ちから',
      meaningEn: 'power / strength',
      meaningMy: 'ခွန်အား',
      exampleWord: '努力',
      exampleReading: 'どりょく',
      visualClueMy: 'အပေါ်သို့ ထိုးထွက်နေ = ကြွက်သား/အားထုတ်မှု',
    },
    right: {
      char: '刀',
      onyomi: 'トウ',
      kunyomi: 'かたな',
      meaningEn: 'sword / blade',
      meaningMy: 'ဓား',
      exampleWord: '短刀',
      exampleReading: 'たんとう',
      visualClueMy: 'အပေါ်မှာ မထိုးထွက်ဘဲ အပြား = ဓားသွားပုံစံ',
    },
  },
  {
    id: 'big-dog',
    level: 'N5-N4',
    pairTitle: '大 vs 犬',
    left: {
      char: '大',
      onyomi: 'ダイ・タイ',
      kunyomi: 'おお.きい',
      meaningEn: 'big / large',
      meaningMy: 'ကြီးမားသည်',
      exampleWord: '大学',
      exampleReading: 'だいがく',
      visualClueMy: 'အစက် မပါ = လက်ဆန့်ထားတဲ့ လူကြီး',
    },
    right: {
      char: '犬',
      onyomi: 'ケン',
      kunyomi: 'いぬ',
      meaningEn: 'dog',
      meaningMy: 'ခွေး',
      exampleWord: '子犬',
      exampleReading: 'こいぬ',
      visualClueMy: 'ညာဘက်အပေါ်မှာ အစက်လေး 丶 ပါ = ခွေးနားရွက်/အမြီး',
    },
  },
  {
    id: 'shell-see',
    level: 'N5-N4',
    pairTitle: '貝 vs 見',
    left: {
      char: '貝',
      onyomi: 'バイ',
      kunyomi: 'かい',
      meaningEn: 'shellfish',
      meaningMy: 'ခရု / ကမာခွံ',
      exampleWord: '貝殻',
      exampleReading: 'かいがら',
      visualClueMy: 'အောက်ခြေ ခြေတို ၂ ချောင်း = ခရုခွံပုံစံ',
    },
    right: {
      char: '見',
      onyomi: 'ケン',
      kunyomi: 'み.る',
      meaningEn: 'see / look',
      meaningMy: 'မြင်သည် / ကြည့်သည်',
      exampleWord: '見学',
      exampleReading: 'けんがく',
      visualClueMy: 'အောက်ခြေ 儿 (လူခြေထောက်) = မျက်လုံးနဲ့ လှည့်ကြည့်',
    },
  },
  // --- Expanded N3 (+10) ---
  {
    id: 'bird-crow',
    level: 'N3',
    pairTitle: '鳥 vs 烏',
    left: {
      char: '鳥',
      onyomi: 'チョウ',
      kunyomi: 'とり',
      meaningEn: 'bird',
      meaningMy: 'ငှက်',
      exampleWord: '小鳥',
      exampleReading: 'ことり',
      visualClueMy: 'အလယ်မှာ မျဉ်းနှစ်ကြောင်း (မျက်လုံး ထင်ရှား)',
    },
    right: {
      char: '烏',
      onyomi: 'ウ',
      kunyomi: 'からす',
      meaningEn: 'crow',
      meaningMy: 'ကျီးကန်း',
      exampleWord: '烏合',
      exampleReading: 'うごう',
      visualClueMy: 'မျဉ်းတစ်ကြောင်း လျော့ = အနက်ရောင်မို့ မျက်လုံးမမြင်ရ',
    },
  },
  {
    id: 'sunny-spirit',
    level: 'N3',
    pairTitle: '晴 vs 精',
    left: {
      char: '晴',
      onyomi: 'セイ',
      kunyomi: 'は.れる',
      meaningEn: 'clear / sunny weather',
      meaningMy: 'မိုးလေကင်းစင် / နေသာသည်',
      exampleWord: '晴れ',
      exampleReading: 'はれ',
      visualClueMy: 'ဘယ်ဘက် 日 (နေ) = နေသာသော ရာသီဥတု',
    },
    right: {
      char: '精',
      onyomi: 'セイ・ショウ',
      kunyomi: '—',
      meaningEn: 'refined / spirit / vitality',
      meaningMy: 'သန့်စင် / စိတ်ဝိညာဉ် / အားမာန်',
      exampleWord: '精神',
      exampleReading: 'せいしん',
      visualClueMy: 'ဘယ်ဘက် 米 (ဆန်စေ့) = သန့်စင်ဖြူဖွေးသော စွမ်းအား',
    },
  },
  {
    id: 'feel-confuse',
    level: 'N3',
    pairTitle: '感 vs 惑',
    left: {
      char: '感',
      onyomi: 'カン',
      kunyomi: '—',
      meaningEn: 'feeling / emotion',
      meaningMy: 'ခံစားချက်',
      exampleWord: '感想',
      exampleReading: 'かんそう',
      visualClueMy: 'အပေါ် 咸 (口 ပါ) + 心 = နှလုံးသားထဲ ခံစားမိ',
    },
    right: {
      char: '惑',
      onyomi: 'ワク',
      kunyomi: 'まど.う',
      meaningEn: 'beguile / confused / trouble',
      meaningMy: 'တွေဝေ / စိတ်ရှုပ်ထွေး / အနှောင့်အယှက်',
      exampleWord: '迷惑',
      exampleReading: 'めいわく',
      visualClueMy: 'အပေါ် 或 (一 ပါ) + 心 = လမ်းပျောက်ပြီး တွေဝေ',
    },
  },
  {
    id: 'decide-pleasant',
    level: 'N3',
    pairTitle: '決 vs 快',
    left: {
      char: '決',
      onyomi: 'ケツ',
      kunyomi: 'き.める',
      meaningEn: 'decide / settle',
      meaningMy: 'ဆုံးဖြတ်သည်',
      exampleWord: '決定',
      exampleReading: 'けってい',
      visualClueMy: 'ဘယ်ဘက် 氵 (ရေ) = ရေစီးသလို ပြတ်သားစွာ ဆုံးဖြတ်',
    },
    right: {
      char: '快',
      onyomi: 'カイ',
      kunyomi: 'こころよ.い',
      meaningEn: 'pleasant / cheerful',
      meaningMy: 'စိတ်ချမ်းသာ / သာယာသည်',
      exampleWord: '快適',
      exampleReading: 'かいてき',
      visualClueMy: 'ဘယ်ဘက် 忄 (စိတ်) = စိတ်ထဲ ကြည်လင်သာယာ',
    },
  },
  {
    id: 'convey-roll',
    level: 'N3',
    pairTitle: '伝 vs 転',
    left: {
      char: '伝',
      onyomi: 'デン',
      kunyomi: 'つた.える',
      meaningEn: 'convey / transmit',
      meaningMy: 'ပြောပြ / လွှဲပြောင်းပေးပို့',
      exampleWord: '伝える',
      exampleReading: 'つたえる',
      visualClueMy: 'ဘယ်ဘက် 亻 (လူ) = လူတစ်ယောက်မှ တစ်ယောက် သတင်းပို့',
    },
    right: {
      char: '転',
      onyomi: 'テン',
      kunyomi: 'ころ.がる',
      meaningEn: 'revolve / roll / transfer',
      meaningMy: 'လိမ့် / လှည့် / ပြောင်းရွှေ့',
      exampleWord: '運転',
      exampleReading: 'うんてん',
      visualClueMy: 'ဘယ်ဘက် 車 (ကား/ဘီး) = ဘီးလိမ့်သွား',
    },
  },
  {
    id: 'change-love',
    level: 'N3',
    pairTitle: '変 vs 恋',
    left: {
      char: '変',
      onyomi: 'ヘン',
      kunyomi: 'か.わる',
      meaningEn: 'change / strange',
      meaningMy: 'ပြောင်းလဲသည် / ထူးဆန်းသည်',
      exampleWord: '変化',
      exampleReading: 'へんか',
      visualClueMy: 'အောက်မှာ 夂 (ခြေလှမ်း) = ပုံစံပြောင်းလဲသွား',
    },
    right: {
      char: '恋',
      onyomi: 'レン',
      kunyomi: 'こい',
      meaningEn: 'romance / love',
      meaningMy: 'အချစ် / ချစ်ခင်စုံမက်မှု',
      exampleWord: '恋愛',
      exampleReading: 'れんあい',
      visualClueMy: 'အောက်မှာ 心 (နှလုံးသား) = နှလုံးသားနဲ့ ချစ်',
    },
  },
  {
    id: 'cold-order',
    level: 'N3',
    pairTitle: '冷 vs 令',
    left: {
      char: '冷',
      onyomi: 'レイ',
      kunyomi: 'つめ.たい',
      meaningEn: 'cold / cool',
      meaningMy: 'အေးသည်',
      exampleWord: '冷蔵庫',
      exampleReading: 'れいぞうこ',
      visualClueMy: 'ဘယ်ဘက် 冫 (ရေခဲစက်) ပါ = ရေခဲလို အေးစက်',
    },
    right: {
      char: '令',
      onyomi: 'レイ',
      kunyomi: '—',
      meaningEn: 'order / command',
      meaningMy: 'အမိန့် / ညွှန်ကြားချက်',
      exampleWord: '命令',
      exampleReading: 'めいれい',
      visualClueMy: '冫 မပါ = အမိန့်စာ/ညွှန်ကြားချက်',
    },
  },
  {
    id: 'record-era',
    level: 'N3',
    pairTitle: '記 vs 紀',
    left: {
      char: '記',
      onyomi: 'キ',
      kunyomi: 'しる.す',
      meaningEn: 'record / write down',
      meaningMy: 'မှတ်တမ်းတင် / ရေးမှတ်',
      exampleWord: '記事',
      exampleReading: 'きじ',
      visualClueMy: 'ဘယ်ဘက် 言 (စကား) = စကားလုံးဖြင့် ရေးမှတ်',
    },
    right: {
      char: '紀',
      onyomi: 'キ',
      kunyomi: '—',
      meaningEn: 'century / chronicle',
      meaningMy: 'ရာစုနှစ် / ခေတ်ကာလ',
      exampleWord: '世紀',
      exampleReading: 'せいき',
      visualClueMy: 'ဘယ်ဘက် 糸 (ချည်ကြိုး) = ခေတ်အဆက်ဆက် ဆက်နွှယ်',
    },
  },
  {
    id: 'question-interval',
    level: 'N3',
    pairTitle: '問 vs 間',
    left: {
      char: '問',
      onyomi: 'モン',
      kunyomi: 'と.う',
      meaningEn: 'question / ask',
      meaningMy: 'မေးခွန်း / မေးမြန်း',
      exampleWord: '問題',
      exampleReading: 'もんだい',
      visualClueMy: '門 အထဲမှာ 口 (ပါးစပ်) = တံခါးဝက ပါးစပ်နဲ့ မေး',
    },
    right: {
      char: '間',
      onyomi: 'カン・ケン',
      kunyomi: 'あいだ',
      meaningEn: 'interval / space / time',
      meaningMy: 'အကြား / အချိန်ကာလ',
      exampleWord: '時間',
      exampleReading: 'じかん',
      visualClueMy: '門 အထဲမှာ 日 (နေ) = တံခါးကြားက နေရောင်/အချိန်',
    },
  },
  {
    id: 'fold-analyze',
    level: 'N3',
    pairTitle: '折 vs 析',
    left: {
      char: '折',
      onyomi: 'セツ',
      kunyomi: 'お.る',
      meaningEn: 'fold / break',
      meaningMy: 'ခေါက်သည် / ချိုးသည်',
      exampleWord: '骨折',
      exampleReading: 'こっせつ',
      visualClueMy: 'ဘယ်ဘက် 扌 (လက်) = လက်နဲ့ ခေါက်ချိုး',
    },
    right: {
      char: '析',
      onyomi: 'セキ',
      kunyomi: '—',
      meaningEn: 'analyze / divide',
      meaningMy: 'ခွဲခြမ်းစိတ်ဖြာသည်',
      exampleWord: '分析',
      exampleReading: 'ぶんせき',
      visualClueMy: 'ဘယ်ဘက် 木 (သစ်ပင်) + 斤 (ပုဆိန်) = သစ်သားခွဲသလို ခွဲခြမ်းစိတ်ဖြာ',
    },
  },
  // --- Expanded N2 (+12) ---
  {
    id: 'revise-politics',
    level: 'N2',
    pairTitle: '改 vs 政',
    left: {
      char: '改',
      onyomi: 'カイ',
      kunyomi: 'あらた.める',
      meaningEn: 'revise / reform',
      meaningMy: 'ပြင်ဆင် / ပြုပြင်ပြောင်းလဲ',
      exampleWord: '改善',
      exampleReading: 'かいぜん',
      visualClueMy: 'ဘယ်ဘက် 己 + 攵 = ကိုယ်တိုင် ပြုပြင်ပြောင်းလဲ',
    },
    right: {
      char: '政',
      onyomi: 'セイ',
      kunyomi: 'まつりごと',
      meaningEn: 'politics / government',
      meaningMy: 'နိုင်ငံရေး / အုပ်ချုပ်မှု',
      exampleWord: '政治',
      exampleReading: 'せいじ',
      visualClueMy: 'ဘယ်ဘက် 正 (မှန်ကန်) + 攵 = မှန်ကန်စွာ အုပ်ချုပ်',
    },
  },
  {
    id: 'adopt-vegetable',
    level: 'N2',
    pairTitle: '採 vs 菜',
    left: {
      char: '採',
      onyomi: 'サイ',
      kunyomi: 'と.る',
      meaningEn: 'pick / adopt / recruit',
      meaningMy: 'ရွေးချယ်ခန့်အပ် / ကောက်ယူ',
      exampleWord: '採用',
      exampleReading: 'さいよう',
      visualClueMy: 'ဘယ်ဘက် 扌 (လက်) = လက်နဲ့ ရွေးချယ်ကောက်ယူ',
    },
    right: {
      char: '菜',
      onyomi: 'サイ',
      kunyomi: 'な',
      meaningEn: 'vegetable',
      meaningMy: 'ဟင်းသီးဟင်းရွက်',
      exampleWord: '野菜',
      exampleReading: 'やさい',
      visualClueMy: 'အပေါ်မှာ 艹 (မြက်/အပင်) = ဟင်းသီးဟင်းရွက်ပင်',
    },
  },
  {
    id: 'search-aid',
    level: 'N2',
    pairTitle: '捜 vs 援',
    left: {
      char: '捜',
      onyomi: 'ソウ',
      kunyomi: 'さが.す',
      meaningEn: 'search / investigate',
      meaningMy: 'ရှာဖွေစုံစမ်းသည်',
      exampleWord: '捜査',
      exampleReading: 'そうさ',
      visualClueMy: 'ညာဘက် 申 + 又 = ပျောက်နေတာကို စုံစမ်းရှာဖွေ',
    },
    right: {
      char: '援',
      onyomi: 'エン',
      kunyomi: '—',
      meaningEn: 'support / aid / assist',
      meaningMy: 'ကူညီထောက်ပံ့သည်',
      exampleWord: '応援',
      exampleReading: 'おうえん',
      visualClueMy: 'ညာဘက် 爰 (友 ပါ) = မိတ်ဆွေလို လက်ကမ်းကူညီ',
    },
  },
  {
    id: 'select-translate',
    level: 'N2',
    pairTitle: '択 vs 訳',
    left: {
      char: '択',
      onyomi: 'タク',
      kunyomi: '—',
      meaningEn: 'choose / select',
      meaningMy: 'ရွေးချယ်သည်',
      exampleWord: '選択',
      exampleReading: 'せんたく',
      visualClueMy: 'ဘယ်ဘက် 扌 (လက်) = လက်နဲ့ တစ်ခုကို ရွေးချယ်',
    },
    right: {
      char: '訳',
      onyomi: 'ヤク',
      kunyomi: 'わけ',
      meaningEn: 'translate / reason',
      meaningMy: 'ဘာသာပြန် / အကြောင်းရင်း',
      exampleWord: '翻訳',
      exampleReading: 'ほんやく',
      visualClueMy: 'ဘယ်ဘက် 言 (စကား) = စကားဖြင့် ဘာသာပြန်ရှင်းပြ',
    },
  },
  {
    id: 'evaluate-detail',
    level: 'N2',
    pairTitle: '評 vs 詳',
    left: {
      char: '評',
      onyomi: 'ヒョウ',
      kunyomi: '—',
      meaningEn: 'evaluate / criticize',
      meaningMy: 'အကဲဖြတ် / ဝေဖန်',
      exampleWord: '評価',
      exampleReading: 'ひょうか',
      visualClueMy: 'ညာဘက် 平 (ညီမျှ) = မျှတစွာ အကဲဖြတ်',
    },
    right: {
      char: '詳',
      onyomi: 'ショウ',
      kunyomi: 'くわ.しい',
      meaningEn: 'detailed',
      meaningMy: 'အသေးစိတ်',
      exampleWord: '詳細',
      exampleReading: 'しょうさい',
      visualClueMy: 'ညာဘက် 羊 (သိုး) = စေ့စပ်အသေးစိတ်',
    },
  },
  {
    id: 'recruit-live',
    level: 'N2',
    pairTitle: '募 vs 暮',
    left: {
      char: '募',
      onyomi: 'ボ',
      kunyomi: 'つの.る',
      meaningEn: 'recruit / raise funds',
      meaningMy: 'ခေါ်ယူ / စုဆောင်း',
      exampleWord: '募集',
      exampleReading: 'ぼしゅう',
      visualClueMy: 'အောက်မှာ 力 (အား) = လူအင်အား စုဆောင်းခေါ်ယူ',
    },
    right: {
      char: '暮',
      onyomi: 'ボ',
      kunyomi: 'く.らす',
      meaningEn: 'make a living / dusk',
      meaningMy: 'နေထိုင်လုပ်ကိုင် / ညနေစောင်း',
      exampleWord: '暮らす',
      exampleReading: 'くらす',
      visualClueMy: 'အောက်မှာ 日 (နေ) = နေဝင်သည်အထိ ဘဝဖြတ်သန်း',
    },
  },
  {
    id: 'thin-ledger',
    level: 'N2',
    pairTitle: '薄 vs 簿',
    left: {
      char: '薄',
      onyomi: 'ハク',
      kunyomi: 'うす.い',
      meaningEn: 'thin / faint / weak',
      meaningMy: 'ပါးလွှာ / ဖျော့တော့သည်',
      exampleWord: '薄い',
      exampleReading: 'うすい',
      visualClueMy: 'အပေါ် 艹 (မြက်/အပင်) = ပါးလွှာသော အရွက်',
    },
    right: {
      char: '簿',
      onyomi: 'ボ',
      kunyomi: '—',
      meaningEn: 'register / notebook / ledger',
      meaningMy: 'စာရင်းစာအုပ် / မှတ်ပုံတင်',
      exampleWord: '名簿',
      exampleReading: 'めいぼ',
      visualClueMy: 'အပေါ် 竹 (ဝါးစာအုပ်) = နာမည်စာရင်းစာအုပ်',
    },
  },
  {
    id: 'expand-ore',
    level: 'N2',
    pairTitle: '拡 vs 鉱',
    left: {
      char: '拡',
      onyomi: 'カク',
      kunyomi: '—',
      meaningEn: 'expand / broaden',
      meaningMy: 'ချဲ့ထွင်သည်',
      exampleWord: '拡大',
      exampleReading: 'かくだい',
      visualClueMy: 'ဘယ်ဘက် 扌 (လက်) = လက်ဖြင့် ကျယ်အောင် ချဲ့ထွင်',
    },
    right: {
      char: '鉱',
      onyomi: 'コウ',
      kunyomi: '—',
      meaningEn: 'mineral / ore',
      meaningMy: 'သတ္တုရိုင်း',
      exampleWord: '鉱物',
      exampleReading: 'こうぶつ',
      visualClueMy: 'ဘယ်ဘက် 金 (သတ္တု) = မြေအောက်မှ သတ္တုရိုင်း',
    },
  },
  {
    id: 'achievement-pile',
    level: 'N2',
    pairTitle: '績 vs 積',
    left: {
      char: '績',
      onyomi: 'セキ',
      kunyomi: '—',
      meaningEn: 'achievement / record',
      meaningMy: 'အောင်မြင်မှုရလဒ် / အမှတ်စာရင်း',
      exampleWord: '成績',
      exampleReading: 'せいせき',
      visualClueMy: 'ဘယ်ဘက် 糸 (ချည်ကြိုး) = ကြိုးစားမှုမှ ရလာသော ရလဒ်',
    },
    right: {
      char: '積',
      onyomi: 'セキ',
      kunyomi: 'つ.む',
      meaningEn: 'accumulate / load / pile up',
      meaningMy: 'စုဆောင်း / တင်ဆောင် / ပုံထပ်',
      exampleWord: '積極的',
      exampleReading: 'せっきょくてき',
      visualClueMy: 'ဘယ်ဘက် 禾 (စပါးပင်) = စပါးပုံထပ်သလို စုဆောင်း',
    },
  },
  {
    id: 'park-gallop',
    level: 'N2',
    pairTitle: '駐 vs 駆',
    left: {
      char: '駐',
      onyomi: 'チュウ',
      kunyomi: '—',
      meaningEn: 'park / station',
      meaningMy: 'ရပ်နား / တပ်စွဲ',
      exampleWord: '駐車場',
      exampleReading: 'ちゅうしゃじょう',
      visualClueMy: '馬 + 主 = မြင်းကို အရှင်အနားမှာ ရပ်နား',
    },
    right: {
      char: '駆',
      onyomi: 'ク',
      kunyomi: 'か.ける',
      meaningEn: 'gallop / run fast / drive',
      meaningMy: 'ဒုန်းစိုင်းပြေး / မောင်းနှင်',
      exampleWord: '駆ける',
      exampleReading: 'かける',
      visualClueMy: '馬 + 区 = နယ်မြေကို မြင်းနဲ့ အမြန်ဖြတ်ပြေး',
    },
  },
  {
    id: 'criticize-recommend',
    level: 'N2',
    pairTitle: '批 vs 推',
    left: {
      char: '批',
      onyomi: 'ヒ',
      kunyomi: '—',
      meaningEn: 'criticize / comment',
      meaningMy: 'ဝေဖန်သုံးသပ်သည်',
      exampleWord: '批判',
      exampleReading: 'ひはん',
      visualClueMy: '扌 + 比 (နှိုင်းယှဉ်) = နှိုင်းယှဉ်ပြီး ဝေဖန်',
    },
    right: {
      char: '推',
      onyomi: 'スイ',
      kunyomi: 'お.す',
      meaningEn: 'recommend / infer / guess',
      meaningMy: 'ထောက်ခံ / ခန့်မှန်းသုံးသပ်',
      exampleWord: '推薦',
      exampleReading: 'すいせん',
      visualClueMy: '扌 + 隹 (ငှက်) = ရှေ့သို့ တွန်းပို့ထောက်ခံ',
    },
  },
  {
    id: 'extend-court',
    level: 'N2',
    pairTitle: '延 vs 廷',
    left: {
      char: '延',
      onyomi: 'エン',
      kunyomi: 'の.びる',
      meaningEn: 'extend / postpone',
      meaningMy: 'ရက်ရွှေ့ / ဆန့်တန်းသည်',
      exampleWord: '延期',
      exampleReading: 'えんき',
      visualClueMy: '廴 + 正 = မျဉ်းတစ်ဖြောင့် ဆက်တန်း/ရွှေ့ဆိုင်း',
    },
    right: {
      char: '廷',
      onyomi: 'テイ',
      kunyomi: '—',
      meaningEn: 'court / government hall',
      meaningMy: 'တရားရုံး / နန်းတော်ခန်းမ',
      exampleWord: '法廷',
      exampleReading: 'ほうてい',
      visualClueMy: '廴 + 壬 = ဥပဒေဆုံးဖြတ်ရာ တရားရုံးခန်းမ',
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

export const KANJI_CONFUSION_WRONG_KEY = 'nihongo_kanji_confusion_wrong_v1';

export function loadWrongPairIds(): string[] {
  if (typeof globalThis.localStorage === 'undefined') return [];
  try {
    const raw = globalThis.localStorage.getItem(KANJI_CONFUSION_WRONG_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === 'string') : [];
  } catch {
    return [];
  }
}

export function saveWrongPairIds(ids: string[]): void {
  if (typeof globalThis.localStorage === 'undefined') return;
  try {
    globalThis.localStorage.setItem(KANJI_CONFUSION_WRONG_KEY, JSON.stringify(Array.from(new Set(ids))));
  } catch {
    // ignore storage errors
  }
}

export interface KanjiConfusionDrillProps {
  onExit?: () => void;
}

export const KanjiConfusionDrill: React.FC<KanjiConfusionDrillProps> = ({ onExit }) => {
  const [levelFilter, setLevelFilter] = useState<'ALL' | 'N5-N4' | 'N3' | 'N2'>('ALL');
  const [wrongOnly, setWrongOnly] = useState<boolean>(false);
  const [wrongPairIds, setWrongPairIds] = useState<string[]>(() => loadWrongPairIds());
  const [mode, setMode] = useState<'study' | 'quiz'>('study');
  const [quizIdx, setQuizIdx] = useState<number>(0);
  const [askRightSide, setAskRightSide] = useState<boolean>(false);
  const [pickedChar, setPickedChar] = useState<string | null>(null);
  const [correctCount, setCorrectCount] = useState<number>(0);
  const [answeredCount, setAnsweredCount] = useState<number>(0);
  const [isNotebookLmOpen, setIsNotebookLmOpen] = useState<boolean>(false);

  const wrongSet = useMemo(() => new Set(wrongPairIds), [wrongPairIds]);

  const filteredPairs = useMemo(() => {
    const byLevel =
      levelFilter === 'ALL'
        ? KANJI_CONFUSION_PAIRS
        : KANJI_CONFUSION_PAIRS.filter((p) => p.level === levelFilter);
    return wrongOnly ? byLevel.filter((p) => wrongSet.has(p.id)) : byLevel;
  }, [levelFilter, wrongOnly, wrongSet]);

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
      if (wrongSet.has(activePair.id)) {
        const nextWrong = wrongPairIds.filter((id) => id !== activePair.id);
        setWrongPairIds(nextWrong);
        saveWrongPairIds(nextWrong);
        if (wrongOnly && nextWrong.length === 0) {
          setWrongOnly(false);
        }
      }
    } else if (!wrongSet.has(activePair.id)) {
      const nextWrong = [...wrongPairIds, activePair.id];
      setWrongPairIds(nextWrong);
      saveWrongPairIds(nextWrong);
    }
  };

  const handleClearWrong = () => {
    setWrongPairIds([]);
    saveWrongPairIds([]);
    setWrongOnly(false);
    setQuizIdx(0);
    setPickedChar(null);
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
            <button
              type="button"
              data-testid="kanji-confusion-wrong-filter-btn"
              onClick={() => {
                setWrongOnly((prev) => !prev);
                setQuizIdx(0);
                setPickedChar(null);
              }}
              className={`px-2.5 py-1 rounded-lg text-xs font-mono border cursor-pointer transition ${
                wrongOnly
                  ? 'bg-[var(--tone-rose-bg)] text-[var(--tone-rose-fg)] border-[var(--tone-rose-border)] font-bold'
                  : 'bg-[var(--surface-subtle)] text-foreground border-border hover:bg-muted'
              }`}
            >
              Wrong Only ({wrongPairIds.length})
            </button>
            {wrongPairIds.length > 0 && (
              <button
                type="button"
                data-testid="kanji-confusion-clear-wrong-btn"
                onClick={handleClearWrong}
                className="px-2 py-1 rounded-lg text-[11px] font-mono text-muted-foreground hover:text-foreground cursor-pointer"
              >
                Clear
              </button>
            )}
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

      {filteredPairs.length === 0 ? (
        <PaperCard variant="default" radius="2xl" padding="md" className="text-center space-y-2">
          <p className="text-sm font-semibold text-foreground font-myanmar leading-[1.68] py-0.5">
            မှားယွင်းခဲ့သော ခန်းဂျီးအတွဲ မရှိသေးပါ။
          </p>
          <Button type="button" variant="secondary" size="xs" onClick={() => setWrongOnly(false)}>
            Show All Pairs
          </Button>
        </PaperCard>
      ) : mode === 'study' ? (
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
          title: wrongOnly
            ? `Kanji Confusion Wrong-Only Clinic (${filteredPairs.length} pairs)`
            : `Kanji Confusion Pairs (${filteredPairs.length} pairs)`,
          level: levelFilter === 'ALL' ? 'N2' : levelFilter === 'N5-N4' ? 'N4' : levelFilter,
          filename: wrongOnly ? 'kanji-confusion-wrong-only.md' : 'kanji-confusion-pairs.md',
          markdown: buildKanjiConfusionMarkdown(filteredPairs),
          defaultMode: 'kanji',
        }}
      />
    </div>
  );
};
