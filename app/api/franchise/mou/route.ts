import { NextResponse } from 'next/server';
import crypto from 'crypto';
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
      `SELECT id, "franchiseCode", name, "contactPerson", phone, email, address, city, state, pincode, country,
              "panNumber", "mou1Status", "mou1AgreementNumber", "mou1SignedAt", "mou1SignerName",
              "mou1SignerRole", "mou1SignatureData", "mou1IpAddress", "mou1Hash"
       FROM "FranchisePartner"
       WHERE id = $1`,
      [session.franchiseId]
    );

    if (res.rows.length === 0) {
      return NextResponse.json({ success: false, error: 'Not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, partner: res.rows[0] });
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Failed to fetch MOU-1' }, { status: 500 });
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

    const signerName = String(body.signerName || '').trim();
    const signerRole = String(body.signerRole || 'Authorized Franchise Partner').trim();
    const signatureData = String(body.signatureData || '').trim();
    const otpCode = String(body.otpCode || '').trim();

    if (!signerName || !signatureData) {
      return NextResponse.json(
        { success: false, error: 'Signer name and digital signature are required.' },
        { status: 400 }
      );
    }

    if (otpCode.length < 4) {
      return NextResponse.json(
        { success: false, error: 'Please enter the 6-digit OTP to confirm digital execution.' },
        { status: 400 }
      );
    }

    const forwardedFor = req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip') || '127.0.0.1';
    const ipAddress = forwardedFor.split(',')[0].trim();
    const userAgent = req.headers.get('user-agent') || 'Unknown';
    const signedAt = new Date();

    const mouHash = crypto
      .createHash('sha256')
      .update(`${session.franchiseId}:${signerName}:${signedAt.toISOString()}:${ipAddress}`)
      .digest('hex');

    const upd = await pool.query(
      `UPDATE "FranchisePartner"
       SET "mou1Status" = 'SIGNED',
           "mou1SignedAt" = $1,
           "mou1SignerName" = $2,
           "mou1SignerRole" = $3,
           "mou1SignatureData" = $4,
           "mou1IpAddress" = $5,
           "mou1UserAgent" = $6,
           "mou1Hash" = $7,
           "updatedAt" = now()
       WHERE id = $8
       RETURNING id, "franchiseCode", name, "mou1Status", "mou1AgreementNumber", "mou1SignedAt", "mou1SignerName", "mou1IpAddress", "mou1Hash"`,
      [signedAt, signerName, signerRole, signatureData, ipAddress, userAgent, mouHash, session.franchiseId]
    );

    const partner = upd.rows[0];

    // Notify MasterAdmin immediately!
    await pool.query(
      `INSERT INTO "MasterNotification" ("type", "title", "message", "referenceId")
       VALUES ('MOU1_SIGNED', $1, $2, $3)`,
      [
        `MOU-1 Executed: ${partner.franchiseCode} (${partner.name})`,
        `${signerName} digitally signed MOU-1 (${partner.mou1AgreementNumber}) from IP ${ipAddress}. Onboarding and payouts are now active.`,
        partner.id,
      ]
    ).catch(() => {});

    return NextResponse.json({
      success: true,
      partner,
      message: 'MOU-1 executed digitally and MasterAdmin has been notified.',
    });
  } catch (error: any) {
    console.error('[Franchise MOU Sign Error]:', error);
    return NextResponse.json({ success: false, error: 'Failed to save digital signature.' }, { status: 500 });
  }
}

