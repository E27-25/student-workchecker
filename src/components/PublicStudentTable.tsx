'use client';

import { useState } from 'react';
import { FiSearch, FiCheckCircle, FiClock, FiAlertTriangle, FiXCircle } from 'react-icons/fi';

export default function PublicStudentTable({ labs, students }: { labs: any[], students: any[] }) {
  const [search, setSearch] = useState('');
  const [selectedLabId, setSelectedLabId] = useState(labs.length > 0 ? labs[0].id : '');

  const selectedLab = labs.find((l: any) => l.id === selectedLabId);

  const filteredStudents = students.filter((student: any) => 
    student.studentId.includes(search) || 
    student.firstName.toLowerCase().includes(search.toLowerCase()) || 
    student.lastName.toLowerCase().includes(search.toLowerCase())
  );

  // Stats for the selected lab
  const stats = {
    total: students.length,
    completed: 0,
    pending: 0,
    late: 0,
    missed: 0,
  };
  students.forEach((s: any) => {
    const g = s.grades.find((g: any) => g.labId === selectedLabId);
    if (g) {
      if (g.status === 'COMPLETED') stats.completed++;
      else if (g.status === 'PENDING') stats.pending++;
      else if (g.status === 'LATE') stats.late++;
      else if (g.status === 'MISSED') stats.missed++;
    }
  });

  return (
    <div className="public-table-container">
      {/* Week/Lab Tabs */}
      <div className="lab-tabs">
        {labs.map((lab: any) => (
          <button 
            key={lab.id}
            className={`lab-tab ${selectedLabId === lab.id ? 'active' : ''}`}
            onClick={() => setSelectedLabId(lab.id)}
          >
            {lab.name}
          </button>
        ))}
      </div>

      {/* Stats */}
      {selectedLab && (
        <div className="stats-row">
          <div className="stat-card">
            <div className="stat-icon total"><FiCheckCircle /></div>
            <div className="stat-info">
              <span className="stat-number">{stats.completed}</span>
              <span className="stat-label">Completed</span>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon pending"><FiClock /></div>
            <div className="stat-info">
              <span className="stat-number">{stats.pending}</span>
              <span className="stat-label">Pending</span>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon late"><FiAlertTriangle /></div>
            <div className="stat-info">
              <span className="stat-number">{stats.late}</span>
              <span className="stat-label">Late</span>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon missed"><FiXCircle /></div>
            <div className="stat-info">
              <span className="stat-number">{stats.missed}</span>
              <span className="stat-label">Missed</span>
            </div>
          </div>
        </div>
      )}

      {/* Search Bar */}
      <div className="search-container">
        <FiSearch className="search-icon" />
        <input 
          type="text" 
          placeholder="Search your Student ID..." 
          className="input-field search-input"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* Student List */}
      <div className="student-list">
        {filteredStudents.length === 0 ? (
          <div className="empty-state">No students found matching &quot;{search}&quot;</div>
        ) : (
          filteredStudents.map((student: any, i: number) => {
            const grade = student.grades.find((g: any) => g.labId === selectedLabId);
            const status = grade ? grade.status : 'PENDING';
            return (
              <div key={student.id} className={`student-row animate-row`} style={{ animationDelay: `${i * 0.02}s` }}>
                <div className="student-info">
                  <span className="student-id">{student.studentId}</span>
                  <span className="student-name">{student.firstName} {student.lastName}</span>
                </div>
                <div className={`status-badge status-${status.toLowerCase()}`}>
                  {status === 'COMPLETED' && <FiCheckCircle />}
                  {status === 'PENDING' && <FiClock />}
                  {status === 'LATE' && <FiAlertTriangle />}
                  {status === 'MISSED' && <FiXCircle />}
                  <span>{status}</span>
                </div>
              </div>
            );
          })
        )}
      </div>

      <style jsx>{`
        .public-table-container { display: flex; flex-direction: column; gap: 1.5rem; }

        .lab-tabs {
          display: flex; gap: 0.5rem;
          overflow-x: auto; padding-bottom: 0.5rem;
          scrollbar-width: thin;
        }
        .lab-tab {
          padding: 0.6rem 1.2rem; border-radius: 8px;
          background: rgba(15, 23, 42, 0.4);
          border: 1px solid var(--glass-border);
          color: var(--text-secondary);
          cursor: pointer; white-space: nowrap;
          transition: all 0.2s ease; font-size: 0.875rem;
        }
        .lab-tab:hover { border-color: rgba(255,255,255,0.2); color: var(--text-primary); }
        .lab-tab.active {
          background: var(--accent); border-color: var(--accent);
          color: white; box-shadow: 0 0 15px var(--accent-glow);
        }

        .stats-row { display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: 1rem; }
        .stat-card {
          display: flex; align-items: center; gap: 0.75rem;
          padding: 1rem; background: rgba(15, 23, 42, 0.4);
          border: 1px solid var(--glass-border); border-radius: 12px;
        }
        .stat-icon {
          width: 40px; height: 40px;
          display: flex; align-items: center; justify-content: center;
          border-radius: 10px; font-size: 1.2rem;
        }
        .stat-icon.total { background: rgba(59,130,246,0.2); color: #60a5fa; }
        .stat-icon.completed { background: rgba(16,185,129,0.2); color: #34d399; }
        .stat-icon.pending { background: rgba(245,158,11,0.2); color: #fbbf24; }
        .stat-icon.late { background: rgba(249,115,22,0.2); color: #fb923c; }
        .stat-icon.missed { background: rgba(239,68,68,0.2); color: #f87171; }
        .stat-info { display: flex; flex-direction: column; }
        .stat-number { font-size: 1.25rem; font-weight: 700; }
        .stat-label { font-size: 0.75rem; color: var(--text-secondary); }

        .search-container { position: relative; }
        .search-icon { position: absolute; left: 1rem; top: 50%; transform: translateY(-50%); color: var(--text-secondary); z-index: 1; }
        .search-input { padding-left: 2.75rem !important; width: 100%; }

        .student-list { display: flex; flex-direction: column; gap: 0.5rem; }
        .student-row {
          display: flex; justify-content: space-between; align-items: center;
          padding: 1rem 1.25rem;
          background: rgba(15, 23, 42, 0.3);
          border: 1px solid var(--glass-border); border-radius: 10px;
          transition: all 0.15s ease;
        }
        .student-row:hover { background: rgba(15, 23, 42, 0.5); border-color: rgba(255,255,255,0.15); }
        .student-info { display: flex; gap: 1.5rem; align-items: center; }
        .student-id { font-weight: 600; font-family: monospace; font-size: 0.95rem; color: #60a5fa; }
        .student-name { color: var(--text-secondary); font-size: 0.9rem; }

        .status-badge {
          display: flex; align-items: center; gap: 0.5rem;
          padding: 0.4rem 1rem; border-radius: 9999px;
          font-weight: 600; font-size: 0.8rem;
          text-transform: uppercase; letter-spacing: 0.05em;
        }
        .status-completed { background: rgba(16,185,129,0.2); color: #34d399; }
        .status-pending { background: rgba(245,158,11,0.2); color: #fbbf24; }
        .status-late { background: rgba(249,115,22,0.2); color: #fb923c; }
        .status-missed { background: rgba(239,68,68,0.2); color: #f87171; }

        .empty-state { text-align: center; padding: 2rem; color: var(--text-secondary); }

        @keyframes slideIn {
          from { opacity: 0; transform: translateX(-10px); }
          to { opacity: 1; transform: translateX(0); }
        }
        .animate-row { animation: slideIn 0.3s ease forwards; opacity: 0; }

        @media (max-width: 768px) {
          .public-table-container { gap: 1rem; }
          .lab-tabs { gap: 0.35rem; }
          .lab-tab { padding: 0.5rem 0.8rem; font-size: 0.75rem; }
          .stats-row { grid-template-columns: repeat(2, 1fr); gap: 0.5rem; }
          .stat-card { padding: 0.6rem; gap: 0.5rem; }
          .stat-icon { width: 32px; height: 32px; font-size: 1rem; }
          .stat-number { font-size: 1rem; }
          .stat-label { font-size: 0.65rem; }
          .student-row { flex-direction: column; align-items: stretch; gap: 0.5rem; padding: 0.75rem 1rem; }
          .student-info { flex-direction: column; gap: 0.25rem; }
          .student-id { font-size: 0.9rem; }
          .student-name { font-size: 0.8rem; }
          .status-badge { justify-content: center; padding: 0.4rem; }
        }
      `}</style>
    </div>
  );
}
