import Link from 'next/link'

const PRODUCTS = [
  { id: 'safety-screen', name: '안전방충망', icon: '🛡️', desc: '고층 추락방지·방범·미세먼지 차단' },
  { id: 'glass-railing', name: '아파트 유리난간', icon: '🏙️', desc: '채광 2배, 집 가치 상승' },
  { id: 'heat-film', name: '후퍼옵틱 열차단필름', icon: '🌡️', desc: '냉방비 35% 절감, 평생 보증' },
  { id: 'black-sten', name: '블랙스텐 방충망', icon: '🕸️', desc: '초파리 완벽 차단, 고급 인테리어' },
]

export default function HomePage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-4 py-16">
      {/* Hero */}
      <section className="mb-12 flex flex-col items-center gap-4 text-center">
        <span className="rounded-full bg-red-50 px-4 py-1 text-sm font-medium text-red-600">
          롯데하이마트 홈케어
        </span>
        <h1 className="text-3xl font-bold text-gray-900 sm:text-4xl">
          판매사례 공유 봇
        </h1>
        <p className="max-w-sm text-base text-gray-500">
          성공 경험을 5분 안에 스토리로
        </p>
        <Link
          href="/write"
          className="mt-2 inline-flex items-center justify-center rounded-xl bg-red-500 px-8 py-3 text-base font-semibold text-white transition-colors hover:bg-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2"
        >
          사례 작성하기
        </Link>
      </section>

      {/* 상품 카드 */}
      <section aria-label="취급 상품" className="w-full max-w-2xl">
        <h2 className="mb-4 text-center text-sm font-medium uppercase tracking-wider text-gray-400">
          취급 상품
        </h2>
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {PRODUCTS.map((p) => (
            <li
              key={p.id}
              className="flex flex-col items-center gap-2 rounded-xl border border-gray-100 bg-gray-50 p-4 text-center"
            >
              <span className="text-2xl" aria-hidden="true">{p.icon}</span>
              <span className="text-sm font-semibold text-gray-800">{p.name}</span>
              <span className="text-xs text-gray-400">{p.desc}</span>
            </li>
          ))}
        </ul>
      </section>
    </main>
  )
}
