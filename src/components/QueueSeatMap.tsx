'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { joinQueue } from '@/app/actions/queue';
import { SEAT_COUNT, SEAT_COLS } from '@/lib/queueConfig';
import { FiClock, FiSearch, FiUserCheck, FiX } from 'react-icons/fi';

type RosterStudent = {
  studentId: string;
  firstName: string | null;
  lastName: string | null;
};

type QueueEntry = {
  id: string;
  seat: number;
  status: string;
  createdAt: Date;
  user: RosterStudent;
};

const fullName = (s: RosterStudent) =>
  [s.firstName, s.lastName].filter(Boolean).join(' ') || '—';

export default function QueueSeatMap({ entries, students }: { entries: QueueEntry[]; students: RosterStudent[] }) {
  const [selectedSeat, setSelectedSeat] = useState<number | null>(null);
  const [search, setSearch] = useState('');
  const [pendingStudent, setPendingStudent] = useState<RosterStudent | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  // Near-real-time: refetch server data every 4s
  useEffect(() => {
    const timer = setInterval(() => router.refresh(), 4000);
    return () => clearInterval(timer);
  }, [router]);

  const seatMap = useMemo(() => {
    const map = new Map<number, QueueEntry>();
    entries.forEach(e => map.set(e.seat, e));
    return map;
  }, [entries]);

  const queuedStudentIds = useMemo(
    () => new Set(entries.map(e => e.user.studentId)),
    [entries]
  );

  const q = search.trim().toLowerCase();
  const filteredStudents = students.filter(s =>
    s.studentId.toLowerCase().includes(q) ||
    (s.firstName ?? '').toLowerCase().includes(q) ||
    (s.lastName ?? '').toLowerCase().includes(q)
  );

  const selectedEntry = selectedSeat !== null ? seatMap.get(selectedSeat) : undefined;

  const openSeat = (seat: number) => {
    setSearch('');
    setPendingStudent(null);
    setError(null);
    setSelectedSeat(seat);
  };

  const closeModal = () => {
    setSelectedSeat(null);
    setPendingStudent(null);
    setSearch('');
    setError(null);
  };

  const handleJoin = async () => {
    if (selectedSeat === null || !pendingStudent) return;
    setSubmitting(true);
    setError(null);
    const res = await joinQueue(selectedSeat, pendingStudent.studentId);
    setSubmitting(false);
    if (res?.error) {
      setError(res.error);
      return;
    }
    closeModal();
    router.refresh();
  };

  return (
    <div className="queue-container">
      {/* Legend */}
      <div className="legend">
        <span className="legend-item"><span className="dot dot-free" /> Free</span>
        <span className="legend-item"><span className="dot dot-waiting" /> Waiting</span>
        <span className="legend-item"><span className="dot dot-inprogress" /> Being checked</span>
      </div>

      {/* Seat grid */}
      <div className="seat-grid" style={{ gridTemplateColumns: `repeat(${SEAT_COLS}, 1fr)` }}>
        {Array.from({ length: SEAT_COUNT }, (_, i) => i + 1).map(seat => {
          const entry = seatMap.get(seat);
          const state = entry ? (entry.status === 'IN_PROGRESS' ? 'inprogress' : 'waiting') : 'free';
          return (
            <button
              key={seat}
              className={`seat seat-${state}`}
              onClick={() => openSeat(seat)}
              aria-label={`Seat ${seat}${entry ? `, ${entry.user.studentId}` : ', free'}`}
            >
              <span className="seat-num">{seat}</span>
              {entry && <span className="seat-owner">{entry.user.studentId}</span>}
            </button>
          );
        })}
      </div>

      {/* Waiting list */}
      <div className="queue-list">
        <h3 className="mb-4">Queue ({entries.length})</h3>
        {entries.length === 0 ? (
          <div className="empty-state">Queue is empty — tap your seat to call a TA.</div>
        ) : (
          entries.map((entry, i) => (
            <div key={entry.id} className="queue-row">
              <span className="queue-pos">#{i + 1}</span>
              <span className="queue-seat">Seat {entry.seat}</span>
              <span className="queue-student">
                <span className="student-id">{entry.user.studentId}</span>
                <span className="student-name">{fullName(entry.user)}</span>
              </span>
              <span className={`queue-status ${entry.status === 'IN_PROGRESS' ? 'st-inprogress' : 'st-waiting'}`}>
                {entry.status === 'IN_PROGRESS' ? <><FiUserCheck /> TA on the way</> : <><FiClock /> Waiting</>}
              </span>
            </div>
          ))
        )}
      </div>

      {/* Seat modal */}
      {selectedSeat !== null && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal glass-panel" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Seat {selectedSeat}</h3>
              <button className="close-btn" onClick={closeModal} aria-label="Close"><FiX /></button>
            </div>

            {selectedEntry ? (
              /* Occupied seat: info only — removal is TA-only */
              <div className="modal-body">
                <p className="occupied-line">
                  <span className="student-id">{selectedEntry.user.studentId}</span>{' '}
                  {fullName(selectedEntry.user)}
                </p>
                <p className="text-secondary">
                  {selectedEntry.status === 'IN_PROGRESS'
                    ? 'A TA is on the way to this seat.'
                    : `Position ${entries.findIndex(e => e.seat === selectedSeat) + 1} of ${entries.length} in the queue.`}
                </p>
                <p className="hint">Joined by mistake? Only a TA can remove an entry from the queue.</p>
              </div>
            ) : pendingStudent ? (
              /* Confirm step */
              <div className="modal-body">
                <p>
                  Join the queue as{' '}
                  <strong>{fullName(pendingStudent)}</strong>{' '}
                  (<span className="student-id">{pendingStudent.studentId}</span>) at seat{' '}
                  <strong>{selectedSeat}</strong>?
                </p>
                <p className="hint">A TA will come to your seat to check your assignment. Only a TA can remove you afterwards.</p>
                {error && <div className="error-msg" style={{ margin: 0 }}>{error}</div>}
                <div className="modal-actions">
                  <button className="btn btn-secondary" onClick={() => { setPendingStudent(null); setError(null); }} disabled={submitting}>
                    Back
                  </button>
                  <button className="btn btn-primary" onClick={handleJoin} disabled={submitting}>
                    {submitting ? 'Joining...' : 'Join Queue'}
                  </button>
                </div>
              </div>
            ) : (
              /* Roster search step */
              <div className="modal-body">
                <p className="text-secondary">Find your name to call a TA to this seat.</p>
                <div className="search-container">
                  <FiSearch className="search-icon" />
                  <input
                    type="text"
                    className="input-field search-input"
                    placeholder="Search your Student ID or name..."
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    autoFocus
                  />
                </div>
                <div className="roster-list">
                  {filteredStudents.length === 0 ? (
                    <div className="empty-state">No students found matching &quot;{search}&quot;</div>
                  ) : (
                    filteredStudents.map(s => {
                      const alreadyQueued = queuedStudentIds.has(s.studentId);
                      return (
                        <button
                          key={s.studentId}
                          className="roster-row"
                          disabled={alreadyQueued}
                          onClick={() => { setPendingStudent(s); setError(null); }}
                        >
                          <span className="student-id">{s.studentId}</span>
                          <span className="student-name">{fullName(s)}</span>
                          {alreadyQueued && <span className="queued-tag">in queue</span>}
                        </button>
                      );
                    })
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      <style jsx>{`
        .queue-container { display: flex; flex-direction: column; gap: 1.5rem; }

        .legend { display: flex; gap: 1.25rem; flex-wrap: wrap; }
        .legend-item { display: inline-flex; align-items: center; gap: 0.5rem; font-size: 0.8rem; color: var(--text-secondary); }
        .dot { width: 12px; height: 12px; border-radius: 4px; display: inline-block; }
        .dot-free { background: var(--input-bg); border: 1px solid var(--glass-border); }
        .dot-waiting { background: rgba(245,158,11,0.6); }
        .dot-inprogress { background: rgba(59,130,246,0.8); }

        .seat-grid { display: grid; gap: 0.5rem; }
        .seat {
          display: flex; flex-direction: column; align-items: center; justify-content: center;
          gap: 0.15rem; padding: 0.5rem 0.25rem; min-height: 52px;
          border-radius: 10px; cursor: pointer; transition: all 0.15s ease;
          background: var(--input-bg); border: 1px solid var(--glass-border);
          color: var(--text-primary);
        }
        .seat:hover { border-color: var(--accent); transform: translateY(-1px); }
        .seat-num { font-weight: 700; font-size: 0.9rem; }
        .seat-owner { font-family: monospace; font-size: 0.6rem; color: var(--text-secondary); overflow: hidden; text-overflow: ellipsis; max-width: 100%; }
        .seat-waiting { background: rgba(245,158,11,0.18); border-color: rgba(245,158,11,0.5); }
        .seat-waiting .seat-num { color: #fbbf24; }
        .seat-inprogress { background: rgba(59,130,246,0.2); border-color: var(--accent); animation: pulse 1.6s ease-in-out infinite; }
        .seat-inprogress .seat-num { color: #60a5fa; }

        @keyframes pulse {
          0%, 100% { box-shadow: 0 0 0 0 var(--accent-glow); }
          50% { box-shadow: 0 0 0 6px rgba(59,130,246,0); }
        }

        .queue-list { display: flex; flex-direction: column; gap: 0.5rem; }
        .queue-row {
          display: flex; align-items: center; gap: 1rem;
          padding: 0.75rem 1rem; background: var(--input-bg);
          border: 1px solid var(--glass-border); border-radius: 10px;
        }
        .queue-pos { font-weight: 700; color: var(--text-secondary); min-width: 2.25rem; }
        .queue-seat { font-weight: 600; min-width: 4.5rem; }
        .queue-student { display: flex; gap: 0.75rem; align-items: baseline; flex: 1; min-width: 0; }
        .student-id { font-family: monospace; font-weight: 600; color: #60a5fa; }
        .student-name { color: var(--text-secondary); font-size: 0.85rem; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
        .queue-status {
          display: inline-flex; align-items: center; gap: 0.4rem;
          padding: 0.3rem 0.8rem; border-radius: 9999px;
          font-size: 0.72rem; font-weight: 600; text-transform: uppercase; letter-spacing: 0.05em;
          white-space: nowrap;
        }
        .st-waiting { background: rgba(245,158,11,0.2); color: #fbbf24; }
        .st-inprogress { background: rgba(59,130,246,0.2); color: #60a5fa; }

        .empty-state { text-align: center; padding: 2rem; color: var(--text-secondary); }

        .modal-overlay {
          position: fixed; inset: 0; z-index: 50;
          background: rgba(0,0,0,0.55);
          display: flex; align-items: center; justify-content: center;
          padding: 1rem;
        }
        .modal { width: 100%; max-width: 440px; padding: 1.5rem; }
        .modal-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem; }
        .close-btn {
          width: 32px; height: 32px; border-radius: 8px; border: 1px solid var(--glass-border);
          background: var(--input-bg); color: var(--text-primary); cursor: pointer;
          display: flex; align-items: center; justify-content: center;
        }
        .close-btn:hover { border-color: var(--text-secondary); }
        .modal-body { display: flex; flex-direction: column; gap: 0.9rem; }
        .modal-actions { display: flex; gap: 0.75rem; justify-content: flex-end; }
        .occupied-line { font-size: 1rem; }
        .hint { font-size: 0.78rem; color: var(--text-secondary); }

        .search-container { position: relative; }
        .search-icon { position: absolute; left: 1rem; top: 50%; transform: translateY(-50%); color: var(--text-secondary); z-index: 1; }
        .search-input { padding-left: 2.75rem !important; width: 100%; }

        .roster-list {
          display: flex; flex-direction: column; gap: 0.35rem;
          max-height: 40vh; overflow-y: auto;
        }
        .roster-row {
          display: flex; align-items: baseline; gap: 0.75rem;
          padding: 0.6rem 0.9rem; border-radius: 8px; cursor: pointer;
          background: var(--input-bg); border: 1px solid var(--glass-border);
          color: var(--text-primary); text-align: left; transition: all 0.15s ease;
        }
        .roster-row:hover:not(:disabled) { border-color: var(--accent); }
        .roster-row:disabled { opacity: 0.45; cursor: not-allowed; }
        .queued-tag {
          margin-left: auto; font-size: 0.65rem; font-weight: 600;
          text-transform: uppercase; letter-spacing: 0.05em;
          padding: 0.15rem 0.5rem; border-radius: 9999px;
          background: rgba(245,158,11,0.2); color: #fbbf24; white-space: nowrap;
        }

        @media (max-width: 768px) {
          .queue-container { gap: 1rem; }
          .seat-grid { gap: 0.3rem; }
          .seat { min-height: 44px; padding: 0.3rem 0.1rem; border-radius: 8px; }
          .seat-num { font-size: 0.8rem; }
          .seat-owner { font-size: 0.5rem; }
          .queue-row { flex-wrap: wrap; gap: 0.4rem 0.75rem; padding: 0.6rem 0.8rem; }
          .queue-student { flex-basis: 100%; order: 3; }
          .queue-status { margin-left: auto; }
        }
      `}</style>
    </div>
  );
}
