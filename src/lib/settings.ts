import { prisma } from "@/lib/db";

export async function getSetting(key: string, fallback = "") {
  const row = await prisma.setting.findUnique({ where: { key } });
  return row?.value ?? fallback;
}

export async function remindEnabled() {
  return (await getSetting("remindEnabled", "true")) === "true";
}

export async function publicBrand() {
  const [companyName, supportEmail] = await Promise.all([
    getSetting("companyName", "Scan Year"),
    getSetting("supportEmail", "hello@scanyear.test"),
  ]);
  return { companyName, supportEmail };
}
