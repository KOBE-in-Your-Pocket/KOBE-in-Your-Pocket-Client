import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet } from 'react-native';

const CROWN_COLOR = '#F5A623';

/** 王冠アイコンの大きさ。ボタン（RANKING_BUTTON_SIZE）の中に収まる範囲で大きめにする。 */
const CROWN_ICON_SIZE = 32;

/**
 * ボタン一辺の大きさ。タブの右上に固定表示したときにジャンル行の横スクロールと
 * 重ならないよう、widgets/list 側がこの大きさを基に余白を確保する（#844）。
 */
export const RANKING_BUTTON_SIZE = 40;

/**
 * 観光一覧の右上に置く、人気ランキング画面への入口（王冠マーク、#844）。
 */
export function SpotRankingButton() {
  const { t } = useTranslation();

  return (
    <Pressable
      style={styles.button}
      onPress={() => router.push('/tourism/ranking')}
      accessibilityRole="button"
      accessibilityLabel={t('tourism.ranking.title')}
    >
      <SymbolView
        name={{ ios: 'crown.fill', android: 'crown', web: 'crown' }}
        tintColor={CROWN_COLOR}
        size={CROWN_ICON_SIZE}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: RANKING_BUTTON_SIZE,
    height: RANKING_BUTTON_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
