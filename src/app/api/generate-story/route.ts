import { NextRequest, NextResponse } from 'next/server'
import { SYSTEM_PROMPT, buildUserPrompt, detectHumbleInput } from '@/lib/prompts'
import { validateStoryInput, sanitizeStoryInput } from '@/lib/validation'
import { callClaudeAPI, StoryBotError } from '@/lib/api-clients'
import type { ApiResponse } from '@/types/api'
import type { StoryInput, StoryOutput } from '@/types/story'

export async function POST(req: NextRequest) {
  try {
    // 요청 파싱
    const body: Partial<StoryInput> = await req.json()

    // 서버 사이드 입력 검증 (XSS, SQLi 포함)
    const validation = validateStoryInput(body)
    if (!validation.valid) {
      const firstError = Object.values(validation.errors)[0] ?? '입력값을 확인해주세요.'
      return NextResponse.json<ApiResponse<StoryOutput>>(
        { success: false, error: firstError },
        { status: 400 },
      )
    }

    // 데이터 정제 (유니코드 정규화, 공백 압축 등)
    const sanitized = sanitizeStoryInput(body as StoryInput)

    // 겸손 입력 감지 (소극적 표현 → 영업 활동 추론 모드)
    const wasHumbleInput = detectHumbleInput(sanitized.successStory)

    // 유저 프롬프트 빌드 및 Claude API 호출
    const userPrompt = buildUserPrompt(sanitized)
    const story = await callClaudeAPI(SYSTEM_PROMPT, userPrompt)

    const response: ApiResponse<StoryOutput> = {
      success: true,
      data: {
        success: true,
        story,
        metadata: {
          productInfo: sanitized.product,
          generatedAt: new Date().toISOString(),
          wasHumbleInput,
        },
      },
    }

    return NextResponse.json(response)
  } catch (err) {
    console.error('[generate-story] error:', err)

    if (err instanceof StoryBotError) {
      const status = err.code === 'TIMEOUT_ERROR' ? 504 : 502
      return NextResponse.json<ApiResponse<StoryOutput>>(
        { success: false, error: err.message },
        { status },
      )
    }

    const detail = err instanceof Error ? err.message : String(err)
    console.error('[generate-story] 상세 에러:', detail)
    return NextResponse.json<ApiResponse<StoryOutput>>(
      { success: false, error: `오류: ${detail}` },
      { status: 500 },
    )
  }
}
