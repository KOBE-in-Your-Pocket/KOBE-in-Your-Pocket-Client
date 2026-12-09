import { normalizeForSearch } from '@/shared/lib/search';

import type { EvacuationShelter } from '../../domain/evacuation-shelter';

/**
 * 避難所一覧を名前の部分一致で絞り込む純粋関数（#859）。
 * 観光の filterSpotsByKeyword と同じく、大文字・小文字、全角・半角、前後の空白は区別しない。
 * キーワードが空（空白のみを含む）なら全件を返す。
 */
export function filterSheltersByKeyword(
  shelters: EvacuationShelter[],
  keyword: string,
): EvacuationShelter[] {
  const normalizedKeyword = normalizeForSearch(keyword);
  if (normalizedKeyword === '') return shelters;
  return shelters.filter((shelter) => normalizeForSearch(shelter.name).includes(normalizedKeyword));
}
