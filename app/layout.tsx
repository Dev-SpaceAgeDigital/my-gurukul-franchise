import type { Metadata } from 'next';
import { Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
});

export const metadata: Metadata = {
  title: 'My Gurukul | Franchise Partner Portal',
  description: 'Sign your MOU digitally, onboard institutions and track every connected school, milestone and payout.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${jakarta.className} antialiased bg-[#f4f7fc] text-[#0b1a36]`}>{children}</body>
    </html>
  );
}

