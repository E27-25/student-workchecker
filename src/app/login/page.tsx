'use client';

import { useActionState } from 'react';
import { login } from '@/app/actions/auth';
import { FiLock, FiUser } from 'react-icons/fi';

const initialState = {
  error: '',
};

export default function LoginPage() {
  const [state, formAction, isPending] = useActionState(login as any, initialState);

  return (
    <main className="login-container">
      <div className="glass-panel login-box animate-fade-in">
        <div className="login-header text-center">
          <div className="logo-icon">🎓</div>
          <h1 className="text-gradient">Student WorkChecker</h1>
          <p>Login to access your dashboard</p>
        </div>

        <form action={formAction}>
          <div className="input-group">
            <label htmlFor="studentId">TA Admin Username</label>
            <div className="input-wrapper">
              <FiUser className="input-icon" />
              <input
                type="text"
                id="studentId"
                name="studentId"
                className="input-field with-icon"
                placeholder="e.g. admin"
                required
              />
            </div>
          </div>

          <div className="input-group">
            <label htmlFor="password">Password</label>
            <div className="input-wrapper">
              <FiLock className="input-icon" />
              <input
                type="password"
                id="password"
                name="password"
                className="input-field with-icon"
                placeholder="••••••••"
                required
              />
            </div>
          </div>

          {state?.error && <div className="error-msg">{state.error}</div>}

          <button type="submit" className="btn btn-primary w-100" disabled={isPending}>
            {isPending ? 'Authenticating...' : 'Sign In'}
          </button>
        </form>
      </div>

      <style jsx>{`
        .login-container {
          display: flex;
          justify-content: center;
          align-items: center;
          flex: 1;
        }
        .login-box {
          width: 100%;
          max-width: 400px;
          padding: 2.5rem;
        }
        .login-header {
          margin-bottom: 2rem;
        }
        .logo-icon {
          font-size: 3rem;
          margin-bottom: 1rem;
        }
        .login-header h1 {
          font-size: 1.5rem;
          margin-bottom: 0.5rem;
        }
        .login-header p {
          color: var(--text-secondary);
          font-size: 0.875rem;
        }
        .input-wrapper {
          position: relative;
        }
        .input-icon {
          position: absolute;
          left: 1rem;
          top: 50%;
          transform: translateY(-50%);
          color: var(--text-secondary);
        }
        .with-icon {
          padding-left: 2.75rem;
        }
        .w-100 {
          width: 100%;
        }
      `}</style>
    </main>
  );
}
