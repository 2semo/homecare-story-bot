# Step 4: ui-components

## 읽어야 할 파일

- `docs/UI_GUIDE.md` — 디자인 컨셉, 색상, 컴포넌트 스펙
- `docs/ARCHITECTURE.md` — 컴포넌트 책임 정의
- `src/types/story.ts`, `src/types/product.ts`
- `src/lib/products.ts` — 상품 목록 (드롭다운용)

## 작업

`src/components/` 하위 컴포넌트를 생성하라. 모든 클라이언트 컴포넌트는 `'use client'` 선언 필수.

### `src/components/ui/` (5개)

**`Button.tsx`** — 공통 버튼
- Props: `variant: 'primary' | 'secondary'`, `isLoading: boolean`, `disabled`, `onClick`, `type`, `children`
- primary: 파란 배경, secondary: 회색 테두리
- isLoading 시 스피너 표시

**`InputField.tsx`** — 텍스트 입력
- Props: `label`, `value`, `onChange`, `error`, `placeholder`, `maxLength`, `required`
- 에러 시 빨간 테두리 + 에러 메시지 표시
- 글자 수 카운터 표시 (maxLength 있을 때)

**`LoadingSpinner.tsx`** — 로딩 표시
- CSS 애니메이션 스피너
- Props: `size: 'sm' | 'md' | 'lg'`

**`Toast.tsx`** — 토스트 알림
- Props: `message`, `type: 'success' | 'error'`, `onClose`
- 3초 후 자동 사라짐
- 화면 우측 상단 고정

**`CopyButton.tsx`** — 복사 버튼 (`'use client'`)
- Props: `text: string` (복사할 내용)
- 클릭 시 클립보드 복사 + "복사됨!" 2초 표시
- Clipboard API 미지원 시 fallback: 텍스트 선택 안내

### `src/components/forms/` (2개)

**`StoryForm.tsx`** (`'use client'`)
- 4개 필드: 점포명, 판매자명, 상품 드롭다운, 성공포인트(textarea)
- 상품 드롭다운: `src/lib/products.ts`에서 목록 가져옴
- 제출 시 `/api/generate-story` POST
- 로딩 중 버튼 비활성화 + 스피너
- 에러 시 Toast 표시
- Props: `onStoryGenerated: (story: string) => void`

**`VoiceUpload.tsx`** (`'use client'`)
- 파일 업로드 버튼 (mp3/wav/m4a/ogg, 25MB 제한)
- 업로드 시 `/api/transcribe` POST
- 변환 완료 시 `onTranscribed(text)` 콜백
- Props: `onTranscribed: (text: string) => void`

### `src/components/output/StoryDisplay.tsx`

- Props: `story: string`
- 생성된 스토리를 읽기 좋게 표시 (pre-wrap 또는 줄바꿈 처리)
- 하단에 `CopyButton` 포함
- 500자 미만 시 "더 자세한 사례를 입력하면 더 좋은 스토리가 생성됩니다" 안내 표시

## Acceptance Criteria

```bash
./node_modules/.bin/next build 2>&1 | tail -5 && echo "AC PASS"
```

## 검증 절차

1. `next build` 통과 확인.
2. 성공 → step 4 `"completed"`, summary: `"ui/ 5개, forms/ 2개, output/ 1개 컴포넌트 생성. 빌드 통과."`.
3. 실패 → `"error"` + 에러 기록.

## 금지사항

- 서버 컴포넌트에 `'use client'` 불필요하게 추가하지 마라.
- `src/app/` 페이지 파일을 만들거나 수정하지 마라. 이 step은 컴포넌트만 담당한다.
- 외부 UI 라이브러리(shadcn, MUI 등)를 추가하지 마라. Tailwind CSS만 사용한다.
