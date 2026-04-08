import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// Simple hash function using SHA-256
async function simpleHash(str: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(str + 'vault-secret-salt-2024');
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

// POST /api/auth - Login or Register artist
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { action, email, password, name, slug, genre, glowColor, securityLevel, expectedFans } = body;

    if (action === 'register') {
      const existing = await db.artist.findUnique({ where: { email } });
      if (existing) {
        return NextResponse.json({ error: 'Email already registered' }, { status: 400 });
      }
      
      const existingSlug = await db.artist.findUnique({ where: { slug } });
      if (existingSlug) {
        return NextResponse.json({ error: 'Slug already taken' }, { status: 400 });
      }

      const hashedPassword = await simpleHash(password);
      const artist = await db.artist.create({
        data: {
          email,
          password: hashedPassword,
          name: name || email.split('@')[0],
          slug: slug || email.split('@')[0].toLowerCase(),
          genre: genre || '',
          glowColor: glowColor || '#a855f7',
          securityLevel: securityLevel || 'easy',
          expectedFans: expectedFans || '100-500',
        }
      });
      
      const { password: _, ...artistData } = artist;
      return NextResponse.json({ artist: artistData, message: 'Account created successfully' });
    }

    if (action === 'login') {
      const artist = await db.artist.findUnique({ where: { email } });
      if (!artist) {
        return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
      }
      
      const hashedPassword = await simpleHash(password);
      if (artist.password !== hashedPassword) {
        return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
      }
      
      const { password: _, ...artistData } = artist;
      return NextResponse.json({ artist: artistData, message: 'Login successful' });
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
  } catch (error) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
