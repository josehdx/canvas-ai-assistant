import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/server/db';
import { appendServiceJsonl } from '@/lib/server/logger';

export async function POST(req: NextRequest) {
  const t0 = Date.now();
  try {
    const body = await req.json();
    const event = body.event;

    if (!event) {
      return NextResponse.json({ error: 'Invalid payload structure' }, { status: 400 });
    }

    const { type, app_user_id } = event;

    if (type === 'INITIAL_PURCHASE' || type === 'RENEWAL') {
      if (!app_user_id) {
        return NextResponse.json({ error: 'Missing app_user_id in event' }, { status: 400 });
      }

      await db.user.update({
        where: { id: app_user_id },
        data: {
          subscriptionStatus: 'active',
          tokensRemaining: { increment: 500 },
        },
      });

      appendServiceJsonl('nodejs', 'api_events', {
        route: '/api/webhooks/revenuecat',
        method: 'POST',
        status: 200,
        eventType: type,
        appUserId: app_user_id,
        durationMs: Date.now() - t0,
      });
    }

    return NextResponse.json({ received: true }, { status: 200 });
  } catch (error) {
    console.error('[RevenueCat Webhook Error]:', error);
    const message = error instanceof Error ? error.message : 'Webhook processing error';
    appendServiceJsonl('nodejs', 'api_events', {
      route: '/api/webhooks/revenuecat',
      method: 'POST',
      status: 500,
      error: message,
      durationMs: Date.now() - t0,
    });
    return NextResponse.json(
      { error: 'Internal server error processing webhook' },
      { status: 500 }
    );
  }
}
