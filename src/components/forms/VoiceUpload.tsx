'use client'

import { useRef, useState } from 'react'
import type { ChangeEvent } from 'react'
import Button from '@/components/ui/Button'
import Toast from '@/components/ui/Toast'

interface VoiceUploadProps {
  onTranscribed: (text: string) => void
}

const ACCEPTED_TYPES = '.mp3,.wav,.m4a,.ogg'
const MAX_BYTES = 25 * 1024 * 1024 // 25MB

interface ToastState {
  message: string
  type: 'success' | 'error'
}

export default function VoiceUpload({ onTranscribed }: VoiceUploadProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [isTranscribing, setIsTranscribing] = useState(false)
  const [toast, setToast] = useState<ToastState | null>(null)
  const [fileName, setFileName] = useState<string | null>(null)

  async function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return

    // 클라이언트 측 크기 검증
    if (file.size > MAX_BYTES) {
      setToast({ message: '파일이 너무 큽니다. 최대 25MB까지 업로드 가능합니다.', type: 'error' })
      e.target.value = ''
      return
    }

    setFileName(file.name)
    setIsTranscribing(true)
    setToast(null)

    try {
      const formData = new FormData()
      formData.append('audio', file)

      const res = await fetch('/api/transcribe', {
        method: 'POST',
        body: formData,
      })

      const json = await res.json()

      if (!res.ok || !json.success) {
        const message = json.error ?? '음성 변환 중 오류가 발생했습니다. 다시 시도해주세요.'
        setToast({ message, type: 'error' })
        return
      }

      const text = json.text as string
      onTranscribed(text)
      setToast({ message: '음성이 텍스트로 변환되었습니다. 내용을 확인해주세요.', type: 'success' })
    } catch {
      setToast({ message: '네트워크 오류가 발생했습니다. 연결을 확인해주세요.', type: 'error' })
    } finally {
      setIsTranscribing(false)
      // 동일 파일 재선택 허용
      e.target.value = ''
    }
  }

  function handleButtonClick() {
    fileInputRef.current?.click()
  }

  return (
    <div className="flex flex-col gap-2">
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept={ACCEPTED_TYPES}
        onChange={handleFileChange}
        aria-label="음성 파일 업로드"
        className="sr-only"
      />

      <div className="flex items-center gap-3">
        <Button
          type="button"
          variant="secondary"
          isLoading={isTranscribing}
          onClick={handleButtonClick}
          disabled={isTranscribing}
          className="shrink-0"
        >
          {isTranscribing ? '변환 중...' : '음성으로 입력하기'}
        </Button>

        {fileName && !isTranscribing && (
          <span className="truncate text-sm text-gray-500" aria-live="polite">
            {fileName}
          </span>
        )}
      </div>

      <p className="text-xs text-gray-400">
        MP3, WAV, M4A, OGG 형식 · 최대 25MB
      </p>
    </div>
  )
}
