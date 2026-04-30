import { NextRequest, NextResponse } from 'next/server'
import { callWhisperAPI, StoryBotError } from '@/lib/api-clients'
import type { ApiResponse } from '@/types/api'

// 지원 MIME 타입 (mp3, wav, m4a, ogg)
const SUPPORTED_MIME_TYPES = new Set([
  'audio/mpeg',
  'audio/mp3',
  'audio/wav',
  'audio/x-wav',
  'audio/m4a',
  'audio/x-m4a',
  'audio/ogg',
])

const MIN_FILE_SIZE = 100 * 1024        // 100KB
const MAX_FILE_SIZE = 25 * 1024 * 1024  // 25MB

export async function POST(req: NextRequest) {
  try {
    // multipart/form-data 파싱
    let formData: FormData
    try {
      formData = await req.formData()
    } catch {
      return NextResponse.json<ApiResponse<{ text: string }>>(
        { success: false, error: '요청 형식이 올바르지 않습니다. 음성 파일을 multipart/form-data로 전송해주세요.' },
        { status: 400 },
      )
    }

    const file = formData.get('audio')

    if (!file || !(file instanceof File)) {
      return NextResponse.json<ApiResponse<{ text: string }>>(
        { success: false, error: '음성 파일을 첨부해주세요. (필드명: audio)' },
        { status: 400 },
      )
    }

    // 파일 형식 검증
    const mimeType = file.type.toLowerCase()
    if (!SUPPORTED_MIME_TYPES.has(mimeType)) {
      return NextResponse.json<ApiResponse<{ text: string }>>(
        {
          success: false,
          error: '지원하지 않는 파일 형식입니다. MP3, WAV, M4A, OGG 형식을 사용해주세요.',
        },
        { status: 400 },
      )
    }

    // 파일 크기 검증
    if (file.size < MIN_FILE_SIZE) {
      return NextResponse.json<ApiResponse<{ text: string }>>(
        { success: false, error: '파일이 너무 작습니다. 최소 100KB 이상의 파일을 업로드해주세요.' },
        { status: 400 },
      )
    }

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json<ApiResponse<{ text: string }>>(
        { success: false, error: '파일이 너무 큽니다. 최대 25MB까지 업로드 가능합니다.' },
        { status: 413 },
      )
    }

    // Buffer로 변환 — 메모리 처리만 허용, 디스크 저장 금지
    const arrayBuffer = await file.arrayBuffer()
    const audioBuffer = Buffer.from(arrayBuffer)

    // Whisper API 호출
    const text = await callWhisperAPI(audioBuffer, mimeType)

    return NextResponse.json<ApiResponse<{ text: string }>>({
      success: true,
      data: { text },
    })
  } catch (err) {
    console.error('[transcribe] error:', err)

    if (err instanceof StoryBotError) {
      const status = err.code === 'TIMEOUT_ERROR' ? 504 : 502
      return NextResponse.json<ApiResponse<{ text: string }>>(
        { success: false, error: err.message },
        { status },
      )
    }

    return NextResponse.json<ApiResponse<{ text: string }>>(
      { success: false, error: '음성 변환 중 오류가 발생했습니다. 다시 시도해주세요.' },
      { status: 500 },
    )
  }
}
