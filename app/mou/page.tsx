'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  CheckCircle2,
  Loader2,
  ShieldCheck,
  Eraser,
  Download,
} from 'lucide-react';
import { downloadMou1Pdf } from '@/lib/generateMouPdf';

export default function FranchiseMouWizardPage() {
  const router = useRouter();
  const [partner, setPartner] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [step, setStep] = useState(1);

  // Signing states (Step 4)
  const [signerName, setSignerName] = useState('');
  const [signerRole, setSignerRole] = useState('Authorized Franchise Partner');
  const [agreed, setAgreed] = useState(false);
  const [signMode, setSignMode] = useState<'draw' | 'type'>('draw');
  const [typedSignature, setTypedSignature] = useState('');
  const [hasDrawn, setHasDrawn] = useState(false);
  const [showOtpBox, setShowOtpBox] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [justSigned, setJustSigned] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);

  useEffect(() => {
    fetch('/api/franchise/mou')
      .then((r) => {
        if (r.status === 401) {
          router.push('/login');
          return null;
        }
        return r.json();
      })
      .then((d) => {
        if (d?.success && d.partner) {
          setPartner(d.partner);
          setSignerName(d.partner.contactPerson || d.partner.name || '');
          setTypedSignature(d.partner.contactPerson || d.partner.name || '');
          if (d.partner.mou1Status === 'SIGNED') {
            setStep(4);
          }
        }
      })
      .finally(() => setLoading(false));
  }, [router]);

  const startDraw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    drawingRef.current = true;
    const rect = canvas.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
    ctx.beginPath();
    ctx.moveTo(clientX - rect.left, clientY - rect.top);
    ctx.lineWidth = 2.2;
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#081530';
  };

  const onDraw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
    ctx.lineTo(clientX - rect.left, clientY - rect.top);
    ctx.stroke();
    setHasDrawn(true);
  };

  const endDraw = () => {
    drawingRef.current = false;
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setHasDrawn(false);
  };

  const handleRequestOtp = () => {
    setError(null);
    if (!signerName.trim()) {
      setError('Please enter your authorized signer name.');
      return;
    }
    if (signMode === 'draw' && !hasDrawn) {
      setError('Please draw your signature in the signature box.');
      return;
    }
    if (signMode === 'type' && !typedSignature.trim()) {
      setError('Please type your signature.');
      return;
    }
    if (!agreed) {
      setError('Please check the agreement confirmation box first.');
      return;
    }
    setShowOtpBox(true);
  };

  const handleConfirmSign = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    const signatureData =
      signMode === 'draw' && canvasRef.current
        ? canvasRef.current.toDataURL('image/png')
        : typedSignature.trim();

    try {
      const res = await fetch('/api/franchise/mou', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          signerName,
          signerRole,
          signatureData,
          otpCode,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setError(data.error || 'Failed to complete digital signature.');
      } else {
        setPartner((prev: any) => ({ ...prev, ...data.partner }));
        setShowOtpBox(false);
        setJustSigned(true);
      }
    } catch {
      setError('Network error while executing MOU-1.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f4f7fc] flex items-center justify-center text-xs font-semibold text-slate-500">
        Loading MOU-1 Franchise Partner Agreement...
      </div>
    );
  }

  const isAlreadySigned = partner?.mou1Status === 'SIGNED';
  const partnerAddress = [partner?.address, partner?.city, partner?.state, partner?.pincode]
    .filter(Boolean)
    .join(', ');

  return (
    <div className="min-h-screen bg-[#f4f7fc] flex flex-col">
      {/* Top Deep Navy Header */}
      <header className="bg-[#081530] text-white px-4 sm:px-8 py-3 flex items-center justify-between gap-2 sticky top-0 z-30 shadow-md">
        <div className="flex items-center gap-2.5 shrink-0">
          <Link href="/dashboard" className="text-slate-300 hover:text-white p-1">
            <ArrowLeft size={18} />
          </Link>
          <img src="/my-gurukul.png" alt="My Gurukul" className="h-8 sm:h-9 w-auto object-contain brightness-110" />
        </div>
        <div className="text-[11px] sm:text-xs font-semibold text-slate-300 text-right leading-tight">
          <span className="hidden sm:inline">Digital MOU · Franchise Partner · </span>Step {step} of 4
        </div>
      </header>

      {/* 4-Segment Progress Bar */}
      <div className="max-w-4xl w-full mx-auto px-4 pt-6">
        <div className="grid grid-cols-4 gap-2">
          {[1, 2, 3, 4].map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setStep(s)}
              className={`h-1.5 rounded-full transition-all cursor-pointer ${
                s <= step ? 'bg-[#73a4f7]' : 'bg-slate-200'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Document Card */}
      <main className="flex-1 max-w-4xl w-full mx-auto px-3 sm:px-4 py-4 sm:py-6 pb-20">
        <div className="bg-white rounded-2xl sm:rounded-3xl border border-slate-200/90 shadow-xl shadow-slate-900/5 p-4 sm:p-10 space-y-5 sm:space-y-6 overflow-hidden">
          {/* Document Letterhead */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200">
            <div className="text-sm font-black tracking-tight">
              <span className="text-[#081530]">SPACE AGE </span>
              <span className="text-[#3b82f6]">DIGITAL</span>
            </div>
            <div className="text-xs font-semibold text-slate-600">
              MOU-1 · Franchise Partner Agreement
            </div>
            <div className="bg-[#081530] text-white px-3 py-1 rounded-lg inline-flex items-center self-start sm:self-auto">
              <img src="/my-gurukul.png" alt="My Gurukul" className="h-6 w-auto object-contain brightness-110" />
            </div>
          </div>

          {justSigned && (
            <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <CheckCircle2 size={22} className="text-emerald-600 shrink-0" />
                <div>
                  <h4 className="text-xs font-extrabold text-emerald-900">MOU-1 Digitally Executed!</h4>
                  <p className="text-xs text-emerald-700">
                    SpaceAge Digital LLP MasterAdmin has been notified. Your portal onboarding &amp; payouts are now active.
                  </p>
                </div>
              </div>
              <Link
                href="/dashboard"
                className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold shrink-0"
              >
                Go to Dashboard
              </Link>
            </div>
          )}

          {/* ─── STEP 1 OF 4 (Page 5) ─── */}
          {step === 1 && (
            <div className="space-y-6 text-xs leading-relaxed text-slate-700">
              <div className="bg-[#081530] text-white rounded-2xl p-6 space-y-1.5">
                <p className="text-[10px] font-bold uppercase tracking-widest text-blue-300">PART 1 | MOU-1</p>
                <h1 className="text-2xl font-black tracking-tight">Franchise Partner Agreement</h1>
                <p className="text-xs text-slate-300">
                  SpaceAge Digital LLP ⟷ Franchise Partner | Master Agreement &amp; MOU
                </p>
              </div>

              <div className="border border-slate-200 rounded-2xl overflow-hidden divide-y divide-slate-100">
                {[
                  ['Operating Company', 'SPACEAGE DIGITAL LLP ("Company" / "First Party")'],
                  ['Platform', 'MY GURUKUL (my-gurukul.org)'],
                  ['Document Reference', 'Standard Institutional & Distribution Framework (Version 2026.2)'],
                  ['Governing Laws', 'Information Technology Act, 2000 (Sec 10A – Electronic Contracts); DPDP Act, 2023; CGST Act, 2017'],
                  ['Agreement Number', partner?.mou1AgreementNumber || 'MOU-FRAN-2026-0001'],
                  [
                    'Date of Digital Execution',
                    partner?.mou1SignedAt
                      ? new Date(partner.mou1SignedAt).toLocaleString('en-IN')
                      : '[AUTO_TIMESTAMP UPON SIGNING]',
                  ],
                ].map(([k, v]) => (
                  <div key={k} className="grid grid-cols-1 sm:grid-cols-12 px-4 py-2.5">
                    <div className="sm:col-span-4 font-bold text-[#081530]">{k}</div>
                    <div className="sm:col-span-8 text-slate-700 font-medium">{v}</div>
                  </div>
                ))}
              </div>

              <div className="rounded-xl bg-[#f0f5ff] border-l-4 border-[#5b8def] px-4 py-3 text-xs text-slate-700">
                <strong>In short:</strong> Official commercial model (setup fee passed to partner) • 100% digital payments, no cash • 18% GST and 2% TDS explained • No access to student data for partners • Clear Do&apos;s and Don&apos;ts.
              </div>

              <div className="space-y-3">
                <div className="bg-[#081530] text-white px-4 py-2 rounded-lg text-[11px] font-extrabold uppercase tracking-wider">
                  BETWEEN
                </div>
                <p>
                  <strong>SPACEAGE DIGITAL LLP</strong>, a registered LLP with its corporate office at Corporate Tech Hub, Gujarat, India (the <strong>&quot;Company&quot;</strong> or <strong>&quot;First Party&quot;</strong>);
                </p>
                <p className="font-bold text-[#081530]">AND</p>
                <p>
                  <strong>{partner?.name || '[FRANCHISE PARTNER]'}</strong> ({partner?.franchiseCode}), office at{' '}
                  <strong>{partnerAddress || 'India'}</strong>, Phone <strong>{partner?.phone}</strong>, Email{' '}
                  <strong>{partner?.email}</strong>, PAN <strong>{partner?.panNumber || 'On File'}</strong> (the{' '}
                  <strong>&quot;Franchise Partner&quot;</strong> or <strong>&quot;Second Party&quot;</strong>).
                </p>
              </div>

              <div className="space-y-3">
                <div className="bg-[#081530] text-white px-4 py-2 rounded-lg text-[11px] font-extrabold uppercase tracking-wider">
                  SECTION 1: APPOINTMENT &amp; BUSINESS RELATIONSHIP
                </div>
                <p>
                  <strong>1.1 Appointment:</strong> SpaceAge Digital LLP owns and runs My Gurukul, an all-in-one cloud platform for schools, trusts, alumni and student donations, and appoints the Second Party as an Authorized Franchise Partner to onboard schools in their area.
                </p>
                <p>
                  <strong>1.2 Independent Business:</strong> The Franchise Partner is an independent business, not an employee, partner, joint venture or agent of the Company.
                </p>
                <p>
                  <strong>1.3 No Debts in Company&apos;s Name:</strong> The Franchise Partner cannot borrow money, take credit or create any financial liability in the name of SpaceAge Digital LLP.
                </p>
              </div>

              <div className="space-y-3">
                <div className="bg-[#081530] text-white px-4 py-2 rounded-lg text-[11px] font-extrabold uppercase tracking-wider">
                  SECTION 2: OFFICIAL COMMERCIAL PRICING MODEL
                </div>
                <p>
                  <strong>2.1 Standard Price List:</strong> School Setup &amp; Onboarding Fee: up to ₹50,000 + 18% GST per campus. Annual Maintenance Charge (AMC): ₹5,000 + 18% GST per campus, every year.
                </p>
                <p className="font-bold text-[#081530]">2.2 Commercial Breakdown &amp; Revenue Sharing</p>
                <div className="border border-slate-200 rounded-xl overflow-hidden divide-y divide-slate-100">
                  {[
                    ['Setup Fee Charged to School', 'Up to ₹50,000 + 18% GST (paid to Company account)'],
                    ['Platform Setup Share', '₹0 (fully waived to support the Franchise Partner)'],
                    ['Franchise Partner Share', '100% of the base setup fee collected'],
                    ['Annual Maintenance (AMC)', '₹5,000 + 18% GST per school per year (from Year 1)'],
                  ].map(([k, v]) => (
                    <div key={k} className="grid grid-cols-1 sm:grid-cols-12 px-4 py-2.5 bg-slate-50/40">
                      <div className="sm:col-span-5 font-bold text-[#081530]">{k}</div>
                      <div className="sm:col-span-7 text-slate-700">{v}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ─── STEP 2 OF 4 (Pages 6 & 11) ─── */}
          {step === 2 && (
            <div className="space-y-6 text-xs leading-relaxed text-slate-700">
              <div className="space-y-3">
                <div className="bg-[#081530] text-white px-4 py-2 rounded-lg text-[11px] font-extrabold uppercase tracking-wider">
                  SECTION 3: 100% DIGITAL PAYMENTS &amp; ZERO-CASH POLICY
                </div>
                <p>
                  <strong>3.1 Company Account First:</strong> All school payments must reach SpaceAge Digital LLP&apos;s official bank account first, by UPI, Net Banking (NEFT / RTGS / IMPS) or the official platform payment gateway.
                </p>
                <p>
                  <strong>3.2 Strict Zero-Cash Rule:</strong> The Franchise Partner must <strong>never accept or collect cash</strong> from any school, trustee or principal.
                </p>
                <div className="rounded-xl bg-[#fef2f2] border-l-4 border-[#ef4444] px-4 py-3 text-xs text-slate-800">
                  Taking cash, diverting school money, or asking for deposits in a personal account is <strong>fraud</strong>. It leads to immediate cancellation of franchise rights, loss of pending payouts, and legal action.
                </div>
                <p>
                  <strong>3.3 Automatic Invoices &amp; Receipts:</strong> Once money reaches the Company account, a digitally signed GST tax invoice and receipt is issued in the school&apos;s admin dashboard.
                </p>
              </div>

              <div className="space-y-3">
                <div className="bg-[#081530] text-white px-4 py-2 rounded-lg text-[11px] font-extrabold uppercase tracking-wider">
                  SECTION 4: GST &amp; TAX DEDUCTION (TDS)
                </div>
                <p>
                  <strong>4.1 Service Type &amp; GST Rate:</strong> All services fall under SAC 998315. GST is 18%: same state 9% CGST + 9% SGST; different state 18% IGST.
                </p>

                <div className="border border-slate-200 rounded-2xl overflow-hidden">
                  <div className="bg-[#081530] text-white px-4 py-2.5 font-extrabold text-[11px] uppercase tracking-wider">
                    A. SCHOOL SETUP FEE
                  </div>
                  <div className="divide-y divide-slate-100">
                    {[
                      ['Base Setup Fee', '₹50,000', false],
                      ['+ 18% GST (SAC 998315)', '₹9,000', false],
                      ['Total paid by school to Company (100% digital)', '₹59,000', false],
                      ["Franchise Partner's gross commission", '₹50,000', false],
                      ['Less 2% TDS (Sec 393(1), Income-tax Act 2025)', '- ₹1,000', false],
                      ["Net sent to Franchise Partner's bank (with TDS certificate)", '₹49,000', true],
                    ].map(([label, val, highlight]) => (
                      <div
                        key={String(label)}
                        className={`flex items-center justify-between px-4 py-2.5 ${
                          highlight ? 'bg-[#eef4ff] font-extrabold text-[#081530]' : ''
                        }`}
                      >
                        <span>{label}</span>
                        <span>{val}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="border border-slate-200 rounded-2xl overflow-hidden">
                  <div className="bg-[#081530] text-white px-4 py-2.5 font-extrabold text-[11px] uppercase tracking-wider">
                    B. ANNUAL MAINTENANCE CHARGE (AMC)
                  </div>
                  <div className="divide-y divide-slate-100">
                    {[
                      ['Base Annual Maintenance', '₹5,000', false],
                      ['+ 18% GST', '₹900', false],
                      ['Total paid each year by school', '₹5,900', true],
                    ].map(([label, val, highlight]) => (
                      <div
                        key={String(label)}
                        className={`flex items-center justify-between px-4 py-2.5 ${
                          highlight ? 'bg-[#eef4ff] font-extrabold text-[#081530]' : ''
                        }`}
                      >
                        <span>{label}</span>
                        <span>{val}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <p>
                  <strong>4.3 GST-Registered Partners:</strong> A partner with valid GST registration may invoice the Company for their commission with 18% GST so input tax credit can be matched.
                </p>
              </div>

              <div className="space-y-2">
                <div className="bg-[#081530] text-white px-4 py-2 rounded-lg text-[11px] font-extrabold uppercase tracking-wider">
                  SECTION 5: PAYOUT SCHEDULE &amp; MILESTONES
                </div>
                <p>Commission is paid by NEFT/RTGS within <strong>7 to 10 business days</strong> after these three steps:</p>
                <ol className="list-decimal pl-5 space-y-1">
                  <li>School profile and UDISE verification completed in MasterAdmin.</li>
                  <li>Minimum 250 student and alumni records uploaded by the school subadmin.</li>
                  <li>School Service Agreement (MOU-2) digitally signed by the Trustee or Principal.</li>
                </ol>
              </div>
            </div>
          )}

          {/* ─── STEP 3 OF 4 (Page 7) ─── */}
          {step === 3 && (
            <div className="space-y-6 text-xs leading-relaxed text-slate-700">
              <div className="space-y-3">
                <div className="bg-[#081530] text-white px-4 py-2 rounded-lg text-[11px] font-extrabold uppercase tracking-wider">
                  SECTION 6: SOFTWARE OWNERSHIP &amp; INTELLECTUAL PROPERTY
                </div>
                <p>
                  <strong>6.1 Company Owns Everything:</strong> SpaceAge Digital LLP is the only owner of all software code, algorithms, databases, designs, apps, documents and brand names (My Gurukul, SpaceAge Digital).
                </p>
                <p>
                  <strong>6.2 No Copying or Reselling:</strong> Only a limited marketing licence is granted. No copying, reverse-engineering, cloning, re-branding or reselling.
                </p>
                <p>
                  <strong>6.3 Official Marketing Material Only:</strong> Use only banners, brochures, presentations and links (my-gurukul.org) given by the Company.
                </p>
              </div>

              <div className="space-y-3">
                <div className="bg-[#081530] text-white px-4 py-2 rounded-lg text-[11px] font-extrabold uppercase tracking-wider">
                  SECTION 7: STUDENT DATA PRIVACY (DPDP ACT 2023)
                </div>
                <p>
                  <strong>7.1 No Access to Student Data:</strong> The Franchise Portal shows <strong>only school-level information:</strong> School Name, Trustee Name, Total Student Strength and MOU Signing Status. The partner has NO ACCESS to students&apos; personal records, names, addresses, phone numbers, marks or parents&apos; financial details.
                </p>
                <p>
                  <strong>7.2 No Data Harvesting:</strong> Downloading, photographing, exporting, collecting or selling school records is a serious offence under Sections 43, 66 and 72A of the IT Act, 2000 and the DPDP Act, 2023.
                </p>
                <div className="rounded-xl bg-[#fef2f2] border-l-4 border-[#ef4444] px-4 py-3 text-xs text-slate-800">
                  Any such attempt means immediate end of the franchise, loss of all pending payouts, and a criminal FIR with the Cyber Crime Police.
                </div>
              </div>

              <div className="space-y-4">
                <div className="bg-[#081530] text-white px-4 py-2 rounded-lg text-[11px] font-extrabold uppercase tracking-wider">
                  SECTION 8: DO&apos;S AND DON&apos;TS FOR FRANCHISE PARTNERS
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <h4 className="font-extrabold text-[#081530] uppercase text-[11px]">MANDATORY DO&apos;S</h4>
                    <ol className="list-decimal pl-4 space-y-1.5 font-medium">
                      <li>Onboard genuine schools (valid recognition, affiliation or Trust papers)</li>
                      <li>Promote digital payments only</li>
                      <li>Help with initial setup</li>
                      <li>Get MOU-2 signed before live activation</li>
                      <li>Protect your login</li>
                    </ol>
                  </div>
                  <div className="space-y-2">
                    <h4 className="font-extrabold text-[#4338ca] uppercase text-[11px]">STRICT DON&apos;TS</h4>
                    <ol className="list-decimal pl-4 space-y-1.5 font-medium">
                      <li>DO NOT accept cash, for any reason</li>
                      <li>DO NOT overcharge outside the official price list</li>
                      <li>DO NOT make false claims about affiliations or features</li>
                      <li>DO NOT collect the AMC (it belongs to the Company)</li>
                      <li>DO NOT compete with competing alumni or donation software</li>
                    </ol>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ─── STEP 4 OF 4 (Page 8) ─── */}
          {step === 4 && (
            <div className="space-y-6 text-xs leading-relaxed text-slate-700">
              <div className="space-y-3">
                <div className="bg-[#081530] text-white px-4 py-2 rounded-lg text-[11px] font-extrabold uppercase tracking-wider">
                  SECTION 9: TERM, RENEWAL &amp; TERMINATION
                </div>
                <p>
                  <strong>9.1 Term:</strong> Valid for <strong>Two (2) Years</strong> from the date of digital execution; renewable by both sides.
                </p>
                <p>
                  <strong>9.2 Ending with Notice:</strong> Either side can end this agreement with <strong>30 days&apos; written notice.</strong>
                </p>
                <p>
                  <strong>9.3 Ending Immediately for Cause:</strong> SpaceAge Digital LLP can end it at once if the partner takes cash, steals data, breaks confidentiality or harms the Company&apos;s reputation.
                </p>
                <p>
                  <strong>9.4 Schools Stay Protected:</strong> If a franchise ends, onboarded schools continue to run directly under SpaceAge Digital LLP.
                </p>
              </div>

              <div className="space-y-2">
                <div className="bg-[#081530] text-white px-4 py-2 rounded-lg text-[11px] font-extrabold uppercase tracking-wider">
                  SECTION 10: DISPUTE RESOLUTION &amp; JURISDICTION
                </div>
                <p><strong>10.1:</strong> Disagreements are first solved by friendly discussion between the Company Directors and the Franchise Partner.</p>
                <p><strong>10.2:</strong> If unsolved, they go to a Sole Arbitrator under the Arbitration and Conciliation Act, 1996.</p>
                <p><strong>10.3:</strong> Laws of India apply. Courts at Corporate Headquarters City, India have exclusive jurisdiction.</p>
              </div>

              <div className="space-y-3">
                <div className="bg-[#081530] text-white px-4 py-2 rounded-lg text-[11px] font-extrabold uppercase tracking-wider">
                  DIGITAL EXECUTION AUDIT BOX (MOU-1)
                </div>
                <p className="italic text-slate-500">Filled in automatically when you sign inside franchise.my-gurukul.org.</p>

                <div className="border border-slate-200 rounded-2xl overflow-hidden text-xs">
                  <div className="hidden sm:grid sm:grid-cols-3 bg-slate-100 px-4 py-2.5 font-extrabold text-[#081530] text-[10px] uppercase tracking-wider">
                    <div>Agreement Detail</div>
                    <div>First Party (Company)</div>
                    <div>Second Party (Franchise Partner)</div>
                  </div>
                  <div className="divide-y divide-slate-100">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-1 sm:gap-2 px-4 py-3">
                      <div className="font-bold text-[#081530]">Legal Entity</div>
                      <div className="text-slate-600"><span className="sm:hidden font-semibold text-slate-400">Company: </span>SpaceAge Digital LLP</div>
                      <div className="font-semibold text-[#081530]"><span className="sm:hidden font-semibold text-slate-400">Partner: </span>{partner?.name}</div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-1 sm:gap-2 px-4 py-3">
                      <div className="font-bold text-[#081530]">Authorized Signatory</div>
                      <div className="text-slate-600"><span className="sm:hidden font-semibold text-slate-400">Company: </span>Designated Partner / Director</div>
                      <div className="font-semibold text-[#081530]"><span className="sm:hidden font-semibold text-slate-400">Partner: </span>{partner?.mou1SignerName || signerName || '—'}</div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-1 sm:gap-2 px-4 py-3">
                      <div className="font-bold text-[#081530]">Commercial Terms</div>
                      <div className="text-slate-600">Standard Setup Remittance Model</div>
                      <div className="font-semibold text-emerald-700">Approved &amp; Agreed</div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-1 sm:gap-2 px-4 py-3">
                      <div className="font-bold text-[#081530]">PAN / Identity</div>
                      <div className="text-slate-600">Corporate LLP PAN</div>
                      <div className="font-semibold font-mono">{partner?.panNumber || 'Verified'}</div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-1 sm:gap-2 px-4 py-3">
                      <div className="font-bold text-[#081530]">Date &amp; Time (IST)</div>
                      <div className="text-slate-600 break-words">{partner?.mou1SignedAt ? new Date(partner.mou1SignedAt).toLocaleString('en-IN') : '[Auto Timestamp]'}</div>
                      <div className="text-slate-600 break-words">{partner?.mou1SignedAt ? new Date(partner.mou1SignedAt).toLocaleString('en-IN') : '[Auto Timestamp]'}</div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 px-4 py-3 items-start sm:items-center">
                      <div className="font-bold text-[#081530]">Digital Signature</div>
                      <div className="italic text-slate-500">[Cryptographically Sealed]</div>
                      <div>
                        {isAlreadySigned ? (
                          partner?.mou1SignatureData?.startsWith('data:image') ? (
                            <img src={partner.mou1SignatureData} alt="Signed" className="h-12 object-contain" />
                          ) : (
                            <span className="font-serif italic text-base text-[#081530] font-bold">
                              {partner?.mou1SignatureData}
                            </span>
                          )
                        ) : (
                          <span className="text-slate-400">Draw or type below</span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Interactive Digital Signature Capture (if not yet signed) */}
              {!isAlreadySigned && (
                <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5 space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block font-bold text-[#081530] mb-1">Authorized Signer Full Name *</label>
                      <input
                        type="text"
                        value={signerName}
                        onChange={(e) => setSignerName(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold outline-none focus:border-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-[#081530] mb-1">Designation</label>
                      <input
                        type="text"
                        value={signerRole}
                        onChange={(e) => setSignerRole(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold outline-none focus:border-blue-500"
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setSignMode('draw')}
                        className={`px-3 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                          signMode === 'draw' ? 'bg-[#081530] text-white' : 'bg-white border border-slate-200 text-slate-600'
                        }`}
                      >
                        Draw Signature
                      </button>
                      <button
                        type="button"
                        onClick={() => setSignMode('type')}
                        className={`px-3 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                          signMode === 'type' ? 'bg-[#081530] text-white' : 'bg-white border border-slate-200 text-slate-600'
                        }`}
                      >
                        Type Signature
                      </button>
                    </div>
                    {signMode === 'draw' && (
                      <button
                        type="button"
                        onClick={clearCanvas}
                        className="inline-flex items-center gap-1 text-xs font-bold text-slate-500 hover:text-rose-600 cursor-pointer"
                      >
                        <Eraser size={13} /> Clear
                      </button>
                    )}
                  </div>

                  {signMode === 'draw' ? (
                    <canvas
                      ref={canvasRef}
                      width={520}
                      height={120}
                      onMouseDown={startDraw}
                      onMouseMove={onDraw}
                      onMouseUp={endDraw}
                      onMouseLeave={endDraw}
                      onTouchStart={startDraw}
                      onTouchMove={onDraw}
                      onTouchEnd={endDraw}
                      className="w-full h-28 bg-white rounded-xl border-2 border-dashed border-slate-300 cursor-crosshair touch-none"
                    />
                  ) : (
                    <input
                      type="text"
                      value={typedSignature}
                      onChange={(e) => setTypedSignature(e.target.value)}
                      placeholder="Type your full signature"
                      className="w-full rounded-xl border border-slate-200 bg-white px-4 py-4 font-serif italic text-xl text-[#081530] outline-none"
                    />
                  )}

                  <label className="flex items-center gap-2.5 text-xs font-medium text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={agreed}
                      onChange={(e) => setAgreed(e.target.checked)}
                      className="rounded border-slate-300"
                    />
                    <span>I agree to all terms of this MOU. An OTP will be sent to my registered mobile to confirm.</span>
                  </label>

                  {error && (
                    <div className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2 text-xs font-semibold text-rose-700">
                      {error}
                    </div>
                  )}

                  {showOtpBox && (
                    <form onSubmit={handleConfirmSign} className="bg-white rounded-xl border border-blue-200 p-4 space-y-3">
                      <div className="flex items-center gap-2 text-xs font-bold text-[#081530]">
                        <ShieldCheck size={16} className="text-blue-600" />
                        <span>Enter 6-Digit OTP sent to {partner?.phone}</span>
                      </div>
                      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                        <input
                          type="text"
                          required
                          maxLength={6}
                          value={otpCode}
                          onChange={(e) => setOtpCode(e.target.value)}
                          placeholder="Enter 6-digit OTP (e.g. 123456)"
                          className="flex-1 rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-mono font-bold tracking-widest outline-none focus:border-blue-500"
                        />
                        <button
                          type="submit"
                          disabled={submitting}
                          className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
                        >
                          {submitting && <Loader2 size={14} className="animate-spin" />}
                          <span>Confirm &amp; Execute MOU</span>
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Footer Pagination Controls */}
          <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs">
            <span className="text-slate-400 font-medium">
              SpaceAge Digital LLP | My Gurukul | MOU-1 Franchise Partner Agreement
            </span>
            <span className="text-slate-400 font-semibold">Page {step} of 4</span>
          </div>
        </div>

        {/* Bottom Action Buttons */}
        <div className="mt-5 flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => (step > 1 ? setStep(step - 1) : router.push('/dashboard'))}
            className="w-full sm:w-auto px-6 py-3 sm:py-2.5 rounded-xl bg-white border border-slate-200 text-xs font-bold text-[#081530] hover:bg-slate-50 cursor-pointer text-center"
          >
            Back
          </button>

          {step < 4 ? (
            <button
              type="button"
              onClick={() => setStep(step + 1)}
              className="w-full sm:w-auto px-6 py-3 sm:py-2.5 rounded-xl bg-[#73a4f7] hover:bg-[#5b8def] text-[#081530] text-xs font-extrabold cursor-pointer shadow-sm text-center"
            >
              I have read this page · Continue
            </button>
          ) : !isAlreadySigned && !showOtpBox ? (
            <button
              type="button"
              onClick={handleRequestOtp}
              className="w-full sm:w-auto px-6 py-3 sm:py-2.5 rounded-xl bg-[#73a4f7] hover:bg-[#5b8def] text-[#081530] text-xs font-extrabold cursor-pointer shadow-sm text-center"
            >
              Sign with OTP
            </button>
          ) : isAlreadySigned ? (
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
              <button
                type="button"
                onClick={() => downloadMou1Pdf(partner)}
                className="w-full sm:w-auto px-5 py-3 sm:py-2.5 rounded-xl bg-[#73a4f7] hover:bg-[#5b8def] text-[#081530] text-xs font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Download size={14} />
                <span>Download Signed MOU-1 PDF</span>
              </button>
              <Link
                href="/dashboard"
                className="w-full sm:w-auto px-6 py-3 sm:py-2.5 rounded-xl bg-[#081530] text-white text-xs font-extrabold text-center"
              >
                Back to Dashboard
              </Link>
            </div>
          ) : null}
        </div>
      </main>
    </div>
  );
}

