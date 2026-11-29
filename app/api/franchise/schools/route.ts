import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { getFranchiseSession } from '@/lib/auth';
import { ensureFranchiseSchema } from '@/lib/ensureFranchiseSchema';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const session = await getFranchiseSession();
    if (!session) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    await ensureFranchiseSchema();
    const res = await pool.query(
      `SELECT s.*, i.name AS "institutionName", i.city AS "institutionCity", i."trusteeName"
       FROM "FranchiseSchool" s
       JOIN "FranchiseInstitution" i ON s."institutionId" = i.id
       WHERE s."franchiseId" = $1
       ORDER BY s."createdAt" DESC`,
      [session.franchiseId]
    );

    return NextResponse.json({ success: true, schools: res.rows });
  } catch {
    return NextResponse.json({ success: false, error: 'Failed to fetch schools' }, { status: 500 });
  }
}
