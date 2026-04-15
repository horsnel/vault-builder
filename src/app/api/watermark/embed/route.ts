import { NextRequest, NextResponse } from 'next/server';
import { execFileSync } from 'child_process';
import { writeFileSync, mkdirSync, existsSync } from 'fs';
import { join } from 'path';
import { randomUUID } from 'crypto';

// POST /api/watermark/embed — Embed a DSSS watermark into an audio file
export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File | null;
    const fanId = formData.get('fan_id') as string | null;

    if (!file) {
      return NextResponse.json(
        { success: false, message: 'Audio file is required' },
        { status: 400 },
      );
    }

    if (!fanId) {
      return NextResponse.json(
        { success: false, message: 'fan_id is required' },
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

    // Ensure directories exist
    const tempDir = join(process.cwd(), 'public', 'uploads', 'temp');
    const outputDir = join(process.cwd(), 'public', 'uploads', 'watermarked');
    for (const dir of [tempDir, outputDir]) {
      if (!existsSync(dir)) mkdirSync(dir, { recursive: true });
    }

    // Save uploaded file to temp
    const fileBuffer = Buffer.from(await file.arrayBuffer());
    const tempId = randomUUID();
    const tempExt = file.name.split('.').pop() || 'wav';
    const inputPath = join(tempDir, `${tempId}.${tempExt}`);
    writeFileSync(inputPath, fileBuffer);

    // Prepare output path
    const timestamp = Date.now();
    const outputPath = join(outputDir, `${fanId}_${timestamp}.wav`);

    // Call Python watermark engine
    const pythonScript = `
import sys, json
sys.path.insert(0, '${join(process.cwd(), 'mini-services', 'watermark-service').replace(/'/g, "\\'")}')
from watermark_engine import embed_watermark
result = embed_watermark('${inputPath.replace(/'/g, "\\'")}', '${fanId}', '${outputPath.replace(/'/g, "\\'")}')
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
      console.error('Watermark embed error:', execError.stderr || execError.message);
      return NextResponse.json(
        { success: false, message: 'Watermark embedding failed: ' + (execError.stderr || execError.message) },
        { status: 500 },
      );
    }

    if (!data.success) {
      return NextResponse.json(
        { success: false, message: data.error || 'Watermark embedding failed' },
        { status: 500 },
      );
    }

    return NextResponse.json({
      success: true,
      watermarked_path: `/uploads/watermarked/${fanId}_${timestamp}.wav`,
      info: {
        duration_sec: data.duration_sec,
        snr_db: data.snr_db,
        pn_repeats: data.pn_repeats,
        method: data.method,
        fan_id_hash: data.fan_id_hash,
      },
    });
  } catch (error) {
    console.error('Embed endpoint error:', error);
    return NextResponse.json(
      { success: false, message: 'Server error' },
      { status: 500 },
    );
  }
}
