import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET /api/auth/fan/me — Return current fan from Bearer token
export async function GET(request: NextRequest) {
  try {
    const authHeader = request.headers.get('authorization');
    if (!authHeader?.startsWith('Bearer ')) {
      return NextResponse.json(
        { success: false, message: 'Authorization header required' },
        { status: 401 },
      );
    }

    const fanId = authHeader.slice(7);
    const fan = await db.fan.findUnique({ where: { id: fanId } });

    if (!fan) {
      return NextResponse.json(
        { success: false, message: 'Fan not found' },
        { status: 401 },
      );
    }

    return NextResponse.json({
      success: true,
      fan: {
        id: fan.id,
        username: fan.username,
        email: fan.email,
        avatar: fan.avatar,
        createdAt: fan.createdAt,
        updatedAt: fan.updatedAt,
      },
    });
  } catch (error) {
    console.error('Fan me error:', error);
    return NextResponse.json(
      { success: false, message: 'Server error' },
      { status: 500 },
    );
  }
}
