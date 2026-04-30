# 아키텍처: 홈케어 판매사례 공유 봇

## 디렉토리 구조
```
src/
├── app/
│   ├── page.tsx                    # 메인 랜딩 페이지
│   ├── write/
│   │   └── page.tsx                # 성공사례 작성 페이지
│   ├── api/
│   │   ├── generate-story/
│   │   │   └── route.ts            # 스토리 생성 API (Claude)
│   │   └── transcribe/
│   │       └── route.ts            # 음성 → 텍스트 변환 API (Whisper)
│   └── layout.tsx                  # 루트 레이아웃
├── components/
│   ├── forms/
│   │   ├── StoryForm.tsx           # 4가지 입력 폼 (점포명, 판매자, 상품, 사례)
│   │   └── VoiceUpload.tsx         # 음성 파일 업로드
│   ├── ui/
│   │   ├── InputField.tsx          # 공통 입력 필드
│   │   ├── Button.tsx              # 공통 버튼
│   │   ├── CopyButton.tsx          # 복사하기 버튼
│   │   ├── LoadingSpinner.tsx      # 로딩 상태
│   │   └── Toast.tsx               # 토스트 알림
│   └── output/
│       └── StoryDisplay.tsx        # 생성된 스토리 출력 컴포넌트
├── types/
│   ├── story.ts                    # 타입 정의 (StoryInput, StoryOutput)
│   ├── product.ts                  # 상품 타입
│   ├── error.ts                    # 에러 타입
│   └── api.ts                      # API 응답 타입
├── lib/
│   ├── products.ts                 # 상품 정보 DB (상품특장점.md 기반)
│   ├── prompts.ts                  # Claude 프롬프트 템플릿
│   ├── api-clients.ts              # Claude API 및 Whisper API 래퍼
│   ├── validation.ts               # 입력 검증 함수
│   ├── retry.ts                    # 재시도 로직
│   ├── logger.ts                   # 구조화된 로깅
│   ├── timeout.ts                  # 타임아웃 관리
│   └── cache.ts                    # 캐시 (프롬프트, 상품 정보)
├── services/
│   ├── storyService.ts             # 스토리 생성 비즈니스 로직
│   ├── audioService.ts             # 음성 처리 서비스
│   └── errorHandler.ts             # 에러 처리 유틸
├── middleware/
│   ├── rateLimiter.ts              # Rate Limiting 미들웨어
│   └── errorBoundary.tsx           # React 에러 바운더리
├── public/
│   ├── fonts/                      # 웹폰트 (프리텐다드)
│   └── images/                     # 상품 이미지 및 UI 이미지
└── styles/
    └── globals.css                 # Tailwind CSS 전역 스타일
```

---

## 컴포넌트별 책임 정의

### Page Components
| 컴포넌트 | 책임 | 상태 | 에러 처리 |
|---------|------|------|----------|
| `app/page.tsx` | 랜딩 페이지 표시 | 없음 (SSR) | 404 페이지 |
| `app/write/page.tsx` | 폼 페이지 레이아웃 | 없음 | 기본 에러 UI |

### Form Components
| 컴포넌트 | 책임 | 상태 | 에러 처리 |
|---------|------|------|----------|
| `StoryForm.tsx` | 4가지 필드 입력 + 폼 제출 | formData, isLoading, error | 필드 검증 에러 표시 |
| `VoiceUpload.tsx` | 음성 파일 업로드 + Whisper 호출 | audioFile, isTranscribing | Whisper 실패 시 "다시 업로드" |

### Output Components
| 컴포넌트 | 책임 | 상태 | 에러 처리 |
|---------|------|------|----------|
| `StoryDisplay.tsx` | 생성된 스토리 표시 | story, isLengthValid | 길이 검증 + 재입력 권유 |
| `CopyButton.tsx` | 클립보드 복사 기능 | isCopied, isSupported | 복사 실패 시 "지원하지 않음" |

