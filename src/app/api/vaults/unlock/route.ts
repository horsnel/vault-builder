import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// POST /api/vaults/unlock - Validate riddle and unlock vault
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { vaultId, answer, fanId, timeToSolve, ipAddress } = body;

    if (!vaultId || !answer) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const vault = await db.vault.findUnique({ where: { id: vaultId } });
    if (!vault) return NextResponse.json({ error: 'Vault not found' }, { status: 404 });
    if (vault.status !== 'live') return NextResponse.json({ error: 'Vault is not live' }, { status: 403 });

    // Increment leak attempts for rate limiting visualization
    await db.vault.update({ where: { id: vaultId }, data: { leakAttempts: { increment: 1 } } });

    // Case-insensitive answer check
    const isCorrect = answer.trim().toLowerCase() === vault.gateAnswer.trim().toLowerCase();
    
    if (!isCorrect) {
      return NextResponse.json({ success: false, message: 'Incorrect answer. Try again.' });
    }

    // Check if fan already unlocked
    if (fanId) {
      const existing = await db.unlock.findFirst({ where: { vaultId, fanId } });
      if (existing) {
        return NextResponse.json({ success: true, message: 'Already unlocked', unlockId: existing.id });
      }
    }

    // Increment unlock count
    const updatedVault = await db.vault.update({
      where: { id: vaultId },
      data: { unlockCount: { increment: 1 } }
    });

    // Determine if super fan (first 100)
    const isSuperFan = updatedVault.unlockCount <= 100;

    // Create unlock record
    let unlock;
    if (fanId) {
      unlock = await db.unlock.create({
        data: {
          vaultId,
          fanId,
          artistId: vault.artistId,
          answer: answer.trim(),
          timeToSolve: timeToSolve || 0,
          ipAddress: ipAddress || '',
          isSuperFan,
        }
      });
    }

    return NextResponse.json({ 
      success: true, 
      message: 'Vault unlocked!', 
      unlockId: unlock?.id,
      isSuperFan,
      vault: {
        audioUrl: vault.audioUrl,
        title: vault.title,
        glowColor: vault.glowColor,
        expiresAt: vault.expiresAt,
      }
    });
  } catch (error) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
