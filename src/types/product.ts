export type ProductId = 'safety-screen' | 'glass-railing' | 'heat-film' | 'black-sten'

export interface ProductBrand {
  name: string
  tagline: string
  warranty: string
  features: string[]
}

export interface ProductLineup {
  name: string
  thickness?: string
  mesh?: string
  usage: string
  priceRange?: string
}

export interface Product {
  id: ProductId
  name: string          // 표시명 (안전방충망 등)
  coreValue: string     // 핵심 가치 한 줄
  features: Record<string, string>  // 기능명 → 설명
  brands: ProductBrand[]
  lineups: ProductLineup[]
  notes: string[]       // 설치 유의사항
}
