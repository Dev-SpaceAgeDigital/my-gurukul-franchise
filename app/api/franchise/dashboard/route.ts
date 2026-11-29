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

    const [partnerRes, statsRes, recentInstRes] = await Promise.all([
      pool.query(
        `SELECT id, "franchiseCode", name, "contactPerson", "mou1Status", "mou1AgreementNumber", "mou1SignedAt"
         FROM "FranchisePartner" WHERE id = $1`,
        [session.franchiseId]
      ),
      pool.query(
        `SELECT
          (SELECT COUNT(*)::int FROM "FranchiseInstitution" WHERE "franchiseId" = $1) AS "connectedInstitutions",
          (SELECT COUNT(*)::int FROM "FranchiseSchool" WHERE "franchiseId" = $1) AS "connectedSchools",
          (SELECT COUNT(*)::int FROM "FranchiseSchool" WHERE "franchiseId" = $1 AND "profileVerified" = true) AS "profileVerifiedCount",
          (SELECT COUNT(*)::int FROM "FranchiseSchool" WHERE "franchiseId" = $1 AND "dataUploaded" = true) AS "dataUploadedCount",
          (SELECT COUNT(*)::int FROM "FranchiseSchool" WHERE "franchiseId" = $1 AND "mou2Status" = 'SIGNED') AS "mou2SignedCount",
          (SELECT COUNT(*)::int FROM "FranchiseSchool" WHERE "franchiseId" = $1 AND "mou2Status" != 'SIGNED') AS "mou2PendingCount",
          (SELECT COALESCE(SUM("netPayoutAmount"), 0)::int FROM "FranchiseSchool" WHERE "franchiseId" = $1 AND "payoutStatus" = 'RELEASED') AS "netPayoutsReleased"`,
        [session.franchiseId]
      ),
      pool.query(
        `SELECT
          i.id, i.name, i.city, i.status,
          COUNT(s.id)::int AS "schoolCount"
         FROM "FranchiseInstitution" i
         LEFT JOIN "FranchiseSchool" s ON s."institutionId" = i.id
         WHERE i."franchiseId" = $1
         GROUP BY i.id
         ORDER BY i."createdAt" DESC
         LIMIT 5`,
        [session.franchiseId]
      ),
    ]);

    return NextResponse.json({
      success: true,
      partner: partnerRes.rows[0],
      stats: statsRes.rows[0],
      recentInstitutions: recentInstRes.rows,
    });
  } catch (error: any) {
    console.error('[Franchise Dashboard GET]:', error);
    return NextResponse.json({ success: false, error: 'Failed to load dashboard' }, { status: 500 });
  }
}