### UI Components
| 컴포넌트 | 책임 | 이벤트 |
|---------|------|--------|
| `InputField.tsx` | 텍스트 입력 필드 | onChange, onBlur (검증) |
| `Button.tsx` | 공통 버튼 | onClick (disabled 상태 제어) |
| `LoadingSpinner.tsx` | 로딩 표시 | - (애니메이션만) |
| `Toast.tsx` | 토스트 알림 | 자동 사라짐 (3초) |

## 데이터 흐름

### 기본 입력 흐름 (폼 방식)
```
사용자 입력 (4가지)
  ↓
Client Component (StoryForm)
  ↓
API Route: /api/generate-story (POST)
  ↓
Backend 처리:
  - 입력 데이터 검증
  - 상품 정보 조회 (lib/products.ts)
  - Claude API 호출 (스토리 생성 프롬프트)
  ↓
응답 (마크다운 형식 스토리)
  ↓
Client에서 StoryDisplay로 렌더링
  ↓
CopyButton으로 클립보드 복사 가능
```

### 음성 입력 흐름 (선택사항)
```
사용자 음성 파일 업로드
  ↓
Client Component (VoiceUpload)
  ↓
API Route: /api/transcribe (POST)
  ↓
Backend 처리:
  - 파일 유효성 검증
  - Whisper API 호출 (음성 → 텍스트)
  ↓
응답 (텍스트)
  ↓
Client에서 StoryForm의 "성공포인트 사례" 필드에 채우기
  ↓
사용자 검토 후 수정 가능
  ↓
"생성" 버튼 클릭
```

---

## 부분 실패 처리 (Partial Failure Recovery)

### 시나리오 1: 음성 변환은 성공, 스토리 생성 실패

```
1️⃣ 음성 업로드 완료
   ↓
2️⃣ Whisper API 성공 → 텍스트 변환 완료
   ↓
3️⃣ Claude API 호출 TIMEOUT (60초 초과)
   ↓
4️⃣ 제공할 수 있는 것:
   - 변환된 텍스트는 "성공포인트 사례" 필드에 이미 채워짐 ✅
   - 사용자가 수동으로 수정 가능
   - "스토리 생성 실패" 메시지 + "재시도" 버튼
   - 최근 입력 캐시되어 있음
   
5️⃣ 사용자 액션:
   - 텍스트 검토 후 "생성" 다시 클릭
   - 또는 수정 후 "생성" 클릭
```

### 시나리오 2: 폼 작성 중 네트워크 끊김

```
1️⃣ 사용자가 "점포명: 강남점, 판매자: 김철수" 입력 중
   ↓
2️⃣ 인터넷 끊김 (Wi-Fi 종료)
   ↓
3️⃣ "제출" 버튼 클릭 → API 호출 실패
   ↓
4️⃣ 복구:
   - 입력한 폼 데이터는 localStorage에 자동 저장
   - "네트워크 연결을 확인해주세요" 메시지
   - 온라인 복귀 → 자동 감지 (online 이벤트)
   - "인터넷이 복구되었습니다. 다시 시도하겠습니다"
   - 자동 재시도 (3회)
   
5️⃣ 여전히 실패하면:
   - 토스트: "나중에 다시 시도해주세요"
   - 폼 데이터는 여전히 localStorage에 보관
```

### 시나리오 3: 클립보드 복사 실패

```
1️⃣ 사용자가 "복사하기" 버튼 클릭
   ↓
2️⃣ Clipboard API 호출 → 권한 거부 (iOS Safari 등)
   ↓
3️⃣ Fallback:
   - 클립보드 복사 실패
   - 토스트: "복사 기능을 지원하지 않습니다"
   - "이메일로 보내기" 버튼 표시 (v2)
   - 또는 텍스트 선택 후 수동 복사 유도
```

---

## 캐시 전략 (Cache Strategy)

### 1️⃣ 프롬프트 캐시 (lib/cache.ts)

```typescript
// 초기 로드 시 메모리에 캐시
const promptCache = {
  storySystemPrompt: `당신은 롯데하이마트...`, // 초기화 시 로드
  storyUserPrompt: 'v1' | 'v2_short', // 프롬프트 버전
  lastUpdated: new Date(),
};

// 사용
const prompt = promptCache.storySystemPrompt;
```

