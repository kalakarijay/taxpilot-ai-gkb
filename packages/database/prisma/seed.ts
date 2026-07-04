/**
 * TaxPilot AI — database seed
 * Creates a demo firm ("Meridian Tax Associates") with users across all roles,
 * clients, GST notices, AI analyses, deadlines, a knowledge base and billing.
 *
 * Run: npm run db:seed
 * Demo login: admin@meridian.tax / Password123!
 */
import { PrismaClient, Role, UserStatus, NoticeType, NoticeStatus, Priority, RiskLevel, AiAnalysisType, AiProvider, OcrEngine, KbSourceType, CourtLevel, DeadlineType, DeadlineStatus, SubscriptionStatus, BillingProvider } from '@prisma/client';
import { createHash, randomBytes } from 'node:crypto';
import { scryptSync } from 'node:crypto';
import { GST_KB_ENTRIES } from '../../shared/src/gst-kb';

const prisma = new PrismaClient();

// Local password hashing mirror of the API's argon-less fallback for the seed.
// The API uses argon2; for the seed we store a scrypt hash the API also accepts.
function hashPassword(pw: string): string {
  const salt = randomBytes(16).toString('hex');
  const hash = scryptSync(pw, salt, 64).toString('hex');
  return `scrypt$${salt}$${hash}`;
}

