import { NextResponse } from 'next/server';
import crypto from 'crypto';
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

export async function POST(req: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const session = await getFranchiseSession();
    if (!session) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    await ensureFranchiseSchema();
    const { id } = await context.params;
    const body = await req.json();

    const instCheck = await pool.query(
      `SELECT id FROM "FranchiseInstitution" WHERE id = $1 AND "franchiseId" = $2`,
      [id, session.franchiseId]
    );
    if (instCheck.rows.length === 0) {
      return NextResponse.json({ success: false, error: 'Institution not found' }, { status: 404 });
    }

    const schoolName = String(body.schoolName || '').trim();
    const studentStrength = Number(body.studentStrength || 0);
    const udiseNo = String(body.udiseNo || '').trim();
    const establishYear = body.establishYear ? Number(body.establishYear) : null;

    if (!schoolName) {
      return NextResponse.json({ success: false, error: 'School name is required.' }, { status: 400 });
    }

    const mou2Token = crypto.randomBytes(20).toString('hex');
    const agreementNum = `MOU-SCH-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;

    const res = await pool.query(
      `INSERT INTO "FranchiseSchool" (
        "franchiseId", "institutionId", "schoolName", "udiseNo", "establishYear", "studentStrength",
        "mou2Token", "mou2AgreementNumber", "payoutStatus"
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'AWAITING_DATA')
      RETURNING *`,
      [
        session.franchiseId,
        id,
        schoolName,
        udiseNo || null,
        establishYear,
        Number.isFinite(studentStrength) ? studentStrength : 0,
        mou2Token,
        agreementNum,
      ]
    );

    return NextResponse.json({ success: true, school: res.rows[0] });
  } catch (error) {
    console.error('[Add School POST]:', error);
    return NextResponse.json({ success: false, error: 'Failed to add school' }, { status: 500 });
  }
}
