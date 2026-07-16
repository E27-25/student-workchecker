import { db } from '@/lib/db';
import Link from 'next/link';
import { FiArrowLeft } from 'react-icons/fi';
import QueueSeatMap from '@/components/QueueSeatMap';
import ThemeToggle from '@/components/ThemeToggle';

export const revalidate = 0;

export default async function QueuePage() {
  const entries = await db.queueEntry.findMany({
    include: {
      user: { select: { studentId: true, firstName: true, lastName: true } },
    },
    orderBy: { createdAt: 'asc' },
  });
  const students = await db.user.findMany({
    where: { role: 'STUDENT' },
    select: { studentId: true, firstName: true, lastName: true },
    orderBy: { studentId: 'asc' },
  });

  return (
    <div className="dashboard-container p-8 animate-fade-in">
      <header className="glass-panel p-6 flex-between mb-8">
        <div>
          <h2>Check Queue</h2>
          <p className="text-secondary">Tap your seat to call a TA to check your assignment</p>
        </div>
        <div className="flex gap-4" style={{ alignItems: 'center' }}>
          <ThemeToggle />
          <Link href="/" className="btn btn-secondary">
            <FiArrowLeft style={{ marginRight: '8px' }} /> Dashboard
          </Link>
        </div>
      </header>

      <section className="glass-panel p-6">
        <QueueSeatMap entries={entries} students={students} />
      </section>
    </div>
  );
}
