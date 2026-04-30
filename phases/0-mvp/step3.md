# Step 3: api-routes

## 읽어야 할 파일

- `CLAUDE.md` — API 규칙, 환경 변수 규칙 확인
- `docs/ARCHITECTURE.md` — API 라우트 구조
- `src/types/story.ts`, `src/types/api.ts`
- `src/lib/prompts.ts` — SYSTEM_PROMPT, buildUserPrompt, detectHumbleInput
- `src/lib/validation.ts` — validateStoryInput
- `src/lib/api-clients.ts` — callClaudeAPI, callWhisperAPI
- `src/app/api/generate-story/route.ts` — 이미 존재. 아래 지시에 따라 수정하라.

## 작업

### `src/app/api/generate-story/route.ts` 수정

기존 파일이 있으므로 읽고, 아래 사항을 반영하여 수정하라:
- `validateStoryInput` 으로 입력 검증
- `buildUserPrompt`, `SYSTEM_PROMPT`, `detectHumbleInput`은 `src/lib/prompts.ts`에서 import
- `callClaudeAPI`는 `src/lib/api-clients.ts`에서 import
- 응답 형식: `ApiResponse<StoryOutput>` 타입 준수
- 에러 핸들링: 모든 에러는 한국어 메시지로 반환

### `src/app/api/transcribe/route.ts` 신규 생성

음성 파일 → 텍스트 변환 API:
- `multipart/form-data`로 파일 수신
- 지원 형식: mp3, wav, m4a, ogg
- 파일 크기: 100KB ~ 25MB
- `callWhisperAPI` 호출
- 응답: `ApiResponse<{ text: string }>`
- 처리 후 메모리에서 즉시 삭제 (Buffer 사용, 파일 저장 없음)

## Acceptance Criteria

```bash
./node_modules/.bin/next build 2>&1 | tail -5 && echo "AC PASS"
```

## 검증 절차

1. `next build`가 에러 없이 완료되고 "AC PASS" 출력 확인.
2. 성공 → step 3 `"completed"`, summary: `"generate-story API 수정 완료, transcribe API 신규 생성. 빌드 통과."`.
3. 실패 → `"error"` + 빌드 에러 기록.

## 금지사항

- API 키를 코드에 하드코딩하지 마라.
- 음성 파일을 디스크에 저장하지 마라. Buffer/메모리 처리만 허용.
- `src/components/`, `src/app/page.tsx`, `src/app/write/`는 건드리지 마라.
