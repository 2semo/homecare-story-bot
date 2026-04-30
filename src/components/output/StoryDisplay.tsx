import CopyButton from '@/components/ui/CopyButton'

interface StoryDisplayProps {
  story: string
}

const MIN_STORY_LENGTH = 500

export default function StoryDisplay({ story }: StoryDisplayProps) {
  const isTooShort = story.trim().length < MIN_STORY_LENGTH

  return (
    <section aria-label="생성된 스토리" className="flex flex-col gap-4">
      <h2 className="text-lg font-semibold text-gray-800">생성된 판매 스토리</h2>

      <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <pre className="whitespace-pre-wrap break-words font-sans text-base leading-relaxed text-gray-800">
          {story}
        </pre>
      </div>

      {isTooShort && (
        <p className="text-sm text-amber-600" role="status">
          💡 더 자세한 사례를 입력하면 더 좋은 스토리가 생성됩니다.
        </p>
      )}

      <CopyButton text={story} />
    </section>
  )
}
