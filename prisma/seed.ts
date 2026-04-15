import { db } from '../src/lib/db';

async function main() {
  // Create demo artist
  const artist = await db.artist.create({
    data: {
      email: 'demo@thevault.fm',
      password: 'ea14181d777bc6108ceaad3d28f79dc0ac62ade165f1206623c1aa0143988f57', // SHA-256('password' + salt)
      name: 'Midnight Echo',
      slug: 'midnight-echo',
      bio: 'Dark electronic artist from Brooklyn. New album dropping soon.',
      avatar: '',
      genre: 'Electronic',
      glowColor: '#a855f7',
      socialLinks: JSON.stringify({
        spotify: 'https://spotify.com/midnight-echo',
        instagram: 'https://instagram.com/midnightecho',
        twitter: 'https://twitter.com/midnightecho',
      }),
      expectedFans: '1000-5000',
      securityLevel: 'hard',
    }
  });

  // Create demo vaults
  const vault1 = await db.vault.create({
    data: {
      artistId: artist.id,
      title: 'SHADOWS (Album Preview)',
      description: 'Exclusive first listen of the title track from the upcoming album.',
      audioUrl: '',
      coverArt: '',
      gateType: 'riddle',
      gateQuestion: 'What city do I call home? (Hint: Check my bio)',
      gateAnswer: 'brooklyn',
      glowColor: '#a855f7',
      gateColor: '#a855f7',
      status: 'live',
      startsAt: null,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
      maxListeners: 500,
    }
  });

  const vault2 = await db.vault.create({
    data: {
      artistId: artist.id,
      title: 'NEON DREAMS (Unreleased)',
      description: 'A track that never made the cut. Now it\'s yours to hear first.',
      audioUrl: '',
      coverArt: '',
      gateType: 'riddle',
      gateQuestion: 'What is the name of my debut EP?',
      gateAnswer: 'echoes',
      glowColor: '#06b6d4',
      gateColor: '#06b6d4',
      status: 'live',
      startsAt: null,
      expiresAt: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
    }
  });

  const vault3 = await db.vault.create({
    data: {
      artistId: artist.id,
      title: 'PHANTOM (Draft)',
      description: 'Early demo - work in progress.',
      audioUrl: '',
      coverArt: '',
      gateType: 'riddle',
      gateQuestion: 'What genre do I primarily produce?',
      gateAnswer: 'electronic',
      glowColor: '#f43f5e',
      gateColor: '#f43f5e',
      status: 'draft',
    }
  });

  // Create demo fans
  const fan1 = await db.fan.create({
    data: { username: 'vinylhunter', email: 'fan1@example.com', avatar: '' }
  });
  const fan2 = await db.fan.create({
    data: { username: 'bassdrops', email: 'fan2@example.com', avatar: '' }
  });
  const fan3 = await db.fan.create({
    data: { username: 'nightowl99', email: 'fan3@example.com', avatar: '' }
  });

  // Create some unlocks
  await db.unlock.create({
    data: {
      vaultId: vault1.id,
      fanId: fan1.id,
      artistId: artist.id,
      answer: 'brooklyn',
      timeToSolve: 15,
      ipAddress: '192.168.1.1',
      isSuperFan: true,
    }
  });
  await db.unlock.create({
    data: {
      vaultId: vault1.id,
      fanId: fan2.id,
      artistId: artist.id,
      answer: 'brooklyn',
      timeToSolve: 45,
      ipAddress: '10.0.0.1',
      isSuperFan: true,
    }
  });
  await db.unlock.create({
    data: {
      vaultId: vault1.id,
      fanId: fan3.id,
      artistId: artist.id,
      answer: 'brooklyn',
      timeToSolve: 120,
      ipAddress: '172.16.0.1',
      isSuperFan: false,
    }
  });

  console.log('Seed data created successfully!');
  console.log('Demo artist:', artist.email, '/ password');
  console.log('Demo vaults:', vault1.title, vault2.title, vault3.title);
}

main().catch(console.error).finally(() => process.exit(0));
