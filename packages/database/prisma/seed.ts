import {Role} from "@repo/shared"
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client";

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL!
});

const prisma = new PrismaClient({ adapter });

const roles = [
  {
    name: Role.CUSTOMER,
    description: 'Normal customer'
  },
  {
    name: Role.SELLER,
    description: 'Product seller'
  },
  {
    name: Role.ADMIN,
    description: 'System administrator'
  }
];

for (const role of roles) {
  await prisma.role.upsert({
    where: {
      name: role.name
    },
    update: {},
    create: role
  });
}