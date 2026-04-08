import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET /api/auth/artist/me — Return current artist from Bearer token
export async function GET(request: NextRequest) {
  try {
    const authHeader = request.headers.get('authorization');
    if (!authHeader?.startsWith('Bearer ')) {
      return NextResponse.json(
        { success: false, message: 'Authorization header required' },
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

    return NextResponse.json({
      success: true,
      artist: {
        id: artist.id,
        email: artist.email,
        name: artist.name,
        slug: artist.slug,
        bio: artist.bio,
        avatar: artist.avatar,
        genre: artist.genre,
        glowColor: artist.glowColor,
        socialLinks: artist.socialLinks,
        expectedFans: artist.expectedFans,
        securityLevel: artist.securityLevel,
        createdAt: artist.createdAt,
        updatedAt: artist.updatedAt,
      },
    });
  } catch (error) {
    console.error('Artist me error:', error);
    return NextResponse.json(
      { success: false, message: 'Server error' },
      { status: 500 },
    );
  }
}
