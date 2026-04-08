import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET /api/artists/[slug] - Get artist public profile by slug
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;

    const artist = await db.artist.findUnique({
      where: { slug },
      select: {
        id: true,
        name: true,
        slug: true,
        bio: true,
        avatar: true,
        genre: true,
        glowColor: true,
        socialLinks: true,
        createdAt: true,
      },
    });

    if (!artist) {
      return NextResponse.json(
        { success: false, message: 'Artist not found' },
        { status: 404 }
      );
    }

    // Only return live and expired vaults for the public page
    const vaults = await db.vault.findMany({
      where: {
        artistId: artist.id,
        status: { in: ['live', 'expired'] },
      },
      select: {
        id: true,
        title: true,
        description: true,
        coverArt: true,
        glowColor: true,
        gateColor: true,
        gateType: true,
        status: true,
        unlockCount: true,
        leakAttempts: true,
        startsAt: true,
        expiresAt: true,
        createdAt: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json({
      success: true,
      artist: {
        ...artist,
        vaults,
      },
    });
  } catch (error) {
    console.error('Get artist profile error:', error);
    return NextResponse.json(
      { success: false, message: 'Server error' },
      { status: 500 }
    );
  }
}
