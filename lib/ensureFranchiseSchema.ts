import pool from '@/lib/db';

let isEnsured = false;

export async function ensureFranchiseSchema() {
  if (isEnsured) return;

  await pool.query(`
    CREATE TABLE IF NOT EXISTS "FranchisePartner" (
      "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      "franchiseCode" varchar(50) UNIQUE NOT NULL,
      "name" varchar(255) NOT NULL,
      "contactPerson" varchar(255),
      "phone" varchar(50) NOT NULL,
      "email" varchar(255) UNIQUE NOT NULL,
      "address" text,
      "city" varchar(100),
      "state" varchar(100),
      "pincode" varchar(20),
      "country" varchar(100) DEFAULT 'India',
      "panNumber" varchar(20),
      "gstNumber" varchar(30),
      "bankAccountDetails" jsonb DEFAULT '{}'::jsonb,
      "passwordHash" text NOT NULL,
      "mou1Status" varchar(50) DEFAULT 'PENDING',
      "mou1AgreementNumber" varchar(100),
      "mou1SignedAt" timestamp,
      "mou1SignerName" varchar(255),
      "mou1SignerRole" varchar(100),
      "mou1SignatureData" text,
      "mou1IpAddress" varchar(100),
      "mou1UserAgent" text,
      "mou1Hash" varchar(128),
      "status" varchar(50) DEFAULT 'ACTIVE',
      "createdAt" timestamp DEFAULT now(),
      "updatedAt" timestamp DEFAULT now()
    );
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS "FranchiseInstitution" (
      "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      "franchiseId" uuid NOT NULL REFERENCES "FranchisePartner"("id") ON DELETE CASCADE,
      "trustId" uuid,
      "name" varchar(255) NOT NULL,
      "city" varchar(100) NOT NULL,
      "state" varchar(100),
      "trusteeName" varchar(255) NOT NULL,
      "trusteePhone" varchar(50),
      "trusteeEmail" varchar(255),
      "status" varchar(50) DEFAULT 'PENDING',
      "createdAt" timestamp DEFAULT now(),
      "updatedAt" timestamp DEFAULT now()
    );
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS "FranchiseSchool" (
      "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      "franchiseId" uuid NOT NULL REFERENCES "FranchisePartner"("id") ON DELETE CASCADE,
      "institutionId" uuid NOT NULL REFERENCES "FranchiseInstitution"("id") ON DELETE CASCADE,
      "schoolId" uuid,
      "schoolName" varchar(255) NOT NULL,
      "udiseNo" varchar(100),
      "establishYear" integer,
      "studentStrength" integer DEFAULT 0,
      "setupFeeBase" integer DEFAULT 50000,
      "gstAmount" integer DEFAULT 9000,
      "tdsAmount" integer DEFAULT 1000,
      "netPayoutAmount" integer DEFAULT 49000,
      "profileVerified" boolean DEFAULT false,
      "dataUploaded" boolean DEFAULT false,
      "mou2Status" varchar(50) DEFAULT 'PENDING',
      "mou2Token" varchar(120) UNIQUE,
      "mou2AgreementNumber" varchar(100),
      "mou2SignedAt" timestamp,
      "mou2SignerName" varchar(255),
      "mou2SignerRole" varchar(100),
      "mou2SignatureData" text,
      "mou2IpAddress" varchar(100),
      "payoutStatus" varchar(50) DEFAULT 'AWAITING_DATA',
      "payoutReleasedAt" timestamp,
      "payoutReference" varchar(100),
      "createdAt" timestamp DEFAULT now(),
      "updatedAt" timestamp DEFAULT now()
    );
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS "MasterNotification" (
      "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      "type" varchar(50) NOT NULL,
      "title" varchar(255) NOT NULL,
      "message" text NOT NULL,
      "referenceId" uuid,
      "isRead" boolean DEFAULT false,
      "createdAt" timestamp DEFAULT now()
    );
  `);

  isEnsured = true;
}

