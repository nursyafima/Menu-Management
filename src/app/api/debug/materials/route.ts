import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// Dev-only debugging route: returns all materials or filters by ?userId=<id>
// Usage: GET /api/debug/materials            -> all materials
//        GET /api/debug/materials?userId=... -> materials for that user

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const userId = url.searchParams.get('userId');

    const where: any = {};
    if (userId) where.userId = userId;

    const materials = await prisma.materials.findMany({ where });

    return NextResponse.json({ count: materials.length, materials });
  } catch (err) {
    console.error('debug materials route error', err);
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
