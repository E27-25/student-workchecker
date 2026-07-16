import { db } from '@/lib/db';
import Link from 'next/link';
import { FiLock, FiUserCheck } from 'react-icons/fi';
import PublicStudentTable from '@/components/PublicStudentTable';
import ThemeToggle from '@/components/ThemeToggle';

export const revalidate = 0;

export default async function PublicDashboard() {
  const labs = await db.lab.findMany({ orderBy: { createdAt: 'asc' } });
  const students = await db.user.findMany({
    where: { role: 'STUDENT' },
    include: { grades: true },
    orderBy: { studentId: 'asc' }
  });

  return (
    <div className="dashboard-container p-8 animate-fade-in">
      <header className="glass-panel p-6 flex-between mb-8">
        <div>
          <h2>Student WorkChecker</h2>
          <p className="text-secondary">Applied ML — Lab Progress Dashboard</p>
        </div>
        <div className="flex gap-4" style={{ alignItems: 'center' }}>
          <ThemeToggle />
          <Link href="/queue" className="btn btn-primary">
            <FiUserCheck style={{ marginRight: '8px' }} /> Check Queue
          </Link>
          <Link href="/login" className="btn btn-secondary">
            <FiLock style={{ marginRight: '8px' }} /> TA Login
          </Link>
        </div>
      </header>

      <section className="glass-panel p-6">
        {labs.length === 0 ? (
          <p className="text-secondary text-center p-8">No labs have been published yet.</p>
        ) : (
          <PublicStudentTable labs={labs} students={students} />
        )}
      </section>
    </div>
  );
}