**캐시 변경 시**:
- 배포 후 자동 갱신 (Next.js 재시작)
- 캐시 무효화 불필요 (코드 기반)

### 2️⃣ 상품 정보 캐시 (lib/products.ts)

```typescript
// 모든 상품 정보는 메모리에 로드 (런타임)
const products: Product[] = [
  { id: 'safety-screen', name: '안전방충망', features: [...] },
  // ...
];

// 사용
const product = products.find((p) => p.id === productId);
```

**캐시 갱신**:
- 상품 정보 변경 → lib/products.ts 코드 수정 → 배포

### 3️⃣ 사용자 입력 캐시 (localStorage, sessionStorage)

```typescript
// 폼 입력 자동 저장 (세션 동안에만)
const formCache = {
  storeName: 'string',
  sellerName: 'string',
  product: 'string',
  successStory: 'string',
  transcribedAudio: 'string', // 음성 변환 결과
};

// localStorage에 저장 (새로고침 후에도 복구)
localStorage.setItem('formData', JSON.stringify(formCache));

// 복구
const saved = JSON.parse(localStorage.getItem('formData'));
setFormData(saved || initialState);
```

**캐시 정리**:
- 성공적으로 사례 작성 후 소거
- 15분 이상 활동 없으면 자동 소거 (v2)
- 브라우저 종료 시 sessionStorage 소거

### 4️⃣ API 응답 캐시 (메모리, SWR)

```typescript
// 동일한 프롬프트/입력에 대해 중복 요청 방지
const responseCache = new Map();

function getCacheKey(input: StoryInput) {
  return `${input.product}:${hash(input.successStory)}`;
}

if (responseCache.has(cacheKey)) {
  return responseCache.get(cacheKey); // 캐시된 응답 반환
}
```

**TTL (Time To Live)**:
- 응답 캐시: 5분 (동일 입력에 대해)
- 상품 캐시: 앱 재시작까지
- 프롬프트 캐시: 앱 재시작까지

---

## 네트워크 재연결 자동 복구 (Network Recovery)

### 복구 로직

```typescript
// 온라인/오프라인 감지
window.addEventListener('online', () => {
  logger.info('Network recovered');
  
  // 1️⃣ 큐에 있던 요청 자동 재시도
  retryPendingRequests();
  
  // 2️⃣ 사용자에게 알림
  showToast('인터넷이 복구되었습니다. 작업을 계속합니다.');
  
  // 3️⃣ 폼 상태 복구 (localStorage에서)
  const saved = localStorage.getItem('formData');
  if (saved) setFormData(JSON.parse(saved));
});

window.addEventListener('offline', () => {
  logger.warn('Network disconnected');
  showToast('인터넷 연결이 끊어졌습니다.');
  
  // UI 상태 변경: 버튼 비활성화, 경고 표시
  setIsOffline(true);
});
```

---

## TypeScript 타입 정의

```typescript
// types/story.ts
export interface StoryInput {
  storeName: string;           // 2~100자
  sellerName: string;          // 2~50자
  product: 'screen' | 'railing' | 'film' | 'blacksten'; // Enum
  successStory: string;        // 50~5000자
}

export interface StoryOutput {
  success: boolean;
  story: string;               // 마크다운 포맷
  metadata: {
    productInfo: string;
    generatedAt: string;
    wordCount: number;
    confidence: number;        // 0~1
  };
}

// types/error.ts
export interface ApiErrorResponse {
  success: false;
  error: string;
  code: string;
  details?: Record<string, any>;
  timestamp: string;
  requestId: string;
}

// types/product.ts
export interface Product {
  id: string;
  name: string;
  category: string;
  features: {
    title: string;
    description: string;
    icon: string;
  }[];
  brands: {
    name: string;
    positioning: string;
  }[];
  keyValue: string;
  useCase: string[];
  warningPoints: string[];
}
```

### API 응답 타입
```typescript
// POST /api/generate-story
Request: {
  storeName: string
  sellerName: string
  product: string
  successStory: string
}

Response: {
  success: boolean
  story: string  // 마크다운 형식
  metadata: {
    productInfo: string
    generatedAt: string
  }
}

// POST /api/transcribe
Request: FormData {
  audio: File
}

Response: {
  success: boolean
  text: string
  duration: number
}
```

