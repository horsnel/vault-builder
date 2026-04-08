import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET /api/vaults — List vaults (artistId query param required; optional status filter)
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const artistId = searchParams.get('artistId');
    const status = searchParams.get('status');

    if (!artistId) {
      return NextResponse.json(
        { success: false, message: 'artistId query parameter is required' },
        { status: 400 },
      );
    }

    const where: Record<string, unknown> = { artistId };
    if (status && ['draft', 'live', 'expired'].includes(status)) {
      where.status = status;
    } else {
      // By default, only show live/expired vaults publicly
      where.status = { in: ['live', 'expired'] };
    }

    const vaults = await db.vault.findMany({
      where,
      include: {
        artist: {
          select: {
            id: true,
            name: true,
            slug: true,
            glowColor: true,
            avatar: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    // Strip gateAnswer from results
    const safeVaults = vaults.map(({ gateAnswer: _, ...rest }) => rest);

    return NextResponse.json({ success: true, vaults: safeVaults });
  } catch (error) {
    console.error('Get vaults error:', error);
    return NextResponse.json(
      { success: false, message: 'Server error' },
      { status: 500 },
    );
  }
}

// POST /api/vaults — Create vault (requires artist auth via Bearer token)
export async function POST(request: NextRequest) {
  try {
    // Validate artist auth
    const authHeader = request.headers.get('authorization');
    if (!authHeader?.startsWith('Bearer ')) {
      return NextResponse.json(
        { success: false, message: 'Authorization required' },
        { status: 401 },
      );
    }

    const artistId = authHeader.slice(7);
    const artist = await db.artist.findUnique({ where: { id: artistId } });

    if (!artist) {
      return NextResponse.json(
        { success: false, message: 'Artist not found' },
        { status: 401 },
      );
    }

    const body = await request.json();
    const {
      title,
      description,
      audioUrl,
      coverArt,
      gateType,
      gateQuestion,
      gateAnswer,
      glowColor,
      gateColor,
      status,
      startsAt,
      expiresAt,
      maxListeners,
    } = body;

    if (!title) {
      return NextResponse.json(
        { success: false, message: 'Title is required' },
        { status: 400 },
      );
    }

    const vault = await db.vault.create({
      data: {
        artistId: artist.id,
        title,
        description: description || '',
        audioUrl: audioUrl || '',
        coverArt: coverArt || '',
        gateType: gateType || 'riddle',
        gateQuestion: gateQuestion || '',
        gateAnswer: gateAnswer || '',
        glowColor: glowColor || artist.glowColor || '#a855f7',
        gateColor: gateColor || artist.glowColor || '#a855f7',
        status: status || 'draft',
        startsAt: startsAt ? new Date(startsAt) : null,
        expiresAt: expiresAt ? new Date(expiresAt) : null,
        maxListeners: maxListeners ?? -1,
      },
    });

    return NextResponse.json({ success: true, vault }, { status: 201 });
  } catch (error) {
    console.error('Create vault error:', error);
    return NextResponse.json(
      { success: false, message: 'Server error' },
      { status: 500 },
    );
  }
}
