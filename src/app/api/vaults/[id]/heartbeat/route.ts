import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// POST /api/vaults/[id]/heartbeat — Heartbeat ping from listening fan
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const { fanId } = await request.json();

    const vault = await db.vault.findUnique({ where: { id } });
    if (!vault) {
      return NextResponse.json(
        { success: false, message: 'Vault not found' },
        { status: 404 },
      );
    }

    // Optionally verify fan has unlocked
    if (fanId && fanId !== 'anonymous') {
      const hasUnlocked = await db.unlock.findFirst({
        where: { vaultId: id, fanId },
      });
      if (!hasUnlocked) {
        return NextResponse.json(
          { success: false, message: 'Fan has not unlocked this vault' },
          { status: 403 },
        );
      }
    }

    // Increment listen count
    await db.vault.update({
      where: { id },
      data: { listenCount: { increment: 1 } },
    });

    return NextResponse.json({ success: true, message: 'Heartbeat received' });
  } catch (error) {
    console.error('Heartbeat error:', error);
    return NextResponse.json(
      { success: false, message: 'Server error' },
      { status: 500 },
    );
  }
}
