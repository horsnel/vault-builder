import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

function generateSlug(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    + '-' + Date.now().toString(36);
}

// POST /api/auth/artist — Signup (action: "signup") or Login (action: "login")
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { action } = body;

    // ── LOGIN ──────────────────────────────────────────
    if (action === 'login') {
      const { email, password } = body;

      if (!email || !password) {
        return NextResponse.json(
          { success: false, message: 'Email and password are required' },
          { status: 400 },
        );
      }

      const artist = await db.artist.findUnique({ where: { email } });

      if (!artist || artist.password !== password) {
        return NextResponse.json(
          { success: false, message: 'Invalid credentials' },
          { status: 401 },
        );
      }

      return NextResponse.json({
        success: true,
        token: artist.id,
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
    }

    // ── SIGNUP ─────────────────────────────────────────
    const {
      email,
      password,
      name,
      genre,
      glowColor,
      expectedFans,
      securityLevel,
    } = body;

    if (!email || !password || !name) {
      return NextResponse.json(
        { success: false, message: 'Email, password, and name are required' },
        { status: 400 },
      );
    }

    // Check duplicate email
    const existingEmail = await db.artist.findUnique({ where: { email } });
    if (existingEmail) {
      return NextResponse.json(
        { success: false, message: 'Email already registered' },
        { status: 400 },
      );
    }

    // Auto-generate slug from name, ensure uniqueness
    let slug = generateSlug(name);
    let slugExists = await db.artist.findUnique({ where: { slug } });
    while (slugExists) {
      slug = generateSlug(name);
      slugExists = await db.artist.findUnique({ where: { slug } });
    }

    // Create artist (demo: store password as-is)
    const artist = await db.artist.create({
      data: {
        email,
        password,
        name,
        slug,
        genre: genre || '',
        glowColor: glowColor || '#a855f7',
        expectedFans: expectedFans || '100-500',
        securityLevel: securityLevel || 'easy',
      },
    });

    return NextResponse.json(
      {
        success: true,
        token: artist.id,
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
      },
      { status: 201 },
    );
  } catch (error) {
    console.error('Artist auth error:', error);
    return NextResponse.json(
      { success: false, message: 'Server error' },
      { status: 500 },
    );
  }
}
