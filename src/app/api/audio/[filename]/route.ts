import { NextRequest, NextResponse } from 'next/server';
import { getAudio } from '@/lib/storage';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ filename: string }> }
) {
  try {
    const { filename } = await params;

    // Basic security: only allow alphanumeric filenames with specific extensions
    if (!/^[a-zA-Z0-9-]+\.(mp3|wav|m4a|webm|ogg)$/.test(filename)) {
      return NextResponse.json({ error: 'Invalid filename' }, { status: 400 });
    }

    const result = await getAudio(filename);

    if (result.error || !result.data) {
      return NextResponse.json(
        { error: result.error || 'File not found' },
        { status: 404 }
      );
    }

    return new NextResponse(new Uint8Array(result.data), {
      headers: {
        'Content-Type': result.mimeType || 'audio/mpeg',
        'Content-Length': result.data.length.toString(),
        'Cache-Control': 'public, max-age=31536000, immutable',
      },
    });
  } catch (err) {
    console.error('Failed to serve audio:', err);
    return NextResponse.json(
      { error: 'Failed to serve audio' },
      { status: 500 }
    );
  }
}