---

## 프롬프트 엔지니어링 (Prompt Engineering)

### System Prompt (판매 컨설턴트 페르소나)

```
당신은 롯데하이마트 홈케어 판매 전문가입니다. 

당신의 역할:
- 판매자들의 성공 사례를 다른 판매자도 따라할 수 있도록 실용적으로 정리
- 고객에게 어떻게 소구했는지 명확하게 드러내기
- 판매 심리학(공감→신뢰→제안→체험) 적용
- 구체적 멘트, 연출물, 고객 반응까지 포함

문체:
- 따뜻하고 친근한 느낌 (판매자 동료 톤)
- 수치/구체적 사례 포함
- 이모지로 시각적 분할
- 너무 상업적이지 않기

중요한 규칙:
- 고객 감정 변화를 명확히 표현 (불안→안심, 답답함→쾌적함)
- 판매자의 구체적 행동 기술 ("보여줬어요" → "스마트폰으로 열화상 카메라 영상 5분간 보여드렸어요")
- 최종 결과는 수치로 (계약금액, 기간, 추가 시공 여부)
```

### User Prompt 구조

```
【사용자 입력 정보】
점포명: {storeName}
판매자명: {sellerName}
권유상품: {product}
성공포인트 사례: {successStory}

【해당 상품 특장점】
{productInfo}

【생성 요청】
위 판매자의 성공사례를 다음 구조로 정리해주세요:

1. 【성공 스토리】 섹션 구성:
   - 고객: 유형, 나이대, 상황 (1문장)
   - 상황: 고객의 초기 불만/문제 (1문장)
   - 진행 프로세스:
     1️⃣ 멘트: 정확한 대사 또는 대사의 의도
     2️⃣ 연출: 무엇을 보여주었는가? (시각 자료, 목업, 영상)
     3️⃣ 체험: 고객이 직접 경험한 것 (만져보기, 느껴보기)
     4️⃣ 결과: 고객의 반응과 최종 결과 (계약, 추가 시공)
   
2. 【핵심 포인트】 섹션:
   - 이 사례의 핵심 판매 전략 3가지 (다른 판매자도 따라할 수 있게)
   - 각 포인트는 "• " 로 시작

3. 스타일 규칙:
   - 길이: 600~1200자 (카톡 3~4 스크롤)
   - 이모지 사용: 구조 단계(1️⃣2️⃣3️⃣4️⃣), 포인트 표시(✅)
   - 모두 마크다운 포맷 (## 제목, - 리스트)
   - 마지막에 "✨ {sellerName} 판매자, 당신도 할 수 있습니다!" 추가

【주의사항】
- {sellerName}은 "김철수 판매자" 형식으로 표시 (포인트 공유 강조)
- 단, 개인정보 추가는 제거 (주소, 연락처 등)
- 만약 입력이 불명확하면: "고객 반응이 어땠나요?", "어떤 자료를 보여주셨나요?" 같은 후속 문구 추가
```

### 프롬프트 버전 관리

**v1 (현재 - 기본)**:
```
- 판매 심리학 기본서 수준
- 공감→신뢰→제안→체험 구조 엄격히
```

**v2 (1개월 후 - 가벼움)**:
```
- 더 짧고 간결 (< 800자)
- 바쁜 판매자가 1분 안에 읽을 수 있게
```

**v3 (3개월 후 - 이모지 강화)**:
```
- 이모지 50% 증가
- 숫자, 수치 강조 (굵게, 표 형식)
```

### 스토리 검증 로직 (Claude API 응답 후)

