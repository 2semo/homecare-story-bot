/**
 * api-clients.ts — Claude API 및 Whisper API 래퍼
 *
 * CRITICAL:
 * - 이 파일은 server-side에서만 호출되어야 함 (Next.js API Route 전용)
 * - API 키는 반드시 환경 변수(process.env)로만 참조
 * - 실패 시 한국어 에러 메시지로 AppError 형태의 에러를 throw
 */

import Anthropic from '@anthropic-ai/sdk'
import OpenAI from 'openai'
import type { AppError, ErrorCode } from '@/types/error'

// ─────────────────────────────────────────────
// 커스텀 에러 클래스
// ─────────────────────────────────────────────

/**
 * AppError를 담는 커스텀 Error 클래스
 * throw 가능하면서 AppError 인터페이스를 구현
 */
export class StoryBotError extends Error implements AppError {
  readonly code: ErrorCode
  readonly detail?: string

  constructor(code: ErrorCode, message: string, detail?: string) {
    super(message)
    this.name = 'StoryBotError'
    this.code = code
    this.detail = detail
  }
}

// ─────────────────────────────────────────────
// 클라이언트 초기화 (지연 초기화로 환경 변수 누락 조기 감지)
// ─────────────────────────────────────────────

function getAnthropicClient(): Anthropic {
  const apiKey = process.env.ANTHROPIC_API_KEY
  if (!apiKey) {
    throw new StoryBotError(
      'API_ERROR',
      'Claude API 설정이 올바르지 않습니다. 관리자에게 문의해주세요.',
      'ANTHROPIC_API_KEY environment variable is not set',
    )
  }
  return new Anthropic({ apiKey })
}

function getOpenAIClient(): OpenAI {
  const apiKey = process.env.OPENAI_API_KEY
  if (!apiKey) {
    throw new StoryBotError(
      'TRANSCRIPTION_ERROR',
      '음성 변환 서비스 설정이 올바르지 않습니다. 관리자에게 문의해주세요.',
      'OPENAI_API_KEY environment variable is not set',
    )
  }
  return new OpenAI({ apiKey })
}

// ─────────────────────────────────────────────
// Claude API 래퍼
// ─────────────────────────────────────────────

/**
 * Claude API 호출 — 스토리 생성용
 *
 * @param systemPrompt 시스템 프롬프트 (판매 컨설턴트 페르소나)
 * @param userPrompt 유저 프롬프트 (입력 데이터 + 상품 정보)
 * @returns 생성된 스토리 텍스트
 * @throws StoryBotError — 실패 시 한국어 에러 메시지
 */
export async function callClaudeAPI(
  systemPrompt: string,
  userPrompt: string,
): Promise<string> {
  const anthropic = getAnthropicClient()

  try {
    const response = await anthropic.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 1500,
      system: systemPrompt,
      messages: [
        {
          role: 'user',
          content: userPrompt,
        },
      ],
    })

    const content = response.content[0]
    if (!content || content.type !== 'text') {
      throw new StoryBotError(
        'API_ERROR',
        '스토리 생성 중 오류가 발생했습니다. 다시 시도해주세요.',
        'Claude API returned non-text response',
      )
    }

    return content.text
  } catch (err) {
    // 이미 StoryBotError인 경우 그대로 re-throw
    if (err instanceof StoryBotError) {
      throw err
    }

    // Anthropic SDK 에러 처리
    if (err instanceof Anthropic.APIError) {
      if (err.status === 429) {
        throw new StoryBotError(
          'API_ERROR',
          '요청이 너무 많습니다. 잠시 후 다시 시도해주세요.',
          `Anthropic rate limit: ${err.message}`,
        )
      }
      if (err.status === 408 || err.status === 504) {
        throw new StoryBotError(
          'TIMEOUT_ERROR',
          '스토리 생성 요청이 너무 오래 걸렸습니다. 다시 시도해주세요.',
          `Anthropic timeout: ${err.message}`,
        )
      }
      throw new StoryBotError(
        'API_ERROR',
        '스토리 생성 중 오류가 발생했습니다. 잠시 후 다시 시도해주세요.',
        `Anthropic API error ${err.status}: ${err.message}`,
      )
    }

    throw new StoryBotError(
      'API_ERROR',
      '스토리 생성 중 알 수 없는 오류가 발생했습니다. 다시 시도해주세요.',
      err instanceof Error ? err.message : String(err),
    )
  }
}

