import bcrypt from "bcryptjs";
import { addDays } from "../src/lib/dates";
import { prisma } from "../src/lib/db";
import { PERMISSIONS, STAFF_EXCLUDED, USER_PERMISSIONS } from "../src/lib/permissions";

function article(blocks: string[]) {
  return blocks.join("\n\n");
}

async function main() {
  await prisma.job.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.auditLog.deleteMany();
  await prisma.reminder.deleteMany();
  await prisma.scanVisit.deleteMany();
  await prisma.contactMessage.deleteMany();
  await prisma.rolePermission.deleteMany();
  await prisma.user.deleteMany();
  await prisma.permission.deleteMany();
  await prisma.role.deleteMany();
  await prisma.mediaAsset.deleteMany();
  await prisma.setting.deleteMany();
  await prisma.blogPost.deleteMany();
  await prisma.testimonial.deleteMany();
  await prisma.pricingPlan.deleteMany();

  const permissionRows = [];
  for (const item of PERMISSIONS) {
    permissionRows.push(await prisma.permission.create({ data: item }));
  }
  const byKey = new Map(permissionRows.map((row) => [row.key, row.id]));
  const excluded = new Set<string>(STAFF_EXCLUDED);
  const userKeys = new Set<string>(USER_PERMISSIONS);

  const adminRole = await prisma.role.create({
    data: {
      name: "ADMIN",
      description: "Full control of this Scan Year install, including roles, account deletion, and the remindEnabled flag.",
    },
  });
  const staffRole = await prisma.role.create({
    data: {
      name: "STAFF",
      description: "Desk access for clinic dates, content, and the SCAN_REMIND queue. Cannot edit roles or delete users.",
    },
  });
  const userRole = await prisma.role.create({
    data: {
      name: "USER",
      description: "Stores personal clinic dates and the questions to bring to that visit.",
    },
  });

  async function link(roleId: string, keys: string[]) {
    await prisma.rolePermission.createMany({
      data: keys.map((key) => ({ roleId, permissionId: byKey.get(key)! })),
    });
  }

  await link(
    adminRole.id,
    permissionRows.map((row) => row.key),
  );
  await link(
    staffRole.id,
    permissionRows.map((row) => row.key).filter((key) => !excluded.has(key)),
  );
  await link(userRole.id, permissionRows.map((row) => row.key).filter((key) => userKeys.has(key)));

  const [adminHash, staffHash, userHash] = await Promise.all([
    bcrypt.hash("Admin12345!", 10),
    bcrypt.hash("Staff12345!", 10),
    bcrypt.hash("User12345!", 10),
  ]);

  const admin = await prisma.user.create({
    data: {
      email: "admin@scanyear.test",
      name: "Install Admin",
      passwordHash: adminHash,
      roleId: adminRole.id,
      phone: "",
      address: "Scan Year install",
    },
  });
  await prisma.user.create({
    data: {
      email: "staff@scanyear.test",
      name: "Desk Staff",
      passwordHash: staffHash,
      roleId: staffRole.id,
      phone: "",
      address: "Workshop desk",
    },
  });
  const member = await prisma.user.create({
    data: {
      email: "user@scanyear.test",
      name: "Household Member",
      passwordHash: userHash,
      roleId: userRole.id,
      phone: "",
      address: "Sample household",
      notifyOnVisit: true,
    },
  });

  const scheduledOn = addDays(new Date(), 46);
  scheduledOn.setHours(9, 30, 0, 0);
  const remindAt = addDays(scheduledOn, -30);

  const visit = await prisma.scanVisit.create({
    data: {
      userId: member.id,
      clinicName: "North Quay Imaging",
      placeNote: "Ground floor imaging desk. The clinic already set this date.",
      scheduledOn,
      status: "scheduled",
      questionNote: "Ask which entrance to use, how early to arrive, and what to wear. Bring questions to that visit.",
      reminder: {
        create: {
          userId: member.id,
          remindOn: remindAt,
          status: "waiting",
          note: "Waiting until 30 days before the clinic date.",
        },
      },
    },
  });

  await prisma.job.create({
    data: {
      type: "SCAN_REMIND",
      payload: JSON.stringify({ visitId: visit.id }),
      status: "pending",
      runAt: remindAt,
      createdById: admin.id,
    },
  });

  await prisma.notification.create({
    data: {
      userId: member.id,
      title: "Your clinic date is on the year",
      body: "North Quay Imaging is stored. Bring questions to that visit. The 30-day SCAN_REMIND notice has not been sent yet.",
    },
  });

  await prisma.auditLog.create({
    data: {
      actorId: admin.id,
      action: "seed.install",
      entity: "ScanVisit",
      entityId: visit.id,
      detail: "Seeded Scan Year with one upcoming clinic date at North Quay Imaging.",
    },
  });

  const settings: Array<[string, string]> = [
    ["companyName", "Scan Year"],
    ["supportEmail", "hello@scanyear.test"],
    ["remindEnabled", "true"],
  ];
  for (const [key, value] of settings) {
    await prisma.setting.create({ data: { key, value } });
  }

  await prisma.blogPost.createMany({
    data: [
      {
        slug: "what-scan-year-stores",
        title: "What Scan Year stores",
        excerpt: "A clinic name, a place note, and the date the clinic already set. Nothing that reads a scan.",
        authorName: "Scan Year",
        published: true,
        content: article([
          "Scan Year is a date book. You type the clinic that already booked the bone-density appointment, the place note from the card, and the day and time.",
          "The row also holds a status: scheduled, attended, cancelled, or moved. A reminder row is created with it, always 30 days earlier.",
          "There is no place to type a scan reading. If the card in your hand and the date on the year disagree, update the year and follow the clinic.",
        ]),
      },
      {
        slug: "thirty-days-before",
        title: "Thirty days before the visit",
        excerpt: "The reminder date is the clinic date minus 30 days. SCAN_REMIND writes a notice only when that day arrives.",
        authorName: "Scan Year",
        published: true,
        content: article([
          "Count back 30 days from the stored clinic date. That is the reminder. The job type is SCAN_REMIND, and it waits until the reminder time.",
          "If remindEnabled is on and the person allows visit notices, the job writes an in-app notice. If the flag is off, the reminder is marked held and the clinic date stays where it is.",
          "The notice does not add a new appointment. It points at the one the clinic already set.",
        ]),
      },
      {
        slug: "question-card",
        title: "The question card",
        excerpt: "The visit page says to bring questions to that visit. Write logistics, then print the card.",
        authorName: "Scan Year",
        published: true,
        content: article([
          "Bring questions to that visit. The sentence is on the visit page so you see it before you leave the house.",
          "Useful lines are practical: which door, how early to arrive, what to wear, and who to call if the clinic moves the date.",
          "Leave clinical readings off the card. Scan Year will not turn your list into a result, and it will not tell you what a scan means.",
        ]),
      },
    ],
  });

  await prisma.testimonial.createMany({
    data: [
      {
        name: "Sample member",
        role: "Household",
        quote: "I keep the clinic card date in Scan Year so I see it a month ahead and remember the question list.",
        sortOrder: 1,
        published: true,
      },
      {
        name: "Sample organiser",
        role: "Family",
        quote: "We store one date per person. The page tells us to bring questions to that visit.",
        sortOrder: 2,
        published: true,
      },
      {
        name: "Sample desk",
        role: "Install staff",
        quote: "We do not use this for results. Households use it so the date the clinic already set does not get lost.",
        sortOrder: 3,
        published: true,
      },
    ],
  });

  await prisma.pricingPlan.createMany({
    data: [
      {
        name: "Single year",
        price: "$0",
        period: "year",
        description: "One person and the clinic dates they store on this install.",
        features: "One member account\n30-day reminders\nQuestion card\nOwn CSV",
        highlighted: false,
        sortOrder: 1,
      },
      {
        name: "Household slate",
        price: "$12",
        period: "year",
        description: "Several people on one install, with staff able to read the dates.",
        features: "Member accounts\nStaff can read dates\nQuestion cards\nOwn CSV",
        highlighted: true,
        sortOrder: 2,
      },
      {
        name: "Desk slate",
        price: "$36",
        period: "year",
        description: "Staff seats, the SCAN_REMIND queue, and a CSV of every year.",
        features: "Staff accounts\nSCAN_REMIND queue\nCSV for every year\nremindEnabled flag",
        highlighted: false,
        sortOrder: 3,
      },
    ],
  });

  await prisma.mediaAsset.createMany({
    data: [
      {
        name: "Question card sample",
        path: "/notes/question-card.txt",
        mime: "text/plain",
        note: "A plain-text list of visit questions. Not a scan file.",
      },
      {
        name: "Stone year mark",
        path: "/marks/stone-year.svg",
        mime: "image/svg+xml",
        note: "The stone and white mark used in the header.",
      },
    ],
  });

  await prisma.contactMessage.create({
    data: {
      name: "North Quay desk",
      email: "desk@northquay.example",
      subject: "When does the 30-day notice appear?",
      message:
        "A household stored the date we already booked. Please confirm the notice appears in the app 30 days before that date, and that the app does not ask us for a scan reading.",
    },
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
