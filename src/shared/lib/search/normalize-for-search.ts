// NFKC で全角英数・半角カタカナ等を正準形に統一してから小文字化し、表記の違いを吸収する。
export function normalizeForSearch(value: string): string {
  return value.normalize('NFKC').toLowerCase().trim();
}
