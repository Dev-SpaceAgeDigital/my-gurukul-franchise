import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { ensureFranchiseSchema } from '@/lib/ensureFranchiseSchema';
import { comparePassword, signFranchiseToken, setFranchiseCookie } from '@/lib/auth';

export async function POST(req: Request) {
  try {
    await ensureFranchiseSchema();
    const body = await req.json();

    const identifier = String(body.franchiseId || body.email || '').trim();
    const password = String(body.password || '');

    if (!identifier || !password) {
      return NextResponse.json(
        { success: false, error: 'Franchise ID and password are required.' },
        { status: 400 }
      );
    }

    const res = await pool.query(
      `SELECT * FROM "FranchisePartner"
       WHERE UPPER("franchiseCode") = UPPER($1) OR LOWER(email) = LOWER($1)
       LIMIT 1`,
      [identifier]
    );

    if (res.rows.length === 0) {
      return NextResponse.json({ success: false, error: 'Invalid Franchise ID or password.' }, { status: 401 });
    }

    const partner = res.rows[0];
    if (partner.status !== 'ACTIVE') {
      return NextResponse.json({ success: false, error: 'This franchise account is suspended.' }, { status: 403 });
    }

    const valid = await comparePassword(password, partner.passwordHash);
    if (!valid) {
      return NextResponse.json({ success: false, error: 'Invalid Franchise ID or password.' }, { status: 401 });
    }

    const token = await signFranchiseToken({
      franchiseId: partner.id,
      franchiseCode: partner.franchiseCode,
      name: partner.name,
      email: partner.email,
    });

    await setFranchiseCookie(token);

    return NextResponse.json({
      success: true,
      partner: {
        id: partner.id,
        franchiseCode: partner.franchiseCode,
        name: partner.name,
        email: partner.email,
        mou1Status: partner.mou1Status,
      },
    });
  } catch (error: any) {
    console.error('[Franchise Login Error]:', error);
    return NextResponse.json({ success: false, error: 'Authentication failed.' }, { status: 500 });
  }
}

