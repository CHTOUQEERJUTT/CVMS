import { useEffect, useState } from 'react';
import { api } from '../api';

function GuardianProfilePage({ user }) {
  const [profile, setProfile] = useState(null);
  const [children, setChildren] = useState([]);
  const [childForm, setChildForm] = useState({
    fullName: '',
    dateOfBirth: '',
    gender: 'Male',
    bloodGroup: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  async function loadProfileAndChildren() {
    try {
      const [guardianData, childrenData] = await Promise.all([
        api.get('/guardians'),
        api.get('/children'),
      ]);
      setProfile(guardianData[0] || user);
      setChildren(childrenData);
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    loadProfileAndChildren();
  }, [user]);

  async function handleRegisterChild(e) {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSubmitting(true);
    try {
      const created = await api.post('/children', childForm);
      setSuccess(`Child #${created.childId} (${created.fullName}) registered to your account.`);
      setChildForm({ fullName: '', dateOfBirth: '', gender: 'Male', bloodGroup: '' });
      await loadProfileAndChildren();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <h2>My Profile &amp; Children</h2>

      {error && <p className="error-text">Error: {error}</p>}
      {success && <p className="success-text">{success}</p>}

      {profile && (
        <div className="info-box">
          <div>
            <strong>Guardian ID:</strong> #{profile.guardianId}
          </div>
          <div>
            <strong>Full Name:</strong> {profile.fullName}
          </div>
          <div>
            <strong>Email:</strong> {profile.email}
          </div>
          <div>
            <strong>CNIC:</strong> {profile.cnic}
          </div>
          <div>
            <strong>Phone:</strong> {profile.phoneNo}
          </div>
          <div>
            <strong>Address:</strong> {profile.address || '-'}
          </div>
        </div>
      )}

      <h3>Register a New Child</h3>
      <form onSubmit={handleRegisterChild}>
        <div className="form-row">
          <label htmlFor="profileChildName">Full Name:</label>
          <input
            id="profileChildName"
            value={childForm.fullName}
            onChange={(e) => setChildForm({ ...childForm, fullName: e.target.value })}
            placeholder="Child's full name"
            required
          />
        </div>
        <div className="form-row">
          <label htmlFor="profileChildDob">Date of Birth:</label>
          <input
            id="profileChildDob"
            type="date"
            value={childForm.dateOfBirth}
            onChange={(e) => setChildForm({ ...childForm, dateOfBirth: e.target.value })}
            required
          />
        </div>
        <div className="form-row">
          <label htmlFor="profileChildGender">Gender:</label>
          <select
            id="profileChildGender"
            value={childForm.gender}
            onChange={(e) => setChildForm({ ...childForm, gender: e.target.value })}
          >
            <option value="Male">Male</option>
            <option value="Female">Female</option>
            <option value="Other">Other</option>
          </select>
        </div>
        <div className="form-row">
          <label htmlFor="profileChildBlood">Blood Group:</label>
          <input
            id="profileChildBlood"
            value={childForm.bloodGroup}
            onChange={(e) => setChildForm({ ...childForm, bloodGroup: e.target.value })}
            placeholder="e.g. O+ (optional)"
          />
        </div>
        <button type="submit" disabled={submitting}>
          {submitting ? 'Registering...' : 'Register Child'}
        </button>
      </form>

      <h3>My Children</h3>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Child ID</th>
              <th>Full Name</th>
              <th>Date of Birth</th>
              <th>Gender</th>
              <th>Blood Group</th>
            </tr>
          </thead>
          <tbody>
            {children.length === 0 ? (
              <tr>
                <td colSpan="5">No children registered under your account yet.</td>
              </tr>
            ) : (
              children.map((c) => (
                <tr key={c.childId}>
                  <td>{c.childId}</td>
                  <td>{c.fullName}</td>
                  <td>{String(c.dateOfBirth).slice(0, 10)}</td>
                  <td>{c.gender}</td>
                  <td>{c.bloodGroup || '-'}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default GuardianProfilePage;
