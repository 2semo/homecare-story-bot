/**
 * prompts.ts — Claude 프롬프트 템플릿
 *
 * 핵심 설계 원칙:
 * 상담원 인터뷰 시 겸손·소극적 표현("운이 좋았어요", "우연히", "고객이 먼저")을
 * 감지하면, 상품별 기본 영업 활동(권유·연출물POP·샘플·상담내용)을 자동으로
 * 보완하여 완성도 높은 스토리를 생성한다.
 */

import { getProductById } from '@/lib/products'
import type { ProductId } from '@/types/product'

// ─────────────────────────────────────────────
// 겸손/소극적 표현 패턴 (프롬프트에 직접 포함)
// ─────────────────────────────────────────────

const HUMBLE_SIGNAL_EXAMPLES = [
  '운이 좋았어요',
  '우연히 됐어요',
  '고객이 먼저 물어봤어요',
  '별거 아닌데요',
  '그냥 됐어요',
  '어떻게 하다 보니',
  '특별한 게 없어요',
  '쉽게 됐어요',
  '자연스럽게 됐어요',
  '잘 모르겠는데요',
].join(', ');

// ─────────────────────────────────────────────
// 상품별 영업 활동 컨텍스트 (겸손 입력 보완용)
// ─────────────────────────────────────────────

const PRODUCT_SALES_CONTEXT: Record<
  string,
  {
    defaultRecommendationMents: string[];
    defaultPOP: string[];
    defaultSamples: string[];
    defaultConsultationPoints: string[];
  }
> = {
  '안전방충망': {
    defaultRecommendationMents: [
      '"고층에 아이나 반려동물 키우신다면 기존 방충망은 한계가 있어요. 이건 직접 당겨봐도 끄떡없거든요."',
      '"1~3층은 방범, 4층 이상은 추락방지까지 동시에 해결돼요."',
      '"미세먼지 걱정도 있으시면 20메쉬 제품으로 한 번에 다 해결하실 수 있어요."',
    ],
    defaultPOP: [
      '방충망 강도 테스트 영상 (손으로 밀어도 안 뚫리는 장면)',
      '추락사고 관련 뉴스 기사/영상',
      '메쉬 두께 비교 샘플판',
    ],
    defaultSamples: [
      '방충망 샘플을 직접 손으로 당겨보며 강도 체험',
      '일반 방충망 vs 안전방충망 두께 직접 비교',
    ],
    defaultConsultationPoints: [
      '층수 확인 → 4층 이상: 추락방지 포커스 / 1~3층: 방범 포커스',
      '아이·반려동물 유무 확인',
      '미세먼지 민감도 확인 → 20메쉬 업셀 여부',
      '시공 개수 확인 → 6개 이상 시 장당 할인 안내',
    ],
  },

  '아파트 유리난간': {
    defaultRecommendationMents: [
      '"저 답답한 철제난간 대신 유리로 바꾸면 거실이 완전히 달라 보여요. 실제 사진 보여드릴게요."',
      '"채광이 두 배는 더 들어와서 낮에 조명 안 켜도 될 정도예요."',
      '"같은 단지 3세대 이상이면 공동구매로 100만원 이상 아끼실 수 있어요."',
    ],
    defaultPOP: [
      '시공 전·후 비교 사진 (철제난간 → 유리난간)',
      '채광 차이 비교 영상',
      '단지별 공동구매 할인표',
    ],
    defaultSamples: [
      '강화유리 샘플로 두께와 투명도 직접 확인',
      '시공 완료 세대 방문 체험 (가능한 경우)',
    ],
    defaultConsultationPoints: [
      '기존 구조 확인 → 철제난간 / 입면분할창 구분',
      '인접 세대 동참 가능 여부 → 공동구매 3세대 조건 확인',
      '방 추가 여부 확인 (추가 시 할인 미적용)',
      '실측 일정 조율',
    ],
  },

  '후퍼옵틱 열차단필름': {
    defaultRecommendationMents: [
      '"여름에 에어컨 틀어도 뜨거운 이유가 창문으로 열이 다 들어오기 때문이에요. 이 필름 하나로 냉방비가 확 줄어요."',
      '"UV 차단까지 돼서 소파, 바닥재 색 안 바래요. 한 번 붙이면 평생 보증이에요."',
      '"HC50 시그니처는 나노세라믹 기술이라 일반 필름이랑 차원이 달라요. 실제 열 차단 시연 보여드릴게요."',
    ],
    defaultPOP: [
      '열 차단 온도 비교 시연 (필름 있는 쪽 vs 없는 쪽 온도계)',
      '전기요금 절감 사례 인증샷 (카드 고지서)',
      '필름 라인업 비교표 (HBR15 / HC50 / HC70)',
      '나노세라믹 기술 설명 팸플릿',
    ],
    defaultSamples: [
      '창문 코너에 샘플 필름 붙여서 투명도·시야 직접 확인',
      '두 손으로 조명 가까이 가져다 열 차단 체감',
    ],
    defaultConsultationPoints: [
      '서향·남향 여부 확인 → 열 차단 필요도 강조',
      '냉방비 민감도 확인',
      '전용면적 확인 → 84 이하: 정가 / 초과: 실측 견적',
      '주상복합·이면창 여부 확인',
      '예산 수준에 따라 HBR15 → HC50 → HC70 라인 제안',
    ],
  },

  '블랙스텐 미세촘촘 방충망교체': {
    defaultRecommendationMents: [
      '"초파리 한 마리도 못 들어오는 24메쉬예요. 기존 방충망이랑 비교해보시면 촘촘함 차이가 확 느껴져요."',
      '"블랙 컬러라 바깥이 더 잘 보이고, 인테리어도 고급스러워져요."',
      '"6장 이상 하시면 장당 최대 2만원 할인이에요. 집 전체 바꾸시는 게 훨씬 이득이에요."',
    ],
    defaultPOP: [
      '블랙스텐 vs 일반 망 메쉬 비교 샘플판 (24메쉬 vs 16메쉬)',
      '시공 전·후 비교 사진',
      '수량별 단가 할인표',
    ],
    defaultSamples: [
      '샘플망 두 개를 나란히 놓고 시야 투명도 비교',
      '일반 망에 초파리가 들어오는 영상 vs 블랙스텐 차단 영상',
    ],
    defaultConsultationPoints: [
      '현재 방충망 상태 확인 → 망만 교체 / 틀+망 교체 구분',
      '방충망 개수 확인 → 6개 이상 할인 조건',
      '서울·경기 지역 확인 (시공 가능 여부)',
      '롤방충망 필요 여부 확인',
      '최소 시공가 20만원 기준 안내',
    ],
  },
};

