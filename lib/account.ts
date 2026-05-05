import { prisma } from "@/lib/prisma";

const JAMES_EMAIL = "james@pushups.local";
const JAMES_NAME = "james";

export async function ensureJamesUser() {
  return prisma.user.upsert({
    where: { email: JAMES_EMAIL },
    update: {
      name: JAMES_NAME
    },
    create: {
      email: JAMES_EMAIL,
      name: JAMES_NAME,
      appSettings: {
        create: {}
      }
    }
  });
}
