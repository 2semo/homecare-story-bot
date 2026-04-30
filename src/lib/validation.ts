/**
 * validation.ts — 입력 검증 함수
 *
 * 검증 계층:
 * - 클라이언트: 이 파일의 함수를 재사용해 실시간 피드백 (길이 체크)
 * - 서버: 동일 함수 + 보안 검증 (XSS, SQL 패턴)
 */

import type { StoryInput } from '@/types/story'

export interface ValidationResult {
  valid: boolean
  errors: Record<string, string> // fieldName → 에러 메시지 (한국어)
}

// ─────────────────────────────────────────────
// 유효한 상품 ID 목록
// ─────────────────────────────────────────────

const VALID_PRODUCT_IDS = [
  'safety-screen',
  'glass-railing',
  'heat-film',
  'black-sten',
] as const

// ─────────────────────────────────────────────
// 보안 패턴 (서버 사이드 검증용)
// ─────────────────────────────────────────────

/** HTML 태그 패턴 — XSS 방지 */
const HTML_TAG_PATTERN = /<\s*(script|iframe|object|embed|form|input|link|meta|style)[^>]*>/i

/** SQL 인젝션 패턴 */
const SQL_INJECTION_PATTERN = /(--|\/\*|\*\/|xp_|sp_|\b(union|select|insert|delete|drop|update|exec)\b)/i

// ─────────────────────────────────────────────
// 필드별 검증 함수
// ─────────────────────────────────────────────

function validateStoreName(value: unknown): string | null {
  if (typeof value !== 'string' || value.trim().length === 0) {
    return '점포명을 입력해주세요'
  }
  const trimmed = value.trim()
  if (trimmed.length < 2) {
    return '점포명은 최소 2자 이상 입력해주세요'
  }
  if (trimmed.length > 100) {
    return '점포명은 100자 이하로 입력해주세요'
  }
  if (HTML_TAG_PATTERN.test(trimmed)) {
    return '점포명에 허용되지 않는 문자가 포함되어 있습니다'
  }
  return null
}

function validateSellerName(value: unknown): string | null {
  if (typeof value !== 'string' || value.trim().length === 0) {
    return '판매자명을 입력해주세요'
  }
  const trimmed = value.trim()
  if (trimmed.length < 2) {
    return '판매자명은 최소 2자 이상 입력해주세요'
  }
  if (trimmed.length > 50) {
    return '판매자명은 50자 이하로 입력해주세요'
  }
  if (HTML_TAG_PATTERN.test(trimmed)) {
    return '판매자명에 허용되지 않는 문자가 포함되어 있습니다'
  }
  return null
}

function validateProduct(value: unknown): string | null {
  if (typeof value !== 'string' || value.trim().length === 0) {
    return '상품을 선택해주세요'
  }
  if (!(VALID_PRODUCT_IDS as readonly string[]).includes(value.trim())) {
    return '유효하지 않은 상품입니다. 목록에서 선택해주세요'
  }
  return null
}

function validateApplianceInfo(value: unknown): string | null {
  if (value === undefined || value === null || value === '') return null
  if (typeof value !== 'string') return '가전제품 상담내용 형식이 올바르지 않습니다'
  if (value.trim().length > 200) return '가전제품 상담내용은 200자 이하로 입력해주세요'
  if (HTML_TAG_PATTERN.test(value.trim())) return '가전제품 상담내용에 허용되지 않는 문자가 포함되어 있습니다'
  return null
}

function validateSuccessStory(value: unknown): string | null {
  if (typeof value !== 'string' || value.trim().length === 0) {
    return '성공포인트 사례를 입력해주세요'
  }
  const trimmed = value.trim()
  if (trimmed.length < 10) {
    return '성공포인트 사례는 최소 10자 이상 입력해주세요'
  }
  if (trimmed.length > 5000) {
    return '성공포인트 사례는 5000자 이하로 입력해주세요'
  }
  if (HTML_TAG_PATTERN.test(trimmed)) {
    return '성공포인트 사례에 허용되지 않는 문자가 포함되어 있습니다'
  }
  if (SQL_INJECTION_PATTERN.test(trimmed)) {
    return '성공포인트 사례에 허용되지 않는 표현이 포함되어 있습니다'
  }
  return null
}

// ─────────────────────────────────────────────
// 메인 검증 함수
// ─────────────────────────────────────────────

/**
 * StoryInput 전체 검증
 *
 * - 길이 규칙: storeName(2~100), sellerName(2~50), successStory(10~5000)
 * - product: VALID_PRODUCT_IDS 중 하나여야 함
 * - 보안: HTML 태그(<script> 등) 및 SQL 패턴 감지 시 에러
 */
export function validateStoryInput(input: Partial<StoryInput>): ValidationResult {
  const errors: Record<string, string> = {}

  const storeNameError = validateStoreName(input.storeName)
  if (storeNameError) errors.storeName = storeNameError

  const sellerNameError = validateSellerName(input.sellerName)
  if (sellerNameError) errors.sellerName = sellerNameError

  const productError = validateProduct(input.product)
  if (productError) errors.product = productError

  const successStoryError = validateSuccessStory(input.successStory)
  if (successStoryError) errors.successStory = successStoryError

  const applianceInfoError = validateApplianceInfo(input.applianceInfo)
  if (applianceInfoError) errors.applianceInfo = applianceInfoError

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  }
}

// ─────────────────────────────────────────────
// 데이터 정제 함수
// ─────────────────────────────────────────────

/**
 * 텍스트 정제
 * - 유니코드 정규화 (NFC)
 * - 제로 너비 문자 제거
 * - BOM 제거
 * - 좌우 공백 제거
 * - 연속 공백 압축
 */
export function sanitizeText(text: string): string {
  return text
    .normalize('NFC')
    .replace(/[\u200B-\u200D\uFEFF]/g, '') // 제로 너비 문자 + BOM 제거
    .trim()
    .replace(/\s+/g, ' ') // 연속 공백 압축
}

/**
 * StoryInput 전체 정제 (검증 통과 후 호출)
 */
export function sanitizeStoryInput(input: StoryInput): StoryInput {
  return {
    storeName: sanitizeText(input.storeName),
    sellerName: sanitizeText(input.sellerName),
    product: input.product.trim(),
    successStory: sanitizeText(input.successStory),
    applianceInfo: input.applianceInfo ? sanitizeText(input.applianceInfo) : undefined,
  }
}
