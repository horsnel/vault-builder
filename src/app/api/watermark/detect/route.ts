import { NextRequest, NextResponse } from 'next/server';
import { execFileSync } from 'child_process';
import { writeFileSync, mkdirSync, existsSync } from 'fs';
import { join } from 'path';
import { randomUUID } from 'crypto';
import { db } from '@/lib/db';

// POST /api/watermark/detect — Detect watermark in a suspect audio file
export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File | null;
    const fanIdsRaw = formData.get('fan_ids') as string | null;

    if (!file) {
      return NextResponse.json(
        { success: false, message: 'Audio file is required' },
        { status: 400 },
      );
    }

    // Validate file type
    const allowedTypes = ['audio/mpeg', 'audio/wav', 'audio/ogg', 'audio/x-wav', 'audio/wave'];
    if (!allowedTypes.includes(file.type) && !file.name.match(/\.(mp3|wav|ogg)$/i)) {
      return NextResponse.json(
        { success: false, message: 'Invalid file type. Supported: mp3, wav, ogg' },
        { status: 400 },
      );
    }

    // Determine fan IDs to check
    let fanIds: string[] = [];
    if (fanIdsRaw === 'all') {
      // Fetch all fans from the database
      const fans = await db.fan.findMany({ select: { id: true } });
      fanIds = fans.map((f) => f.id);
    } else if (fanIdsRaw) {
      try {
        const parsed = JSON.parse(fanIdsRaw);
        if (Array.isArray(parsed)) {
          fanIds = parsed.filter((id: unknown) => typeof id === 'string');
        }
      } catch {
        return NextResponse.json(
          { success: false, message: 'fan_ids must be a JSON array or "all"' },
          { status: 400 },
        );
      }
    }

    if (fanIds.length === 0) {
      return NextResponse.json(
        { success: false, message: 'No fan IDs to check against. Provide fan_ids array or "all".' },
        { status: 400 },
      );
    }

    // Ensure leak directory exists
    const leakDir = join(process.cwd(), 'public', 'uploads', 'leaks');
    if (!existsSync(leakDir)) mkdirSync(leakDir, { recursive: true });

    // Save uploaded file
    const fileBuffer = Buffer.from(await file.arrayBuffer());
    const tempId = randomUUID();
    const ext = file.name.split('.').pop() || 'wav';
    const inputPath = join(leakDir, `${tempId}.${ext}`);
    writeFileSync(inputPath, fileBuffer);

    // Call Python detection engine
    const fanIdsJson = JSON.stringify(fanIds).replace(/'/g, "\\'");
    const pythonScript = `
import sys, json
sys.path.insert(0, '${join(process.cwd(), 'mini-services', 'watermark-service').replace(/'/g, "\\'")}')
from watermark_engine import detect_watermark
fan_ids = json.loads('${fanIdsJson}')
result = detect_watermark('${inputPath.replace(/'/g, "\\'")}', fan_ids)
print(json.dumps(result))
`;

    let data;
    try {
      const result = execFileSync('python3', ['-c', pythonScript], {
        cwd: process.cwd(),
        timeout: 120000,
        encoding: 'utf-8',
      });
      data = JSON.parse(result.trim());
    } catch (error: unknown) {
      const execError = error as { stderr?: string; message?: string };
      console.error('Watermark detect error:', execError.stderr || execError.message);
      return NextResponse.json(
        { success: false, message: 'Detection failed: ' + (execError.stderr || execError.message) },
        { status: 500 },
      );
    }

    if (!data.success) {
      return NextResponse.json(
        { success: false, message: data.error || 'Detection failed' },
        { status: 500 },
      );
    }

    // Enrich detected fan with profile info
    let detectedFan = null;
    if (data.detected_fan_id) {
      const fan = await db.fan.findUnique({
        where: { id: data.detected_fan_id },
        select: { id: true, username: true, email: true, avatar: true },
      });
      detectedFan = fan;
    }

    // Enrich ranked results with fan profiles (top 5)
    const enrichedResults = await Promise.all(
      (data.ranked_results || []).slice(0, 5).map(async (r: { fan_id: string; correlation: number; fan_id_hash: string }) => {
        const fan = await db.fan.findUnique({
          where: { id: r.fan_id },
          select: { id: true, username: true, email: true, avatar: true },
        });
        return {
          ...r,
          fan: fan || { id: r.fan_id, username: 'Unknown', email: '', avatar: '' },
        };
      }),
    );

    return NextResponse.json({
      success: true,
      detected_fan_id: data.detected_fan_id,
      detected_fan: detectedFan,
      confidence: data.confidence,
      method: data.method,
      total_fans_checked: data.total_fans_checked,
      ranked_results: enrichedResults,
    });
  } catch (error) {
    console.error('Detect endpoint error:', error);
    return NextResponse.json(
      { success: false, message: 'Server error' },
      { status: 500 },
    );
  }
}
