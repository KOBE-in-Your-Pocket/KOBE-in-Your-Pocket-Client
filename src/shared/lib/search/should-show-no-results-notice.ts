/**
 * 検索キーワードによる絞り込みで0件案内を出すべきかを判定する（#863、#788 の判定ロジックを共通化）。
 * キーワードが空、読み込み中、取得エラーのときは出さない。
 */
export function shouldShowNoResultsNotice(
  keyword: string,
  resultCount: number,
  isPending: boolean,
  isError: boolean,
): boolean {
  return keyword.trim() !== '' && !isPending && !isError && resultCount === 0;
}
