export interface StoryInput {
  storeName: string       // 점포명
  sellerName: string      // 판매자명
  product: string         // 상품명 (4가지 중 하나)
  successStory: string    // 성공포인트 사례 (상담원 원문)
  applianceInfo?: string  // 가전제품 상담·권유 내용 (선택)
}

export interface StoryOutput {
  success: boolean
  story: string        // 마크다운 포맷 스토리
  metadata: {
    productInfo: string
    generatedAt: string
    wasHumbleInput: boolean  // 겸손 입력 감지 여부
  }
}