// ─────────────────────────────────────────────
// Whisper API 래퍼
// ─────────────────────────────────────────────

/**
 * Whisper API 호출 — 음성 → 텍스트 변환
 *
 * @param audioBuffer 음성 파일 Buffer
 * @param mimeType MIME 타입 (audio/mpeg, audio/wav, audio/m4a 등)
 * @returns 변환된 텍스트
 * @throws StoryBotError — 실패 시 한국어 에러 메시지
 */
export async function callWhisperAPI(
  audioBuffer: Buffer,
  mimeType: string,
): Promise<string> {
  const openai = getOpenAIClient()

  // MIME 타입에서 파일 확장자 추출
  const extension = getExtensionFromMimeType(mimeType)

  // Buffer를 File 객체로 변환 (OpenAI SDK 요구사항)
  // Buffer는 ArrayBufferLike를 사용하므로 Uint8Array로 변환해 BlobPart 타입 충족
  const audioFile = new File([new Uint8Array(audioBuffer)], `audio.${extension}`, {
    type: mimeType,
  })

  try {
    const response = await openai.audio.transcriptions.create({
      file: audioFile,
      model: 'whisper-1',
      language: 'ko',
    })

    if (!response.text || response.text.trim().length === 0) {
      throw new StoryBotError(
        'TRANSCRIPTION_ERROR',
        '음성이 감지되지 않았습니다. 마이크가 켜져 있는지 확인 후 다시 녹음해주세요.',
        'Whisper returned empty transcription',
      )
    }

    return response.text
  } catch (err) {
    // 이미 StoryBotError인 경우 그대로 re-throw
    if (err instanceof StoryBotError) {
      throw err
    }

    // OpenAI SDK 에러 처리
    if (err instanceof OpenAI.APIError) {
      if (err.status === 429) {
        throw new StoryBotError(
          'TRANSCRIPTION_ERROR',
          '음성 변환 요청이 너무 많습니다. 잠시 후 다시 시도해주세요.',
          `OpenAI rate limit: ${err.message}`,
        )
      }
      if (err.status === 408 || err.status === 504) {
        throw new StoryBotError(
          'TIMEOUT_ERROR',
          '음성 변환 요청이 너무 오래 걸렸습니다. 더 짧은 음성 파일로 다시 시도해주세요.',
          `OpenAI timeout: ${err.message}`,
        )
      }
      if (err.status === 400) {
        throw new StoryBotError(
          'TRANSCRIPTION_ERROR',
          '음성 파일 형식이 올바르지 않습니다. MP3, WAV, M4A 형식을 사용해주세요.',
          `OpenAI bad request: ${err.message}`,
        )
      }
      throw new StoryBotError(
        'TRANSCRIPTION_ERROR',
        '음성 변환 중 오류가 발생했습니다. 다시 시도해주세요.',
        `OpenAI API error ${err.status}: ${err.message}`,
      )
    }

    throw new StoryBotError(
      'TRANSCRIPTION_ERROR',
      '음성 변환 중 알 수 없는 오류가 발생했습니다. 다시 시도해주세요.',
      err instanceof Error ? err.message : String(err),
    )
  }
}

// ─────────────────────────────────────────────
// 유틸 함수
// ─────────────────────────────────────────────

/**
 * MIME 타입에서 파일 확장자 추출
 */
function getExtensionFromMimeType(mimeType: string): string {
  const map: Record<string, string> = {
    'audio/mpeg': 'mp3',
    'audio/mp3': 'mp3',
    'audio/wav': 'wav',
    'audio/x-wav': 'wav',
    'audio/m4a': 'm4a',
    'audio/x-m4a': 'm4a',
    'audio/mp4': 'mp4',
    'audio/ogg': 'ogg',
    'audio/webm': 'webm',
  }
  return map[mimeType.toLowerCase()] ?? 'mp3'
}
