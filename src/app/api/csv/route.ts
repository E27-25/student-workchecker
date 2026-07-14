import { db } from '@/lib/db';
import { getSession } from '@/lib/session';
import { NextResponse } from 'next/server';
import Papa from 'papaparse';

export async function GET() {
  const session = await getSession();
  
  if (!session || session.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const labs = await db.lab.findMany({ orderBy: { createdAt: 'asc' } });
  const students = await db.user.findMany({
    where: { role: 'STUDENT' },
    include: { grades: true },
    orderBy: { studentId: 'asc' }
  });

  const data = students.map(student => {
    const row: any = {
      'Student ID': student.studentId,
      'First Name': student.firstName || '',
      'Last Name': student.lastName || ''
    };

    for (const lab of labs) {
      const grade = student.grades.find(g => g.labId === lab.id);
      row[lab.name] = grade ? grade.status : 'N/A';
    }

    return row;
  });

  const csv = Papa.unparse(data);

  return new NextResponse(csv, {
    status: 200,
    headers: {
      'Content-Type': 'text/csv',
      'Content-Disposition': 'attachment; filename="student_grades_export.csv"',
    },
  });
}
