import { NextResponse } from 'next/server';
import { auditEventProperties } from '@/lib/pendo-governance';
import { db as prisma } from '@/lib/server/db';
import { appendServiceJsonl } from '@/lib/server/logger';

export async function POST(req: Request) {
  const t0 = Date.now();
  try {
    const body = await req.json();

    if (body.type === 'initialize') {
      const { visitor, account } = body;
      await prisma.pendoAccount.upsert({
        where: { id: account.id },
        update: { name: account.name, planLevel: account.planLevel },
        create: { id: account.id, name: account.name, planLevel: account.planLevel },
      });
      await prisma.pendoVisitor.upsert({
        where: { id: visitor.id },
        update: { role: visitor.role, language: visitor.language || 'en', lastVisit: new Date() },
        create: {
          id: visitor.id,
          role: visitor.role,
          language: visitor.language || 'en',
          accountId: account.id,
        },
      });
      appendServiceJsonl('pendo', 'pendo_events', {
        type: 'initialize',
        visitorId: visitor.id,
        role: visitor.role,
        accountId: account.id,
        planLevel: account.planLevel,
        durationMs: Date.now() - t0,
      });
      return NextResponse.json({ ok: true });
    }

    if (body.type === 'guide_event') {
      const event = await prisma.pendoGuideEvent.create({ data: body.payload });
      appendServiceJsonl('pendo', 'pendo_events', {
        type: 'guide_event',
        id: event.id,
        guideId: event.guideId,
        visitorId: event.visitorId,
        status: event.status,
        timeOnGuideMs: event.timeOnGuideMs,
        durationMs: Date.now() - t0,
      });
      return NextResponse.json({ ok: true, id: event.id });
    }

    if (body.type === 'track') {
      const { eventName, visitorId, accountId, properties = {} } = body.payload;
      const audit = auditEventProperties(properties);
      const event = await prisma.pendoTrackEvent.create({
        data: {
          eventName,
          visitorId,
          accountId,
          properties,
          isDirtyData: audit.isDirty,
          validationNote: audit.notes.length ? audit.notes.join('; ') : null,
        },
      });
      appendServiceJsonl('pendo', 'pendo_events', {
        type: 'track',
        id: event.id,
        eventName,
        visitorId,
        accountId,
        isDirtyData: audit.isDirty,
        ...(audit.notes.length ? { validationNotes: audit.notes } : {}),
        durationMs: Date.now() - t0,
      });
      return NextResponse.json({ ok: true, id: event.id, audit });
    }

    return NextResponse.json({ error: 'Invalid payload type' }, { status: 400 });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Pendo ingestion error';
    appendServiceJsonl('pendo', 'pendo_events', {
      type: 'error',
      error: message,
      durationMs: Date.now() - t0,
    });
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
