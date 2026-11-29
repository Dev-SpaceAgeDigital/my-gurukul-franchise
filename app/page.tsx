import { redirect } from 'next/navigation';
import { getFranchiseSession } from '@/lib/auth';

export default async function HomePage() {
  const session = await getFranchiseSession();
  if (session) {
    redirect('/dashboard');
  }
  redirect('/login');
}

