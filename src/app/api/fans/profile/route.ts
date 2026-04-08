import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET /api/fans/profile - Get current fan profile with their unlocks
export async function GET(request: NextRequest) {
  try {
    const fanSessionId = request.cookies.get('vault_fan_session')?.value;

    if (!fanSessionId) {
      return NextResponse.json(
        { success: false, message: 'Fan authentication required' },
        { status: 401 }
      );
    }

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

    if (!fan) {
      return NextResponse.json(
        { success: false, message: 'Fan not found' },
        { status: 404 }
      );
    }

    // Get unlocks with vault and artist data
    const unlocks = await db.unlock.findMany({
      where: { fanId: fan.id },
      include: {
        vault: {
          select: {
            id: true,
            title: true,
            description: true,
            coverArt: true,
            glowColor: true,
            status: true,
          },
        },
      },
      orderBy: { solvedAt: 'desc' },
    });

    // Compute stats
    const totalUnlocks = unlocks.length;
    const superFanUnlocks = unlocks.filter((u) => u.isSuperFan).length;
    const avgTimeToSolve =
      totalUnlocks > 0
        ? Math.round(
            unlocks.reduce((sum, u) => sum + u.timeToSolve, 0) / totalUnlocks
          )
        : 0;

    // Get unique artist IDs for the keychain display
    const artistIds = [...new Set(unlocks.map((u) => u.vault.artistId))];
    const artistMap = new Map<string, { id: string; name: string; slug: string }>();

    for (const artistId of artistIds) {
      const artist = await db.artist.findUnique({
        where: { id: artistId },
        select: { id: true, name: true, slug: true },
      });
      if (artist) {
        artistMap.set(artist.id, artist);
      }
    }

    return NextResponse.json({
      success: true,
      fan,
      unlocks,
      stats: {
        totalUnlocks,
        superFanUnlocks,
        avgTimeToSolve,
      },
      artists: Array.from(artistMap.values()),
    });
  } catch (error) {
    console.error('Get fan profile error:', error);
    return NextResponse.json(
      { success: false, message: 'Server error' },
      { status: 500 }
    );
  }
}
