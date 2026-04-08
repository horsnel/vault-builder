import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// POST /api/auth/fan — Signup (default) or Login (action: "login")
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { action } = body;

    // ── LOGIN ──────────────────────────────────────────
    if (action === 'login') {
      const { email } = body;

      if (!email) {
        return NextResponse.json(
          { success: false, message: 'Email is required' },
          { status: 400 },
        );
      }

      const fan = await db.fan.findUnique({ where: { email } });

      if (!fan) {
        return NextResponse.json(
          { success: false, message: 'Fan not found' },
          { status: 404 },
        );
      }

      return NextResponse.json({
        success: true,
        token: fan.id,
        fan: {
          id: fan.id,
          username: fan.username,
          email: fan.email,
          avatar: fan.avatar,
          createdAt: fan.createdAt,
          updatedAt: fan.updatedAt,
        },
      });
    }

    // ── SIGNUP ─────────────────────────────────────────
    const { username, email, avatar } = body;

    if (!username || !email) {
      return NextResponse.json(
        { success: false, message: 'Username and email are required' },
        { status: 400 },
      );
    }

    // Check duplicate email
    const existingEmail = await db.fan.findUnique({ where: { email } });
    if (existingEmail) {
      return NextResponse.json(
        { success: false, message: 'Email already registered' },
        { status: 400 },
      );
    }

    // Check duplicate username
    const existingUsername = await db.fan.findUnique({ where: { username } });
    if (existingUsername) {
      return NextResponse.json(
        { success: false, message: 'Username already taken' },
        { status: 400 },
      );
    }

    const fan = await db.fan.create({
      data: {
        username,
        email,
        avatar: avatar || '',
      },
    });

    return NextResponse.json(
      {
        success: true,
        token: fan.id,
        fan: {
          id: fan.id,
          username: fan.username,
          email: fan.email,
          avatar: fan.avatar,
          createdAt: fan.createdAt,
          updatedAt: fan.updatedAt,
        },
      },
      { status: 201 },
    );
  } catch (error) {
    console.error('Fan auth error:', error);
    return NextResponse.json(
      { success: false, message: 'Server error' },
      { status: 500 },
    );
  }
}