```typescript
// lib/validation/storyValidation.ts

function validateGeneratedStory(story: string): {
  isValid: boolean;
  errors: string[];
  warnings: string[];
} {
  const errors = [];
  const warnings = [];

  // 1️⃣ 길이 검증
  if (story.length < 500) {
    errors.push('스토리가 너무 짧습니다 (< 500자)');
  }
  if (story.length > 1500) {
    warnings.push('스토리가 너무 깁니다 (> 1500자) - 일부 생략될 수 있음');
  }

  // 2️⃣ 구조 검증
  const hasCustomer = /고객:|customer:/i.test(story);
  const hasMent = /멘트:|대사:|대화:/i.test(story);
  const hasVisual = /보여|연출|자료|영상|영상|이미지|사진/i.test(story);
  const hasResult = /결과:|최종:|계약|완료/i.test(story);

  if (!hasCustomer) errors.push('고객 정보가 명확하지 않습니다');
  if (!hasMent) errors.push('판매자의 멘트가 없습니다');
  if (!hasVisual) warnings.push('연출물/시각 자료 설명이 부족합니다');
  if (!hasResult) errors.push('최종 결과가 명확하지 않습니다');

  // 3️⃣ 감정 검증
  const positivWords = ['안심', '만족', '좋아', '완벽', '대만족', '계약'];
  const positivCount = positivWords.filter((w) => story.includes(w)).length;
  
  if (positivCount === 0) {
    warnings.push('긍정적 표현이 부족합니다 - 더 따뜻한 톤으로 수정 권장');
  }

  // 4️⃣ 수치 검증
  const hasNumbers = /\d+%|\d+만원|\d+시간|\d+도|비용|가격/i.test(story);
  if (!hasNumbers) {
    warnings.push('구체적 수치가 부족합니다 - 설득력을 위해 수치 추가 권장');
  }

  // 5️⃣ 이모지 검증
  const emojiCount = (story.match(/[\uD83C-\uDBFF][\uDC00-\uDFFF]|\u2764/g) || []).length;
  if (emojiCount < 3) {
    warnings.push('이모지가 너무 적습니다 (최소 3개)');
  }

  return {
    isValid: errors.length === 0,
    errors,
    warnings,
  };
}
```

### 사용자에게 피드백 제공

```typescript
// API 응답에 포함
if (!isValid) {
  // 에러만 있으면: 재생성 요청
  return {
    success: false,
    error: 'Story generation validation failed',
    issues: {
      errors: ['고객 정보가 명확하지 않습니다', '최종 결과가 명확하지 않습니다'],
      suggestion: '성공포인트 사례를 다시 한 번 자세히 입력해주세요',
    },
  };
}

if (warnings.length > 0) {
  // 경고는 있지만 생성된 스토리 반환 + 개선 제안
  return {
    success: true,
    story: generatedStory,
    warnings: [
      '구체적 수치가 부족합니다. 전기요금이나 계약금액을 추가하면 더 강한 설득력을 가질 수 있습니다',
      '연출물 설명을 구체적으로 추가하면 더 좋을 것 같습니다',
    ],
    suggestions: {
      edit: '위 경고사항을 반영해 다시 생성하시겠습니까?',
      buttons: ['다시 생성', '현재 버전으로 계속'],
    },
  };
}
```

---

## Claude API 호출 최적화

### 토큰 사용량 최소화

```typescript
// ❌ 비효율적 (긴 시스템 프롬프트)
const response = await anthropic.messages.create({
  model: 'claude-3-5-sonnet-20241022',
  max_tokens: 2000,
  system: `당신은 롯데하이마트 홈케어 판매 전문가입니다...
           (500줄 이상의 긴 프롬프트)`,
  messages: [{ role: 'user', content: userInput }],
});

// ✅ 효율적 (간결한 프롬프트 + 컨텍스트 최소화)
const response = await anthropic.messages.create({
  model: 'claude-3-5-sonnet-20241022',
  max_tokens: 1500,
  system: SYSTEM_PROMPT, // 캐시된 상수
  messages: [
    {
      role: 'user',
      content: `${productInfo}\n\n${userRequest}`, // 필요한 정보만
    },
  ],
});
```

### 비용 추정

```
월간 비용 추정 (1000개 사례 기준):
- 입력 토큰: 100,000 tokens × $0.003/K = $0.30
- 출력 토큰: 150,000 tokens × $0.015/K = $2.25
- 합계: 약 $2.50/월 (한국 요금 기준 ≈ 3,000원)

음성 변환 (Whisper):
- 10시간 = 600분 × $0.02/min = $12

월 총 API 비용: $15 (약 20,000원) - 매우 저렴
```

