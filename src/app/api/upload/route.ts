import { NextRequest, NextResponse } from 'next/server';
import { writeFile, mkdir } from 'fs/promises';
import path from 'path';
import crypto from 'crypto';

// POST /api/upload — File upload for audio and images
export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File | null;

    if (!file) {
      return NextResponse.json(
        { success: false, message: 'No file provided' },
        { status: 400 },
      );
    }

    // Validate file type
    const allowedAudio = ['audio/mpeg', 'audio/wav', 'audio/ogg', 'audio/mp3'];
    const allowedImage = ['image/jpeg', 'image/png', 'image/webp'];
    const allowedTypes = [...allowedAudio, ...allowedImage];

    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json(
        {
          success: false,
          message:
            'Invalid file type. Supported: mp3, wav, ogg, jpg, png, webp',
        },
        { status: 400 },
      );
    }

    // Validate file size (max 50MB)
    const maxSize = 50 * 1024 * 1024;
    if (file.size > maxSize) {
      return NextResponse.json(
        { success: false, message: 'File too large. Max size: 50MB' },
        { status: 400 },
      );
    }

    // Determine subdirectory
    const isAudio = allowedAudio.includes(file.type);
    const uploadType = isAudio ? 'audio' : 'covers';
    const uploadDir = path.join(
      process.cwd(),
      'public',
      'uploads',
      uploadType,
    );

    // Ensure directory exists
    await mkdir(uploadDir, { recursive: true });

    // Generate unique filename: timestamp + random string
    const timestamp = Date.now();
    const randomStr = crypto.randomBytes(8).toString('hex');
    const ext = path.extname(file.name) || (isAudio ? '.mp3' : '.jpg');
    const filename = `${timestamp}-${randomStr}${ext}`;

    // Convert file to buffer and write
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const filePath = path.join(uploadDir, filename);
    await writeFile(filePath, buffer);

    const url = `/uploads/${uploadType}/${filename}`;

    return NextResponse.json({
      success: true,
      url,
      filename,
      size: file.size,
      type: file.type,
      mimeType: file.type,
    });
  } catch (error) {
    console.error('Upload error:', error);
    return NextResponse.json(
      { success: false, message: 'Server error' },
      { status: 500 },
    );
  }
}
