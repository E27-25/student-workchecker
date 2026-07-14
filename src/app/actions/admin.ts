'use server';

import { db } from '@/lib/db';
import { getSession } from '@/lib/session';
import { revalidatePath } from 'next/cache';

export async function createLab(formData: FormData) {
  const session = await getSession();
  if (session?.role !== 'ADMIN') throw new Error('Unauthorized');

  const name = formData.get('name') as string;
  if (!name) return { error: 'Lab name is required' };

  try {
    const lab = await db.lab.create({ data: { name } });
    
    // Automatically assign PENDING grade to all students for this lab
    const students = await db.user.findMany({ where: { role: 'STUDENT' } });
    const grades = students.map(s => ({
      userId: s.id,
      labId: lab.id,
      status: 'PENDING'
    }));

    if (grades.length > 0) {
      await db.grade.createMany({ data: grades });
    }

    revalidatePath('/admin');
    return { success: true };
  } catch (error) {
    return { error: 'Failed to create lab' };
  }
}

export async function updateGrade(userId: string, labId: string, status: string) {
  const session = await getSession();
  if (session?.role !== 'ADMIN') throw new Error('Unauthorized');

  // Strict whitelist — prevent arbitrary status injection
  const VALID_STATUSES = ['PENDING', 'COMPLETED', 'LATE', 'MISSED'];
  if (!VALID_STATUSES.includes(status)) throw new Error('Invalid status');

  try {
    await db.grade.update({
      where: {
        userId_labId: {
          userId,
          labId
        }
      },
      data: { status }
    });
    revalidatePath('/admin');
    return { success: true };
  } catch (error) {
    return { error: 'Failed to update grade' };
  }
}

export async function renameLab(labId: string, newName: string) {
  const session = await getSession();
  if (session?.role !== 'ADMIN') throw new Error('Unauthorized');

  if (!newName.trim()) return { error: 'Lab name cannot be empty' };

  try {
    await db.lab.update({
      where: { id: labId },
      data: { name: newName.trim() }
    });
    revalidatePath('/admin');
    revalidatePath('/');
    return { success: true };
  } catch (error) {
    return { error: 'Failed to rename lab' };
  }
}

export async function deleteLab(labId: string) {
  const session = await getSession();
  if (session?.role !== 'ADMIN') throw new Error('Unauthorized');

  try {
    // Delete all grades for this lab first
    await db.grade.deleteMany({ where: { labId } });
    await db.lab.delete({ where: { id: labId } });
    revalidatePath('/admin');
    revalidatePath('/');
    return { success: true };
  } catch (error) {
    return { error: 'Failed to delete lab' };
  }
}
