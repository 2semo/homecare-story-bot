# Step 2: lib-layer

## 읽어야 할 파일

- `CLAUDE.md`
- `docs/ARCHITECTURE.md`
- `상품특장점.md` — 이 파일이 products.ts의 데이터 소스다. **반드시 읽고 그대로 반영하라.**
- `src/types/product.ts` — Product 타입 구조
- `src/types/story.ts` — StoryInput 타입
- `src/lib/prompts.ts` — 이미 생성된 파일. 수정하지 말고 타입 import만 추가하라.

## 작업

`src/lib/` 에 3개 파일을 생성하라. `src/lib/prompts.ts`는 수정하지 마라.

### `src/lib/products.ts`

`상품특장점.md`의 내용을 `Product[]` TypeScript 배열로 변환하라.
- id: `'safety-screen'` | `'glass-railing'` | `'heat-film'` | `'black-sten'`
- 상품명, 핵심가치, 기능별 특장점, 브랜드, 라인업, 유의사항 모두 포함
- 헬퍼 함수 `getProductById(id: ProductId): Product | undefined` export

### `src/lib/validation.ts`

PRD의 입력 검증 규칙을 구현하라:

```ts
export interface ValidationResult {
  valid: boolean
  errors: Record<string, string>  // fieldName → 에러 메시지(한국어)
}

export function validateStoryInput(input: Partial<StoryInput>): ValidationResult
```

규칙 (CLAUDE.md, PRD 기준):
- `storeName`: 2~100자, 공백만은 불가
- `sellerName`: 2~50자
- `product`: 4가지 중 하나여야 함
- `successStory`: 10자 이상 (서버에서는 10자, 클라이언트 표시는 50자 권장)
- HTML 태그(`<script>`, `<iframe>`) 포함 시 에러

### `src/lib/api-clients.ts`

Claude API, Whisper API 래퍼 함수:

```ts
// Claude API 래퍼
export async function callClaudeAPI(systemPrompt: string, userPrompt: string): Promise<string>

// Whisper API 래퍼  
export async function callWhisperAPI(audioBuffer: Buffer, mimeType: string): Promise<string>
```

- Claude: `claude-sonnet-4-6` 모델, max_tokens 1500
- Whisper: `whisper-1` 모델, language `ko`
- 두 함수 모두 실패 시 한국어 에러 메시지로 AppError throw

## Acceptance Criteria

```bash
./node_modules/.bin/tsc --noEmit 2>&1 | head -20 && echo "AC PASS"
```

## 검증 절차

1. tsc 에러 없이 "AC PASS" 출력 확인.
2. 성공 → step 2 `"completed"`, summary: `"src/lib/ 3개 파일 생성 (products, validation, api-clients). 4개 상품 데이터 포함."`.
3. 실패 → `"error"` + 에러 기록.

## 금지사항

- `src/lib/prompts.ts`를 수정하지 마라.
- `src/app/`, `src/components/`는 건드리지 마라.
- API 키를 코드에 하드코딩하지 마라. 반드시 `process.env`로만 참조하라.
