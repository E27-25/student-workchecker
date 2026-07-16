'use client';

import { useState } from 'react';
import { updateGrade, renameLab, deleteLab } from '@/app/actions/admin';
import { FiSearch, FiCheckCircle, FiClock, FiAlertTriangle, FiXCircle, FiEdit2, FiTrash2, FiCheck, FiX } from 'react-icons/fi';
import { useRouter } from 'next/navigation';

export default function AdminStudentTable({ labs: initialLabs, initialStudents }: { labs: any[], initialStudents: any[] }) {
  const [search, setSearch] = useState('');
  const [students, setStudents] = useState(initialStudents);
  const [labs, setLabs] = useState(initialLabs);
  const [selectedLabId, setSelectedLabId] = useState(initialLabs.length > 0 ? initialLabs[0].id : '');
  const [editingLabId, setEditingLabId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const router = useRouter();

  // Adopt fresh server data whenever a router.refresh() delivers new props
  // (e.g. the Live Queue panel marking a grade COMPLETED, or its 4s polling).
  const [prevProps, setPrevProps] = useState({ initialStudents, initialLabs });
  if (prevProps.initialStudents !== initialStudents || prevProps.initialLabs !== initialLabs) {
    setPrevProps({ initialStudents, initialLabs });
    setStudents(initialStudents);
    setLabs(initialLabs);
    if (!initialLabs.some(l => l.id === selectedLabId) && initialLabs.length > 0) {
      setSelectedLabId(initialLabs[0].id);
    }
  }

  const selectedLab = labs.find(l => l.id === selectedLabId);

  const filteredStudents = students.filter(student => 
    student.studentId.includes(search) || 
    student.firstName.toLowerCase().includes(search.toLowerCase()) || 
    student.lastName.toLowerCase().includes(search.toLowerCase())
  );

  const handleGradeUpdate = async (studentId: string, labId: string, currentStatus: string) => {
    const nextStatus = currentStatus === 'PENDING' ? 'COMPLETED' : 
                       currentStatus === 'COMPLETED' ? 'LATE' :
                       currentStatus === 'LATE' ? 'MISSED' : 'PENDING';
    
    setStudents(prev => prev.map(s => {
      if (s.id === studentId) {
        return {
          ...s,
          grades: s.grades.map((g: any) => g.labId === labId ? { ...g, status: nextStatus } : g)
        };
      }
      return s;
    }));

    await updateGrade(studentId, labId, nextStatus);
  };

  const handleRename = async (labId: string) => {
    if (!editName.trim()) return;
    await renameLab(labId, editName);
    setLabs(prev => prev.map(l => l.id === labId ? { ...l, name: editName.trim() } : l));
    setEditingLabId(null);
    router.refresh();
  };

  const handleDelete = async (labId: string) => {
    const lab = labs.find(l => l.id === labId);
    if (!lab) return;

    // Confirmation 1
    if (!confirm(`⚠️ Are you sure you want to delete "${lab.name}"?\nAll student grades for this lab will be permanently lost.`)) return;

    // Confirmation 2 — type lab name
    const typed = prompt(`⛔ This action is IRREVERSIBLE.\n\nTo confirm, type the lab name exactly:\n"${lab.name}"`);
    if (typed !== lab.name) {
      alert('Lab name did not match. Deletion cancelled.');
      return;
    }

    await deleteLab(labId);
    setLabs(prev => prev.filter(l => l.id !== labId));
    if (selectedLabId === labId) {
      const remaining = labs.filter(l => l.id !== labId);
      setSelectedLabId(remaining.length > 0 ? remaining[0].id : '');
    }
    router.refresh();
  };

  // Stats for the selected lab
  const stats = { total: students.length, completed: 0, pending: 0, late: 0, missed: 0 };
  students.forEach(s => {
    const g = s.grades.find((g: any) => g.labId === selectedLabId);
    if (g) {
      if (g.status === 'COMPLETED') stats.completed++;
      else if (g.status === 'PENDING') stats.pending++;
      else if (g.status === 'LATE') stats.late++;
      else if (g.status === 'MISSED') stats.missed++;
    }
  });

  return (
    <div className="admin-table-container">
      {/* Week/Lab Tabs */}
      <div className="lab-tabs">
        {labs.map((lab) => (
          <button 
            key={lab.id}
            className={`lab-tab ${selectedLabId === lab.id ? 'active' : ''}`}
            onClick={() => setSelectedLabId(lab.id)}
          >
            {lab.name}
          </button>
        ))}
      </div>

      {/* Selected Lab Header with Edit/Delete */}
      {selectedLab && (
        <div className="lab-header">
          {editingLabId === selectedLab.id ? (
            <div className="edit-row">
              <input
                type="text"
                className="input-field edit-input"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleRename(selectedLab.id)}
                autoFocus
              />
              <button className="icon-btn confirm" onClick={() => handleRename(selectedLab.id)}><FiCheck /></button>
              <button className="icon-btn cancel" onClick={() => setEditingLabId(null)}><FiX /></button>
            </div>
          ) : (
            <div className="edit-row">
              <h3>{selectedLab.name}</h3>
              <button className="icon-btn edit" onClick={() => { setEditingLabId(selectedLab.id); setEditName(selectedLab.name); }}><FiEdit2 /></button>
              <button className="icon-btn delete" onClick={() => handleDelete(selectedLab.id)}><FiTrash2 /></button>
            </div>
          )}
        </div>
      )}

      {/* Stats Cards */}
      {selectedLab && (
        <div className="stats-row">
          <div className="stat-card">
            <div className="stat-icon total"><FiCheckCircle /></div>
            <div className="stat-info"><span className="stat-number">{stats.total}</span><span className="stat-label">Total</span></div>
          </div>
          <div className="stat-card">
            <div className="stat-icon completed"><FiCheckCircle /></div>
            <div className="stat-info"><span className="stat-number">{stats.completed}</span><span className="stat-label">Completed</span></div>
          </div>
          <div className="stat-card">
            <div className="stat-icon pending"><FiClock /></div>
            <div className="stat-info"><span className="stat-number">{stats.pending}</span><span className="stat-label">Pending</span></div>
          </div>
          <div className="stat-card">
            <div className="stat-icon late"><FiAlertTriangle /></div>
            <div className="stat-info"><span className="stat-number">{stats.late}</span><span className="stat-label">Late</span></div>
          </div>
          <div className="stat-card">
            <div className="stat-icon missed"><FiXCircle /></div>
            <div className="stat-info"><span className="stat-number">{stats.missed}</span><span className="stat-label">Missed</span></div>
          </div>
        </div>
      )}

      {/* Search Bar */}
      <div className="search-container">
        <FiSearch className="search-icon" />
        <input 
          type="text" 
          placeholder="Search by Student ID or Name..." 
          className="input-field search-input"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* Student List for Selected Lab */}
      {labs.length === 0 ? (
        <div className="empty-state">No labs created yet. Create one above to get started.</div>
      ) : (
        <div className="student-list">
          {filteredStudents.length === 0 ? (
            <div className="empty-state">No students found matching &quot;{search}&quot;</div>
          ) : (
            filteredStudents.map((student, i) => {
              const grade = student.grades.find((g: any) => g.labId === selectedLabId);
              const status = grade ? grade.status : 'PENDING';
              return (
                <div key={student.id} className={`student-row animate-row`} style={{ animationDelay: `${i * 0.02}s` }}>
                  <div className="student-info">
                    <span className="student-id">{student.studentId}</span>
                    <span className="student-name">{student.firstName} {student.lastName}</span>
                  </div>
                  <button
                    onClick={() => handleGradeUpdate(student.id, selectedLabId, status)}
                    className={`status-btn status-${status.toLowerCase()}`}
                  >
                    {status === 'COMPLETED' && <FiCheckCircle />}
                    {status === 'PENDING' && <FiClock />}
                    {status === 'LATE' && <FiAlertTriangle />}
                    {status === 'MISSED' && <FiXCircle />}
                    <span>{status}</span>
                  </button>
                </div>
              );
            })
          )}
        </div>
      )}

      <style jsx>{`
        .admin-table-container { display: flex; flex-direction: column; gap: 1.5rem; }

        .lab-tabs { display: flex; gap: 0.5rem; overflow-x: auto; padding-bottom: 0.5rem; scrollbar-width: thin; }
        .lab-tab {
          padding: 0.6rem 1.2rem; border-radius: 8px;
          background: var(--input-bg); border: 1px solid var(--glass-border);
          color: var(--text-secondary); cursor: pointer; white-space: nowrap;
          transition: all 0.2s ease; font-size: 0.875rem;
        }
        .lab-tab:hover { border-color: var(--text-secondary); color: var(--text-primary); }
        .lab-tab.active { background: var(--accent); border-color: var(--accent); color: white; box-shadow: 0 0 15px var(--accent-glow); }

        .lab-header { display: flex; align-items: center; }
        .edit-row { display: flex; align-items: center; gap: 0.75rem; }
        .edit-input { max-width: 300px; }
        .icon-btn {
          width: 32px; height: 32px; border-radius: 8px; border: none;
          display: flex; align-items: center; justify-content: center;
          cursor: pointer; transition: all 0.2s ease; font-size: 0.9rem;
        }
        .icon-btn.edit { background: rgba(59,130,246,0.2); color: #60a5fa; }
        .icon-btn.edit:hover { background: rgba(59,130,246,0.4); }
        .icon-btn.delete { background: rgba(239,68,68,0.2); color: #f87171; }
        .icon-btn.delete:hover { background: rgba(239,68,68,0.4); }
        .icon-btn.confirm { background: rgba(16,185,129,0.2); color: #34d399; }
        .icon-btn.confirm:hover { background: rgba(16,185,129,0.4); }
        .icon-btn.cancel { background: rgba(245,158,11,0.2); color: #fbbf24; }
        .icon-btn.cancel:hover { background: rgba(245,158,11,0.4); }

        .stats-row { display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: 1rem; }
        .stat-card {
          display: flex; align-items: center; gap: 0.75rem; padding: 1rem;
          background: var(--input-bg); border: 1px solid var(--glass-border); border-radius: 12px;
        }
        .stat-icon {
          width: 40px; height: 40px; display: flex; align-items: center; justify-content: center;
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
          padding: 1rem 1.25rem; background: var(--input-bg);
          border: 1px solid var(--glass-border); border-radius: 10px; transition: all 0.15s ease;
        }
        .student-row:hover { background: var(--row-hover); border-color: var(--text-secondary); }
        .student-info { display: flex; gap: 1.5rem; align-items: center; }
        .student-id { font-weight: 600; font-family: monospace; font-size: 0.95rem; color: #60a5fa; }
        .student-name { color: var(--text-secondary); font-size: 0.9rem; }

        .status-btn {
          display: flex; align-items: center; gap: 0.5rem;
          padding: 0.4rem 1rem; border-radius: 9999px; border: none;
          cursor: pointer; font-weight: 600; font-size: 0.8rem;
          text-transform: uppercase; letter-spacing: 0.05em; transition: all 0.2s ease;
        }
        .status-btn:hover { transform: scale(1.05); }
        .status-completed { background: rgba(16,185,129,0.2); color: #34d399; }
        .status-pending { background: rgba(245,158,11,0.2); color: #fbbf24; }
        .status-late { background: rgba(249,115,22,0.2); color: #fb923c; }
        .status-missed { background: rgba(239,68,68,0.2); color: #f87171; }

        .empty-state { text-align: center; padding: 2rem; color: var(--text-secondary); }

        @keyframes slideIn { from { opacity: 0; transform: translateX(-10px); } to { opacity: 1; transform: translateX(0); } }
        .animate-row { animation: slideIn 0.3s ease forwards; opacity: 0; }

        @media (max-width: 768px) {
          .admin-table-container { gap: 1rem; }
          .lab-tabs { gap: 0.35rem; }
          .lab-tab { padding: 0.5rem 0.8rem; font-size: 0.75rem; }
          .stats-row { grid-template-columns: repeat(2, 1fr); gap: 0.5rem; }
          .stat-card { padding: 0.6rem; gap: 0.5rem; }
          .stat-icon { width: 32px; height: 32px; font-size: 1rem; }
          .stat-number { font-size: 1rem; }
          .stat-label { font-size: 0.65rem; }
          .student-row { flex-direction: column; align-items: stretch; gap: 0.75rem; padding: 0.75rem 1rem; }
          .student-info { flex-direction: column; gap: 0.25rem; }
          .student-id { font-size: 0.9rem; }
          .student-name { font-size: 0.8rem; }
          .status-btn { width: 100%; justify-content: center; padding: 0.5rem; }
          .edit-row { flex-wrap: wrap; }
          .edit-row h3 { font-size: 0.95rem; }
          .edit-input { max-width: 100%; flex: 1; }
          .lab-header { width: 100%; }
        }
      `}</style>
    </div>
  );
}
