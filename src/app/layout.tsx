import type { Metadata } from 'next'
import { Noto_Sans_KR } from 'next/font/google'
import '@/styles/globals.css'

// Pretendard는 Google Fonts에 없으므로 시스템 폰트 스택으로 fallback.
// 실제 Pretendard는 CDN을 통해 로드하거나 next/font/local로 자가 호스팅할 수 있음.
// 여기서는 Google Fonts에서 제공하는 Noto Sans KR을 기본 웹폰트로 사용한다.
const notoSansKR = Noto_Sans_KR({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-pretendard',
  display: 'swap',
})

export const metadata: Metadata = {
  title: '판매사례 공유 봇 | 롯데하이마트 홈케어',
  description: '홈케어 상품 판매 성공사례를 5분 안에 스토리로',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="ko" className={notoSansKR.variable}>
      <body className="bg-white text-gray-900 antialiased">
        {children}
      </body>
    </html>
  )
}
