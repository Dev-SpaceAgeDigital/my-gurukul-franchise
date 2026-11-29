import { NextResponse } from 'next/server';
import crypto from 'crypto';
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

export async function POST(req: Request) {
  try {
    const session = await getFranchiseSession();
    if (!session) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    await ensureFranchiseSchema();
    const body = await req.json();

    const name = String(body.name || '').trim();
    const city = String(body.city || '').trim();
    const state = String(body.state || '').trim();
    const trusteeName = String(body.trusteeName || '').trim();
    const trusteePhone = String(body.trusteePhone || '').trim();
    const trusteeEmail = String(body.trusteeEmail || '').trim();
    const initialSchoolName = String(body.schoolName || '').trim();
    const studentStrength = Number(body.studentStrength || 0);
    const udiseNo = String(body.udiseNo || '').trim();
    const establishYear = body.establishYear ? Number(body.establishYear) : null;

    if (!name || !city || !trusteeName) {
      return NextResponse.json(
        { success: false, error: 'Institution name, city, and trustee name are required.' },
        { status: 400 }
      );
    }

    const instRes = await pool.query(
      `INSERT INTO "FranchiseInstitution" (
        "franchiseId", name, city, state, "trusteeName", "trusteePhone", "trusteeEmail", status
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, 'PENDING')
      RETURNING *`,
      [session.franchiseId, name, city, state || null, trusteeName, trusteePhone || null, trusteeEmail || null]
    );

    const institution = instRes.rows[0];

    if (initialSchoolName) {
      const mou2Token = crypto.randomBytes(20).toString('hex');
      const agreementNum = `MOU-SCH-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
      await pool.query(
        `INSERT INTO "FranchiseSchool" (
          "franchiseId", "institutionId", "schoolName", "udiseNo", "establishYear", "studentStrength",
          "mou2Token", "mou2AgreementNumber", "payoutStatus"
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'AWAITING_DATA')`,
        [
          session.franchiseId,
          institution.id,
          initialSchoolName,
          udiseNo || null,
          establishYear,
          Number.isFinite(studentStrength) ? studentStrength : 0,
          mou2Token,
          agreementNum,
        ]
      );
    }

    await pool.query(
      `INSERT INTO "MasterNotification" ("type", "title", "message", "referenceId")
       VALUES ('INSTITUTION_ADDED', $1, $2, $3)`,
      [
        `New Institution Added: ${name}`,
        `Franchise ${session.franchiseCode} added ${name} (${city}, Trustee: ${trusteeName}).`,
        institution.id,
      ]
    ).catch(() => {});

    return NextResponse.json({ success: true, institution });
  } catch (error) {
    console.error('[Franchise Institutions POST]:', error);
    return NextResponse.json({ success: false, error: 'Failed to add institution' }, { status: 500 });
  }
}
