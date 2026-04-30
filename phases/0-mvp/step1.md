# Step 1: core-types

## 읽어야 할 파일

- `CLAUDE.md` — 타입 정의 섹션 참고
- `docs/ARCHITECTURE.md` — src/types/ 구조 참고
- `docs/PRD.md` — 입력 필드 스펙, 출력 양식 참고

## 작업

`src/types/` 디렉토리에 4개 타입 파일을 생성하라.

### `src/types/story.ts`

```ts
export interface StoryInput {
  storeName: string    // 점포명
  sellerName: string   // 판매자명
  product: string      // 상품명 (4가지 중 하나)
  successStory: string // 성공포인트 사례 (상담원 원문)
}

export interface StoryOutput {
  success: boolean
  story: string        // 마크다운 포맷 스토리
  metadata: {
    productInfo: string
    generatedAt: string
    wasHumbleInput: boolean  // 겸손 입력 감지 여부
  }
}
```

### `src/types/product.ts`

```ts
export type ProductId = 'safety-screen' | 'glass-railing' | 'heat-film' | 'black-sten'

export interface ProductBrand {
  name: string
  tagline: string
  warranty: string
  features: string[]
}

export interface ProductLineup {
  name: string
  thickness?: string
  mesh?: string
  usage: string
  priceRange?: string
}

export interface Product {
  id: ProductId
  name: string          // 표시명 (안전방충망 등)
  coreValue: string     // 핵심 가치 한 줄
  features: Record<string, string>  // 기능명 → 설명
  brands: ProductBrand[]
  lineups: ProductLineup[]
  notes: string[]       // 설치 유의사항
}
```

### `src/types/error.ts`

```ts
export type ErrorCode =
  | 'VALIDATION_ERROR'
  | 'API_ERROR'
  | 'TRANSCRIPTION_ERROR'
  | 'TIMEOUT_ERROR'
  | 'UNKNOWN_ERROR'

export interface AppError {
  code: ErrorCode
  message: string       // 사용자에게 보여줄 한국어 메시지
  detail?: string       // 개발자용 상세 정보
}
```

### `src/types/api.ts`

```ts
export interface ApiSuccess<T> {
  success: true
  data: T
}

export interface ApiError {
  success: false
  error: string
}

export type ApiResponse<T> = ApiSuccess<T> | ApiError
```

## Acceptance Criteria

```bash
./node_modules/.bin/tsc --noEmit 2>&1 | head -20 && echo "AC PASS"
```

## 검증 절차

1. 위 AC 커맨드 실행. tsc 에러 없이 "AC PASS" 출력 확인.
2. 성공 → step 1 `"completed"`, summary: `"src/types/ 4개 파일 생성 (story, product, error, api)"`.
3. 실패 → `"error"` + tsc 에러 메시지 기록.

## 금지사항

- `src/lib/`, `src/components/`, `src/app/`은 건드리지 마라. 타입 파일만 작업한다.
- 타입에 `any`를 사용하지 마라.
