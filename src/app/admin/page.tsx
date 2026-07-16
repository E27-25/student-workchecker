import { db } from '@/lib/db';
import { getSession } from '@/lib/session';
import { redirect } from 'next/navigation';
import { logout } from '@/app/actions/auth';
import { FiLogOut, FiDownload } from 'react-icons/fi';
import AdminStudentTable from '@/components/AdminStudentTable';
import AdminQueuePanel from '@/components/AdminQueuePanel';
import CreateLabForm from '@/components/CreateLabForm';
import ThemeToggle from '@/components/ThemeToggle';

export const revalidate = 0;

export default function AdminDashboard() {
  return <AdminDashboardData />;
}

async function AdminDashboardData() {
  const session = await getSession();
  if (!session || session.role !== 'ADMIN') {
    redirect('/');
  }

  const labs = await db.lab.findMany({ orderBy: { createdAt: 'asc' } });
  const students = await db.user.findMany({
    where: { role: 'STUDENT' },
    include: { grades: true },
    orderBy: { studentId: 'asc' }
  });
  const queueEntries = await db.queueEntry.findMany({
    include: {
      user: { select: { studentId: true, firstName: true, lastName: true } },
    },
    orderBy: { createdAt: 'asc' },
  });

  return (
    <div className="dashboard-container p-8 animate-fade-in">
      <header className="glass-panel p-6 flex-between mb-8">
        <div>
          <h2>TA Admin Dashboard</h2>
          <p className="text-secondary">Welcome, {session.studentId}</p>
        </div>
        <div className="flex gap-4" style={{ alignItems: 'center' }}>
          <ThemeToggle />
          <a href="/api/csv" target="_blank" className="btn btn-secondary">
            <FiDownload style={{ marginRight: '8px' }} /> Export CSV
          </a>
          <form action={logout}>
            <button className="btn btn-secondary"><FiLogOut style={{ marginRight: '6px' }}/> Logout</button>
          </form>
        </div>
      </header>

      <section className="glass-panel p-6 mb-8">
        <h3 className="mb-4">Create New Lab</h3>
        <CreateLabForm />
      </section>

      <section className="glass-panel p-6 mb-8">
        <AdminQueuePanel entries={queueEntries} labs={labs} />
      </section>

      <section className="glass-panel p-6">
        <h3 className="mb-4">Student Progress</h3>
        {labs.length === 0 ? (
          <p className="text-secondary text-center p-8">No labs created yet. Create a lab above to get started.</p>
        ) : (
          <AdminStudentTable labs={labs} initialStudents={students} />
        )}
      </section>
    </div>
  );
}