async function main() {
  console.log('🌱  Seeding TaxPilot AI...');

  // ----- Clean (idempotent dev seed) -----
  await prisma.$transaction([
    prisma.aiAnalysis.deleteMany(),
    prisma.reminder.deleteMany(),
    prisma.deadline.deleteMany(),
    prisma.commentMention.deleteMany(),
    prisma.comment.deleteMany(),
    prisma.document.deleteMany(),
    prisma.folder.deleteMany(),
    prisma.tagOnNotice.deleteMany(),
    prisma.tagOnClient.deleteMany(),
    prisma.notice.deleteMany(),
    prisma.clientContact.deleteMany(),
    prisma.client.deleteMany(),
    prisma.tag.deleteMany(),
    prisma.notification.deleteMany(),
    prisma.auditLog.deleteMany(),
    prisma.creditTxn.deleteMany(),
    prisma.invoice.deleteMany(),
    prisma.subscription.deleteMany(),
    prisma.refreshToken.deleteMany(),
    prisma.otpCode.deleteMany(),
    prisma.user.deleteMany(),
    prisma.featureFlagOverride.deleteMany(),
    prisma.organization.deleteMany(),
  ]);
  await prisma.kbEntry.deleteMany();
  await prisma.plan.deleteMany();
  await prisma.featureFlag.deleteMany();

  // ----- Plans -----
  const [starter, pro, firm] = await Promise.all([
    prisma.plan.create({ data: { code: 'starter', name: 'Starter', priceCentsInr: 149900, aiCreditsMonth: 100, seats: 2, features: { knowledgeBase: true, whatsapp: false, exports: ['pdf'], bulkUpload: false } } }),
    prisma.plan.create({ data: { code: 'pro', name: 'Professional', priceCentsInr: 399900, aiCreditsMonth: 500, seats: 8, features: { knowledgeBase: true, whatsapp: true, exports: ['pdf', 'docx', 'xlsx'], bulkUpload: true } } }),
    prisma.plan.create({ data: { code: 'firm', name: 'Firm', priceCentsInr: 999900, aiCreditsMonth: 2500, seats: 30, features: { knowledgeBase: true, whatsapp: true, exports: ['pdf', 'docx', 'xlsx'], bulkUpload: true, sso: true, auditExport: true } } }),
  ]);

  // ----- Feature flags -----
  await prisma.featureFlag.createMany({
    data: [
      { key: 'ai.bulk_analysis', description: 'Analyze many notices at once', enabled: true },
      { key: 'kb.semantic_search', description: 'Vector search over knowledge base', enabled: false },
      { key: 'exports.docx', description: 'Word export of drafted replies', enabled: true },
      { key: 'notifications.whatsapp', description: 'WhatsApp reminders', enabled: false },
    ],
  });

  // ----- Organization -----
  const org = await prisma.organization.create({
    data: {
      name: 'Meridian Tax Associates',
      slug: 'meridian',
      gstin: '27AABCM1234C1Z5',
      addressLine1: '4th Floor, Prism Tower',
      city: 'Pune', state: 'Maharashtra', pincode: '411001',
    },
  });

  // ----- Subscription + invoice + credits -----
  await prisma.subscription.create({
    data: { orgId: org.id, planId: pro.id, status: SubscriptionStatus.ACTIVE, provider: BillingProvider.STUB, currentPeriodEnd: new Date(Date.now() + 20 * 864e5) },
  });
  await prisma.invoice.create({
    data: { orgId: org.id, number: 'INV-2026-0001', status: 'PAID', amountCents: 399900, currency: 'INR', paidAt: new Date(Date.now() - 10 * 864e5) },
  });
  await prisma.creditTxn.create({
    data: { orgId: org.id, type: 'GRANT', amount: 500, balance: 500, reason: 'Professional plan monthly grant', refType: 'plan' },
  });

  // ----- Users (all roles) -----
  const pw = hashPassword('Password123!');
  const [admin, partner, manager, staff] = await Promise.all([
    prisma.user.create({ data: { orgId: org.id, email: 'admin@meridian.tax', name: 'Aarav Mehta', role: Role.ADMIN, status: UserStatus.ACTIVE, passwordHash: pw, emailVerified: true } }),
    prisma.user.create({ data: { orgId: org.id, email: 'partner@meridian.tax', name: 'Priya Nair', role: Role.PARTNER, status: UserStatus.ACTIVE, passwordHash: pw, emailVerified: true } }),
    prisma.user.create({ data: { orgId: org.id, email: 'manager@meridian.tax', name: 'Rohit Sharma', role: Role.MANAGER, status: UserStatus.ACTIVE, passwordHash: pw, emailVerified: true } }),
    prisma.user.create({ data: { orgId: org.id, email: 'staff@meridian.tax', name: 'Sneha Iyer', role: Role.STAFF, status: UserStatus.ACTIVE, passwordHash: pw, emailVerified: true } }),
  ]);

  // ----- Tags -----
  const [tagUrgent, tagAppeal, tagRefund] = await Promise.all([
    prisma.tag.create({ data: { orgId: org.id, name: 'Urgent', color: '#ef4444' } }),
    prisma.tag.create({ data: { orgId: org.id, name: 'Appeal', color: '#f59e0b' } }),
    prisma.tag.create({ data: { orgId: org.id, name: 'Refund', color: '#10b981' } }),
  ]);

  // ----- Clients -----
  const clientsData = [
    { businessName: 'Nimbus Retail Pvt Ltd', gstin: '27AAACN4321F1Z9', pan: 'AAACN4321F', city: 'Pune', state: 'Maharashtra', managerId: manager.id },
    { businessName: 'Zephyr Logistics LLP', gstin: '29AAECZ8765K1Z2', pan: 'AAECZ8765K', city: 'Bengaluru', state: 'Karnataka', managerId: manager.id },
    { businessName: 'Aurora Textiles', gstin: '24AAFCA1122M1Z7', pan: 'AAFCA1122M', city: 'Surat', state: 'Gujarat', managerId: partner.id },
    { businessName: 'Kettle & Co Foods', gstin: '33AAGCK5566P1Z1', pan: 'AAGCK5566P', city: 'Chennai', state: 'Tamil Nadu', managerId: manager.id },
    { businessName: 'Vertex Software Services', gstin: '36AAHCV7788Q1Z4', pan: 'AAHCV7788Q', city: 'Hyderabad', state: 'Telangana', managerId: partner.id },
  ];
  const clients = [];
  for (const c of clientsData) {
    const client = await prisma.client.create({
      data: {
        orgId: org.id, ...c,
        email: `accounts@${c.businessName.toLowerCase().replace(/[^a-z]/g, '').slice(0, 10)}.in`,
        phone: '+91 98' + Math.floor(10000000 + Math.random() * 89999999),
        contacts: { create: [{ name: 'Finance Head', role: 'CFO', email: 'cfo@example.in', isPrimary: true }] },
      },
    });
    clients.push(client);
  }

  // ----- Notices -----
  const now = Date.now();
  const noticeSeed = [
    { type: NoticeType.ASMT_10, status: NoticeStatus.UNDER_REVIEW, priority: Priority.HIGH, risk: RiskLevel.HIGH, num: 'ZA2709240001234', period: 'Apr 2023 - Mar 2024', demand: 842000, due: 12 },
    { type: NoticeType.DRC_01, status: NoticeStatus.DRAFTING, priority: Priority.URGENT, risk: RiskLevel.CRITICAL, num: 'ZD2909240005678', period: 'Jul 2023 - Sep 2023', demand: 2156000, due: 5 },
    { type: NoticeType.GSTR_3A, status: NoticeStatus.PARSED, priority: Priority.MEDIUM, risk: RiskLevel.LOW, num: 'ZG2409240009012', period: 'Feb 2024', demand: 0, due: 20 },
    { type: NoticeType.REG_17, status: NoticeStatus.AWAITING_CLIENT, priority: Priority.HIGH, risk: RiskLevel.HIGH, num: 'ZR3309240003456', period: '-', demand: 0, due: 3 },
    { type: NoticeType.RFD_08, status: NoticeStatus.RESOLVED, priority: Priority.LOW, risk: RiskLevel.MEDIUM, num: 'ZF3609240007890', period: 'Oct 2023 - Dec 2023', demand: 315000, due: -4 },
    { type: NoticeType.ADT_01, status: NoticeStatus.UPLOADED, priority: Priority.MEDIUM, risk: null, num: null, period: 'FY 2022-23', demand: 0, due: 30 },
  ];
  const notices = [];
  for (let i = 0; i < noticeSeed.length; i++) {
    const n = noticeSeed[i];
    const client = clients[i % clients.length];
    const notice = await prisma.notice.create({
      data: {
        orgId: org.id, clientId: client.id, createdById: admin.id, assigneeId: [staff.id, manager.id][i % 2],
        noticeNumber: n.num, noticeType: n.type, taxPeriod: n.period, gstin: client.gstin,
        officerName: 'Supt. of CGST, Range ' + (i + 1), jurisdiction: client.state,
        demandAmount: n.demand || null, riskLevel: n.risk ?? undefined,
        issuedDate: new Date(now - (15 + i) * 864e5),
        dueDate: new Date(now + n.due * 864e5),
        status: n.status, priority: n.priority,
        ocrEngine: OcrEngine.STUB, ocrConfidence: 0.94,
        summary: n.status !== NoticeStatus.UPLOADED ? 'AI-generated summary available in the analysis tab.' : null,
      },
    });
    notices.push(notice);
  }

  // Tag a couple of notices
  await prisma.tagOnNotice.create({ data: { noticeId: notices[1].id, tagId: tagUrgent.id } });
  await prisma.tagOnNotice.create({ data: { noticeId: notices[4].id, tagId: tagRefund.id } });

  // ----- AI analyses on the first notice -----
  await prisma.aiAnalysis.createMany({
    data: [
      { orgId: org.id, noticeId: notices[0].id, type: AiAnalysisType.SUMMARY, provider: AiProvider.STUB, model: 'stub-1', prompt: 'Summarize notice', resultText: 'Scrutiny notice under Section 61 flagging ITC mismatch between GSTR-3B and GSTR-2B for FY 2023-24. Proposed liability ₹8.42L.', result: { headline: 'ITC mismatch scrutiny (Sec 61)', amount: 842000 }, promptTokens: 620, outputTokens: 180, costCents: 3 },
      { orgId: org.id, noticeId: notices[0].id, type: AiAnalysisType.RISK, provider: AiProvider.STUB, model: 'stub-1', prompt: 'Assess risk', resultText: 'HIGH — mismatch is genuine for 2 of 4 quarters; partial reversal likely required.', result: { level: 'HIGH', score: 72, drivers: ['ITC mismatch', 'Short reply window'] }, promptTokens: 540, outputTokens: 150, costCents: 2 },
    ],
  });

  // ----- Deadlines -----
  for (let i = 0; i < notices.length; i++) {
    if (notices[i].dueDate) {
      const d = await prisma.deadline.create({
        data: {
          orgId: org.id, noticeId: notices[i].id, clientId: notices[i].clientId,
          title: `Reply to ${noticeSeed[i].type} — ${clients[i % clients.length].businessName}`,
          type: DeadlineType.NOTICE_REPLY,
          status: noticeSeed[i].due < 0 ? DeadlineStatus.DONE : DeadlineStatus.OPEN,
          dueAt: notices[i].dueDate!,
        },
      });
      await prisma.reminder.create({ data: { deadlineId: d.id, channel: 'EMAIL', offsetMins: 1440 } });
    }
  }

  // ----- Knowledge base (full curated GST library from @taxpilot/shared) -----
  await prisma.kbEntry.createMany({
    data: GST_KB_ENTRIES.map((e) => ({
      sourceType: e.sourceType as KbSourceType,
      title: e.title,
      citation: e.citation,
      courtLevel: (e.courtLevel as CourtLevel | undefined) ?? null,
      section: e.section,
      jurisdiction: e.jurisdiction,
      dateOfIssue: e.dateOfIssue ? new Date(e.dateOfIssue) : null,
      summary: e.summary,
      body: e.body,
      sourceUrl: e.sourceUrl,
      tags: e.tags,
    })),
  });

  // ----- Notifications + audit -----
  await prisma.notification.createMany({
    data: [
      { orgId: org.id, userId: staff.id, type: 'NOTICE_ASSIGNED', title: 'New notice assigned', body: 'DRC-01 for Zephyr Logistics', link: '/app/notices' },
      { orgId: org.id, userId: admin.id, type: 'DEADLINE_DUE', title: '3 deadlines due this week', link: '/app/deadlines' },
    ],
  });
  await prisma.auditLog.create({ data: { orgId: org.id, actorId: admin.id, action: 'seed.run', metadata: { notices: notices.length } } });

  console.log(`✅  Seed complete: org=${org.slug}, users=4, clients=${clients.length}, notices=${notices.length}`);
  console.log('   Login → admin@meridian.tax / Password123!');
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(async () => { await prisma.$disconnect(); });