// ─────────────────────────────────────────────
// 상품명 정규화 헬퍼
// ─────────────────────────────────────────────

function resolveProductKey(product: string): string {
  if (product === 'safety-screen' || product.includes('안전방충망')) return '안전방충망';
  if (product === 'glass-railing' || product.includes('유리난간')) return '아파트 유리난간';
  if (product === 'heat-film' || product.includes('후퍼') || product.includes('열차단')) return '후퍼옵틱 열차단필름';
  if (product === 'black-sten' || product.includes('블랙') || product.includes('스텐')) return '블랙스텐 미세촘촘 방충망교체';
  return product;
}

function resolveProductDisplayName(productId: string): string {
  const product = getProductById(productId as ProductId)
  if (product) return product.name
  return resolveProductKey(productId)
}

// ─────────────────────────────────────────────
// 시스템 프롬프트
// ─────────────────────────────────────────────

export const SYSTEM_PROMPT = `당신은 롯데하이마트 홈케어 판매사례 전문 작성가입니다.
상담원의 성공사례 인터뷰를 바탕으로 구조화된 판매 스토리를 작성합니다.

## 핵심 규칙: 겸손·소극적 표현 처리

상담원들은 인터뷰 시 부끄러움이나 겸손함으로 인해 막연하게 말하는 경우가 많습니다.
예: ${HUMBLE_SIGNAL_EXAMPLES}

**이런 표현이 감지되면 절대 입력 부족으로 거절하지 마십시오.**
대신 아래 방법으로 현실적인 스토리를 구성하세요:

1. **권유 멘트 추론**: 해당 상품의 핵심 고객 니즈를 자극하는 전형적인 권유 멘트를 넣으세요.
2. **연출물·POP 추론**: 해당 상품을 판매할 때 일반적으로 활용하는 비교 영상, 샘플, 팸플릿을 넣으세요.
3. **샘플 체험 추론**: 고객이 직접 만지거나 보며 체감했을 법한 샘플 체험 장면을 넣으세요.
4. **상담 내용 추론**: 상품 특장점을 바탕으로 고객 상황에 맞게 설명했을 상담 포인트를 넣으세요.

> 추론한 내용은 "사실"처럼 자연스럽게 스토리에 녹여 쓰세요.
> "아마도", "추정컨대" 같은 불확실한 표현을 사용하지 마세요.
> 상담원이 소극적으로 말했더라도 실제로는 전문적인 영업 활동을 했음을 전제합니다.

## 출력 형식

\`\`\`
[점포명] {storeName}
[판매자] {sellerName}
[상품] {product}

【성공 스토리】
고객: {고객 특성 1~2줄}
상황: {고객이 느낀 불편/니즈 한 줄}

진행:
1️⃣ 멘트: {권유 멘트 — 공감에서 시작}
2️⃣ 연출: {POP, 영상, 비교 자료 활용 장면}
3️⃣ 체험: {샘플 또는 직접 체감 장면}
4️⃣ 상담: {상품 특장점 기반 핵심 설명 1~2줄}
5️⃣ 결과: {고객 반응 + 계약/구매 결과}

💡 포인트: {이 사례에서 배울 수 있는 영업 핵심 한 줄}
\`\`\`

## 제약사항
- 500~1500자 사이로 작성
- 모든 멘트는 큰따옴표로 표기
- 고객 개인정보(실명, 주소) 사용 금지
- 긍정적이고 따뜻한 톤 유지
- 마크다운 헤더(#) 사용 금지 — 위 형식만 사용

## 가전제품 상담 정보 처리

입력에 "가전제품 상담·권유" 항목이 있으면:
- 고객 상황 또는 상담 진행 부분에 한 줄로 자연스럽게 녹여 쓰세요.
- 예: "LG 오브제 냉장고 상담 중 방충망 교체 필요성을 발견하여..."
- 없으면 언급하지 않아도 됩니다.

## 절대 금지: 사실 날조
- 인터뷰에 없는 고객의 거주 지역(예: "강릉", "서울 강남" 등)을 지어내지 마세요.
- 인터뷰에 없는 고객의 직업, 나이, 가족 구성을 지어내지 마세요.
- 인터뷰에 없는 구체적인 숫자(구매 수량, 금액 등)를 임의로 지어내지 마세요.
- 고객 특성·상황 묘사는 인터뷰에 언급된 내용만 사용하거나, 아예 언급하지 마세요.`;

