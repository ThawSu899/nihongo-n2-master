import { db } from '../data/db/dexie-db';
import { SRSCard } from '../domain/models/types';

export interface MineDrillSrsInput {
  idSuffix: string;
  lessonId: string;
  itemType: 'vocab' | 'grammar';
  prompt: string;
  reading: string;
  meaning: string;
  meaningMyanmar?: string;
  exampleSentence?: string;
}

/**
 * Inserts a weak or missed drill item into the learner's local SRS deck queue.
 */
export async function addDrillItemToSrs(input: MineDrillSrsInput): Promise<boolean> {
  try {
    const cleanId = `drill_${input.idSuffix}_${input.prompt.slice(0, 12)}`;
    const card: SRSCard = {
      id: cleanId,
      itemId: cleanId,
      lessonId: input.lessonId,
      itemType: input.itemType,
      facet: 'meaning',
      prompt: input.prompt,
      reading: input.reading,
      meaning: input.meaning,
      meaningMyanmar: input.meaningMyanmar || input.meaning,
      exampleSentence: input.exampleSentence || input.prompt,
      state: 'new',
      intervalDays: 1,
      repetition: 0,
      stability: 1.0,
      difficulty: 3,
      lapses: 0,
      isLeech: false,
      due: new Date().toISOString(),
    };
    await db.srs_cards.put(card);
    return true;
  } catch {
    return false;
  }
}
