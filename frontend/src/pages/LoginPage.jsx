import { useState } from 'react';
import { api, setToken } from '../api';

const TEST_ACCOUNTS = [
  {
    role: 'ADMIN',
    label: 'System Admin',
    email: 'admin@cvms.local',
    password: 'admin123',
    notes: 'Full Master Data, Stock, Appointments & Booking',
  },
  {
    role: 'GUARDIAN',
    label: 'Ahmed Khan (Guardian #1)',
    email: 'ahmed.khan@example.com',
    password: 'guardian123',
    notes: 'Register children & book (#1 Hamza [3/3], #2 Ayesha [0/3])',
  },
  {
    role: 'GUARDIAN',
    label: 'Sara Ali (Guardian #2)',
    email: 'sara.ali@example.com',
    password: 'guardian123',
    notes: 'Register children & book (#3 Zainab [1/3], #4 Bilal [0/3])',
  },
  {
    role: 'CENTRE_INCHARGE',
    label: 'Tariq Mahmood (Centre #1)',
    email: 'incharge.lhr1@cvms.local',
    password: 'staff123',
    notes: 'Lahore Main: Cancel appointments, view stock & records',
  },
  {
    role: 'MEDICAL',
    label: 'Dr. Bilal Tariq (Centre #1)',
    email: 'bilal.tariq@cvms.local',
    password: 'staff123',
    notes: 'Lahore Main: Mark PENDING -> COMPLETED & view records',
  },
  {
    role: 'STOCKKEEPER',
    label: 'Kamran Raza (Centre #1)',
    email: 'stock.lhr1@cvms.local',
    password: 'staff123',
    notes: 'Lahore Main: Add/update stock, view appointments read-only',
  },
  {
    role: 'CENTRE_INCHARGE',
    label: 'Hina Khalid (Centre #2)',
    email: 'incharge.lhr2@cvms.local',
    password: 'staff123',
    notes: 'Model Town Clinic: Cancel appointments, view stock & records',
  },
  {
    role: 'MEDICAL',
    label: 'Nurse Fatima Noor (Centre #2)',
    email: 'fatima.noor@cvms.local',
    password: 'staff123',
    notes: 'Model Town Clinic: Mark PENDING -> COMPLETED & view records',
  },
  {
    role: 'STOCKKEEPER',
    label: 'Sadia Iqbal (Centre #2)',
    email: 'stock.lhr2@cvms.local',
    password: 'staff123',
    notes: 'Model Town Clinic: Add/update stock, view appointments read-only',
  },
];

function LoginPage({ onLoginSuccess }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function submitLogin(loginEmail, loginPassword, loginRole) {
    setError('');
    setSubmitting(true);
    try {
      const payload = { email: loginEmail, password: loginPassword };
      if (loginRole) {
        payload.role = loginRole;
      }
      const data = await api.post('/auth/login', payload);
      setToken(data.token);
      onLoginSuccess(data.user);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    submitLogin(email, password, role);
  }

  function handleQuickFill(account, loginNow = false) {
    setEmail(account.email);
    setPassword(account.password);
    setRole(account.role);
    if (loginNow) {
      submitLogin(account.email, account.password, account.role);
    }
  }

  return (
    <div>
      <h2>Sign In to CVMS</h2>
      <p className="muted-text">
        Log in as an Admin, Guardian, Centre In-Charge, Medical Officer, or Stock Keeper.
      </p>

      <form onSubmit={handleSubmit}>
        <div className="form-row">
          <label htmlFor="loginEmail">Email:</label>
          <input
            id="loginEmail"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="admin@cvms.local"
            required
          />
        </div>

        <div className="form-row">
          <label htmlFor="loginPassword">Password:</label>
          <input
            id="loginPassword"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter password"
            required
          />
        </div>

        <div className="form-row">
          <label htmlFor="loginRole">Role (optional):</label>
          <select id="loginRole" value={role} onChange={(e) => setRole(e.target.value)}>
            <option value="">Auto-detect from email</option>
            <option value="ADMIN">ADMIN</option>
            <option value="GUARDIAN">GUARDIAN</option>
            <option value="CENTRE_INCHARGE">CENTRE_INCHARGE</option>
            <option value="MEDICAL">MEDICAL</option>
            <option value="STOCKKEEPER">STOCKKEEPER</option>
          </select>
        </div>

        <button type="submit" disabled={submitting}>
          {submitting ? 'Signing in...' : 'Login'}
        </button>
      </form>

      {error && <p className="error-text">Error: {error}</p>}

      <h3>Seeded Test Accounts (from seed.js)</h3>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Role</th>
              <th>Account</th>
              <th>Email</th>
              <th>Password</th>
              <th>Permissions</th>
              <th>Quick Action</th>
            </tr>
          </thead>
          <tbody>
            {TEST_ACCOUNTS.map((acc) => (
              <tr key={acc.email}>
                <td>
                  <span className={`role-badge role-${acc.role}`}>{acc.role}</span>
                </td>
                <td>{acc.label}</td>
                <td>{acc.email}</td>
                <td>{acc.password}</td>
                <td>{acc.notes}</td>
                <td style={{ whiteSpace: 'nowrap' }}>
                  <button
                    type="button"
                    className="btn-secondary btn-sm"
                    disabled={submitting}
                    onClick={() => handleQuickFill(acc, false)}
                  >
                    Fill
                  </button>
                  <button
                    type="button"
                    className="btn-sm"
                    disabled={submitting}
                    onClick={() => handleQuickFill(acc, true)}
                  >
                    Login
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default LoginPage;