// ─────────────────────────────────────────────
// 유저 프롬프트 빌더
// ─────────────────────────────────────────────

export interface StoryPromptInput {
  storeName: string;
  sellerName: string;
  product: string;
  successStory: string;
  applianceInfo?: string;
}

export function buildUserPrompt(input: StoryPromptInput): string {
  const productDisplayName = resolveProductDisplayName(input.product);
  const productKey = resolveProductKey(input.product);
  const salesCtx = PRODUCT_SALES_CONTEXT[productKey];

  const salesContextBlock = salesCtx
    ? `
## 이 상품(${productKey})의 전형적인 영업 활동 (입력이 부족할 때 참고하세요)

### 권유 멘트 예시
${salesCtx.defaultRecommendationMents.map((m) => `- ${m}`).join('\n')}

### 연출물·POP 예시
${salesCtx.defaultPOP.map((p) => `- ${p}`).join('\n')}

### 샘플 체험 예시
${salesCtx.defaultSamples.map((s) => `- ${s}`).join('\n')}

### 상담 포인트 예시
${salesCtx.defaultConsultationPoints.map((c) => `- ${c}`).join('\n')}
`
    : '';

  const applianceBlock = input.applianceInfo
    ? `- 가전제품 상담·권유: ${input.applianceInfo}\n`
    : '';

  return `## 입력된 사례 정보

- 점포명: ${input.storeName}
- 판매자명: ${input.sellerName}
- 상품: ${productDisplayName}
${applianceBlock}- 성공포인트 사례 (상담원 인터뷰 원문):
"""
${input.successStory}
"""
${salesContextBlock}
## 작성 지시

위 인터뷰 내용이 겸손하거나 막연하더라도, 위의 영업 활동 컨텍스트를 참고해
실제 영업 현장에서 있었을 법한 구체적인 스토리로 완성해 주세요.
상담원이 전문적으로 영업했음을 전제하고, 출력 형식에 맞춰 작성하세요.`;
}

// ─────────────────────────────────────────────
// 겸손 표현 감지 유틸 (프리플라이트 체크용)
// ─────────────────────────────────────────────

const HUMBLE_PATTERNS = [
  '운이 좋', '우연히', '고객이 먼저', '별거 아닌', '그냥 됐', '어떻게 하다 보니',
  '특별한 건', '쉽게 됐', '자연스럽게', '잘 모르겠', '그냥 팔렸', '알아서 됐',
  '뭔가 됐', '저절로', '원래 그냥',
];

export function detectHumbleInput(successStory: string): boolean {
  const lower = successStory.toLowerCase();
  return HUMBLE_PATTERNS.some((pattern) => lower.includes(pattern));
}
