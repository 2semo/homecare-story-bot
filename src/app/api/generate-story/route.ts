import Anthropic from '@anthropic-ai/sdk';
import { NextRequest, NextResponse } from 'next/server';
import {
  SYSTEM_PROMPT,
  buildUserPrompt,
  detectHumbleInput,
  type StoryPromptInput,
} from '@/lib/prompts';

const client = new Anthropic();

export async function POST(req: NextRequest) {
  try {
    const body: StoryPromptInput = await req.json();
    const { storeName, sellerName, product, successStory } = body;

    if (!storeName || !sellerName || !product || !successStory) {
      return NextResponse.json(
        { success: false, error: '필수 항목을 모두 입력해주세요.' },
        { status: 400 }
      );
    }

    if (successStory.trim().length < 10) {
      return NextResponse.json(
        { success: false, error: '성공포인트 사례를 조금 더 작성해주세요.' },
        { status: 400 }
      );
    }

    const isHumble = detectHumbleInput(successStory);
    const userPrompt = buildUserPrompt({ storeName, sellerName, product, successStory });

    const message = await client.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 1500,
      system: SYSTEM_PROMPT,
      messages: [{ role: 'user', content: userPrompt }],
    });

    const story = (message.content[0] as { type: string; text: string }).text;

    return NextResponse.json({
      success: true,
      data: {
        story,
        metadata: {
          productInfo: product,
          generatedAt: new Date().toISOString(),
          // 겸손 입력이 감지된 경우 보완 모드로 생성됐음을 알림
          wasHumbleInput: isHumble,
        },
      },
    });
  } catch (error) {
    console.error('[generate-story] error:', error);
    return NextResponse.json(
      { success: false, error: '스토리 생성 중 오류가 발생했습니다. 다시 시도해주세요.' },
      { status: 500 }
    );
  }
}
