'use server';

import { db } from '@/lib/db';
import { getSession } from '@/lib/session';
import { revalidatePath } from 'next/cache';
import { Prisma } from '@prisma/client';
import { SEAT_COUNT } from '@/lib/queueConfig';

function revalidateQueue() {
  revalidatePath('/queue');
  revalidatePath('/admin');
}

// Public: students join the queue from the seat map (no login, roster-validated)
export async function joinQueue(seat: number, studentId: string) {
  if (!Number.isInteger(seat) || seat < 1 || seat > SEAT_COUNT) {
    return { error: 'Invalid seat number' };
  }
  if (!studentId) return { error: 'Please select your name from the roster' };

  const user = await db.user.findUnique({ where: { studentId } });
  if (!user || user.role !== 'STUDENT') {
    return { error: 'Student not found in the roster' };
  }

  try {
    await db.queueEntry.create({
      data: { seat, userId: user.id },
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      const target = String(error.meta?.target ?? '');
      if (target.includes('seat')) {
        return { error: `Seat ${seat} already has someone in the queue.` };
      }
      if (target.includes('userId')) {
        return { error: 'You are already in the queue. Ask a TA if this is a mistake.' };
      }
      return { error: 'This spot is already taken.' };
    }
    return { error: 'Failed to join the queue' };
  }

  revalidateQueue();
  return { success: true };
}

export async function callQueueEntry(entryId: string) {
  const session = await getSession();
  if (session?.role !== 'ADMIN') throw new Error('Unauthorized');

  try {
    await db.queueEntry.update({
      where: { id: entryId },
      data: { status: 'IN_PROGRESS' },
    });
    revalidateQueue();
    return { success: true };
  } catch {
    return { error: 'Failed to call this entry' };
  }
}

// Used for both "Done" (checked) and "Remove" (kicked) — the entry is deleted either way.
// When labId is given (Done), the student's grade for that lab is marked COMPLETED too.
export async function completeQueueEntry(entryId: string, labId?: string) {
  const session = await getSession();
  if (session?.role !== 'ADMIN') throw new Error('Unauthorized');

  try {
    const entry = await db.queueEntry.findUnique({ where: { id: entryId } });
    if (!entry) return { error: 'Queue entry not found' };

    const ops = [];
    if (labId) {
      ops.push(
        db.grade.upsert({
          where: { userId_labId: { userId: entry.userId, labId } },
          update: { status: 'COMPLETED' },
          create: { userId: entry.userId, labId, status: 'COMPLETED' },
        })
      );
    }
    ops.push(db.queueEntry.delete({ where: { id: entryId } }));
    await db.$transaction(ops);

    revalidateQueue();
    return { success: true };
  } catch {
    return { error: 'Failed to remove this entry' };
  }
}

export async function clearQueue() {
  const session = await getSession();
  if (session?.role !== 'ADMIN') throw new Error('Unauthorized');

  try {
    await db.queueEntry.deleteMany({});
    revalidateQueue();
    return { success: true };
  } catch {
    return { error: 'Failed to clear the queue' };
  }
}
