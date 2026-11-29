import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { ensureFranchiseSchema } from '@/lib/ensureFranchiseSchema';

export const dynamic = 'force-dynamic';

export async function GET(_req: Request, context: { params: Promise<{ token: string }> }) {
  try {
    await ensureFranchiseSchema();
    const { token } = await context.params;

    const res = await pool.query(
      `SELECT s.*, i.name AS "institutionName", i.city AS "institutionCity", i.state AS "institutionState", i."trusteeName"
       FROM "FranchiseSchool" s
       JOIN "FranchiseInstitution" i ON s."institutionId" = i.id
       WHERE s."mou2Token" = $1`,
      [token]
    );

    if (res.rows.length === 0) {
      return NextResponse.json({ success: false, error: 'Invalid or expired MOU-2 signing link.' }, { status: 404 });
    }

    return NextResponse.json({ success: true, school: res.rows[0] });
  } catch {
    return NextResponse.json({ success: false, error: 'Failed to load MOU-2 details' }, { status: 500 });
  }
}

export async function POST(req: Request, context: { params: Promise<{ token: string }> }) {
  try {
    await ensureFranchiseSchema();
    const { token } = await context.params;
    const body = await req.json();

    const signerName = String(body.signerName || '').trim();
    const signerRole = String(body.signerRole || 'Trustee / Principal').trim();
    const signatureData = String(body.signatureData || '').trim();

    if (!signerName || !signatureData) {
      return NextResponse.json({ success: false, error: 'Signer name and signature are required.' }, { status: 400 });
    }

    const existing = await pool.query(`SELECT * FROM "FranchiseSchool" WHERE "mou2Token" = $1`, [token]);
    if (existing.rows.length === 0) {
      return NextResponse.json({ success: false, error: 'Invalid MOU-2 link.' }, { status: 404 });
    }

    const current = existing.rows[0];
    const forwardedFor = req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip') || '127.0.0.1';
    const ipAddress = forwardedFor.split(',')[0].trim();

    const nextPayout = current.payoutStatus === 'RELEASED'
      ? 'RELEASED'
      : current.dataUploaded
      ? 'IN_PROCESS'
      : 'AWAITING_DATA';

    const upd = await pool.query(
      `UPDATE "FranchiseSchool"
       SET "mou2Status" = 'SIGNED',
           "mou2SignedAt" = now(),
           "mou2SignerName" = $1,
           "mou2SignerRole" = $2,
           "mou2SignatureData" = $3,
           "mou2IpAddress" = $4,
           "payoutStatus" = $5,
           "updatedAt" = now()
       WHERE id = $6
       RETURNING *`,
      [signerName, signerRole, signatureData, ipAddress, nextPayout, current.id]
    );

    await pool.query(
      `UPDATE "FranchiseInstitution" SET status = 'ACTIVE', "updatedAt" = now() WHERE id = $1`,
      [current.institutionId]
    );

    await pool.query(
      `INSERT INTO "MasterNotification" ("type", "title", "message", "referenceId")
       VALUES ('MOU2_SIGNED', $1, $2, $3)`,
      [
        `MOU-2 Signed: ${current.schoolName}`,
        `${signerName} (${signerRole}) digitally signed MOU-2 (${current.mou2AgreementNumber}).`,
        current.id,
      ]
    ).catch(() => {});

    return NextResponse.json({ success: true, school: upd.rows[0] });
  } catch (error) {
    console.error('[Public MOU-2 Sign POST]:', error);
    return NextResponse.json({ success: false, error: 'Failed to sign MOU-2' }, { status: 500 });
  }
}

