import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  // Hash passwords
  const adminPassword = await bcrypt.hash('AdminSecurePassword2026!', 10);
  const studentPassword = await bcrypt.hash('student123', 10);

  // Create Admin
  const admin = await prisma.user.upsert({
    where: { studentId: 'admin' },
    update: {},
    create: {
      studentId: 'admin',
      firstName: 'TA',
      lastName: 'Admin',
      passwordHash: adminPassword,
      role: 'ADMIN',
    },
  });

  console.log('Admin created:', admin.studentId);

  // Create Dummy Students
  const students = [
    { studentId: '65010001', firstName: 'John', lastName: 'Doe' },
    { studentId: '65010002', firstName: 'Jane', lastName: 'Smith' },
    { studentId: '65010003', firstName: 'Alice', lastName: 'Johnson' },
  ];

  for (const s of students) {
    const user = await prisma.user.upsert({
      where: { studentId: s.studentId },
      update: {},
      create: {
        studentId: s.studentId,
        firstName: s.firstName,
        lastName: s.lastName,
        passwordHash: studentPassword,
        role: 'STUDENT',
      },
    });
    console.log('Student created:', user.studentId);
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
