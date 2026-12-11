import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import {
  EvacuationShelterCard,
  filterSheltersByKeyword,
  filterSheltersWithinRadius,
  ShelterRadiusEmptyNotice,
  ShelterRadiusModal,
  ShelterSearchBar,
  ShelterSearchEmptyNotice,
  shouldShowRadiusEmptyNotice,
  useEvacuationShelters,
  useShelterRadiusStore,
  useShelterSearchStore,
} from '@/features/evacuation';
import type { EvacuationShelter } from '@/features/evacuation';
import type { Spot } from '@/features/tourism';
import { WEATHER_MARK_HEIGHT, WeatherMark } from '@/features/weather';
import {
  filterSpotsByKeyword,
  SpotSearchBar,
  SpotSearchEmptyNotice,
  useRecordSpotView,
  useSpotSearchStore,
  useSpots,
} from '@/features/tourism';
import { Spacing } from '@/shared/config';
import { confirmOpenDirections } from '@/shared/lib/directions';
import { getDistanceKm, useCurrentLocation } from '@/shared/lib/geo';
import {
  LocationServicesModal,
  Map,
  MAP_FLOATING_BUTTON_SIZE,
  MAP_SEARCH_BAR_HEIGHT,
  ThemedView,
} from '@/shared/ui';
import type { MapMarker } from '@/shared/ui';

import { useRoute } from '../../application/use-route';
import { useMapModeStore } from '../../store/use-map-mode-store';
import { styles } from '../styles/map-screen.styles';
import { MapModeToggle } from './map-mode-toggle';
import { MapSettingsButton } from './map-settings-button';
import { RouteAttribution } from './route-attribution';
import { SpotCard } from './spot-card';

