export type ErrorCode =
  | 'VALIDATION_ERROR'
  | 'API_ERROR'
  | 'TRANSCRIPTION_ERROR'
  | 'TIMEOUT_ERROR'
  | 'UNKNOWN_ERROR'

export interface AppError {
  code: ErrorCode
  message: string       // 사용자에게 보여줄 한국어 메시지
  detail?: string       // 개발자용 상세 정보
}
