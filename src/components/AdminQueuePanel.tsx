'use client';

import { useEffect, useState, useSyncExternalStore } from 'react';
import { useRouter } from 'next/navigation';
import { callQueueEntry, completeQueueEntry, clearQueue } from '@/app/actions/queue';
import { FiBell, FiCheck, FiTrash2, FiX, FiClock, FiUserCheck } from 'react-icons/fi';

type QueueEntry = {
  id: string;
  seat: number;
  status: string;
  createdAt: Date;
  user: {
    studentId: string;
    firstName: string | null;
    lastName: string | null;
  };
};

const fullName = (s: QueueEntry['user']) =>
  [s.firstName, s.lastName].filter(Boolean).join(' ') || '—';

function formatWait(ms: number) {
  const mins = Math.max(0, Math.floor(ms / 60000));
  if (mins < 60) return `${mins}m`;
  return `${Math.floor(mins / 60)}h ${mins % 60}m`;
}

// Ticking clock for wait times. Bucketed so the snapshot is stable between
// ticks, and null on the server so SSR and hydration render the same output.
const WAIT_TICK_MS = 10000;
const subscribeToClock = (onChange: () => void) => {
  const timer = setInterval(onChange, WAIT_TICK_MS);
  return () => clearInterval(timer);
};
const getNowBucket = () => Math.floor(Date.now() / WAIT_TICK_MS) * WAIT_TICK_MS;
const getServerNow = () => null;

type Lab = { id: string; name: string };