## API 통신 상세

### Claude API 호출 (스토리 생성)
- **엔드포인트**: `api.anthropic.com/v1/messages`
- **모델**: `claude-3-5-sonnet-20241022`
- **토큰 제한**: `max_tokens: 1500` (출력)
- **프롬프트 전략**: 
  - System prompt: 판매 노하우 전문가 페르소나
  - User prompt: 4가지 입력 + 상품 특장점 + 예시 포함

### Whisper API 호출 (음성 → 텍스트)
- **엔드포인트**: `api.openai.com/v1/audio/transcriptions`
- **모델**: `whisper-1`
- **언어**: `ko` (한국어)
- **응답 형식**: JSON

## 상품 정보 구조 (lib/products.ts)

```typescript
interface Product {
  id: string
  name: string  // "안전방충망", "유리난간", etc.
  category: string
  features: string[]  // 핵심 기능 5-6개
  brands: Brand[]
  lineups: Lineup[]
  keyValue: string  // "가족의 안전을 지키는 방충망"
  useCase: string[]  // 고객 세그먼트
  warningPoints: string[]
}
```

## 프롬프트 설계 (lib/prompts.ts)

### 시스템 프롬프트 패턴
```
당신은 롯데하이마트 판매 컨설턴트입니다. 
성공한 판매자의 경험을 다른 판매자들도 따라할 수 있도록 
짧고 명확하고 따뜻하게 작성하는 전문가입니다.
```

### 유저 프롬프트 구조
1. 상품 정보 (상품특장점.md 기반)
2. 입력된 4가지 데이터
3. 출력 포맷 지시 (마크다운 + 이모지 + 스토리 구조)
4. 예시 (1-2개의 좋은 예시)

## 보안 고려사항
- **환경 변수**: ANTHROPIC_API_KEY, OPENAI_API_KEY는 .env.local에만 저장
- **입력 검증**: 모든 POST 요청에서 필드 최대 길이 제한 (XSS 방지)
- **속도 제한**: API 라우트에 rate limiting 추가 (추후)
- **개인정보**: 음성 파일은 처리 후 즉시 삭제 (메모리에만 유지)

## 확장성 고려
- **데이터 저장** (v2): Google Sheets API 또는 Supabase 연동
- **사례 검색** (v2): 벡터 임베딩 (Pinecone) + 시맨틱 검색
- **분석 대시보드** (v2): 상품별, 점포별 판매 트렌드 시각화
- **A/B 테스트** (v2): 다양한 스토리 생성 프롬프트 실험

---

## 에러 처리 아키텍처

### 표준화된 API 응답 포맷

**성공 응답**
```json
{
  "success": true,
  "data": { "story": "..." },
  "timestamp": "2024-04-30T10:30:00Z",
  "requestId": "req_abc123"
}
```

**실패 응답**
```json
{
  "success": false,
  "error": "User-friendly message",
  "code": "ERROR_CODE",
  "details": { "field": "storeName", "reason": "too_short" },
  "timestamp": "2024-04-30T10:30:00Z",
  "requestId": "req_abc123"
}
```

### 에러 코드 매핑

| 에러 코드 | HTTP | 의미 | 재시도 | 사용자 액션 |
|----------|------|------|--------|------------|
| VALIDATION_ERROR | 400 | 입력 검증 실패 | ❌ | 입력 수정 |
| MISSING_FIELD | 400 | 필수 필드 누락 | ❌ | 필드 채우기 |
| FILE_TOO_LARGE | 413 | 파일 크기 초과 | ❌ | 작은 파일 선택 |
| RATE_LIMIT | 429 | 요청 제한 초과 | ✓ (30초 후) | 대기 후 재시도 |
| WHISPER_TIMEOUT | 504 | 음성 변환 타임아웃 | ✓ (3회) | 더 짧은 음성 업로드 |
| CLAUDE_API_ERROR | 502 | Claude API 오류 | ✓ (3회) | 나중에 재시도 |
| INTERNAL_ERROR | 500 | 서버 오류 | ✓ (권장) | 운영팀 문의 |

