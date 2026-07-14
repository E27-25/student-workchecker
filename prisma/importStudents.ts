import * as xlsx from 'xlsx';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const filePath = '../Student_Applied ML_2569-1-06026211.xls';
  const workbook = xlsx.readFile(filePath);
  const sheetName = workbook.SheetNames[0];
  const sheet = workbook.Sheets[sheetName];
  
  const data = xlsx.utils.sheet_to_json(sheet) as any[];

  console.log(`Found ${data.length} students in Excel file.`);

  // Get all existing labs to assign pending grades to the new students
  const labs = await prisma.lab.findMany();
  
  // Dummy password for students (though they don't log in anymore, it's required by the schema)
  const passwordHash = await bcrypt.hash('student123', 10);

  for (const row of data) {
    const studentId = String(row['รหัส น.ศ.']).trim();
    if (!studentId || studentId === 'undefined') continue;

    const fullName = String(row['ชื่อ-นามสกุล']).trim();
    // Split by multiple spaces
    const parts = fullName.split(/\s+/);
    const firstName = parts[0];
    const lastName = parts.length > 1 ? parts.slice(1).join(' ') : '';

    const existingUser = await prisma.user.findUnique({ where: { studentId } });
    
    let userId;
    if (!existingUser) {
      const newUser = await prisma.user.create({
        data: {
          studentId,
          firstName,
          lastName,
          role: 'STUDENT',
          passwordHash,
        }
      });
      userId = newUser.id;
      console.log(`Created student: ${studentId}`);
    } else {
      userId = existingUser.id;
      console.log(`Student already exists: ${studentId}`);
    }

    // Assign pending grades for all existing labs
    for (const lab of labs) {
      const existingGrade = await prisma.grade.findUnique({
        where: {
          userId_labId: {
            userId: userId,
            labId: lab.id
          }
        }
      });

      if (!existingGrade) {
        await prisma.grade.create({
          data: {
            userId: userId,
            labId: lab.id,
            status: 'PENDING'
          }
        });
      }
    }
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
