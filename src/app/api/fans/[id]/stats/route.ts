import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET /api/fans/[id]/stats — Fan stats: unlocked vaults, badges, total count
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;

    const fan = await db.fan.findUnique({ where: { id } });
    if (!fan) {
      return NextResponse.json(
        { success: false, message: 'Fan not found' },
        { status: 404 },
      );
    }

    // Get all unlocks with vault + artist data
    const unlocks = await db.unlock.findMany({
      where: { fanId: id },
      include: {
        vault: {
          select: {
            id: true,
            title: true,
            coverArt: true,
            glowColor: true,
          },
        },
      },
      orderBy: { solvedAt: 'desc' },
    });

    // Get unique artist IDs from unlocks to fetch artist names
    const artistIds = [...new Set(unlocks.map((u) => u.artistId))];
    const artists = await db.artist.findMany({
      where: { id: { in: artistIds } },
      select: { id: true, name: true, avatar: true },
    });
    const artistMap = new Map(artists.map((a) => [a.id, a]));

    // Build vault list with artist info
    const unlockedVaults = unlocks.map((u) => ({
      vaultId: u.vault.id,
      title: u.vault.title,
      coverArt: u.vault.coverArt,
      glowColor: u.vault.glowColor,
      artist: artistMap.get(u.artistId)
        ? { name: artistMap.get(u.artistId)!.name, avatar: artistMap.get(u.artistId)!.avatar }
        : { name: 'Unknown', avatar: '' },
      solvedAt: u.solvedAt,
      timeToSolve: u.timeToSolve,
      isSuperFan: u.isSuperFan,
    }));

    // Derive badges
    const badges: string[] = [];
    const totalUnlocks = unlocks.length;
    if (totalUnlocks >= 1) badges.push('First Unlock');
    if (totalUnlocks >= 5) badges.push('Vault Hunter');
    if (totalUnlocks >= 10) badges.push('Dedicated Listener');
    if (totalUnlocks >= 25) badges.push('Super Fan');
    if (unlocks.some((u) => u.isSuperFan)) badges.push('Early Bird');
    if (unlocks.some((u) => u.timeToSolve <= 10 && u.timeToSolve > 0))
      badges.push('Speed Solver');
    if (artistIds.length >= 3) badges.push('Genre Explorer');

    // Average time to solve
    const solvedWithTime = unlocks.filter((u) => u.timeToSolve > 0);
    const averageTimeToSolve =
      solvedWithTime.length > 0
        ? Math.round(
            solvedWithTime.reduce((sum, u) => sum + u.timeToSolve, 0) /
              solvedWithTime.length,
          )
        : 0;

    return NextResponse.json({
      success: true,
      fan: {
        id: fan.id,
        username: fan.username,
        email: fan.email,
        avatar: fan.avatar,
      },
      stats: {
        totalUnlocks,
        averageTimeToSolve,
        uniqueArtists: artistIds.length,
        badges,
      },
      unlockedVaults,
    });
  } catch (error) {
    console.error('Get fan stats error:', error);
    return NextResponse.json(
      { success: false, message: 'Server error' },
      { status: 500 },
    );
  }
}
