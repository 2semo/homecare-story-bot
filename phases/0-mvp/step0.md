# Step 0: project-setup

## 읽어야 할 파일

먼저 아래 파일들을 읽고 기술 스택과 설계 의도를 파악하라:
- `CLAUDE.md`
- `docs/ADR.md`

## 작업

루트(`/`)에 Next.js 15 프로젝트 기반 파일들을 생성하라. **`src/` 하위는 건드리지 마라.**

### 생성할 파일 목록

**1. `package.json`**
```json
{
  "name": "homecare-story-bot",
  "version": "0.1.0",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "next lint",
    "type-check": "tsc --noEmit"
  },
  "dependencies": {
    "next": "15.3.1",
    "react": "^19.0.0",
    "react-dom": "^19.0.0",
    "@anthropic-ai/sdk": "^0.39.0",
    "openai": "^4.95.1"
  },
  "devDependencies": {
    "typescript": "^5",
    "@types/node": "^20",
    "@types/react": "^19",
    "@types/react-dom": "^19",
    "tailwindcss": "^4",
    "@tailwindcss/postcss": "^4",
    "eslint": "^9",
    "eslint-config-next": "15.3.1"
  }
}
```

**2. `tsconfig.json`**
Next.js 15 표준 tsconfig. `paths`에 `@/*` → `./src/*` 추가.

**3. `next.config.ts`**
```ts
import type { NextConfig } from 'next'
const nextConfig: NextConfig = {}
export default nextConfig
```

**4. `postcss.config.mjs`**
```js
const config = { plugins: { '@tailwindcss/postcss': {} } }
export default config
```

**5. `.env.local.example`**
```
ANTHROPIC_API_KEY=sk-ant-여기에입력
OPENAI_API_KEY=sk-여기에입력
NEXT_PUBLIC_API_URL=http://localhost:3000
```

**6. `.gitignore`** — Next.js 표준 + `.env.local` 추가

### npm install 실행

파일 생성 후 반드시 `npm install`을 실행하라.

## Acceptance Criteria

```bash
[ -f package.json ] && [ -f tsconfig.json ] && [ -d node_modules/.bin ] && echo "AC PASS"
```

## 검증 절차

1. 위 AC 커맨드를 실행한다.
2. `PASS` 출력 확인.
3. 성공 → `phases/0-mvp/index.json`의 step 0을 `"completed"`, summary: `"Next.js 15 + TypeScript + Tailwind CSS 프로젝트 초기화 완료, npm install 성공"` 으로 업데이트.
4. 실패 시 → `"error"` + `"error_message"` 기록.

## 금지사항

- `src/` 하위 파일을 만들거나 수정하지 마라. 이 step은 프로젝트 설정만 담당한다.
- `.env.local` 실제 파일을 만들지 마라. `.env.local.example`만 만든다.
