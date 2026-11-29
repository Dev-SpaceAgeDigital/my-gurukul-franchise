import { NextResponse } from 'next/server';
import { clearFranchiseCookie } from '@/lib/auth';

export async function POST() {
  await clearFranchiseCookie();
  return NextResponse.json({ success: true });
}

