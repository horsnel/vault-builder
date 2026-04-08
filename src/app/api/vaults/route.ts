import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET /api/vaults?artistId=xxx - Get all vaults for an artist
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const artistId = searchParams.get('artistId');
    const slug = searchParams.get('slug');
    const vaultId = searchParams.get('id');
    const status = searchParams.get('status');

    if (vaultId) {
      const vault = await db.vault.findUnique({
        where: { id: vaultId },
        include: { artist: { select: { name: true, slug: true, glowColor: true, avatar: true } } }
      });
      if (!vault) return NextResponse.json({ error: 'Vault not found' }, { status: 404 });
      return NextResponse.json({ vault });
    }

    if (slug) {
      const vaults = await db.vault.findMany({
        where: { 
          artist: { slug },
          ...(status ? { status } : {})
        },
        include: { artist: { select: { name: true, slug: true, glowColor: true, avatar: true } } },
        orderBy: { createdAt: 'desc' }
      });
      return NextResponse.json({ vaults });
    }

    if (artistId) {
      const vaults = await db.vault.findMany({
        where: { artistId, ...(status ? { status } : {}) },
        include: { artist: { select: { name: true, slug: true, glowColor: true, avatar: true } } },
        orderBy: { createdAt: 'desc' }
      });
      return NextResponse.json({ vaults });
    }

    // Get all live vaults for fan browsing
    const vaults = await db.vault.findMany({
      where: { status: 'live' },
      include: { artist: { select: { name: true, slug: true, glowColor: true, avatar: true } } },
      orderBy: { createdAt: 'desc' },
      take: 20
    });
    return NextResponse.json({ vaults });
  } catch (error) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

// POST /api/vaults - Create a new vault
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { artistId, title, description, audioUrl, coverArt, gateType, gateQuestion, gateAnswer, glowColor, startsAt, expiresAt, maxListeners } = body;

    const vault = await db.vault.create({
      data: {
        artistId,
        title,
        description: description || '',
        audioUrl: audioUrl || '',
        coverArt: coverArt || '',
        gateType: gateType || 'riddle',
        gateQuestion: gateQuestion || '',
        gateAnswer: gateAnswer || '',
        glowColor: glowColor || '#a855f7',
        gateColor: glowColor || '#a855f7',
        startsAt: startsAt ? new Date(startsAt) : null,
        expiresAt: expiresAt ? new Date(expiresAt) : null,
        maxListeners: maxListeners || -1,
        status: 'draft',
      }
    });

    return NextResponse.json({ vault, message: 'Vault created' });
  } catch (error) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

// PUT /api/vaults - Update a vault
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, ...data } = body;

    if (!id) return NextResponse.json({ error: 'Vault ID required' }, { status: 400 });

    const vault = await db.vault.update({
      where: { id },
      data: {
        ...data,
        ...(data.startsAt ? { startsAt: new Date(data.startsAt) } : {}),
        ...(data.expiresAt ? { expiresAt: new Date(data.expiresAt) } : {}),
      }
    });

    return NextResponse.json({ vault, message: 'Vault updated' });
  } catch (error) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

// DELETE /api/vaults?id=xxx
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'Vault ID required' }, { status: 400 });

    // Delete related unlocks first
    await db.unlock.deleteMany({ where: { vaultId: id } });
    await db.vault.delete({ where: { id } });
    return NextResponse.json({ message: 'Vault deleted' });
  } catch (error) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
