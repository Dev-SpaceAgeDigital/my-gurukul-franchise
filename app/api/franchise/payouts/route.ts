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
      `SELECT s.id, s."schoolName", s."studentStrength", s."setupFeeBase", s."gstAmount", s."tdsAmount", s."netPayoutAmount",
              s."payoutStatus", s."payoutReleasedAt", s."payoutReference", s."mou2Status", s."profileVerified", s."dataUploaded",
              i.name AS "institutionName", i.city AS "institutionCity"
       FROM "FranchiseSchool" s
       JOIN "FranchiseInstitution" i ON s."institutionId" = i.id
       WHERE s."franchiseId" = $1
       ORDER BY s."createdAt" DESC`,
      [session.franchiseId]
    );

    const rows = res.rows;
    const totalReleased = rows.filter((r) => r.payoutStatus === 'RELEASED').reduce((a, b) => a + Number(b.netPayoutAmount || 0), 0);
    const totalInProcess = rows.filter((r) => r.payoutStatus === 'IN_PROCESS').reduce((a, b) => a + Number(b.netPayoutAmount || 0), 0);

    return NextResponse.json({
      success: true,
      payouts: rows,
      summary: {
        totalReleased,
        totalInProcess,
        totalSchools: rows.length,
      },
    });
  } catch {
    return NextResponse.json({ success: false, error: 'Failed to fetch payouts' }, { status: 500 });
  }
}