export function MapScreen() {
  const { t } = useTranslation();
  const { coords, servicesDisabled, permissionDenied } = useCurrentLocation();
  const mapMode = useMapModeStore((state) => state.mapMode);
  const setMapMode = useMapModeStore((state) => state.setMapMode);
  const selectedRadiusKm = useShelterRadiusStore((state) => state.selectedRadiusKm);
  const spotSearchKeyword = useSpotSearchStore((state) => state.keyword);
  const shelterSearchKeyword = useShelterSearchStore((state) => state.keyword);
  const { data: spots } = useSpots();
  const {
    data: shelters,
    isPending: isSheltersPending,
    isError: isSheltersError,
  } = useEvacuationShelters();
  const { spotId, shelterId, requestedAt } = useLocalSearchParams<{
    spotId?: string;
    shelterId?: string;
    requestedAt?: string;
  }>();
  const [selectedSpot, setSelectedSpot] = useState<Spot | null>(null);
  const [selectedShelter, setSelectedShelter] = useState<EvacuationShelter | null>(null);
  const [appliedSpotRequest, setAppliedSpotRequest] = useState<string | undefined>(undefined);
  const [appliedShelterRequest, setAppliedShelterRequest] = useState<string | undefined>(undefined);
  // 観光地一覧の「経路」から spotId 付きで遷移してきたスポットの id。検索キーワードに一致しなくても
  // 選択を維持するため、#787 の検索結果による自動解除から除外する（pinnedShelterId と対称）。
  const [pinnedSpotId, setPinnedSpotId] = useState<string | undefined>(undefined);
  // 住所タップ経由で選択された避難所の id。圏外でも選択を維持するため #594 の自動解除から除外する。
  const [pinnedShelterId, setPinnedShelterId] = useState<string | undefined>(undefined);
  const [showServicesModal, setShowServicesModal] = useState(false);
  const [isRadiusModalOpen, setIsRadiusModalOpen] = useState(false);

  // 一度でも現在地が取れたあとに、位置情報が使えなくなった瞬間だけモーダルを開く。
  // iOS ではサービスのグローバルオフが権限拒否として返ることもあるため、
  // servicesDisabled / permissionDenied のどちらでもオフとして扱う。
  // オフの間は coords が null になり、現在地ピンは地図上から消える。
  const wasLocationAvailable = useRef(false);
  useEffect(() => {
    if (coords) {
      wasLocationAvailable.current = true;
      return;
    }
    if ((servicesDisabled || permissionDenied) && wasLocationAvailable.current) {
      setShowServicesModal(true);
    }
  }, [coords, servicesDisabled, permissionDenied]);

  const handleCloseServicesModal = useCallback(() => {
    setShowServicesModal(false);
  }, []);

  // 詳細画面から戻ってきたときだけ地図のマーカーを作り直す（タブ切替での再フォーカスは対象外）。
  // 画面遷移中はネイティブの地図ビューが一旦切り離され、再アタッチ時にピンの表示が
  // ズレることがあるため（#740）、詳細画面への遷移直前に立てたフラグを再フォーカス時に見て、
  // markerResyncKey を変えてマーカーの React key を変化させ、ネイティブマーカーを作り直させる。
  const [markerResyncKey, setMarkerResyncKey] = useState(0);
  const pendingMarkerResync = useRef(false);
  useFocusEffect(
    useCallback(() => {
      if (!pendingMarkerResync.current) return;
      pendingMarkerResync.current = false;
      setMarkerResyncKey((key) => key + 1);
    }, []),
  );

  // markerResyncKey とは別に持つ、Map 内の MapView 自体の React key（#802）。増やすと地図全体が
  // ネイティブごと作り直される。観光一覧/避難所一覧からの遷移で mapMode が切り替わる瞬間だけ発火する
  // （頻度の低い操作に限定する。MapView は initialRegion しか持たないため、作り直すたびにカメラ位置が
  // 初期表示に戻ってしまい、markerResyncKey（#740、詳細画面から戻るたびに発火）と共用すると
  // そちらの操作でも毎回カメラ位置がリセットされてしまうため、意図的に別の state にしている）。
  const [mapRemountKey, setMapRemountKey] = useState(0);

  const handleOpenRadiusModal = useCallback(() => {
    setIsRadiusModalOpen(true);
  }, []);

  const handleCloseRadiusModal = useCallback(() => {
    setIsRadiusModalOpen(false);
  }, []);

  // 現在地から選択中の半径以内の避難所（#594、#676）。「無制限」（selectedRadiusKm === null）の
  // ときは絞り込まず全件を対象にする。
  const sheltersWithinRadius = useMemo(() => {
    if (selectedRadiusKm === null) return shelters ?? [];
    return filterSheltersWithinRadius(shelters ?? [], coords, selectedRadiusKm);
  }, [shelters, coords, selectedRadiusKm]);

  // 半径内 かつ 検索バーのキーワードに名前が一致する避難所（#862）。マーカーと選択解除判定で共有する。
  // キーワードが空のときは filterSheltersByKeyword が全件を返すので、半径内の全件になる。
  const visibleShelters = useMemo(
    () => filterSheltersByKeyword(sheltersWithinRadius, shelterSearchKeyword),
    [sheltersWithinRadius, shelterSearchKeyword],
  );

  // 現在地から選択中の半径内に避難所が1件も無いときの半径（km）。案内を出さないときは null（#702）。
  // 判定自体（現在地なし・データ自体が空・住所タップ等での圏外ピン留め表示中は対象外）は
  // shouldShowRadiusEmptyNotice に切り出し、ここでは「無制限」選択時のみ追加で除外する。
  // 半径内に1件も無ければキーワード検索しても無駄なので、下の JSX でキーワード0件案内（#863）より優先する。
  const emptyRadiusKm =
    selectedRadiusKm !== null &&
    shouldShowRadiusEmptyNotice({
      coords,
      totalShelterCount: shelters?.length ?? 0,
      withinRadiusCount: sheltersWithinRadius.length,
      isPending: isSheltersPending,
      isError: isSheltersError,
      hasSelectedShelter: selectedShelter !== null,
    })
      ? selectedRadiusKm
      : null;

  // 検索バーのキーワードで絞り込んだ観光スポット一覧（#787）。マーカーと選択解除判定で共有する。
  // キーワードが空のときは filterSpotsByKeyword が全件を返す。
  const visibleSpots = useMemo(
    () => filterSpotsByKeyword(spots ?? [], spotSearchKeyword),
    [spots, spotSearchKeyword],
  );

  // 地図モードに応じて表示するピンを出し分ける。
  // tourism: 観光名所（visibleSpots）／evacuation: 避難所（useEvacuationShelters）。
  // mapMode は zustand ストアなので、モード切替で即座に markers が再計算・再描画される。
  const markers = useMemo<MapMarker[]>(() => {
    if (mapMode === 'evacuation') {
      // 住所タップで選択された避難所が圏外または検索結果外（visibleShelters に無い）でも、
      // 必ずピンを出す（#862）。
      const pinnedOutOfResults =
        selectedShelter && !visibleShelters.some((shelter) => shelter.id === selectedShelter.id)
          ? [selectedShelter]
          : [];
      return [...visibleShelters, ...pinnedOutOfResults].map((shelter) => ({
        id: shelter.id,
        coordinate: shelter.coordinates,
        title: shelter.name,
        description: shelter.address,
        variant: 'evacuation',
      }));
    }
    // 「経路」から遷移してきたスポットが検索結果に無くても、必ずピンを出す（#787、避難所と対称）。
    const pinnedOutOfResults =
      selectedSpot && !visibleSpots.some((spot) => spot.id === selectedSpot.id)
        ? [selectedSpot]
        : [];
    return [...visibleSpots, ...pinnedOutOfResults].map((spot) => ({
      id: spot.id,
      coordinate: spot.coordinates,
      title: spot.name,
    }));
  }, [mapMode, visibleSpots, visibleShelters, selectedShelter, selectedSpot]);

  // 観光地リストの「経路」ボタンから spotId 付きで遷移してきたら、その地点を選択状態にする。
  // render 中に前回適用した遷移と比較して反映する（effect 内 setState を避ける公式パターン）。
  // 地図タブはマウントされたままなので、spotId だけで比較すると同じスポットへの再遷移
  // （カードを閉じたあとにもう一度「経路」を押す等）が適用済み扱いになりカードが出ない。
  // そのため遷移ごとに変わる requestedAt と組み合わせ、押下のたびに一度だけ適用する。
  // spots が後から読み込まれた場合も、該当スポットが見つかった時点で一度だけ適用される。
  // spotId は観光導線からのみ渡るため、観光モードのときだけ適用する（避難モードのままなら下の effect が切り替える）。
  const spotRequest = spotId ? `${spotId}:${requestedAt ?? ''}` : undefined;
  if (mapMode === 'tourism' && spotRequest && spotRequest !== appliedSpotRequest) {
    const spot = spots?.find((candidate) => candidate.id === spotId);
    if (spot) {
      setAppliedSpotRequest(spotRequest);
      setSelectedSpot(spot);
      setPinnedSpotId(spot.id);
    }
  }

  // 避難モードのまま残っていても選択できるよう観光モードへ切り替える。他コンポーネントも見るストアの
  // 更新なので render 中ではなく effect で行う（render 中だと React が警告を出す）。
  useEffect(() => {
    if (mapMode !== 'tourism' && spotRequest && spotRequest !== appliedSpotRequest) {
      // 観光一覧からの遷移で mapMode が切り替わる瞬間、地図全体を作り直させる（#802）。
      // eslint-disable-next-line react-hooks/set-state-in-effect -- 地図全体の強制再作成が目的の意図的な呼び出し
      setMapRemountKey((key) => key + 1);
      setMapMode('tourism');
    }
  }, [mapMode, spotRequest, appliedSpotRequest, setMapMode]);

  // pinnedSpotId は「経路」遷移時点の検索キーワードに対する例外でしかないため、遷移後にユーザーが
  // 検索キーワードを変更したらピン留めを解除し、通常の「検索結果から外れたら選択解除」に戻す。
  const previousSpotSearchKeywordRef = useRef(spotSearchKeyword);
  useEffect(() => {
    if (spotSearchKeyword !== previousSpotSearchKeywordRef.current) {
      previousSpotSearchKeywordRef.current = spotSearchKeyword;
      setPinnedSpotId(undefined);
    }
  }, [spotSearchKeyword]);

  // spotId と対称のパターンで shelterId を適用する（#678）。pinnedShelterId に記録し、圏外でも自動解除されないようにする。
  const shelterRequest = shelterId ? `${shelterId}:${requestedAt ?? ''}` : undefined;
  if (mapMode === 'evacuation' && shelterRequest && shelterRequest !== appliedShelterRequest) {
    const shelter = shelters?.find((candidate) => candidate.id === shelterId);
    if (shelter) {
      setAppliedShelterRequest(shelterRequest);
      setSelectedShelter(shelter);
      setPinnedShelterId(shelter.id);
    }
  }

  // 観光モードのまま残っていても選択できるよう避難モードへ切り替える（spotId と同じ理由で effect 内で行う）。
  useEffect(() => {
    if (mapMode !== 'evacuation' && shelterRequest && shelterRequest !== appliedShelterRequest) {
      // 避難所一覧からの遷移で mapMode が切り替わる瞬間、地図全体を作り直させる（#802）。
      // eslint-disable-next-line react-hooks/set-state-in-effect -- 地図全体の強制再作成が目的の意図的な呼び出し
      setMapRemountKey((key) => key + 1);
      setMapMode('evacuation');
    }
  }, [mapMode, shelterRequest, appliedShelterRequest, setMapMode]);

  // pinnedShelterId は住所タップ遷移時点の条件（圏外・検索キーワード）に対する例外でしかないため、
  // 遷移後にユーザーが避難所の検索キーワードを変えたらピン留めを解除し、通常の
  // 「結果から外れたら選択解除」に戻す（#862、pinnedSpotId と対称）。
  const previousShelterSearchKeywordRef = useRef(shelterSearchKeyword);
  useEffect(() => {
    if (shelterSearchKeyword !== previousShelterSearchKeywordRef.current) {
      previousShelterSearchKeywordRef.current = shelterSearchKeyword;
      setPinnedShelterId(undefined);
    }
  }, [shelterSearchKeyword]);

  // モード切替時は前モードの選択を解除する（保持すると戻ったとき未操作のカードが再表示されるため）。
  if (mapMode !== 'tourism' && selectedSpot !== null) {
    setSelectedSpot(null);
    setPinnedSpotId(undefined);
  }
  if (mapMode !== 'evacuation' && selectedShelter !== null) {
    setSelectedShelter(null);
    setPinnedShelterId(undefined);
  }
  // 避難所の表示半径設定モーダルも避難所モード専用なので、モードが外れたら閉じる
  // （保持すると観光モードへ切り替わった後も避難所向けモーダルが残ってしまうため）。
  if (mapMode !== 'evacuation' && isRadiusModalOpen) {
    setIsRadiusModalOpen(false);
  }

  // 現在地更新・検索キーワードの入力などで選択中の避難所が表示対象外（圏外または検索結果外）に
  // なったら選択を解除する。地図にピンが無い避難所をカード・経路が指し続ける不整合を防ぐ
  // （#594、#862）。ただし住所タップ経由で選択された避難所（pinnedShelterId）は維持する。
  if (
    mapMode === 'evacuation' &&
    selectedShelter !== null &&
    selectedShelter.id !== pinnedShelterId &&
    !visibleShelters.some((shelter) => shelter.id === selectedShelter.id)
  ) {
    setSelectedShelter(null);
  }

  // 検索キーワードの入力で選択中のスポットが絞り込み結果から外れたら選択を解除する（#787）。
  // 地図にピンが無いスポットをカードが指し続ける不整合を防ぐ（#594 と同じ考え方）。
  // ただし「経路」から遷移してきたスポット（pinnedSpotId）はキーワードに一致しなくても維持する。
  if (
    mapMode === 'tourism' &&
    selectedSpot !== null &&
    selectedSpot.id !== pinnedSpotId &&
    !visibleSpots.some((spot) => spot.id === selectedSpot.id)
  ) {
    setSelectedSpot(null);
  }

  // 経路の目的地は現在モードの選択地点（観光=スポット / 避難=避難所）。
  const routeDestination =
    mapMode === 'tourism' ? selectedSpot?.coordinates : selectedShelter?.coordinates;
  // 地図上で強調表示するピンの id も同じ選択地点を使う（タップ・「経路」ボタン・住所タップのどの経路で
  // 選択されても selectedSpot/selectedShelter に集約されるため、ここから渡すだけで #750 の強調表示に反映される）。
  const selectedMarkerId = mapMode === 'tourism' ? selectedSpot?.id : selectedShelter?.id;
  const { data: route } = useRoute(coords, routeDestination);

  const selectedDistanceKm = useMemo(() => {
    if (!selectedSpot || !coords) return null;
    return getDistanceKm(
      { latitude: coords.latitude, longitude: coords.longitude },
      selectedSpot.coordinates,
    );
  }, [coords, selectedSpot]);

  const handleMarkerPress = useCallback(
    (marker: MapMarker) => {
      if (mapMode === 'evacuation') {
        const shelter = shelters?.find((candidate) => candidate.id === marker.id);
        if (shelter) {
          setSelectedShelter(shelter);
          // ピン留め中の避難所自身の再タップでは解除しない（解除すると #594 の圏外判定で即座に消えてしまう）。
          if (marker.id !== pinnedShelterId) {
            setPinnedShelterId(undefined);
          }
        }
        return;
      }
      const spot = spots?.find((candidate) => candidate.id === marker.id);
      if (spot) {
        setSelectedSpot(spot);
        // ピン留め中のスポット自身の再タップでは解除しない（解除すると検索結果外れ判定で即座に消えてしまう）。
        if (marker.id !== pinnedSpotId) {
          setPinnedSpotId(undefined);
        }
      }
    },
    [mapMode, spots, shelters, pinnedShelterId, pinnedSpotId],
  );

  const handleClearRoute = useCallback(() => {
    setSelectedSpot(null);
    setPinnedSpotId(undefined);
  }, []);

  const handleClearShelter = useCallback(() => {
    setSelectedShelter(null);
    setPinnedShelterId(undefined);
  }, []);

  const recordSpotView = useRecordSpotView();

  // スポットカードの「詳細」から移るときに閲覧を 1 回数える（#835）。詳細から戻ったときは数えない。
  const handleOpenDetail = useCallback(() => {
    if (!selectedSpot) return;
    pendingMarkerResync.current = true;
    recordSpotView(selectedSpot.id);
    router.push({ pathname: '/tourism/[id]', params: { id: selectedSpot.id } });
  }, [selectedSpot, recordSpotView]);

  const handleOpenShelterDetail = useCallback(() => {
    if (!selectedShelter) return;
    pendingMarkerResync.current = true;
    router.push({ pathname: '/evacuation/[id]', params: { id: selectedShelter.id } });
  }, [selectedShelter]);

  const handleStartNavigation = useCallback(() => {
    if (!selectedSpot) return;
    confirmOpenDirections(t, selectedSpot.coordinates, { origin: coords });
  }, [selectedSpot, coords, t]);

  // 半径内に避難所が無いときの案内から、近い順に並んだ避難所一覧（隠しタブ）へ移動する（#703）。
  // ホームのショートカットと同じ遷移方法（navigate）で、タブの戻り履歴を汚さない。
  const handleOpenNearestShelterList = useCallback(() => {
    router.navigate('/(tabs)/evacuation');
  }, []);

  return (
    <ThemedView style={styles.container}>
      <Map
        style={styles.map}
        currentLocation={coords}
        markers={markers}
        onMarkerPress={handleMarkerPress}
        routeCoordinates={route?.coordinates}
        markerResyncKey={markerResyncKey}
        mapRemountKey={mapRemountKey}
        selectedMarkerId={selectedMarkerId}
      />

      {/* 検索バーは観光・避難所でそれぞれの検索バーを出し分ける（#786、#861）。
          天気マーク（#783）はどちらのモードでも検索バー直下に置く。0 件の案内（#788、#863、#702）は
          さらにその下へずらして重ならないようにする。避難所は半径内に1件も無いとき（#702）を
          キーワード0件案内（#863）より優先し、どちらかしか出さない（emptyRadiusKm 参照）。 */}
      {mapMode === 'tourism' ? <SpotSearchBar /> : <ShelterSearchBar />}
      <WeatherMark topOffset={MAP_SEARCH_BAR_HEIGHT + Spacing.two} />
      {mapMode === 'tourism' ? (
        <SpotSearchEmptyNotice topOffset={WEATHER_MARK_HEIGHT + Spacing.two} />
      ) : emptyRadiusKm !== null ? (
        <ShelterRadiusEmptyNotice
          radiusKm={emptyRadiusKm}
          topOffset={WEATHER_MARK_HEIGHT + Spacing.two}
          onPressShowList={handleOpenNearestShelterList}
        />
      ) : (
        <ShelterSearchEmptyNotice
          resultCount={visibleShelters.length}
          isPending={isSheltersPending}
          isError={isSheltersError}
          topOffset={WEATHER_MARK_HEIGHT + Spacing.two}
        />
      )}

      <MapModeToggle />

      {/* 避難所の表示半径設定は避難所モードのときだけ意味を持つため、このモードでのみ表示する（#672）。
          検索バーの右横に並ぶよう、検索バーの縦中央に揃える（#861）。 */}
      {mapMode === 'evacuation' ? (
        <MapSettingsButton
          onPress={handleOpenRadiusModal}
          topOffset={(MAP_SEARCH_BAR_HEIGHT - MAP_FLOATING_BUTTON_SIZE) / 2}
        />
      ) : null}

      {/* 経路を描画しているときだけ OSM / ORS の帰属表示を出す（ODbL）。 */}
      {route?.coordinates ? <RouteAttribution /> : null}

      {mapMode === 'tourism' && selectedSpot ? (
        <SpotCard
          spot={selectedSpot}
          distanceKm={selectedDistanceKm}
          onClose={handleClearRoute}
          onDetail={handleOpenDetail}
          onNavigate={handleStartNavigation}
        />
      ) : null}

      {mapMode === 'evacuation' && selectedShelter ? (
        <EvacuationShelterCard
          shelter={selectedShelter}
          currentLocation={coords}
          onClose={handleClearShelter}
          onDetail={handleOpenShelterDetail}
        />
      ) : null}

      <LocationServicesModal visible={showServicesModal} onClose={handleCloseServicesModal} />

      <ShelterRadiusModal visible={isRadiusModalOpen} onClose={handleCloseRadiusModal} />
    </ThemedView>
  );
}
