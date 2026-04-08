import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET /api/auth/session - Check current session
export async function GET(request: NextRequest) {
  try {
    // Check artist session
    const artistSessionId = request.cookies.get('vault_session')?.value;

    if (artistSessionId) {
      const artist = await db.artist.findUnique({
        where: { id: artistSessionId },
        select: {
          id: true,
          name: true,
          slug: true,
          email: true,
          bio: true,
          avatar: true,
          genre: true,
          glowColor: true,
          socialLinks: true,
          expectedFans: true,
          securityLevel: true,
          createdAt: true,
          updatedAt: true,
        },
      });

      if (artist) {
        return NextResponse.json({ success: true, artist });
      }
    }

    // Check fan session
    const fanSessionId = request.cookies.get('vault_fan_session')?.value;

    if (fanSessionId) {
      const fan = await db.fan.findUnique({
        where: { id: fanSessionId },
        select: {
          id: true,
          username: true,
          email: true,
          avatar: true,
          createdAt: true,
          updatedAt: true,
        },
      });

      if (fan) {
        return NextResponse.json({ success: true, fan });
      }
    }

    return NextResponse.json({ success: false });
  } catch (error) {
    console.error('Session check error:', error);
    return NextResponse.json(
      { success: false, message: 'Server error' },
      { status: 500 }
    );
  }
}

// POST /api/auth/session - Fan login/register
export async function POST(request: NextRequest) {
  try {
    const { email, username } = await request.json();

    if (!email || !username) {
      return NextResponse.json(
        { success: false, message: 'Email and username are required' },
        { status: 400 }
      );
    }

    // Try to find existing fan
    let fan = await db.fan.findUnique({ where: { email } });

    if (!fan) {
      // Check if username is taken
      const existingUsername = await db.fan.findUnique({ where: { username } });
      if (existingUsername) {
        return NextResponse.json(
          { success: false, message: 'Username already taken' },
          { status: 400 }
        );
      }

      // Create new fan
      fan = await db.fan.create({
        data: {
          email,
          username,
          avatar: '',
        },
      });
    }

    // Set fan session cookie
    const response = NextResponse.json({
      success: true,
      fan: {
        id: fan.id,
        username: fan.username,
        email: fan.email,
        avatar: fan.avatar,
      },
    });

    response.cookies.set('vault_fan_session', fan.id, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 30, // 30 days
      path: '/',
    });

    return response;
  } catch (error) {
    console.error('Fan session error:', error);
    return NextResponse.json(
      { success: false, message: 'Server error' },
      { status: 500 }
    );
  }
}

// DELETE /api/auth/session - Logout (clear cookies)
export async function DELETE() {
  try {
    const response = NextResponse.json({ success: true, message: 'Logged out' });
    response.cookies.set('vault_session', '', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 0,
      path: '/',
    });
    response.cookies.set('vault_fan_session', '', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 0,
      path: '/',
    });
    return response;
  } catch (error) {
    return NextResponse.json(
      { success: false, message: 'Server error' },
      { status: 500 }
    );
  }
}
