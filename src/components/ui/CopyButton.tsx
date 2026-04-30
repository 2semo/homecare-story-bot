'use client'

import { useState } from 'react'

interface CopyButtonProps {
  text: string
  className?: string
}

export default function CopyButton({ text, className = '' }: CopyButtonProps) {
  const [copied, setCopied] = useState(false)
  const [fallback, setFallback] = useState(false)

  async function handleCopy() {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      try {
        await navigator.clipboard.writeText(text)
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
        return
      } catch {
        // 권한 거부 등 — fallback으로 이동
      }
    }
    // Clipboard API 미지원 또는 실패 시 fallback
    setFallback(true)
    setTimeout(() => setFallback(false), 4000)
  }

  return (
    <div className={`flex flex-col items-end gap-1 ${className}`}>
      <button
        onClick={handleCopy}
        aria-label="스토리 복사하기"
        className={`inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-1 ${
          copied
            ? 'bg-green-600 text-white'
            : 'bg-blue-600 text-white hover:bg-blue-700'
        }`}
      >
        {copied ? '✓ 복사됨!' : '복사하기'}
      </button>
      {fallback && (
        <p className="text-xs text-gray-500" role="alert">
          복사 기능을 지원하지 않습니다. 텍스트를 직접 선택하여 복사해주세요.
        </p>
      )}
    </div>
  )
}
