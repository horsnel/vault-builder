import { NextRequest, NextResponse } from 'next/server';
import { execFileSync } from 'child_process';
import { existsSync, mkdirSync, readdirSync } from 'fs';
import { join } from 'path';
import { db } from '@/lib/db';

// Helper: Run Python watermark engine to embed watermark
function embedWatermarkSync(inputPath: string, fanId: string, outputPath: string): Record<string, unknown> | null {
  try {
    const pythonScript = `
import sys, json
sys.path.insert(0, '${join(process.cwd(), 'mini-services', 'watermark-service').replace(/'/g, "\\'")}')
from watermark_engine import embed_watermark
result = embed_watermark('${inputPath.replace(/'/g, "\\'")}', '${fanId.replace(/'/g, "\\'")}', '${outputPath.replace(/'/g, "\\'")}')
print(json.dumps(result))
`;

    const result = execFileSync('python3', ['-c', pythonScript], {
      cwd: process.cwd(),
      timeout: 120000,
      encoding: 'utf-8',
    });
    return JSON.parse(result.trim());
  } catch (error: unknown) {
    const execError = error as { stderr?: string; message?: string };
    console.error('Watermark embed error:', execError.stderr || execError.message);
    return null;
  }
}

// Helper: Check if a watermarked file already exists for this fan+vault combo
function findExistingWatermarked(vaultId: string, fanId: string): string | null {
  const watermarkedDir = join(process.cwd(), 'public', 'uploads', 'watermarked');
  if (!existsSync(watermarkedDir)) return null;

  try {
    const files = readdirSync(watermarkedDir);
    // Look for files matching pattern: {fanId}_{timestamp}.wav
    // We prefix with fanId to match
    const matching = files.filter((f) => f.startsWith(`${fanId}_`) && f.endsWith('.wav'));
    if (matching.length > 0) {
      // Return the most recent one
      matching.sort();
      return `/uploads/watermarked/${matching[matching.length - 1]}`;
    }
  } catch {
    // ignore
  }
  return null;
}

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
        // Check for existing watermarked file
        let watermarkedUrl: string | null = null;
        if (vault.audioUrl && fanId !== 'anonymous') {
          watermarkedUrl = findExistingWatermarked(id, fanId);
        }

        return NextResponse.json({
          success: true,
          alreadyUnlocked: true,
          message: 'Already unlocked!',
          unlock: existingUnlock,
          vault: {
            id: vault.id,
            title: vault.title,
            audioUrl: watermarkedUrl || vault.audioUrl,
            coverArt: vault.coverArt,
            glowColor: vault.glowColor,
            watermarked: !!watermarkedUrl,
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

    // Watermark the audio file if we have both an audio file and a fan ID
    let watermarkedUrl: string | null = null;
    if (vault.audioUrl && fanId && fanId !== 'anonymous') {
      // Check for existing watermarked file first
      watermarkedUrl = findExistingWatermarked(id, fanId);

      if (!watermarkedUrl) {
        // Resolve the original audio file path
        const originalAudioPath = join(process.cwd(), 'public', vault.audioUrl);

        if (existsSync(originalAudioPath)) {
          // Ensure watermarked directory exists
          const watermarkedDir = join(process.cwd(), 'public', 'uploads', 'watermarked');
          if (!existsSync(watermarkedDir)) {
            mkdirSync(watermarkedDir, { recursive: true });
          }

          const timestamp = Date.now();
          const outputFilename = `${fanId}_${timestamp}.wav`;
          const outputDir = join(process.cwd(), 'public', 'uploads', 'watermarked');
          const outputPath = join(outputDir, outputFilename);

          const wmResult = embedWatermarkSync(originalAudioPath, fanId, outputPath);

          if (wmResult && (wmResult.success as boolean)) {
            watermarkedUrl = `/uploads/watermarked/${outputFilename}`;
            console.log(`[Watermark] Embedded for fan ${fanId} on vault ${id}: ${watermarkedUrl}`);
          } else {
            console.warn(`[Watermark] Failed to embed for fan ${fanId} on vault ${id}, serving original`);
          }
        } else {
          console.warn(`[Watermark] Original audio not found at ${originalAudioPath}`);
        }
      }
    }

    return NextResponse.json({
      success: true,
      alreadyUnlocked: false,
      message: 'Vault unlocked! 🔓',
      unlock,
      vault: {
        id: vault.id,
        title: vault.title,
        audioUrl: watermarkedUrl || vault.audioUrl,
        coverArt: vault.coverArt,
        glowColor: vault.glowColor,
        watermarked: !!watermarkedUrl,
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
