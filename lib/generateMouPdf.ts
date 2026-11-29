import { jsPDF } from 'jspdf';

export function downloadMou1Pdf(partner: any) {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const margin = 44;
  const maxWidth = 507;
  let y = 50;

  const addPageIfNeeded = (needed = 40) => {
    if (y + needed > 780) {
      doc.addPage();
      y = 50;
    }
  };

  const addHeading = (text: string) => {
    addPageIfNeeded(35);
    doc.setFillColor(8, 21, 48);
    doc.rect(margin, y, maxWidth, 22, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.text(text, margin + 8, y + 14);
    doc.setTextColor(15, 23, 42);
    y += 32;
  };

  const addPara = (text: string, bold = false) => {
    doc.setFont('helvetica', bold ? 'bold' : 'normal');
    doc.setFontSize(9.5);
    const lines = doc.splitTextToSize(text, maxWidth);
    addPageIfNeeded(lines.length * 14 + 8);
    doc.text(lines, margin, y);
    y += lines.length * 13 + 6;
  };

  // Header
  doc.setFillColor(8, 21, 48);
  doc.rect(margin, y, maxWidth, 64, 'F');
  doc.setTextColor(147, 197, 253);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.text('PART 1 | MOU-1 | SPACEAGE DIGITAL LLP', margin + 14, y + 20);
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(16);
  doc.text('Franchise Partner Agreement', margin + 14, y + 40);
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text(`Agreement No: ${partner.mou1AgreementNumber || 'MOU-FRAN'}   |   Platform: MY GURUKUL (my-gurukul.org)`, margin + 14, y + 54);
  doc.setTextColor(15, 23, 42);
  y += 82;

  addHeading('PARTIES');
  addPara(`First Party: SPACEAGE DIGITAL LLP (Operating My Gurukul, my-gurukul.org).`);
  addPara(
    `Second Party: ${partner.name} (${partner.franchiseCode}), Address: ${[partner.address, partner.city, partner.state, partner.pincode].filter(Boolean).join(', ') || 'India'}, Phone: ${partner.phone}, Email: ${partner.email}, PAN: ${partner.panNumber || 'Verified'}.`
  );

  addHeading('SECTION 1 & 2: APPOINTMENT & OFFICIAL COMMERCIAL PRICING');
  addPara('1.1 SpaceAge Digital LLP appoints the Second Party as an Authorized Franchise Partner for institutional onboarding.');
  addPara('2.1 Standard Institutional Tariff: Setup Fee up to Rs. 50,000 + 18% GST per campus. Annual Maintenance Charge (AMC): Rs. 5,000 + 18% GST per campus per year.');
  addPara('2.2 Revenue Share: 100% of the Base Setup Fee belongs to the Franchise Partner. Platform Setup Share is Rs. 0. Annual Maintenance Charge (Rs. 5,000 + 18% GST) belongs 100% to SpaceAge Digital LLP.');

  addHeading('SECTION 3 & 4: 100% DIGITAL PAYMENTS, ZERO-CASH & GST / 2% TDS');
  addPara('3.1 Company Account First: All school payments must enter SpaceAge Digital LLP official bank account via UPI, Net Banking (NEFT/RTGS/IMPS), or Payment Gateway.');
  addPara('3.2 Strict Zero-Cash Rule: The Franchise Partner must NEVER accept or collect cash from any school, trustee, or principal.');
  addPara('4.1 GST (SAC 998315): 18% GST (Rs. 9,000 on Rs. 50,000 = Rs. 59,000 gross paid digitally by school).');
  addPara('4.2 TDS Deduction: Less 2% TDS under Sec 393(1), Income-tax Act 2025 (- Rs. 1,000). Net sent to Franchise Partner bank: Rs. 49,000 (with TDS certificate).');
  addPara('5.1 Payout Timeline: Disbursed within 7 to 10 business days after profile verification, 250+ data upload, and digital signing of MOU-2.');

  addHeading('SECTION 6, 7 & 8: IP OWNERSHIP, DPDP PRIVACY & DOs / DON\'Ts');
  addPara('6.1 SpaceAge Digital LLP owns 100% of source code, databases, designs, and brand names (My Gurukul, SpaceAge Digital). No copying or white-labeling.');
  addPara('7.1 Student Data Privacy (DPDP Act 2023): Franchise Partner sees ONLY school-level status and has ZERO access to student personal records, contacts, or marks.');
  addPara('8.1 Do\'s: Verify genuine schools, promote digital payments only, assist initial setup, ensure MOU-2 signing, protect login.');
  addPara('8.2 Don\'ts: Do not accept cash, overcharge, make false claims, collect AMC, or compete during term + 12 months.');

  addHeading('DIGITAL EXECUTION AUDIT CERTIFICATE');
  addPara(`Status: ${partner.mou1Status === 'SIGNED' ? 'DIGITALLY EXECUTED (IT ACT 2000 SEC 10A)' : 'DRAFT / PENDING SIGNATURE'}`);
  addPara(`Authorized Signer: ${partner.mou1SignerName || '—'} (${partner.mou1SignerRole || 'Franchise Partner'})`);
  addPara(`Signed Timestamp (IST): ${partner.mou1SignedAt ? new Date(partner.mou1SignedAt).toLocaleString('en-IN') : '—'}`);
  addPara(`Signer IP Address: ${partner.mou1IpAddress || '—'}`);
  addPara(`SHA-256 Document Hash: ${partner.mou1Hash || '—'}`);

  if (partner.mou1SignatureData?.startsWith('data:image')) {
    addPageIfNeeded(80);
    doc.text('Digital Signature:', margin, y);
    doc.addImage(partner.mou1SignatureData, 'PNG', margin + 95, y - 10, 140, 45);
    y += 50;
  } else if (partner.mou1SignatureData) {
    addPara(`Electronic Signature: ${partner.mou1SignatureData}`, true);
  }

  doc.save(`${partner.franchiseCode || 'MGF'}_MOU1_Franchise_Agreement.pdf`);
}

export function downloadMou2Pdf(institution: any, schools: any[]) {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const margin = 44;
  const maxWidth = 507;
  let y = 50;

  const addPageIfNeeded = (needed = 40) => {
    if (y + needed > 780) {
      doc.addPage();
      y = 50;
    }
  };

  const addPara = (text: string, bold = false) => {
    doc.setFont('helvetica', bold ? 'bold' : 'normal');
    doc.setFontSize(9.5);
    const lines = doc.splitTextToSize(text, maxWidth);
    addPageIfNeeded(lines.length * 14 + 8);
    doc.text(lines, margin, y);
    y += lines.length * 13 + 6;
  };

  doc.setFillColor(8, 21, 48);
  doc.rect(margin, y, maxWidth, 62, 'F');
  doc.setTextColor(147, 197, 253);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.text('PART 2 | MOU-2 | SPACEAGE DIGITAL LLP', margin + 14, y + 20);
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(15);
  doc.text('School & Trust Service Agreement Summary', margin + 14, y + 40);
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text(`Institution: ${institution.name} (${institution.city})   |   Trustee: ${institution.trusteeName}`, margin + 14, y + 54);
  doc.setTextColor(15, 23, 42);
  y += 80;

  addPara('1. Services Provided: My Gurukul Alumni Network, Batchmate WhatsApp Referrals, Student Sponsorship & Donation Hub, and School Admin Controls.', true);
  addPara('2. Data Ownership (DPDP Act 2023): The School / Trust retains 100% ownership of student & alumni data. SpaceAge Digital LLP never sells or monetizes student records.');
  addPara('3. Charges & 18% GST (SAC 998315): Setup Fee Rs. 50,000 + 18% GST (Rs. 59,000) and Annual Maintenance (AMC) Rs. 5,000 + 18% GST (Rs. 5,900/year) paid 100% digitally to SpaceAge Digital LLP.');
  y += 8;

  addPara('CONNECTED SCHOOLS MOU-2 EXECUTION STATUS:', true);
  schools.forEach((s, idx) => {
    addPageIfNeeded(65);
    doc.setDrawColor(226, 232, 240);
    doc.setFillColor(248, 250, 252);
    doc.rect(margin, y, maxWidth, 54, 'FD');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.text(`${idx + 1}. ${s.schoolName} (${s.studentStrength} students) — ${s.mou2AgreementNumber || 'MOU-SCH'}`, margin + 10, y + 17);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    const statusLine = s.mou2Status === 'SIGNED'
      ? `SIGNED by ${s.mou2SignerName || 'Trustee'} (${s.mou2SignerRole || 'Authority'}) on ${s.mou2SignedAt ? new Date(s.mou2SignedAt).toLocaleString('en-IN') : ''} | IP: ${s.mou2IpAddress || '—'}`
      : 'STATUS: PENDING DIGITAL SIGNATURE';
    doc.text(statusLine, margin + 10, y + 33);
    doc.text(`Milestones: Profile Verified (${s.profileVerified ? 'Done' : 'Pending'}) | Data 250+ (${s.dataUploaded ? 'Done' : 'Pending'}) | Payout: ${s.payoutStatus}`, margin + 10, y + 46);
    y += 64;
  });

  doc.save(`${institution.name.replace(/\s+/g, '_')}_MOU2_Copies.pdf`);
}

