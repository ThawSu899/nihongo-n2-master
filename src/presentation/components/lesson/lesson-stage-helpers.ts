import { LessonPack, Question } from '../../../domain/models/types';
import {
  N5_COMMON_MISTAKES_CATALOG,
  N5CommonMistake,
} from '../../../domain/curriculum/n5-common-mistakes-catalog';

export const STAGE_NAMES = [
  'မိတ်ဆက်နှင့် ရည်မှန်းချက် (Goals)',
  'ဝေါဟာရ လေ့လာခြင်း (Vocabulary)',
  'အကြောင်းအရာနှင့် ကန်ဂျီ (Kanji)',
  'သဒ္ဒါပုံစံများ (Grammar)',
  'နမူနာဝါကျများ (Sentences)',
  'လမ်းညွှန် လေ့ကျင့်ခန်း (Guided Practice)',
  'အလွတ်ပြန်လည်မှတ်မိခြင်း (Active Recall)',
  'စာဖတ်စွမ်းရည် လေ့ကျင့်ခန်း (Reading)',
  'နားထောင်စွမ်းရည် လေ့ကျင့်ခန်း (Listening)',
  'လိုက်ဆိုလေ့ကျင့်ခြင်း (Shadowing)',
  'ကျွမ်းကျင်မှု စစ်ဆေးမေးခွန်းများ (Mastery Questions)',
  'SRS ကတ်များ ထုတ်ယူခြင်း (SRS Cards)',
  'ကျွမ်းကျင်မှု စာမေးပွဲ (Mastery Test)',
  'အားနည်းချက် ပြန်လည်ကုစားခြင်း (Remediation)',
  'တိုးတက်မှု အခြေအနေ (Progress Update)',
];

export function getMatchingMistakes(pack: LessonPack): N5CommonMistake[] {
  if (pack.level !== 'N5') return [];
  const textCorpus = [
    pack.title,
    pack.module,
    ...pack.grammars.map(
      (g) =>
        `${g.pattern} ${g.formation} ${g.meaning} ${g.meaningMy || ''} ${g.explanation.en} ${g.explanation.my || ''} ${g.commonMistakes.join(' ')}`
    ),
    ...pack.questions.map((q) => `${q.prompt} ${q.choices?.join(' ') || ''}`),
  ]
    .join(' ')
    .toLowerCase();

  const matched = N5_COMMON_MISTAKES_CATALOG.filter((m) => {
    if (
      m.category === 'i_adjective' &&
      (textCorpus.includes('い') ||
        textCorpus.includes('寒') ||
        textCorpus.includes('adjective') ||
        textCorpus.includes('かった') ||
        textCorpus.includes('でした'))
    ) {
      return true;
    }
    if (
      m.category === 'na_adjective' &&
      (textCorpus.includes('きれい') ||
        textCorpus.includes('好き') ||
        textCorpus.includes('綺麗') ||
        textCorpus.includes('な-adj'))
    ) {
      return true;
    }
    if (
      m.category === 'verb_state' &&
      (textCorpus.includes('知っ') || textCorpus.includes('しって') || textCorpus.includes('てい'))
    ) {
      return true;
    }
    if (
      m.category === 'wear_verb' &&
      (textCorpus.includes('着る') ||
        textCorpus.includes('かぶる') ||
        textCorpus.includes('帽子') ||
        textCorpus.includes('服'))
    ) {
      return true;
    }
    if (
      m.category === 'particle_reciprocal' &&
      (textCorpus.includes('結婚') || textCorpus.includes('と') || textCorpus.includes('particle'))
    ) {
      return true;
    }
    if (
      m.category === 'particle_motion' &&
      (textCorpus.includes('道') ||
        textCorpus.includes('行く') ||
        textCorpus.includes('ကို') ||
        textCorpus.includes('သို့'))
    ) {
      return true;
    }
    if (
      m.category === 'irregular_verb' &&
      (textCorpus.includes('来る') ||
        textCorpus.includes('くる') ||
        textCorpus.includes('こない') ||
        textCorpus.includes('きない'))
    ) {
      return true;
    }
    if (
      m.category === 'manner_particle' &&
      (textCorpus.includes('歩い') || textCorpus.includes('で') || textCorpus.includes('manner'))
    ) {
      return true;
    }
    return false;
  });

  return matched.length > 0 ? matched : [N5_COMMON_MISTAKES_CATALOG[0]];
}

export function getMatchingMistakeForQuestion(q?: Question): N5CommonMistake | null {
  if (!q) return null;
  const qText = `${q.prompt} ${q.choices?.join(' ') || ''} ${q.explanation || ''}`.toLowerCase();
  for (const m of N5_COMMON_MISTAKES_CATALOG) {
    if (
      qText.includes(m.incorrect.replace('× ', '').toLowerCase()) ||
      qText.includes(m.correct.replace('○ ', '').toLowerCase()) ||
      (m.category === 'i_adjective' &&
        (qText.includes('寒い') || qText.includes('かった') || qText.includes('でした'))) ||
      (m.category === 'na_adjective' && (qText.includes('きれい') || qText.includes('好き'))) ||
      (m.category === 'verb_state' && qText.includes('知っ')) ||
      (m.category === 'wear_verb' &&
        (qText.includes('帽子') || qText.includes('かぶる') || qText.includes('着る'))) ||
      (m.category === 'particle_reciprocal' && qText.includes('結婚')) ||
      (m.category === 'particle_motion' && (qText.includes('道') || qText.includes('橋'))) ||
      (m.category === 'irregular_verb' && (qText.includes('来ない') || qText.includes('くる'))) ||
      (m.category === 'manner_particle' && qText.includes('歩いて'))
    ) {
      return m;
    }
  }
  return null;
}
