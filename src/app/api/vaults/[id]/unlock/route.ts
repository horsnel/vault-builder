import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// POST /api/vaults/[id]/unlock — Attempt to unlock a vault
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const { fanId, answer, timeToSolve, ipAddress } = await request.json();

    if (!answer) {
      return NextResponse.json(
        { success: false, message: 'Answer is required' },
        { status: 400 },
      );
    }

    // Fetch vault
    const vault = await db.vault.findUnique({ where: { id } });
    if (!vault) {
      return NextResponse.json(
        { success: false, message: 'Vault not found' },
        { status: 404 },
      );
    }

    // Must be live
    if (vault.status !== 'live') {
      return NextResponse.json(
        { success: false, message: 'Vault is not currently live' },
        { status: 403 },
      );
    }

    // Check if fan already unlocked
    if (fanId) {
      const existingUnlock = await db.unlock.findFirst({
        where: { vaultId: id, fanId },
      });

      if (existingUnlock) {
        // Return success but indicate already unlocked
        return NextResponse.json({
          success: true,
          alreadyUnlocked: true,
          message: 'Already unlocked!',
          unlock: existingUnlock,
          vault: {
            id: vault.id,
            title: vault.title,
            audioUrl: vault.audioUrl,
            coverArt: vault.coverArt,
            glowColor: vault.glowColor,
          },
        });
      }
    }

    // Check answer (case-insensitive, trimmed)
    const isCorrect =
      answer.trim().toLowerCase() === vault.gateAnswer.trim().toLowerCase();

    if (!isCorrect) {
      // Increment leak attempts
      await db.vault.update({
        where: { id },
        data: { leakAttempts: { increment: 1 } },
      });

      return NextResponse.json({
        success: false,
        message: 'Wrong answer. Try again.',
      });
    }

    // Increment unlock count
    const updatedVault = await db.vault.update({
      where: { id },
      data: { unlockCount: { increment: 1 } },
    });

    // Super fan = among first 100 unlockers
    const isSuperFan = updatedVault.unlockCount <= 100;

    // Create unlock record
    const unlock = await db.unlock.create({
      data: {
        vaultId: id,
        fanId: fanId || 'anonymous',
        artistId: vault.artistId,
        answer: answer.trim(),
        timeToSolve: timeToSolve || 0,
        ipAddress: ipAddress || '',
        isSuperFan,
      },
    });

    return NextResponse.json({
      success: true,
      alreadyUnlocked: false,
      message: 'Vault unlocked! 🔓',
      unlock,
      vault: {
        id: vault.id,
        title: vault.title,
        audioUrl: vault.audioUrl,
        coverArt: vault.coverArt,
        glowColor: vault.glowColor,
      },
    });
  } catch (error) {
    console.error('Unlock vault error:', error);
    return NextResponse.json(
      { success: false, message: 'Server error' },
      { status: 500 },
    );
  }
}
