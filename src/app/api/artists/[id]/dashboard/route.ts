import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET /api/artists/[id]/dashboard — Dashboard stats (requires artist auth)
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

    // Aggregate vault stats
    const vaults = await db.vault.findMany({
      where: { artistId: id },
    });

    const totalVaults = vaults.length;
    const liveVaults = vaults.filter((v) => v.status === 'live').length;
    const totalUnlocks = vaults.reduce((sum, v) => sum + v.unlockCount, 0);
    const totalListeners = vaults.reduce(
      (sum, v) => sum + v.listenCount,
      0,
    );
    const leakAttemptsBlocked = vaults.reduce(
      (sum, v) => sum + v.leakAttempts,
      0,
    );

    // Recent unlock activity (last 10)
    const recentUnlocks = await db.unlock.findMany({
      where: { artistId: id },
      include: {
        fan: {
          select: { id: true, username: true, avatar: true },
        },
        vault: {
          select: { id: true, title: true, coverArt: true },
        },
      },
      orderBy: { solvedAt: 'desc' },
      take: 10,
    });

    return NextResponse.json({
      success: true,
      stats: {
        totalVaults,
        liveVaults,
        totalUnlocks,
        totalListeners,
        leakAttemptsBlocked,
        recentUnlocks: recentUnlocks.map((u) => ({
          id: u.id,
          fan: u.fan,
          vault: u.vault,
          solvedAt: u.solvedAt,
          timeToSolve: u.timeToSolve,
          isSuperFan: u.isSuperFan,
        })),
      },
    });
  } catch (error) {
    console.error('Get dashboard stats error:', error);
    return NextResponse.json(
      { success: false, message: 'Server error' },
      { status: 500 },
    );
  }
}
