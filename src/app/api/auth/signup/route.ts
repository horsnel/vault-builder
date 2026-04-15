import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// SHA-256 hash function (same as /api/auth/route.ts)
async function simpleHash(str: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(str + 'vault-secret-salt-2024');
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

// POST /api/auth/signup
export async function POST(request: NextRequest) {
  try {
    const { email, password, name, slug, genre } = await request.json();

    if (!email || !password || !name || !slug) {
      return NextResponse.json(
        { success: false, message: 'Email, password, name, and slug are required' },
        { status: 400 }
      );
    }

    // Check if email already exists
    const existingEmail = await db.artist.findUnique({ where: { email } });
    if (existingEmail) {
      return NextResponse.json(
        { success: false, message: 'Email already registered' },
        { status: 400 }
      );
    }

    // Check if slug already taken
    const existingSlug = await db.artist.findUnique({ where: { slug } });
    if (existingSlug) {
      return NextResponse.json(
        { success: false, message: 'Slug already taken' },
        { status: 400 }
      );
    }

    // Hash the password before storing
    const hashedPassword = await simpleHash(password);
    const artist = await db.artist.create({
      data: {
        email,
        password: hashedPassword,
        name,
        slug,
        glowColor: '#a855f7',
        genre: genre || '',
        expectedFans: '100-500',
        securityLevel: 'easy',
      },
    });

    // Set session cookie
    const response = NextResponse.json({
      success: true,
      artist: {
        id: artist.id,
        name: artist.name,
        slug: artist.slug,
        glowColor: artist.glowColor,
        genre: artist.genre,
      },
    });

    response.cookies.set('vault_session', artist.id, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 30, // 30 days
      path: '/',
    });

    return response;
  } catch (error) {
    console.error('Signup error:', error);
    return NextResponse.json(
      { success: false, message: 'Server error' },
      { status: 500 }
    );
  }
}
