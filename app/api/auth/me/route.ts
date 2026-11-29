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
      `SELECT id, "franchiseCode", name, "contactPerson", phone, email, address, city, state, pincode, country, "panNumber", "mou1Status", "mou1AgreementNumber", "mou1SignedAt", status
       FROM "FranchisePartner"
       WHERE id = $1`,
      [session.franchiseId]
    );

    if (res.rows.length === 0) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    return NextResponse.json({ success: true, partner: res.rows[0] });
  } catch {
    return NextResponse.json({ success: false, error: 'Server error' }, { status: 500 });
  }
}

