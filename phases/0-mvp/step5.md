# Step 5: pages

## 읽어야 할 파일

- `docs/UI_GUIDE.md` — 페이지 레이아웃, 색상 팔레트
- `docs/PRD.md` — UC-001, UC-002 사용 흐름 참고
- `src/components/forms/StoryForm.tsx`
- `src/components/forms/VoiceUpload.tsx`
- `src/components/output/StoryDisplay.tsx`

## 작업

### `src/styles/globals.css`

Tailwind CSS v4 기준:
```css
@import "tailwindcss";
```
기본 body 폰트: `font-family: 'Pretendard', -apple-system, BlinkMacSystemFont, sans-serif`

### `src/app/layout.tsx` (서버 컴포넌트)

- `<html lang="ko">`
- metadata: `title: "판매사례 공유 봇 | 롯데하이마트 홈케어"`, `description: "홈케어 상품 판매 성공사례를 5분 안에 스토리로"`
- Pretendard 웹폰트 Google Fonts로 로드
- globals.css import

### `src/app/page.tsx` (서버 컴포넌트 — 랜딩)

심플한 랜딩:
- 상단: 제목 "판매사례 공유 봇" + 부제 "성공 경험을 5분 안에 스토리로"
- 중앙: "사례 작성하기" 버튼 → `/write` 이동
- 하단: 4가지 상품 아이콘/카드 (안전방충망, 유리난간, 열차단필름, 블랙스텐)
- 배경 흰색, 깔끔한 카드형 레이아웃

### `src/app/write/page.tsx` (`'use client'`)

핵심 페이지 — 두 단계로 구성:

**단계 1: 입력 폼**
- 상단: `VoiceUpload` (음성으로 입력하기) — 선택
- 메인: `StoryForm`
- 음성 업로드 완료 시 `successStory` 필드에 자동 채움

**단계 2: 결과 표시**
- `StoryDisplay` (생성된 스토리)
- "다시 작성하기" 버튼 → 단계 1로 돌아감
- 페이지 상단: "← 홈으로" 링크

상태: `story: string | null` — null이면 단계 1, 값 있으면 단계 2.

## Acceptance Criteria

```bash
./node_modules/.bin/next build 2>&1 | tail -10 && echo "AC PASS"
```

## 검증 절차

1. `next build` 에러 없이 통과, "AC PASS" 출력.
2. 성공 → step 5 `"completed"`, summary: `"layout, 랜딩 페이지, write 페이지 생성. 전체 MVP 빌드 통과."`.
3. 실패 → `"error"` + 에러 기록.

## 금지사항

- 외부 라우팅 라이브러리 추가하지 마라. Next.js App Router만 사용한다.
- write 페이지에서 직접 API를 호출하지 마라. StoryForm 컴포넌트에 위임한다.
