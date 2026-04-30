'use client'

import { useState } from 'react'
import Link from 'next/link'
import StoryForm from '@/components/forms/StoryForm'
import StoryDisplay from '@/components/output/StoryDisplay'

export default function WritePage() {
  const [story, setStory] = useState<string | null>(null)

  function handleStoryGenerated(generated: string) {
    setStory(generated)
    // 결과 영역으로 스크롤
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function handleReset() {
    setStory(null)
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 헤더 */}
      <header className="border-b border-gray-100 bg-white px-4 py-3">
        <div className="mx-auto flex max-w-2xl items-center gap-3">
          <Link
            href="/"
            className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded"
            aria-label="홈으로 이동"
          >
            ← 홈으로
          </Link>
          <span className="text-sm font-semibold text-gray-800">
            판매사례 작성
          </span>
        </div>
      </header>

      {/* 본문 */}
      <main className="mx-auto max-w-2xl px-4 py-8">
        {story === null ? (
          /* 단계 1: 입력 폼 */
          <section aria-label="사례 입력">
            <h1 className="mb-6 text-xl font-bold text-gray-900">
              성공 사례를 작성해주세요
            </h1>
            <StoryForm onStoryGenerated={handleStoryGenerated} />
          </section>
        ) : (
          /* 단계 2: 결과 표시 */
          <section aria-label="생성된 스토리">
            <StoryDisplay story={story} />
            <div className="mt-6">
              <button
                type="button"
                onClick={handleReset}
                className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-base font-medium text-gray-700 transition-colors hover:bg-gray-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
              >
                다시 작성하기
              </button>
            </div>
          </section>
        )}
      </main>
    </div>
  )
}
