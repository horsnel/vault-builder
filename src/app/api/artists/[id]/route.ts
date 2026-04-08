import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET /api/artists/[id] — Public artist profile
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;

    const artist = await db.artist.findUnique({
      where: { id },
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
        { status: 404 },
      );
    }

    // Count active (live) vaults
    const activeVaultsCount = await db.vault.count({
      where: { artistId: id, status: 'live' },
    });

    return NextResponse.json({
      success: true,
      artist: {
        ...artist,
        activeVaultsCount,
      },
    });
  } catch (error) {
    console.error('Get artist profile error:', error);
    return NextResponse.json(
      { success: false, message: 'Server error' },
      { status: 500 },
    );
  }
}

// PUT /api/artists/[id] — Update artist profile (requires auth)
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;

    // Validate artist auth
    const authHeader = request.headers.get('authorization');
    if (!authHeader?.startsWith('Bearer ')) {
      return NextResponse.json(
        { success: false, message: 'Authorization required' },
        { status: 401 },
      );
    }

    const artistId = authHeader.slice(7);
    if (artistId !== id) {
      return NextResponse.json(
        { success: false, message: 'Forbidden' },
        { status: 403 },
      );
    }

    const artist = await db.artist.findUnique({ where: { id } });
    if (!artist) {
      return NextResponse.json(
        { success: false, message: 'Artist not found' },
        { status: 404 },
      );
    }

    const body = await request.json();
    const { bio, avatar, glowColor, socialLinks } = body;

    const updateData: Record<string, string> = {};
    if (bio !== undefined) updateData.bio = bio;
    if (avatar !== undefined) updateData.avatar = avatar;
    if (glowColor !== undefined) updateData.glowColor = glowColor;
    if (socialLinks !== undefined) {
      updateData.socialLinks =
        typeof socialLinks === 'string'
          ? socialLinks
          : JSON.stringify(socialLinks);
    }

    const updated = await db.artist.update({
      where: { id },
      data: updateData,
    });

    return NextResponse.json({
      success: true,
      artist: updated,
    });
  } catch (error) {
    console.error('Update artist profile error:', error);
    return NextResponse.json(
      { success: false, message: 'Server error' },
      { status: 500 },
    );
  }
}
