import { useEffect, useState } from 'react';
import { api } from '../api';

function MasterDataPage() {
  const [guardians, setGuardians] = useState([]);
  const [children, setChildren] = useState([]);
  const [centres, setCentres] = useState([]);
  const [vaccines, setVaccines] = useState([]);
  const [staffList, setStaffList] = useState([]);

  const [guardianForm, setGuardianForm] = useState({
    fullName: '',
    cnic: '',
    phoneNo: '',
    address: '',
    email: '',
    password: '',
  });

  const [childForm, setChildForm] = useState({
    guardianId: '',
    fullName: '',
    dateOfBirth: '',
    gender: 'Male',
    bloodGroup: '',
  });

  const [centreForm, setCentreForm] = useState({
    name: '',
    branchCode: '',
    address: '',
    dailyCapacity: '50',
    status: 'ACTIVE',
  });

  const [vaccineForm, setVaccineForm] = useState({
    name: '',
    code: '',
    dosesRequired: '1',
    minAgeDays: '0',
    intervalDays: '0',
  });

  const [staffForm, setStaffForm] = useState({
    centreId: '',
    fullName: '',
    cnic: '',
    phoneNo: '',
    role: 'MEDICAL',
    staffType: 'Medical Officer',
    salary: '70000',
    email: '',
    password: '',
  });

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  async function loadAll() {
    try {
      const [gData, chData, ceData, vData, sData] = await Promise.all([
        api.get('/guardians'),
        api.get('/children'),
        api.get('/centres'),
        api.get('/vaccines'),
        api.get('/staff'),
      ]);
      setGuardians(gData);
      setChildren(chData);
      setCentres(ceData);
      setVaccines(vData);
      setStaffList(sData);

      setChildForm((prev) => ({
        ...prev,
        guardianId: prev.guardianId || (gData[0] ? String(gData[0].guardianId) : ''),
      }));
      setStaffForm((prev) => ({
        ...prev,
        centreId: prev.centreId || (ceData[0] ? String(ceData[0].centreId) : ''),
      }));
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    loadAll();
  }, []);

  async function handleAddGuardian(e) {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      const created = await api.post('/guardians', guardianForm);
      setSuccess(`Guardian #${created.guardianId} (${created.fullName}) added.`);
      setGuardianForm({ fullName: '', cnic: '', phoneNo: '', address: '', email: '', password: '' });
      await loadAll();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleAddChild(e) {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      const created = await api.post('/children', {
        ...childForm,
        guardianId: Number(childForm.guardianId),
      });
      setSuccess(`Child #${created.childId} (${created.fullName}) added.`);
      setChildForm((prev) => ({
        ...prev,
        fullName: '',
        dateOfBirth: '',
        bloodGroup: '',
      }));
      await loadAll();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleAddCentre(e) {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      const created = await api.post('/centres', {
        ...centreForm,
        dailyCapacity: Number(centreForm.dailyCapacity),
      });
      setSuccess(`Centre #${created.centreId} (${created.name}) added.`);
      setCentreForm({ name: '', branchCode: '', address: '', dailyCapacity: '50', status: 'ACTIVE' });
      await loadAll();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleAddVaccine(e) {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      const created = await api.post('/vaccines', {
        ...vaccineForm,
        dosesRequired: Number(vaccineForm.dosesRequired),
        minAgeDays: Number(vaccineForm.minAgeDays),
        intervalDays: Number(vaccineForm.intervalDays),
      });
      setSuccess(`Vaccine #${created.vaccineId} (${created.name}) added.`);
      setVaccineForm({ name: '', code: '', dosesRequired: '1', minAgeDays: '0', intervalDays: '0' });
      await loadAll();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleAddStaff(e) {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      const created = await api.post('/staff', {
        ...staffForm,
        centreId: Number(staffForm.centreId),
        salary: Number(staffForm.salary),
      });
      setSuccess(`Staff #${created.staffId} (${created.fullName}) added.`);
      setStaffForm((prev) => ({
        ...prev,
        fullName: '',
        cnic: '',
        phoneNo: '',
        email: '',
        password: '',
      }));
      await loadAll();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div>
      <h2>Guardians, Children, Centres, Vaccines &amp; Staff</h2>

      {error && <p className="error-text">Error: {error}</p>}
      {success && <p className="success-text">{success}</p>}

      <h3>1. Guardians</h3>
      <form onSubmit={handleAddGuardian}>
        <div className="form-row">
          <label>Full Name:</label>
          <input
            value={guardianForm.fullName}
            onChange={(e) => setGuardianForm({ ...guardianForm, fullName: e.target.value })}
            required
          />
        </div>
        <div className="form-row">
          <label>CNIC:</label>
          <input
            value={guardianForm.cnic}
            onChange={(e) => setGuardianForm({ ...guardianForm, cnic: e.target.value })}
            placeholder="35201-0000000-0"
            required
          />
        </div>
        <div className="form-row">
          <label>Phone No:</label>
          <input
            value={guardianForm.phoneNo}
            onChange={(e) => setGuardianForm({ ...guardianForm, phoneNo: e.target.value })}
            required
          />
        </div>
        <div className="form-row">
          <label>Email:</label>
          <input
            type="email"
            value={guardianForm.email}
            onChange={(e) => setGuardianForm({ ...guardianForm, email: e.target.value })}
            required
          />
        </div>
        <div className="form-row">
          <label>Address:</label>
          <input
            value={guardianForm.address}
            onChange={(e) => setGuardianForm({ ...guardianForm, address: e.target.value })}
          />
        </div>
        <div className="form-row">
          <label>Password:</label>
          <input
            type="password"
            value={guardianForm.password}
            onChange={(e) => setGuardianForm({ ...guardianForm, password: e.target.value })}
          />
        </div>
        <button type="submit">Add Guardian</button>
      </form>

      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Full Name</th>
            <th>CNIC</th>
            <th>Phone</th>
            <th>Email</th>
            <th>Address</th>
          </tr>
        </thead>
        <tbody>
          {guardians.map((g) => (
            <tr key={g.guardianId}>
              <td>{g.guardianId}</td>
              <td>{g.fullName}</td>
              <td>{g.cnic}</td>
              <td>{g.phoneNo}</td>
              <td>{g.email}</td>
              <td>{g.address}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <h3>2. Children</h3>
      <form onSubmit={handleAddChild}>
        <div className="form-row">
          <label>Guardian:</label>
          <select
            value={childForm.guardianId}
            onChange={(e) => setChildForm({ ...childForm, guardianId: e.target.value })}
            required
          >
            <option value="">-- Select Guardian --</option>
            {guardians.map((g) => (
              <option key={g.guardianId} value={g.guardianId}>
                #{g.guardianId} - {g.fullName}
              </option>
            ))}
          </select>
        </div>
        <div className="form-row">
          <label>Full Name:</label>
          <input
            value={childForm.fullName}
            onChange={(e) => setChildForm({ ...childForm, fullName: e.target.value })}
            required
          />
        </div>
        <div className="form-row">
          <label>Date of Birth:</label>
          <input
            type="date"
            value={childForm.dateOfBirth}
            onChange={(e) => setChildForm({ ...childForm, dateOfBirth: e.target.value })}
            required
          />
        </div>
        <div className="form-row">
          <label>Gender:</label>
          <select
            value={childForm.gender}
            onChange={(e) => setChildForm({ ...childForm, gender: e.target.value })}
          >
            <option value="Male">Male</option>
            <option value="Female">Female</option>
            <option value="Other">Other</option>
          </select>
        </div>
        <div className="form-row">
          <label>Blood Group:</label>
          <input
            value={childForm.bloodGroup}
            onChange={(e) => setChildForm({ ...childForm, bloodGroup: e.target.value })}
            placeholder="O+"
          />
        </div>
        <button type="submit">Add Child</button>
      </form>

      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Full Name</th>
            <th>Guardian</th>
            <th>DOB</th>
            <th>Gender</th>
            <th>Blood Group</th>
          </tr>
        </thead>
        <tbody>
          {children.map((c) => (
            <tr key={c.childId}>
              <td>{c.childId}</td>
              <td>{c.fullName}</td>
              <td>
                #{c.guardianId} ({c.guardianName})
              </td>
              <td>{String(c.dateOfBirth).slice(0, 10)}</td>
              <td>{c.gender}</td>
              <td>{c.bloodGroup || '-'}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <h3>3. Centres</h3>
      <form onSubmit={handleAddCentre}>
        <div className="form-row">
          <label>Centre Name:</label>
          <input
            value={centreForm.name}
            onChange={(e) => setCentreForm({ ...centreForm, name: e.target.value })}
            required
          />
        </div>
        <div className="form-row">
          <label>Branch Code:</label>
          <input
            value={centreForm.branchCode}
            onChange={(e) => setCentreForm({ ...centreForm, branchCode: e.target.value })}
            placeholder="LHR-03"
            required
          />
        </div>
        <div className="form-row">
          <label>Address:</label>
          <input
            value={centreForm.address}
            onChange={(e) => setCentreForm({ ...centreForm, address: e.target.value })}
            required
          />
        </div>
        <div className="form-row">
          <label>Daily Capacity:</label>
          <input
            type="number"
            min="1"
            value={centreForm.dailyCapacity}
            onChange={(e) => setCentreForm({ ...centreForm, dailyCapacity: e.target.value })}
            required
          />
        </div>
        <button type="submit">Add Centre</button>
      </form>

      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Branch Code</th>
            <th>Address</th>
            <th>Daily Capacity</th>
            <th>Status</th>
            <th>Incharge Staff ID</th>
          </tr>
        </thead>
        <tbody>
          {centres.map((ce) => (
            <tr key={ce.centreId}>
              <td>{ce.centreId}</td>
              <td>{ce.name}</td>
              <td>{ce.branchCode}</td>
              <td>{ce.address}</td>
              <td>{ce.dailyCapacity}</td>
              <td>{ce.status}</td>
              <td>{ce.inchargeStaffId || '-'}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <h3>4. Vaccines</h3>
      <form onSubmit={handleAddVaccine}>
        <div className="form-row">
          <label>Vaccine Name:</label>
          <input
            value={vaccineForm.name}
            onChange={(e) => setVaccineForm({ ...vaccineForm, name: e.target.value })}
            required
          />
        </div>
        <div className="form-row">
          <label>Code:</label>
          <input
            value={vaccineForm.code}
            onChange={(e) => setVaccineForm({ ...vaccineForm, code: e.target.value })}
            placeholder="VAC-HEP"
            required
          />
        </div>
        <div className="form-row">
          <label>Doses Required:</label>
          <input
            type="number"
            min="1"
            value={vaccineForm.dosesRequired}
            onChange={(e) => setVaccineForm({ ...vaccineForm, dosesRequired: e.target.value })}
          />
        </div>
        <div className="form-row">
          <label>Min Age (Days):</label>
          <input
            type="number"
            min="0"
            value={vaccineForm.minAgeDays}
            onChange={(e) => setVaccineForm({ ...vaccineForm, minAgeDays: e.target.value })}
          />
        </div>
        <div className="form-row">
          <label>Interval (Days):</label>
          <input
            type="number"
            min="0"
            value={vaccineForm.intervalDays}
            onChange={(e) => setVaccineForm({ ...vaccineForm, intervalDays: e.target.value })}
          />
        </div>
        <button type="submit">Add Vaccine</button>
      </form>

      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Code</th>
            <th>Doses Required</th>
            <th>Min Age Days</th>
            <th>Interval Days</th>
          </tr>
        </thead>
        <tbody>
          {vaccines.map((v) => (
            <tr key={v.vaccineId}>
              <td>{v.vaccineId}</td>
              <td>{v.name}</td>
              <td>{v.code}</td>
              <td>{v.dosesRequired}</td>
              <td>{v.minAgeDays}</td>
              <td>{v.intervalDays}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <h3>5. Staff</h3>
      <form onSubmit={handleAddStaff}>
        <div className="form-row">
          <label>Centre:</label>
          <select
            value={staffForm.centreId}
            onChange={(e) => setStaffForm({ ...staffForm, centreId: e.target.value })}
            required
          >
            <option value="">-- Select Centre --</option>
            {centres.map((c) => (
              <option key={c.centreId} value={c.centreId}>
                #{c.centreId} - {c.name}
              </option>
            ))}
          </select>
        </div>
        <div className="form-row">
          <label>Full Name:</label>
          <input
            value={staffForm.fullName}
            onChange={(e) => setStaffForm({ ...staffForm, fullName: e.target.value })}
            required
          />
        </div>
        <div className="form-row">
          <label>CNIC:</label>
          <input
            value={staffForm.cnic}
            onChange={(e) => setStaffForm({ ...staffForm, cnic: e.target.value })}
            required
          />
        </div>
        <div className="form-row">
          <label>Phone No:</label>
          <input
            value={staffForm.phoneNo}
            onChange={(e) => setStaffForm({ ...staffForm, phoneNo: e.target.value })}
            required
          />
        </div>
        <div className="form-row">
          <label>Staff Role:</label>
          <select
            value={staffForm.role}
            onChange={(e) => setStaffForm({ ...staffForm, role: e.target.value })}
            required
          >
            <option value="CENTRE_INCHARGE">CENTRE_INCHARGE</option>
            <option value="MEDICAL">MEDICAL</option>
            <option value="STOCKKEEPER">STOCKKEEPER</option>
          </select>
        </div>
        <div className="form-row">
          <label>Staff Type / Title:</label>
          <input
            value={staffForm.staffType}
            onChange={(e) => setStaffForm({ ...staffForm, staffType: e.target.value })}
            required
          />
        </div>
        <div className="form-row">
          <label>Email:</label>
          <input
            type="email"
            value={staffForm.email}
            onChange={(e) => setStaffForm({ ...staffForm, email: e.target.value })}
            required
          />
        </div>
        <div className="form-row">
          <label>Password:</label>
          <input
            type="password"
            value={staffForm.password}
            onChange={(e) => setStaffForm({ ...staffForm, password: e.target.value })}
            placeholder="Defaults to staff123"
          />
        </div>
        <button type="submit">Add Staff</button>
      </form>

      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Centre ID</th>
            <th>Full Name</th>
            <th>Role</th>
            <th>Type</th>
            <th>Phone</th>
            <th>Email</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {staffList.map((s) => (
            <tr key={s.staffId}>
              <td>{s.staffId}</td>
              <td>{s.centreId}</td>
              <td>{s.fullName}</td>
              <td>
                <span className={`role-badge role-${s.role || 'MEDICAL'}`}>
                  {s.role || 'MEDICAL'}
                </span>
              </td>
              <td>{s.staffType}</td>
              <td>{s.phoneNo}</td>
              <td>{s.email}</td>
              <td>{s.status}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default MasterDataPage;
