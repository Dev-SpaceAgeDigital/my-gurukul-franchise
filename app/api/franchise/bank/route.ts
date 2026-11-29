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
      `SELECT "bankAccountDetails", "panNumber", "gstNumber" FROM "FranchisePartner" WHERE id = $1`,
      [session.franchiseId]
    );

    return NextResponse.json({
      success: true,
      bankAccountDetails: res.rows[0]?.bankAccountDetails || {},
      panNumber: res.rows[0]?.panNumber || '',
      gstNumber: res.rows[0]?.gstNumber || '',
    });
  } catch {
    return NextResponse.json({ success: false, error: 'Failed to load bank details' }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const session = await getFranchiseSession();
    if (!session) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    await ensureFranchiseSchema();
    const body = await req.json();

    const bankDetails = {
      accountHolderName: String(body.accountHolderName || '').trim(),
      bankName: String(body.bankName || '').trim(),
      accountNumber: String(body.accountNumber || '').trim(),
      ifscCode: String(body.ifscCode || '').trim().toUpperCase(),
      accountType: String(body.accountType || 'Current').trim(),
    };

    if (!bankDetails.accountHolderName || !bankDetails.bankName || !bankDetails.accountNumber || !bankDetails.ifscCode) {
      return NextResponse.json(
        { success: false, error: 'Account holder name, bank name, account number, and IFSC code are required.' },
        { status: 400 }
      );
    }

    const panNumber = body.panNumber ? String(body.panNumber).trim().toUpperCase() : null;
    const gstNumber = body.gstNumber ? String(body.gstNumber).trim().toUpperCase() : null;

    await pool.query(
      `UPDATE "FranchisePartner"
       SET "bankAccountDetails" = $1::jsonb,
           "panNumber" = COALESCE($2, "panNumber"),
           "gstNumber" = COALESCE($3, "gstNumber"),
           "updatedAt" = now()
       WHERE id = $4`,
      [JSON.stringify(bankDetails), panNumber, gstNumber, session.franchiseId]
    );

    return NextResponse.json({ success: true, bankAccountDetails: bankDetails });
  } catch (error) {
    console.error('[Franchise Bank PUT]:', error);
    return NextResponse.json({ success: false, error: 'Failed to save bank details' }, { status: 500 });
  }
}

