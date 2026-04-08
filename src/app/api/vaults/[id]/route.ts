import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET /api/vaults/[id] — Get vault details (no gateAnswer)
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;

    const vault = await db.vault.findUnique({
      where: { id },
      include: {
        artist: {
          select: {
            id: true,
            name: true,
            slug: true,
            bio: true,
            avatar: true,
            genre: true,
            glowColor: true,
          },
        },
      },
    });

    if (!vault) {
      return NextResponse.json(
        { success: false, message: 'Vault not found' },
        { status: 404 },
      );
    }

    // Check if requester is the vault owner (gets full data including gateAnswer)
    const authHeader = request.headers.get('authorization');
    if (authHeader?.startsWith('Bearer ') && authHeader.slice(7) === vault.artistId) {
      return NextResponse.json({ success: true, vault });
    }

    // Public response — strip gateAnswer
    const { gateAnswer: _, ...safeVault } = vault;
    return NextResponse.json({ success: true, vault: safeVault });
  } catch (error) {
    console.error('Get vault error:', error);
    return NextResponse.json(
      { success: false, message: 'Server error' },
      { status: 500 },
    );
  }
}

// PUT /api/vaults/[id] — Update vault (requires artist auth, must be owner)
export async function PUT(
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

    const existingVault = await db.vault.findUnique({ where: { id } });
    if (!existingVault || existingVault.artistId !== artistId) {
      return NextResponse.json(
        { success: false, message: 'Vault not found' },
        { status: 404 },
      );
    }

    const body = await request.json();
    const {
      title,
      description,
      audioUrl,
      coverArt,
      gateType,
      gateQuestion,
      gateAnswer,
      glowColor,
      gateColor,
      status,
      startsAt,
      expiresAt,
      maxListeners,
    } = body;

    const updateData: Record<string, unknown> = {};
    if (title !== undefined) updateData.title = title;
    if (description !== undefined) updateData.description = description;
    if (audioUrl !== undefined) updateData.audioUrl = audioUrl;
    if (coverArt !== undefined) updateData.coverArt = coverArt;
    if (gateType !== undefined) updateData.gateType = gateType;
    if (gateQuestion !== undefined) updateData.gateQuestion = gateQuestion;
    if (gateAnswer !== undefined) updateData.gateAnswer = gateAnswer;
    if (glowColor !== undefined) updateData.glowColor = glowColor;
    if (gateColor !== undefined) updateData.gateColor = gateColor;
    if (status !== undefined) updateData.status = status;
    if (startsAt !== undefined)
      updateData.startsAt = startsAt ? new Date(startsAt) : null;
    if (expiresAt !== undefined)
      updateData.expiresAt = expiresAt ? new Date(expiresAt) : null;
    if (maxListeners !== undefined) updateData.maxListeners = maxListeners;

    const vault = await db.vault.update({
      where: { id },
      data: updateData,
    });

    return NextResponse.json({ success: true, vault });
  } catch (error) {
    console.error('Update vault error:', error);
    return NextResponse.json(
      { success: false, message: 'Server error' },
      { status: 500 },
    );
  }
}

// DELETE /api/vaults/[id] — Delete vault (requires artist auth)
export async function DELETE(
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

    const vault = await db.vault.findUnique({ where: { id } });
    if (!vault || vault.artistId !== artistId) {
      return NextResponse.json(
        { success: false, message: 'Vault not found' },
        { status: 404 },
      );
    }

    // Delete related unlocks first
    await db.unlock.deleteMany({ where: { vaultId: id } });
    await db.vault.delete({ where: { id } });

    return NextResponse.json({ success: true, message: 'Vault deleted' });
  } catch (error) {
    console.error('Delete vault error:', error);
    return NextResponse.json(
      { success: false, message: 'Server error' },
      { status: 500 },
    );
  }
}
