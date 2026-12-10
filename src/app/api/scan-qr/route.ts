import { NextRequest, NextResponse } from 'next/server';
import { decodeQRCode } from '@/lib/server/qr-decoder';
import { appendServiceJsonl } from '@/lib/server/logger';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  const t0 = Date.now();
  try {
    let formData: FormData;

    try {
      formData = await req.formData();
    } catch {
      return NextResponse.json(
        { error: 'Invalid form submission. Expected multipart/form-data.' },
        { status: 400 }
      );
    }

    const file = formData.get('file') as File | null;

    if (!file || typeof file === 'string') {
      return NextResponse.json(
        { error: "Validation failed: 'file' field is required." },
        { status: 400 }
      );
    }

    if (!file.type.startsWith('image/')) {
      return NextResponse.json(
        { error: `Validation failed: File type '${file.type}' is not a supported image.` },
        { status: 400 }
      );
    }

    const imageBuffer = Buffer.from(await file.arrayBuffer());
    const decodedText = await decodeQRCode(imageBuffer);

    if (!decodedText) {
      appendServiceJsonl('nodejs', 'api_events', {
        route: '/api/scan-qr',
        method: 'POST',
        status: 422,
        mimeType: file.type,
        durationMs: Date.now() - t0,
      });
      return NextResponse.json(
        { error: 'No readable QR code found in the provided image.' },
        { status: 422 }
      );
    }

    appendServiceJsonl('nodejs', 'api_events', {
      route: '/api/scan-qr',
      method: 'POST',
      status: 200,
      mimeType: file.type,
      decodedLength: decodedText.length,
      durationMs: Date.now() - t0,
    });

    return NextResponse.json({ success: true, text: decodedText }, { status: 200 });
  } catch (error) {
    console.error('Error in /api/scan-qr:', error);
    const message = error instanceof Error ? error.message : 'Internal server error';
    appendServiceJsonl('nodejs', 'api_events', {
      route: '/api/scan-qr',
      method: 'POST',
      status: 500,
      error: message,
      durationMs: Date.now() - t0,
    });
    return NextResponse.json(
      { error: `Failed to process image: ${message}` },
      { status: 500 }
    );
  }
}