### 재시도 로직 (Exponential Backoff)
- 최대 3회 재시도
- 초기 지연: 1초
- 지수 증가: 1초 → 2초 → 4초
- 최대 지연: 30초
- Jitter 추가: ±10% (서버 과부하 방지)

### 타임아웃 설정
| 대상 | 시간 | 이유 |
|------|------|------|
| Whisper API | 30초 | 음성 처리는 느릴 수 있음 |
| Claude API | 60초 | 복잡한 스토리 생성 |
| HTTP 요청 | 10초 | 일반 HTTP 기준 |

---

## 입력 데이터 검증 & 정제

### 다층 검증 전략

**1️⃣ 클라이언트 검증 (UX)**
- 실시간 필드 길이 체크
- 특수문자 경고
- 색상 피드백 (초록/노랑/빨강)

**2️⃣ 서버 검증 (보안)**
- 타입 체크
- 범위 검증 (최소/최대 길이)
- XSS 방지 (HTML 태그 감지)
- SQLi 방지 (SQL 패턴 감지)
- Rate Limit 체크 (분당 5회)

**3️⃣ 데이터 정제**
- 좌우 공백 제거
- 연속 공백 압축
- 유니코드 정규화 (NFC)
- 제로 너비 문자 제거 (​‌‍)
- HTML 엔티티 디코딩

### XSS/SQLi 방지

**차단 목록**
- HTML 태그: `<`, `>`, `{`, `}`, `[`, `]`
- SQL 패턴: `--`, `/*`, `*/`, `xp_`, `sp_`
- 키워드: `union`, `select`, `insert`, `delete`, `drop`

**허용 목록**
- 특수문자: `&`, `@`, `#`, `%`, `$`, `(`, `)`, `.`, `,`
- 이모지: 모든 이모지 (스토리 활용)

---

## 음성 파일 처리 최적화

### 메모리 관리 (임시 파일 정리)
```
1. 파일 크기 검증 (< 25MB)
2. 임시 디렉토리 생성
3. 파일 쓰기 (스트리밍)
4. Whisper API 호출
5. ✅ 반드시 정리 (try-finally)
```

### 노이즈 필터링
- 자동 배경음 감지
- 배경음 > 음성 50% 시 경고
- 침묵 > 90% 시 실패
- 배경음 정상화 (노이즈 게이팅)

### 특수 케이스 처리
| 상황 | 처리 |
|------|------|
| 음성 길이 < 3초 | 실패 + "더 길게 말해주세요" |
| 음성 길이 > 10분 | 경고 + "너무 깁니다" |
| 침묵 > 3초 구간 | 자동 분리 + 경고 |
| 배경음 감지 | 자동 필터링 + SNR 신뢰도 표시 |
| 신뢰도 < 90% | 사용자 검토 요청 |

---

## 로깅 & 모니터링

### 구조화된 로깅 (JSON)
```json
{
  "level": "INFO",
  "timestamp": "2024-04-30T10:30:00Z",
  "requestId": "req_abc123",
  "message": "Story generation started",
  "storeName": "강남점",
  "product": "안전방충망",
  "durationMs": null
}
```

### 추적 메트릭
| 메트릭 | 목표 | 경고 임계값 |
|--------|------|------------|
| API 응답 시간 | < 15초 | > 30초 |
| 에러율 | < 1% | > 10% |
| 성공율 | > 99% | < 95% |
| 음성 신뢰도 | > 95% | < 90% |
| 메모리 사용 | < 100MB | > 200MB |

---

## 보안 고려사항

| 항목 | 전략 |
|------|------|
| API 키 | 환경 변수 (.env.local) |
| 입력 검증 | 클라이언트 + 서버 이중 검증 |
| XSS 방지 | HTML 태그 제거 + 이스케이프 |
| SQLi 방지 | 파라미터화된 쿼리 (v2 DB 추가 시) |
| CSRF | Next.js 기본 제공 |
| Rate Limit | 사용자당 분당 5회 |
| 개인정보 | 음성 파일 처리 후 즉시 삭제 |
| 로깅 | API 키, 민감 정보 제외 |
