import { useEffect, useState } from 'react';
import { api } from '../api';

const TIME_SLOTS = [
  '09:00 - 10:00',
  '10:00 - 11:00',
  '11:00 - 12:00',
  '12:00 - 01:00',
  '02:00 - 03:00',
  '03:00 - 04:00',
];

function BookAppointmentPage({ user }) {
  const today = new Date().toISOString().slice(0, 10);
  const isGuardian = user.role === 'GUARDIAN';

  const [guardians, setGuardians] = useState([]);
  const [children, setChildren] = useState([]);
  const [centres, setCentres] = useState([]);
  const [vaccines, setVaccines] = useState([]);

  const [guardianId, setGuardianId] = useState(isGuardian ? String(user.guardianId) : '');
  const [childId, setChildId] = useState('');
  const [centreId, setCentreId] = useState('');
  const [vaccineId, setVaccineId] = useState('');
  const [appointmentDate, setAppointmentDate] = useState(today);
  const [timeSlot, setTimeSlot] = useState(TIME_SLOTS[0]);

  const [showRegisterChild, setShowRegisterChild] = useState(false);
  const [childForm, setChildForm] = useState({
    fullName: '',
    dateOfBirth: '',
    gender: 'Male',
    bloodGroup: '',
  });
  const [registeringChild, setRegisteringChild] = useState(false);

  const [availability, setAvailability] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    async function loadOptions() {
      try {
        const [gData, chData, ceData, vData] = await Promise.all([
          isGuardian ? Promise.resolve([]) : api.get('/guardians'),
          api.get('/children'),
          api.get('/centres'),
          api.get('/vaccines'),
        ]);

        setGuardians(gData);
        setChildren(chData);
        setCentres(ceData);
        setVaccines(vData);

        if (isGuardian) {
          setGuardianId(String(user.guardianId));
          if (chData.length > 0) setChildId(String(chData[0].childId));
        } else {
          const initialGuardianId = gData.length > 0 ? String(gData[0].guardianId) : '';
          setGuardianId(initialGuardianId);
          const firstOwnChild = chData.find((c) => String(c.guardianId) === initialGuardianId);
          if (firstOwnChild) {
            setChildId(String(firstOwnChild.childId));
          } else if (chData.length > 0) {
            setChildId(String(chData[0].childId));
          }
        }

        if (ceData.length > 0) setCentreId(String(ceData[0].centreId));
        if (vData.length > 0) setVaccineId(String(vData[0].vaccineId));
      } catch (err) {
        setError(err.message);
      }
    }
    loadOptions();
  }, [isGuardian, user.guardianId]);

  const visibleChildren = isGuardian
    ? children
    : guardianId
      ? children.filter((c) => String(c.guardianId) === String(guardianId))
      : children;

  function handleGuardianChange(nextGuardianId) {
    setGuardianId(nextGuardianId);
    const matching = children.filter((c) => String(c.guardianId) === String(nextGuardianId));
    setChildId(matching.length > 0 ? String(matching[0].childId) : '');
  }

  async function fetchAvailability(cId, ctrId, vId, date, slot) {
    if (!cId && !ctrId) return;
    try {
      const params = new URLSearchParams();
      if (cId) params.set('childId', cId);
      if (ctrId) params.set('centreId', ctrId);
      if (vId) params.set('vaccineId', vId);
      if (date) params.set('appointmentDate', date);
      if (slot) params.set('timeSlot', slot);

      const data = await api.get(`/appointments/availability?${params.toString()}`);
      setAvailability(data);
    } catch {
      setAvailability(null);
    }
  }

  useEffect(() => {
    fetchAvailability(childId, centreId, vaccineId, appointmentDate, timeSlot);
  }, [childId, centreId, vaccineId, appointmentDate, timeSlot]);

  async function handleRegisterChild(e) {
    e.preventDefault();
    setError('');
    setSuccess('');
    setRegisteringChild(true);
    try {
      const created = await api.post('/children', childForm);
      const updatedChildren = await api.get('/children');
      setChildren(updatedChildren);
      setChildId(String(created.childId));
      setChildForm({ fullName: '', dateOfBirth: '', gender: 'Male', bloodGroup: '' });
      setShowRegisterChild(false);
      setSuccess(
        `Child #${created.childId} (${created.fullName}) registered and selected for booking.`
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setRegisteringChild(false);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSubmitting(true);

    try {
      const payload = {
        childId: Number(childId),
        centreId: Number(centreId),
        vaccineId: Number(vaccineId),
        appointmentDate,
        timeSlot,
      };
      if (!isGuardian) {
        payload.guardianId = Number(guardianId);
      }

      const result = await api.post('/appointments', payload);

      setSuccess(
        `Appointment #${result.appointment.appointmentId} booked with status ${result.appointment.status}. Remaining Doses: ${result.summary.remainingDoses}/3, Remaining Daily Capacity: ${result.summary.remainingDailyCapacity}, Remaining Slot Capacity: ${result.summary.remainingSlotCapacity}/15, Stock Left: ${result.summary.remainingStock}.`
      );
      await fetchAvailability(childId, centreId, vaccineId, appointmentDate, timeSlot);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <h2>Book Vaccination Appointment</h2>

      <form onSubmit={handleSubmit}>
        <div className="form-row">
          <label htmlFor="guardianId">Guardian:</label>
          {isGuardian ? (
            <span>
              <strong>
                #{user.guardianId} - {user.fullName}
              </strong>{' '}
              (your account)
            </span>
          ) : (
            <select
              id="guardianId"
              value={guardianId}
              onChange={(e) => handleGuardianChange(e.target.value)}
              required
            >
              <option value="">-- Select Guardian --</option>
              {guardians.map((g) => (
                <option key={g.guardianId} value={g.guardianId}>
                  #{g.guardianId} - {g.fullName}
                </option>
              ))}
            </select>
          )}
        </div>

        <div className="form-row">
          <label htmlFor="childId">Child:</label>
          <select
            id="childId"
            value={childId}
            onChange={(e) => setChildId(e.target.value)}
            required
          >
            <option value="">-- Select Child --</option>
            {visibleChildren.map((c) => (
              <option key={c.childId} value={c.childId}>
                #{c.childId} - {c.fullName}
              </option>
            ))}
          </select>
          {isGuardian && (
            <button
              type="button"
              className="btn-secondary btn-sm"
              onClick={() => setShowRegisterChild((prev) => !prev)}
            >
              {showRegisterChild ? 'Close' : '+ Register Child'}
            </button>
          )}
        </div>

        <div className="form-row">
          <label htmlFor="centreId">Centre:</label>
          <select
            id="centreId"
            value={centreId}
            onChange={(e) => setCentreId(e.target.value)}
            required
          >
            <option value="">-- Select Centre --</option>
            {centres.map((ce) => (
              <option key={ce.centreId} value={ce.centreId}>
                #{ce.centreId} - {ce.name} ({ce.branchCode})
              </option>
            ))}
          </select>
        </div>

        <div className="form-row">
          <label htmlFor="vaccineId">Vaccine:</label>
          <select
            id="vaccineId"
            value={vaccineId}
            onChange={(e) => setVaccineId(e.target.value)}
            required
          >
            <option value="">-- Select Vaccine --</option>
            {vaccines.map((v) => (
              <option key={v.vaccineId} value={v.vaccineId}>
                #{v.vaccineId} - {v.name} ({v.code})
              </option>
            ))}
          </select>
        </div>

        <div className="form-row">
          <label htmlFor="appointmentDate">Date:</label>
          <input
            id="appointmentDate"
            type="date"
            value={appointmentDate}
            onChange={(e) => setAppointmentDate(e.target.value)}
            required
          />
        </div>

        <div className="form-row">
          <label htmlFor="timeSlot">Time Slot:</label>
          <select
            id="timeSlot"
            value={timeSlot}
            onChange={(e) => setTimeSlot(e.target.value)}
            required
          >
            {TIME_SLOTS.map((slot) => (
              <option key={slot} value={slot}>
                {slot}
              </option>
            ))}
          </select>
        </div>

        <div className="form-row">
          <label>Status:</label>
          <span>
            <span className="badge badge-PENDING">PENDING</span> (always assigned on new bookings)
          </span>
        </div>

        <button type="submit" disabled={submitting || !childId}>
          {submitting ? 'Booking...' : 'Book Appointment'}
        </button>
      </form>

      {isGuardian && showRegisterChild && (
        <div className="inline-subcard">
          <h3 style={{ marginTop: 0 }}>Register a New Child</h3>
          <form onSubmit={handleRegisterChild}>
            <div className="form-row">
              <label htmlFor="quickChildName">Full Name:</label>
              <input
                id="quickChildName"
                value={childForm.fullName}
                onChange={(e) => setChildForm({ ...childForm, fullName: e.target.value })}
                placeholder="Child's full name"
                required
              />
            </div>
            <div className="form-row">
              <label htmlFor="quickChildDob">Date of Birth:</label>
              <input
                id="quickChildDob"
                type="date"
                value={childForm.dateOfBirth}
                onChange={(e) => setChildForm({ ...childForm, dateOfBirth: e.target.value })}
                required
              />
            </div>
            <div className="form-row">
              <label htmlFor="quickChildGender">Gender:</label>
              <select
                id="quickChildGender"
                value={childForm.gender}
                onChange={(e) => setChildForm({ ...childForm, gender: e.target.value })}
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div className="form-row">
              <label htmlFor="quickChildBlood">Blood Group:</label>
              <input
                id="quickChildBlood"
                value={childForm.bloodGroup}
                onChange={(e) => setChildForm({ ...childForm, bloodGroup: e.target.value })}
                placeholder="e.g. O+ (optional)"
              />
            </div>
            <button type="submit" disabled={registeringChild}>
              {registeringChild ? 'Registering...' : 'Save Child'}
            </button>
          </form>
        </div>
      )}

      {availability && (
        <div className="info-box">
          <div>
            <strong>Doses Remaining (Child):</strong>{' '}
            {availability.remainingDoses !== null
              ? `${availability.remainingDoses} / ${availability.maxDosesPerChild}`
              : '-'}
          </div>
          <div>
            <strong>Remaining Daily Capacity (Centre):</strong>{' '}
            {availability.remainingDailyCapacity !== null
              ? `${availability.remainingDailyCapacity} / ${availability.dailyCapacity}`
              : '-'}
          </div>
          <div>
            <strong>Remaining Time-Slot Capacity:</strong>{' '}
            {availability.remainingSlotCapacity !== null
              ? `${availability.remainingSlotCapacity} / ${availability.maxBookingsPerSlot}`
              : '-'}
          </div>
          <div>
            <strong>Current Stock at Centre:</strong>{' '}
            {availability.stockQuantity !== null ? `${availability.stockQuantity} doses` : '-'}
          </div>
        </div>
      )}

      {error && <p className="error-text">Error: {error}</p>}
      {success && <p className="success-text">{success}</p>}
    </div>
  );
}

export default BookAppointmentPage;
