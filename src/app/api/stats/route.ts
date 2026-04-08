import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET /api/stats - Return dashboard stats for the authenticated artist
export async function GET(request: NextRequest) {
  try {
    const sessionId = request.cookies.get('vault_session')?.value;

    if (!sessionId) {
      return NextResponse.json(
        { success: false, message: 'Authentication required' },
        { status: 401 }
      );
    }

    const artist = await db.artist.findUnique({ where: { id: sessionId } });
    if (!artist) {
      return NextResponse.json(
        { success: false, message: 'Artist not found' },
        { status: 401 }
      );
    }

    // Get all vaults for this artist
    const vaults = await db.vault.findMany({
      where: { artistId: artist.id },
    });

    // Calculate aggregate stats
    const totalVaults = vaults.length;
    const activeVaults = vaults.filter((v) => v.status === 'live').length;
    const totalListeners = vaults.reduce((sum, v) => sum + v.unlockCount, 0);
    const totalUnlocks = vaults.reduce((sum, v) => sum + v.unlockCount, 0);
    const totalLeakAttempts = vaults.reduce(
      (sum, v) => sum + v.leakAttempts,
      0
    );

    // Get recent unlocks (last 10 with fan data)
    const recentUnlocks = await db.unlock.findMany({
      where: { artistId: artist.id },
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

    // Vault breakdown by status
    const vaultBreakdown = {
      draft: vaults.filter((v) => v.status === 'draft').length,
      live: vaults.filter((v) => v.status === 'live').length,
      expired: vaults.filter((v) => v.status === 'expired').length,
    };

    // Per-vault stats
    const vaultStats = vaults.map((v) => ({
      id: v.id,
      title: v.title,
      status: v.status,
      unlockCount: v.unlockCount,
      leakAttempts: v.leakAttempts,
      createdAt: v.createdAt,
      expiresAt: v.expiresAt,
    }));

    return NextResponse.json({
      success: true,
      stats: {
        totalVaults,
        activeVaults,
        totalListeners,
        totalUnlocks,
        totalLeakAttempts,
        vaultBreakdown,
        recentUnlocks,
        vaultStats,
      },
    });
  } catch (error) {
    console.error('Get stats error:', error);
    return NextResponse.json(
      { success: false, message: 'Server error' },
      { status: 500 }
    );
  }
}
