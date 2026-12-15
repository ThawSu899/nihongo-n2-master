import { CURATED_DOKKAI_CATALOG, DokkaiPassageModel } from '../../../domain/assessment/dokkai-catalog';
import dokkaiPassagesSupplementJson from '../../../../content/supplements/dokkai-passages.json';

export const SUPPLEMENT_DOKKAI_PASSAGES: DokkaiPassageModel[] = (
  (dokkaiPassagesSupplementJson as { passages?: DokkaiPassageModel[] }).passages ?? []
);

export const ALL_DOKKAI_PASSAGES: DokkaiPassageModel[] = [
  ...CURATED_DOKKAI_CATALOG,
  ...SUPPLEMENT_DOKKAI_PASSAGES,
];
