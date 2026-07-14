const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
async function run() {
  const users = await prisma.user.findMany();
  console.log(JSON.stringify(users, null, 2));
}
run().finally(() => process.exit(0));
