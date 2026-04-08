import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// POST /api/fans - Register a fan
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { username, email, avatar } = body;

    if (!username || !email) {
      return NextResponse.json({ error: 'Username and email required' }, { status: 400 });
    }

    const existing = await db.fan.findFirst({ where: { OR: [{ username }, { email }] } });
    if (existing) {
      return NextResponse.json({ fan: existing, message: 'Welcome back!' });
    }

    const fan = await db.fan.create({
      data: {
        username,
        email,
        avatar: avatar || '',
      }
    });

    return NextResponse.json({ fan, message: 'Fan registered!' });
  } catch (error) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

// GET /api/fans?id=xxx&username=xxx - Get fan profile
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    const username = searchParams.get('username');

    let fan;
    if (id) {
      fan = await db.fan.findUnique({ where: { id } });
    } else if (username) {
      fan = await db.fan.findUnique({ where: { username } });
    }

    if (!fan) return NextResponse.json({ error: 'Fan not found' }, { status: 404 });

    // Get unlocks with vault info
    const unlocks = await db.unlock.findMany({
      where: { fanId: fan.id },
      include: {
        vault: {
          select: { title: true, coverArt: true, glowColor: true }
        },
        artist: {
          select: { name: true, slug: true }
        }
      },
      orderBy: { solvedAt: 'desc' }
    });

    const stats = {
      totalUnlocks: unlocks.length,
      superFanUnlocks: unlocks.filter(u => u.isSuperFan).length,
      avgTimeToSolve: unlocks.length > 0 
        ? Math.round(unlocks.reduce((acc, u) => acc + u.timeToSolve, 0) / unlocks.length) 
        : 0,
    };

    return NextResponse.json({ fan, unlocks, stats });
  } catch (error) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
