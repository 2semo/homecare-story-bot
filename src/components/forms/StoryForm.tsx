'use client'

import { useState } from 'react'
import type { ChangeEvent, FormEvent } from 'react'
import InputField from '@/components/ui/InputField'
import Button from '@/components/ui/Button'
import Toast from '@/components/ui/Toast'
import VoiceUpload from './VoiceUpload'
import { getAllProducts } from '@/lib/products'

interface StoryFormProps {
  onStoryGenerated: (story: string) => void
}

interface FormData {
  storeName: string
  sellerName: string
  product: string
  successStory: string
  applianceInfo: string
}

interface FormErrors {
  storeName?: string
  sellerName?: string
  product?: string
  successStory?: string
}

interface Toast {
  message: string
  type: 'success' | 'error'
}

const products = getAllProducts()

const INITIAL_FORM: FormData = {
  storeName: '',
  sellerName: '',
  product: '',
  successStory: '',
  applianceInfo: '',
}

export default function StoryForm({ onStoryGenerated }: StoryFormProps) {
  const [formData, setFormData] = useState<FormData>(INITIAL_FORM)
  const [errors, setErrors] = useState<FormErrors>({})
  const [isLoading, setIsLoading] = useState(false)
  const [toast, setToast] = useState<Toast | null>(null)

  function handleChange(e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
    // 해당 필드 에러 초기화
    if (errors[name as keyof FormErrors]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }))
    }
  }

  function validateClient(): boolean {
    const newErrors: FormErrors = {}
    if (!formData.storeName.trim()) newErrors.storeName = '점포명을 입력해주세요'
    else if (formData.storeName.trim().length < 2) newErrors.storeName = '점포명은 최소 2자 이상 입력해주세요'

    if (!formData.sellerName.trim()) newErrors.sellerName = '판매자명을 입력해주세요'
    else if (formData.sellerName.trim().length < 2) newErrors.sellerName = '판매자명은 최소 2자 이상 입력해주세요'

    if (!formData.product) newErrors.product = '상품을 선택해주세요'

    if (!formData.successStory.trim()) newErrors.successStory = '성공포인트 사례를 입력해주세요'
    else if (formData.successStory.trim().length < 10)
      newErrors.successStory = '성공포인트 사례는 최소 10자 이상 입력해주세요'

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!validateClient()) return

    setIsLoading(true)
    setToast(null)

    try {
      const res = await fetch('/api/generate-story', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })

      const json = await res.json()

      if (!res.ok || !json.success) {
        const raw = json.error ?? '스토리 생성 중 오류가 발생했습니다. 다시 시도해주세요.'
        const message = raw.includes('요청이 너무 많습니다')
          ? 'AI 요청이 잠시 몰렸습니다. 10~20초 후 다시 시도해주세요.'
          : raw
        setToast({ message, type: 'error' })
        return
      }

      onStoryGenerated(json.data?.story as string)
      setFormData(INITIAL_FORM)
    } catch {
      setToast({ message: '네트워크 오류가 발생했습니다. 연결을 확인해주세요.', type: 'error' })
    } finally {
      setIsLoading(false)
    }
  }

  function handleTranscribed(text: string) {
    setFormData((prev) => ({ ...prev, successStory: text }))
    if (errors.successStory) {
      setErrors((prev) => ({ ...prev, successStory: undefined }))
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-6">
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}

      <InputField
        label="점포명"
        id="storeName"
        value={formData.storeName}
        onChange={(e) => handleChange(e as ChangeEvent<HTMLInputElement>)}
        error={errors.storeName}
        placeholder="예: 강남점"
        maxLength={100}
        required
      />

      <InputField
        label="판매자명"
        id="sellerName"
        value={formData.sellerName}
        onChange={(e) => handleChange(e as ChangeEvent<HTMLInputElement>)}
        error={errors.sellerName}
        placeholder="예: 김철수"
        maxLength={50}
        required
      />

      {/* 상품 드롭다운 */}
      <div className="flex flex-col gap-1">
        <label htmlFor="product" className="text-sm font-medium text-gray-700">
          권유상품
          <span className="ml-1 text-red-500" aria-hidden="true">*</span>
        </label>
        <select
          id="product"
          name="product"
          value={formData.product}
          onChange={(e) => handleChange(e)}
          required
          aria-required="true"
          aria-invalid={!!errors.product}
          aria-describedby={errors.product ? 'product-error' : undefined}
          className={`w-full rounded-lg border bg-gray-50 px-4 py-3 text-base text-gray-900 transition-colors focus:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 ${
            errors.product
              ? 'border-red-400 focus-visible:ring-red-400'
              : 'border-gray-300 focus-visible:ring-blue-500'
          }`}
        >
          <option value="">상품을 선택해주세요</option>
          {products.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
        {errors.product && (
          <p id="product-error" className="text-sm text-red-600" role="alert">
            {errors.product}
          </p>
        )}
      </div>

      <InputField
        label="가전제품 상담내용 (선택)"
        id="applianceInfo"
        value={formData.applianceInfo}
        onChange={(e) => handleChange(e as ChangeEvent<HTMLInputElement>)}
        placeholder="예: LG 오브제 냉장고 상담 후 방충망 권유"
        maxLength={200}
      />

      <div className="flex flex-col gap-2">
        <InputField
          label="성공포인트 사례"
          id="successStory"
          value={formData.successStory}
          onChange={(e) => handleChange(e as ChangeEvent<HTMLTextAreaElement>)}
          error={errors.successStory}
          placeholder="고객 상황, 멘트, 연출물, 결과를 자유롭게 작성해주세요 (최소 10자)"
          maxLength={5000}
          required
          multiline
          rows={6}
        />
        <VoiceUpload onTranscribed={handleTranscribed} />
      </div>

      <Button type="submit" variant="primary" isLoading={isLoading} className="w-full">
        {isLoading ? '스토리 생성 중...' : '스토리 생성하기'}
      </Button>
    </form>
  )
}
