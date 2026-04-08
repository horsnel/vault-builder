import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET /api/artists/[id]/fans — Fan intelligence CRM (requires artist auth)
export async function GET(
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

    // Get all unlocks for this artist with fan data
    const unlocks = await db.unlock.findMany({
      where: { artistId: id },
      include: {
        fan: {
          select: {
            id: true,
            username: true,
            email: true,
            avatar: true,
          },
        },
      },
      orderBy: { solvedAt: 'desc' },
    });

    // Aggregate per-fan stats
    const fanMap = new Map<
      string,
      {
        id: string;
        username: string;
        email: string;
        avatar: string;
        unlockCount: number;
        totalTimeToSolve: number;
        solveCount: number;
        isSuperFan: boolean;
        lastActivity: Date;
      }
    >();

    for (const unlock of unlocks) {
      const fanId = unlock.fanId;
      const existing = fanMap.get(fanId);

      if (existing) {
        existing.unlockCount += 1;
        existing.totalTimeToSolve += unlock.timeToSolve;
        existing.solveCount += 1;
        if (unlock.isSuperFan) existing.isSuperFan = true;
        if (unlock.solvedAt > existing.lastActivity) {
          existing.lastActivity = unlock.solvedAt;
        }
      } else {
        fanMap.set(fanId, {
          id: unlock.fan.id,
          username: unlock.fan.username,
          email: unlock.fan.email,
          avatar: unlock.fan.avatar,
          unlockCount: 1,
          totalTimeToSolve: unlock.timeToSolve,
          solveCount: 1,
          isSuperFan: unlock.isSuperFan,
          lastActivity: unlock.solvedAt,
        });
      }
    }

    const fans = Array.from(fanMap.values()).map((f) => ({
      id: f.id,
      username: f.username,
      email: f.email,
      avatar: f.avatar,
      unlockCount: f.unlockCount,
      averageTimeToSolve:
        f.solveCount > 0 ? Math.round(f.totalTimeToSolve / f.solveCount) : 0,
      isSuperFan: f.isSuperFan,
      lastActivity: f.lastActivity,
    }));

    return NextResponse.json({
      success: true,
      fans,
      totalFans: fans.length,
    });
  } catch (error) {
    console.error('Get artist fans error:', error);
    return NextResponse.json(
      { success: false, message: 'Server error' },
      { status: 500 },
    );
  }
}