export default function AdminQueuePanel({ entries, labs }: { entries: QueueEntry[]; labs: Lab[] }) {
  const [actingId, setActingId] = useState<string | null>(null);
  const [clearing, setClearing] = useState(false);
  const [labId, setLabId] = useState('');
  const now = useSyncExternalStore<number | null>(subscribeToClock, getNowBucket, getServerNow);
  const router = useRouter();

  // "Done" saves COMPLETED for this lab; falls back to the newest lab until the TA picks one
  const effectiveLabId = labs.some(l => l.id === labId)
    ? labId
    : (labs[labs.length - 1]?.id ?? '');

  // Near-real-time: refetch server data every 4s
  useEffect(() => {
    const poll = setInterval(() => router.refresh(), 4000);
    return () => clearInterval(poll);
  }, [router]);

  const handleCall = async (entryId: string) => {
    setActingId(entryId);
    await callQueueEntry(entryId);
    setActingId(null);
    router.refresh();
  };

  // Done → also mark the selected lab's grade COMPLETED; Remove → just delete the entry
  const handleComplete = async (entryId: string, withGrade: boolean) => {
    setActingId(entryId);
    await completeQueueEntry(entryId, withGrade && effectiveLabId ? effectiveLabId : undefined);
    setActingId(null);
    router.refresh();
  };

  const handleClear = async () => {
    if (!confirm(`Clear the entire queue (${entries.length} entries)? Students will have to rejoin.`)) return;
    setClearing(true);
    await clearQueue();
    setClearing(false);
    router.refresh();
  };

  return (
    <div className="queue-panel">
      <div className="panel-header">
        <h3>Live Queue ({entries.length})</h3>
        <div className="header-controls">
          {labs.length > 0 ? (
            <label className="lab-select-label">
              <FiCheck /> Done marks as completed in:
              <select
                className="input-field lab-select"
                value={effectiveLabId}
                onChange={e => setLabId(e.target.value)}
              >
                {labs.map(lab => (
                  <option key={lab.id} value={lab.id}>{lab.name}</option>
                ))}
              </select>
            </label>
          ) : (
            <span className="lab-select-label">No labs yet — Done only removes from the queue</span>
          )}
          {entries.length > 0 && (
            <button className="btn btn-secondary clear-btn" onClick={handleClear} disabled={clearing}>
              <FiTrash2 style={{ marginRight: '6px' }} /> {clearing ? 'Clearing...' : 'Clear Queue'}
            </button>
          )}
        </div>
      </div>

      {entries.length === 0 ? (
        <div className="empty-state">No students in the queue.</div>
      ) : (
        <div className="entry-list">
          {entries.map((entry, i) => {
            const busy = actingId === entry.id;
            const inProgress = entry.status === 'IN_PROGRESS';
            return (
              <div key={entry.id} className={`entry-row ${inProgress ? 'row-inprogress' : ''}`}>
                <span className="pos">#{i + 1}</span>
                <span className="seat-badge">Seat {entry.seat}</span>
                <span className="student">
                  <span className="student-id">{entry.user.studentId}</span>
                  <span className="student-name">{fullName(entry.user)}</span>
                </span>
                <span className="wait" title="Time in queue">
                  <FiClock /> {now !== null ? formatWait(now - new Date(entry.createdAt).getTime()) : '—'}
                </span>
                <span className={`status ${inProgress ? 'st-inprogress' : 'st-waiting'}`}>
                  {inProgress ? <><FiUserCheck /> Checking</> : <><FiClock /> Waiting</>}
                </span>
                <span className="actions">
                  {!inProgress && (
                    <button
                      className="icon-btn call"
                      title="Call — mark that a TA is on the way"
                      onClick={() => handleCall(entry.id)}
                      disabled={busy}
                    >
                      <FiBell />
                    </button>
                  )}
                  <button
                    className="icon-btn done"
                    title="Done — save COMPLETED for the selected lab and remove from queue"
                    onClick={() => handleComplete(entry.id, true)}
                    disabled={busy}
                  >
                    <FiCheck />
                  </button>
                  <button
                    className="icon-btn remove"
                    title="Remove without checking (grades untouched)"
                    onClick={() => handleComplete(entry.id, false)}
                    disabled={busy}
                  >
                    <FiX />
                  </button>
                </span>
              </div>
            );
          })}
        </div>
      )}

      <style jsx>{`
        .queue-panel { display: flex; flex-direction: column; gap: 1rem; }
        .panel-header { display: flex; justify-content: space-between; align-items: center; gap: 1rem; flex-wrap: wrap; }
        .header-controls { display: flex; align-items: center; gap: 1rem; flex-wrap: wrap; }
        .lab-select-label {
          display: inline-flex; align-items: center; gap: 0.5rem;
          font-size: 0.78rem; color: var(--text-secondary); white-space: nowrap;
        }
        .lab-select { width: auto; max-width: 240px; padding: 0.4rem 0.7rem; font-size: 0.8rem; }
        .clear-btn { font-size: 0.8rem; padding: 0.5rem 0.9rem; }

        .entry-list { display: flex; flex-direction: column; gap: 0.5rem; }
        .entry-row {
          display: flex; align-items: center; gap: 1rem;
          padding: 0.75rem 1rem; background: var(--input-bg);
          border: 1px solid var(--glass-border); border-radius: 10px;
          transition: all 0.15s ease;
        }
        .row-inprogress { border-color: var(--accent); box-shadow: 0 0 10px var(--accent-glow); }

        .pos { font-weight: 700; color: var(--text-secondary); min-width: 2.25rem; }
        .seat-badge {
          font-weight: 700; padding: 0.25rem 0.7rem; border-radius: 8px;
          background: rgba(59,130,246,0.15); color: #60a5fa; white-space: nowrap;
        }
        .student { display: flex; gap: 0.75rem; align-items: baseline; flex: 1; min-width: 0; }
        .student-id { font-family: monospace; font-weight: 600; color: #60a5fa; }
        .student-name { color: var(--text-secondary); font-size: 0.85rem; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

        .wait { display: inline-flex; align-items: center; gap: 0.35rem; color: var(--text-secondary); font-size: 0.8rem; white-space: nowrap; }

        .status {
          display: inline-flex; align-items: center; gap: 0.4rem;
          padding: 0.3rem 0.8rem; border-radius: 9999px;
          font-size: 0.72rem; font-weight: 600; text-transform: uppercase; letter-spacing: 0.05em;
          white-space: nowrap;
        }
        .st-waiting { background: rgba(245,158,11,0.2); color: #fbbf24; }
        .st-inprogress { background: rgba(59,130,246,0.2); color: #60a5fa; }

        .actions { display: flex; gap: 0.4rem; }
        .icon-btn {
          width: 32px; height: 32px; border-radius: 8px; border: none;
          display: flex; align-items: center; justify-content: center;
          cursor: pointer; transition: all 0.2s ease; font-size: 0.9rem;
        }
        .icon-btn:disabled { opacity: 0.5; cursor: not-allowed; }
        .icon-btn.call { background: rgba(59,130,246,0.2); color: #60a5fa; }
        .icon-btn.call:hover:not(:disabled) { background: rgba(59,130,246,0.4); }
        .icon-btn.done { background: rgba(16,185,129,0.2); color: #34d399; }
        .icon-btn.done:hover:not(:disabled) { background: rgba(16,185,129,0.4); }
        .icon-btn.remove { background: rgba(239,68,68,0.2); color: #f87171; }
        .icon-btn.remove:hover:not(:disabled) { background: rgba(239,68,68,0.4); }

        .empty-state { text-align: center; padding: 2rem; color: var(--text-secondary); }

        @media (max-width: 768px) {
          .entry-row { flex-wrap: wrap; gap: 0.4rem 0.75rem; padding: 0.6rem 0.8rem; }
          .student { flex-basis: 100%; order: 5; }
          .actions { margin-left: auto; }
        }
      `}</style>
    </div>
  );
}
