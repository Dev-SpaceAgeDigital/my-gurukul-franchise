import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { getFranchiseSession } from '@/lib/auth';
import { ensureFranchiseSchema } from '@/lib/ensureFranchiseSchema';

export const dynamic = 'force-dynamic';

export async function GET(_req: Request, context: { params: Promise<{ id: string }> }) {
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

    const { id } = await context.params;

    const instRes = await pool.query(
      `SELECT * FROM "FranchiseInstitution" WHERE id = $1 AND "franchiseId" = $2`,
      [id, session.franchiseId]
    );

    if (instRes.rows.length === 0) {
      return NextResponse.json({ success: false, error: 'Institution not found' }, { status: 404 });
    }

    const schoolsRes = await pool.query(
      `SELECT * FROM "FranchiseSchool" WHERE "institutionId" = $1 ORDER BY "createdAt" ASC`,
      [id]
    );

    return NextResponse.json({
      success: true,
      institution: instRes.rows[0],
      schools: schoolsRes.rows,
    });
  } catch (error) {
    console.error('[Franchise Institution Detail GET]:', error);
    return NextResponse.json({ success: false, error: 'Failed to load institution detail' }, { status: 500 });
  }
}
