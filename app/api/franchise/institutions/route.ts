import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { getFranchiseSession } from '@/lib/auth';
import { ensureFranchiseSchema } from '@/lib/ensureFranchiseSchema';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  try {
    const session = await getFranchiseSession();
    if (!session) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    await ensureFranchiseSchema();

    const mouCheck = await pool.query(`SELECT "mou1Status" FROM "FranchisePartner" WHERE id = $1`, [session.franchiseId]);
    if (mouCheck.rows[0]?.mou1Status !== 'SIGNED') {
      return NextResponse.json({ success: false, mouRequired: true, error: 'Please sign MOU-1 first.' }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const status = searchParams.get('status') || 'ALL';

    const params: any[] = [session.franchiseId];
    let statusWhere = '';
    if (status !== 'ALL') {
      params.push(status.toUpperCase());
      statusWhere = `AND UPPER(i.status) = $2`;
    }

    const res = await pool.query(
      `SELECT 
        i.*,
        COUNT(s.id)::int AS "schoolCount",
        COALESCE(SUM(s."studentStrength"), 0)::int AS "studentStrength",
        COUNT(CASE WHEN s."mou2Status" = 'SIGNED' THEN 1 END)::int AS "mou2SignedCount"
       FROM "FranchiseInstitution" i
       LEFT JOIN "FranchiseSchool" s ON s."institutionId" = i.id
       WHERE i."franchiseId" = $1 ${statusWhere}
       GROUP BY i.id
       ORDER BY i."createdAt" DESC`,
      params
    );

    return NextResponse.json({ success: true, institutions: res.rows });
  } catch (error) {
    console.error('[Franchise Institutions GET]:', error);
    return NextResponse.json({ success: false, error: 'Failed to load institutions' }, { status: 500 });
  }
}
