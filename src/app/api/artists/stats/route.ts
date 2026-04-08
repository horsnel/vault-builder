import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET /api/artists/stats?artistId=xxx
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const artistId = searchParams.get('artistId');
    if (!artistId) return NextResponse.json({ error: 'Artist ID required' }, { status: 400 });

    const vaults = await db.vault.findMany({
      where: { artistId },
      include: { unlocks: true }
    });

    const totalListeners = vaults.reduce((sum, v) => sum + v.unlockCount, 0);
    const totalUnlocks = vaults.reduce((sum, v) => sum + v.unlockCount, 0);
    const totalLeakAttempts = vaults.reduce((sum, v) => sum + v.leakAttempts, 0);
    const activeVaults = vaults.filter(v => v.status === 'live').length;
    const draftVaults = vaults.filter(v => v.status === 'draft').length;
    const expiredVaults = vaults.filter(v => v.status === 'expired').length;

    // Get all unlocks for this artist to find top fans
    const allUnlocks = await db.unlock.findMany({
      where: { artistId },
      include: {
        fan: { select: { username: true, avatar: true } },
        vault: { select: { title: true } }
      },
      orderBy: { solvedAt: 'desc' },
      take: 50
    });

    // Calculate super fans
    const superFanMap = new Map<string, { fan: any; unlocks: number; totalTime: number }>();
    for (const unlock of allUnlocks) {
      const existing = superFanMap.get(unlock.fanId) || { fan: unlock.fan, unlocks: 0, totalTime: 0 };
      existing.unlocks++;
      existing.totalTime = existing.totalTime + unlock.timeToSolve;
      superFanMap.set(unlock.fanId, existing);
    }

    const superFans = Array.from(superFanMap.values())
      .map(f => ({ ...f, avgTime: Math.round(f.totalTime / f.unlocks) }))
      .sort((a, b) => b.unlocks - a.unlocks)
      .slice(0, 10);

    const vaultStats = vaults.map(v => ({
      id: v.id,
      title: v.title,
      status: v.status,
      unlockCount: v.unlockCount,
      leakAttempts: v.leakAttempts,
      createdAt: v.createdAt,
      expiresAt: v.expiresAt,
    }));

    return NextResponse.json({
      totalListeners,
      totalUnlocks,
      totalLeakAttempts,
      activeVaults,
      draftVaults,
      expiredVaults,
      totalVaults: vaults.length,
      superFans,
      vaultStats,
      recentUnlocks: allUnlocks.slice(0, 10),
    });
  } catch (error) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
