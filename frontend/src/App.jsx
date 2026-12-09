import { useEffect, useState } from 'react';
import { api, clearToken, getToken } from './api';
import LoginPage from './pages/LoginPage.jsx';
import GuardianProfilePage from './pages/GuardianProfilePage.jsx';
import BookAppointmentPage from './pages/BookAppointmentPage.jsx';
import AppointmentsStockPage from './pages/AppointmentsStockPage.jsx';
import MasterDataPage from './pages/MasterDataPage.jsx';

const STAFF_ROLES = ['CENTRE_INCHARGE', 'MEDICAL', 'STOCKKEEPER'];

function getDefaultPageForRole(role) {
  if (role === 'ADMIN') return 'master';
  if (STAFF_ROLES.includes(role)) return 'appointments';
  return 'book';
}

function getStaffTabLabel(role) {
  if (role === 'CENTRE_INCHARGE') return 'Centre In-Charge Dashboard';
  if (role === 'MEDICAL') return 'Clinical Appointments & Vaccinations';
  if (role === 'STOCKKEEPER') return 'Centre Vaccine Stock & Appointments';
  return 'Appointments & Stock';
}

function App() {
  const [user, setUser] = useState(null);
  const [checkingSession, setCheckingSession] = useState(true);
  const [activePage, setActivePage] = useState('book');

  useEffect(() => {
    async function restoreSession() {
      const token = getToken();
      if (!token) {
        setCheckingSession(false);
        return;
      }

      try {
        const data = await api.get('/auth/me');
        setUser(data.user);
        setActivePage(getDefaultPageForRole(data.user.role));
      } catch {
        clearToken();
        setUser(null);
      } finally {
        setCheckingSession(false);
      }
    }
    restoreSession();
  }, []);

  function handleLoginSuccess(loggedInUser) {
    setUser(loggedInUser);
    setActivePage(getDefaultPageForRole(loggedInUser.role));
  }

  async function handleLogout() {
    try {
      await api.post('/auth/logout', {});
    } catch {
      // Ignore network errors on logout and clear local session
    }
    clearToken();
    setUser(null);
  }

  if (checkingSession) {
    return (
      <div className="app-container">
        <h1>CVMS Part 2 — Child Vaccination Management System</h1>
        <p className="muted-text">Checking session...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="app-container">
        <div className="top-bar">
          <div>
            <h1>CVMS Part 2 — Child Vaccination Management System</h1>
            <p className="muted-text" style={{ marginBottom: 0 }}>
              Role-Based Child Vaccination Scheduling &amp; Inventory Portal
            </p>
          </div>
        </div>
        <LoginPage onLoginSuccess={handleLoginSuccess} />
      </div>
    );
  }

  const isStaff = STAFF_ROLES.includes(user.role);

  return (
    <div className="app-container">
      <header className="top-bar">
        <div>
          <h1>CVMS Part 2 — Child Vaccination Management System</h1>
          <div className="user-badge">
            <span>
              Logged in as: <strong>{user.fullName}</strong> ({user.email})
            </span>
            <span className={`role-badge role-${user.role}`}>{user.role}</span>
            {isStaff && user.centreName && (
              <span>
                Centre: <strong>{user.centreName}</strong>
              </span>
            )}
            {user.role === 'GUARDIAN' && (
              <span>
                Guardian ID: <strong>#{user.guardianId}</strong>
              </span>
            )}
          </div>
        </div>
        <button type="button" className="btn-secondary" onClick={handleLogout}>
          Logout
        </button>
      </header>

      <nav>
        {user.role === 'ADMIN' && (
          <>
            <button
              type="button"
              className={activePage === 'master' ? 'active' : ''}
              onClick={() => setActivePage('master')}
            >
              Master Data (Centres, Vaccines, Staff, Guardians, Children)
            </button>
            <button
              type="button"
              className={activePage === 'appointments' ? 'active' : ''}
              onClick={() => setActivePage('appointments')}
            >
              Appointments &amp; Stock
            </button>
            <button
              type="button"
              className={activePage === 'book' ? 'active' : ''}
              onClick={() => setActivePage('book')}
            >
              Book Appointment
            </button>
          </>
        )}

        {user.role === 'GUARDIAN' && (
          <>
            <button
              type="button"
              className={activePage === 'book' ? 'active' : ''}
              onClick={() => setActivePage('book')}
            >
              Book Appointment
            </button>
            <button
              type="button"
              className={activePage === 'appointments' ? 'active' : ''}
              onClick={() => setActivePage('appointments')}
            >
              My Appointments &amp; Records
            </button>
            <button
              type="button"
              className={activePage === 'profile' ? 'active' : ''}
              onClick={() => setActivePage('profile')}
            >
              My Profile &amp; Children
            </button>
          </>
        )}

        {isStaff && (
          <button
            type="button"
            className={activePage === 'appointments' ? 'active' : ''}
            onClick={() => setActivePage('appointments')}
          >
            {getStaffTabLabel(user.role)}
          </button>
        )}
      </nav>

      {activePage === 'profile' && user.role === 'GUARDIAN' && <GuardianProfilePage user={user} />}
      {activePage === 'book' && (user.role === 'ADMIN' || user.role === 'GUARDIAN') && (
        <BookAppointmentPage user={user} />
      )}
      {activePage === 'appointments' && <AppointmentsStockPage user={user} />}
      {activePage === 'master' && user.role === 'ADMIN' && <MasterDataPage />}
    </div>
  );
}

export default App;
