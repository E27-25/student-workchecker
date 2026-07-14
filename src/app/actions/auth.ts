'use server';

import { db } from '@/lib/db';
import bcrypt from 'bcryptjs';
import { createSession, destroySession } from '@/lib/session';
import { redirect } from 'next/navigation';

export async function login(prevState: any, formData: FormData) {
  const studentId = formData.get('studentId') as string;
  const password = formData.get('password') as string;

  if (!studentId || !password) {
    return { error: 'Please enter all fields.' };
  }

  const user = await db.user.findUnique({
    where: { studentId },
  });

  if (!user) {
    return { error: 'Invalid credentials.' };
  }

  const isValid = await bcrypt.compare(password, user.passwordHash);

  if (!isValid) {
    return { error: 'Invalid credentials.' };
  }

  if (user.role !== 'ADMIN') {
    return { error: 'Students do not need to log in.' };
  }

  await createSession(user.id, user.role, user.studentId);
  
  redirect('/admin');
}

export async function logout() {
  await destroySession();
  redirect('/');
}
