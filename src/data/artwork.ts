import type { HoverFinish } from '../utils/cardTilt';

export interface ArtworkSpec {
  label: string;
  value: string;
}

export interface ArtworkItem {
  id: string;
  englishTitle: string;
  koreanTitle: string;
  edition: string;
  location: string;
  year: string;
  summary: string;
  curatorialNote: string;
  cameraSummary: string;
  imageSrc: string;
  imageAlt: string;
  specs: ArtworkSpec[];
}

export interface FinishOption {
  id: HoverFinish;
  label: string;
  shortHint: string;
}

export const FEATURED_ARTWORK: ArtworkItem = {
  id: 'solstice-tide-04',
  englishTitle: 'Solstice Tide',
  koreanTitle: '윤슬의 잔상',
  edition: 'Edition 04 / 25',
  location: 'Jeju Basalt Coast',
  year: '2026',
  summary: '해 질 녘 현무암 해안에 마지막으로 머무는 호박빛 수평선과 젖은 조약돌의 결을 담았습니다.',
  curatorialNote:
    '푸른 어스름이 바다를 덮기 직전, 수면 위로 길게 번지는 금빛 잔광은 불과 몇 분 만에 사라집니다. 중형 필름의 깊은 암부 계조를 통해 빛이 물결에 부서지며 만들어내는 고요한 리듬을 아카이벌 피그먼트 프린트로 정착시켰습니다.',
  cameraSummary: 'Hasselblad · 80mm f/2.8',
  imageSrc: '/src/assets/images/card_solstice_tide_1796712536358.jpg',
  imageAlt: '해 질 녘 제주 현무암 해안 위로 금빛 노을이 반사되는 고요한 바다 풍경 사진',
  specs: [
    { label: '카메라', value: 'Hasselblad 500C/M' },
    { label: '렌즈', value: 'Planar 80mm f/2.8' },
    { label: '인화 방식', value: 'Archival Pigment on Baryta' },
    { label: '프린트 크기', value: '600 × 800 mm' },
  ],
};

export const FORGE_ARTWORK: ArtworkItem = {
  id: 'ember-anvil-07',
  englishTitle: 'Ember & Anvil',
  koreanTitle: '불씨의 잔열',
  edition: 'Edition 07 / 25',
  location: 'Dudley Old Forge',
  year: '2026',
  summary: '망치질이 멈춘 황혼의 대장간, 식어가는 화덕의 호박빛 잔열과 묵직한 모루 위의 적막을 담았습니다.',
  curatorialNote:
    '하루의 담금질이 끝난 뒤 푸른 어스름이 스며든 작업실에는 숯불의 마지막 온기만이 낮게 머뭅니다. 세월의 결이 내려앉은 무쇠 모루와 단조 도구 위로 스치는 붉은빛의 미세한 경계를 중형 필름의 깊은 암부로 기록했습니다.',
  cameraSummary: 'Hasselblad · 50mm f/4',
  imageSrc: '/src/assets/images/card_ember_anvil_1796784196501.jpg',
  imageAlt: '푸른 어스름 속 고요한 옛 대장간의 무쇠 모루와 화덕에서 은은하게 타오르는 호박빛 불씨 사진',
  specs: [
    { label: '카메라', value: 'Hasselblad 500C/M' },
    { label: '렌즈', value: 'Distagon 50mm f/4' },
    { label: '인화 방식', value: 'Archival Pigment on Baryta' },
    { label: '프린트 크기', value: '600 × 800 mm' },
  ],
};

export const BLACKSMITH_ARTWORK: ArtworkItem = {
  id: 'tempered-dusk-11',
  englishTitle: 'Tempered Dusk',
  koreanTitle: '불티의 잔영',
  edition: 'Edition 11 / 25',
  location: 'Black Country Smithy',
  year: '2026',
  summary: '어둠 속에 선 대장장이의 고요한 뒷모습과 망치 끝에 튀어 오른 호박빛 불티의 찰나를 담았습니다.',
  curatorialNote:
    '무거운 쇠망치가 달궈진 강철을 내리치는 찰나, 어두운 작업실의 정적을 가르며 가느다란 호박빛 불티가 흩어집니다. 깊은 블루아워 암부 속에 잠긴 장인의 뒷모습과 앞자락에만 아스라이 스치는 반사광의 경계를 중형 필름으로 포착했습니다.',
  cameraSummary: 'Hasselblad · 110mm f/2',
  imageSrc: '/src/assets/images/card_tempered_dusk_1796788931307.jpg',
  imageAlt: '어두운 대장간 속 망치질하는 대장장이의 뒷모습 실루엣과 앞자락에 은은하게 비치는 호박빛 불티 반사광 사진',
  specs: [
    { label: '카메라', value: 'Hasselblad 500C/M' },
    { label: '렌즈', value: 'Planar 110mm f/2' },
    { label: '인화 방식', value: 'Archival Pigment on Baryta' },
    { label: '프린트 크기', value: '600 × 800 mm' },
  ],
};

export const ATELIER_ARTWORK: ArtworkItem = {
  id: 'vesper-prism-14',
  englishTitle: 'Vesper Prism',
  koreanTitle: '빛결의 잔광',
  edition: 'Edition 14 / 25',
  location: 'Marais Glass Studio',
  year: '2026',
  summary: '황혼이 스민 아틀리에 창가, 수공 유리 기물과 프리즘 모서리를 스치는 호박빛 사광을 담았습니다.',
  curatorialNote:
    '해가 기울기 직전 높은 격자창을 통과한 가느다란 사광이 깊은 푸른 어둠 속 공기를 가릅니다. 입으로 불어 만든 스모크 유리 기물과 황동 프리즘에 머물다 흩어지는 온기 어린 빛의 굴절을 중형 필름의 고요한 계조로 인화했습니다.',
  cameraSummary: 'Hasselblad · 60mm f/3.5',
  imageSrc: '/src/assets/images/card_vesper_prism_1796789525871.jpg',
  imageAlt: '푸른 황혼의 파리 옛 유리 공방 창가에서 비스듬히 내려온 금빛 사광이 유리 기물과 프리즘에 반사되는 사진',
  specs: [
    { label: '카메라', value: 'Hasselblad 500C/M' },
    { label: '렌즈', value: 'Distagon 60mm f/3.5' },
    { label: '인화 방식', value: 'Archival Pigment on Baryta' },
    { label: '프린트 크기', value: '600 × 800 mm' },
  ],
};

export const EXHIBITION_ARTWORKS: ArtworkItem[] = [
  FEATURED_ARTWORK,
  FORGE_ARTWORK,
  BLACKSMITH_ARTWORK,
  ATELIER_ARTWORK,
];

export const FINISH_OPTIONS: FinishOption[] = [
  {
    id: 'prism',
    label: '프리즘 광택',
    shortHint: '입체 틸트와 은은한 포일 프리즘 반사',
  },
  {
    id: 'crystal',
    label: '유리 굴절',
    shortHint: '선명한 스페큘러 글레어와 깊은 패럴랙스',
  },
  {
    id: 'velvet',
    label: '벨벳 조명',
    shortHint: '따뜻한 갤러리 스포트라이트와 부드러운 부양감',
  },
];
