import { filterSheltersByKeyword } from '../filter-shelters-by-keyword';

import type { EvacuationShelter } from '../../../domain/evacuation-shelter';

const makeShelter = (id: string, name: string = id): EvacuationShelter => ({
  id,
  name,
  address: '',
  coordinates: { latitude: 0, longitude: 0 },
  type: 'designated',
  facilityCategory: 'school',
  media: { imageUrl: '' },
  accessible: false,
});

const KEYWORD_SHELTERS: EvacuationShelter[] = [
  makeShelter('kobe-elementary-school', '神戸小学校'),
  makeShelter('kitano-community-center', '北野地域福祉センター'),
  makeShelter('chuo-gymnasium', '中央体育館'),
];

describe('filterSheltersByKeyword', () => {
  it('名前の一部が一致する避難所だけを返す', () => {
    const result = filterSheltersByKeyword(KEYWORD_SHELTERS, '小学校');

    expect(result).toHaveLength(1);
    expect(result[0].id).toBe('kobe-elementary-school');
  });

  it('大文字・小文字が違っても一致する', () => {
    const shelters = [makeShelter('school', 'Kobe School')];

    expect(filterSheltersByKeyword(shelters, 'school')).toHaveLength(1);
    expect(filterSheltersByKeyword(shelters, 'SCHOOL')).toHaveLength(1);
  });

  it('全角・半角が違っても一致する', () => {
    const shelters = [makeShelter('school', 'Kobe School')];

    expect(filterSheltersByKeyword(shelters, 'ＳＣＨＯＯＬ')).toHaveLength(1);
  });

  it('前後の空白は無視する', () => {
    const result = filterSheltersByKeyword(KEYWORD_SHELTERS, '  中央体育館  ');

    expect(result).toHaveLength(1);
    expect(result[0].id).toBe('chuo-gymnasium');
  });

  it('キーワードが空のときは全件を返す', () => {
    expect(filterSheltersByKeyword(KEYWORD_SHELTERS, '')).toHaveLength(KEYWORD_SHELTERS.length);
  });

  it('キーワードが空白だけのときは全件を返す', () => {
    expect(filterSheltersByKeyword(KEYWORD_SHELTERS, '   ')).toHaveLength(KEYWORD_SHELTERS.length);
  });

  it('一致する避難所がない場合は空配列を返す', () => {
    expect(filterSheltersByKeyword(KEYWORD_SHELTERS, '存在しない')).toHaveLength(0);
  });

  it('入力配列の順序を保つ', () => {
    const result = filterSheltersByKeyword(KEYWORD_SHELTERS, '');

    expect(result.map((s) => s.id)).toEqual(KEYWORD_SHELTERS.map((s) => s.id));
  });
});
