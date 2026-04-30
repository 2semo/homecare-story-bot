# 프로젝트: 롯데하이마트 홈케어상품 판매사례 공유 봇

## 기술 스택
- **프레임워크**: Next.js 15 (App Router)
- **언어**: TypeScript (strict mode)
- **스타일링**: Tailwind CSS
- **AI/ML**: Claude API (Anthropic), Whisper API (OpenAI)
- **배포**: Vercel
- **폰트**: 프리텐다드 (구글 웹폰트)
- **버전 관리**: Git/GitHub

## 프로젝트 목표

**주요 목표**: 판매자들의 성공사례를 구조화된 스토리로 변환하여 다른 판매자들이 쉽게 학습·공유할 수 있는 플랫폼 구축

**세부 목표**:
1. 판매자가 4가지 정보를 5분 안에 입력 가능하게
2. Claude API로 스토리 자동 생성
3. 카톡으로 바로 공유 가능한 포맷 제공
4. MVP 3주 완성, v2에서 데이터 저장소/검색 추가

## 아키텍처 규칙

### CRITICAL: 절대 지켜야 할 규칙

1. **모든 API 로직은 app/api/ 라우트 핸들러에서만 처리**
   - Claude API, Whisper API 호출은 server-side에서만
   - 클라이언트가 직접 외부 API 호출 금지
   - API 키는 환경 변수에만 저장 (.env.local)

2. **클라이언트 컴포넌트는 명시적으로 'use client' 선언**
   - StoryForm, VoiceUpload, CopyButton 등은 'use client'
   - 폼 제출, 파일 업로드, 복사 기능 담당
   - 다른 서버 컴포넌트는 'use client' 없음

3. **입력 데이터 검증은 API 라우트에서 수행**
   - 클라이언트: 기본 길이 체크만
   - 서버: 보안/타입 검증 (XSS, SQLi 방지)

4. **환경 변수 관리**
   - Vercel 대시보드 또는 .env.local에서만 관리
   - 절대 코드에 하드코딩 금지
   - 필수: ANTHROPIC_API_KEY, OPENAI_API_KEY

### 일반 규칙

1. **파일 구조 준수**
   - 컴포넌트: `src/components/` (형태별 폴더)
   - 타입: `src/types/` (story.ts, product.ts)
   - 라이브러리: `src/lib/` (products.ts, prompts.ts, api-clients.ts)
   - 서비스: `src/services/` (storyService.ts)
   - 페이지: `src/app/` (routes와 API)

2. **네이밍 컨벤션**
   - 컴포넌트: PascalCase (StoryForm.tsx)
   - 유틸/함수: camelCase (generateStory.ts)
   - 타입: PascalCase (Story, Product)
   - 파일명: kebab-case 또는 PascalCase (api/ 라우트만 kebab-case)

3. **타입 정의**
   ```typescript
   // src/types/story.ts
   export interface StoryInput {
     storeName: string      // 점포명
     sellerName: string     // 판매자명
     product: string        // 상품 (enum)
     successStory: string   // 성공포인트 사례
   }

   export interface StoryOutput {
     success: boolean
     story: string          // 마크다운 포맷
     metadata: {
       productInfo: string
       generatedAt: string
     }
   }
   ```

4. **API 응답 형식**
   - 항상 JSON 반환
   - 성공: `{ success: true, data: {...} }`
   - 실패: `{ success: false, error: "메시지" }`
   - HTTP 상태 코드 준수 (404, 400, 500)

5. **프롬프트 관리**
   - 모든 Claude 프롬프트는 `src/lib/prompts.ts`에 저장
   - 프롬프트 변수화: `${productName}`, `${sellerName}` 형식
   - 버전 관리: 주석으로 변경 이유 기록

6. **상품 정보 관리**
   - 소스: 상품특장점.md (루트)
   - 변환: lib/products.ts (TypeScript 객체)
   - 구조: Product[] 배열, 각 상품은 features[], brands[], lineups[]

## 개발 프로세스

### 커밋 메시지
Conventional Commits 형식 준수:
```
feat: 스토리 생성 API 완성
fix: 폼 검증 버그 수정
docs: UI 가이드 업데이트
refactor: 프롬프트 로직 재구성
test: 음성 변환 테스트 추가
```

### 브랜치 전략 (나중)
```
main (배포용) ← develop ← feature/* (기능별)
                    ↑
                   bugfix/*
```

### 코드 리뷰 체크리스트
- [ ] TypeScript 타입 정확성
- [ ] 환경 변수 사용 (하드코이딩 없음)
- [ ] 에러 핸들링 (try-catch, 사용자 피드백)
- [ ] 모바일 반응형 테스트
- [ ] 접근성 (a11y) 고려

## 개발 명령어

```bash
# 개발 서버 실행
npm run dev

# 프로덕션 빌드
npm run build

# 빌드된 앱 실행 (배포 전 테스트)
npm run start

# ESLint 실행
npm run lint

# 타입 체크
npm run type-check

# 테스트 (추후 jest 추가)
npm run test
```

## 환경 변수 설정

```env
# .env.local (로컬 개발)
ANTHROPIC_API_KEY=sk-ant-...
OPENAI_API_KEY=sk-...
NEXT_PUBLIC_API_URL=http://localhost:3000

# Vercel 대시보드에서 프로덕션 변수 설정
Production: ANTHROPIC_API_KEY, OPENAI_API_KEY
```

## 주의사항

1. **음성 파일 처리**
   - 최대 25MB (Whisper 제한)
   - 처리 후 즉시 삭제 (메모리/임시폴더)
   - 개인정보 보호 (녹음 저장 X)

2. **레이트 제한** (v2에서 추가)
   - Claude API: 월 설정 예산 집행
   - Whisper API: 시간당 5개 요청 제한 (추후 추가)

3. **에러 처리**
   - 사용자 피드백: 항상 한국어 에러 메시지
   - 로깅: 백엔드 오류는 console.error + 나중에 모니터링 추가

## 다음 단계 (MVP 완성 후)

### v1.1 (1주일 후)
- [ ] 음성 파일 실시간 변환 최적화
- [ ] 프롬프트 A/B 테스트

### v2 (1개월 후)
- [ ] Google Sheets API 연동 (사례 저장/검색)
- [ ] 사용자 로그인 (Firebase)
- [ ] 대시보드 (점포별/상품별 통계)
- [ ] 사례 필터링/검색

### v3 (3개월 후)
- [ ] 모바일 앱 (React Native)
- [ ] 카톡 봇 integration
- [ ] AI 멘토링 (판매자 1:1 코칭)

## 참고 문서

- 📋 **PRD.md**: 프로젝트 기획서
- 🏗️ **ARCHITECTURE.md**: 시스템 아키텍처
- 🎨 **UI_GUIDE.md**: UI/UX 가이드
- 📌 **ADR.md**: 아키텍처 결정 기록
- 📦 **상품특장점.md**: 상품 정보 (루트)
