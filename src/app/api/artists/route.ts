import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET /api/artists?slug=xxx&id=xxx
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const slug = searchParams.get('slug');
    const id = searchParams.get('id');

    let where: any = {};
    if (slug) where = { slug };
    else if (id) where = { id };
    else return NextResponse.json({ error: 'Artist ID or slug required' }, { status: 400 });

    const artist = await db.artist.findUnique({ where });
    if (!artist) return NextResponse.json({ error: 'Artist not found' }, { status: 404 });

    const { password: _, ...artistData } = artist;
    return NextResponse.json({ artist: artistData });
  } catch (error) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

// PUT /api/artists - Update artist profile
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, name, bio, avatar, genre, glowColor, socialLinks } = body;

    if (!id) return NextResponse.json({ error: 'Artist ID required' }, { status: 400 });

    const artist = await db.artist.update({
      where: { id },
      data: {
        ...(name && { name }),
        ...(bio !== undefined && { bio }),
        ...(avatar !== undefined && { avatar }),
        ...(genre !== undefined && { genre }),
        ...(glowColor !== undefined && { glowColor }),
        ...(socialLinks && { socialLinks: JSON.stringify(socialLinks) }),
      }
    });

    const { password: _, ...artistData } = artist;
    return NextResponse.json({ artist: artistData, message: 'Profile updated' });
  } catch (error) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
