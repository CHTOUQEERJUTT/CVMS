import { useEffect, useState } from 'react';
import { api } from '../api';

function AppointmentsStockPage({ user }) {
  const role = user.role;
  const isAdmin = role === 'ADMIN';
  const isGuardian = role === 'GUARDIAN';
  const isIncharge = role === 'CENTRE_INCHARGE';
  const isMedical = role === 'MEDICAL';
  const isStockkeeper = role === 'STOCKKEEPER';

  const canComplete = isAdmin || isMedical;
  const canCancel = isAdmin || isIncharge;
  const showAppointmentActions = canComplete || canCancel;

  const canViewRecords = isAdmin || isGuardian || isIncharge || isMedical;
  const canViewStock = isAdmin || isIncharge || isStockkeeper;
  const canEditStock = isAdmin || isStockkeeper;

  const [appointments, setAppointments] = useState([]);
  const [records, setRecords] = useState([]);
  const [stocks, setStocks] = useState([]);
  const [centres, setCentres] = useState([]);
  const [vaccines, setVaccines] = useState([]);

  const [stockDrafts, setStockDrafts] = useState({});
  const [newStock, setNewStock] = useState({
    centreId: isStockkeeper ? String(user.centreId) : '',
    vaccineId: '',
    quantity: '10',
    expiryDate: '2027-12-31',
  });

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  async function loadAll() {
    try {
      const apptPromise = api.get('/appointments');
      const recPromise = canViewRecords ? api.get('/vaccination-records') : Promise.resolve([]);
      const stockPromise = canViewStock ? api.get('/stock') : Promise.resolve([]);
      const centrePromise = canEditStock ? api.get('/centres') : Promise.resolve([]);
      const vaccinePromise = canEditStock ? api.get('/vaccines') : Promise.resolve([]);

      const [apptData, recData, stockData, centreData, vaccineData] = await Promise.all([
        apptPromise,
        recPromise,
        stockPromise,
        centrePromise,
        vaccinePromise,
      ]);

      setAppointments(apptData);
      setRecords(recData);
      setStocks(stockData);
      setCentres(centreData);
      setVaccines(vaccineData);

      if (canEditStock) {
        const drafts = {};
        stockData.forEach((row) => {
          drafts[row.stockId] = String(row.quantity);
        });
        setStockDrafts(drafts);

        setNewStock((prev) => ({
          ...prev,
          centreId: isStockkeeper
            ? String(user.centreId)
            : prev.centreId || (centreData[0] ? String(centreData[0].centreId) : ''),
          vaccineId: prev.vaccineId || (vaccineData[0] ? String(vaccineData[0].vaccineId) : ''),
        }));
      }
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    loadAll();
  }, [user]);

  async function handleStatusChange(appointmentId, status) {
    setError('');
    setSuccess('');
    try {
      const result = await api.patch(`/appointments/${appointmentId}/status`, { status });
      if (status === 'COMPLETED' && result.vaccinationRecord) {
        setSuccess(
          `Appointment #${appointmentId} marked COMPLETED. Created Vaccination Record #${result.vaccinationRecord.recordId} (Dose ${result.vaccinationRecord.doseNumber}).`
        );
      } else {
        setSuccess(`Appointment #${appointmentId} marked CANCELLED and stock restored.`);
      }
      await loadAll();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleUpdateStock(stockId) {
    setError('');
    setSuccess('');
    try {
      const quantity = Number(stockDrafts[stockId]);
      await api.put(`/stock/${stockId}`, { quantity });
      setSuccess(`Stock #${stockId} updated to quantity ${quantity}.`);
      await loadAll();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleCreateStock(e) {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      await api.post('/stock', {
        centreId: isStockkeeper ? Number(user.centreId) : Number(newStock.centreId),
        vaccineId: Number(newStock.vaccineId),
        quantity: Number(newStock.quantity),
        expiryDate: newStock.expiryDate,
      });
      setSuccess('Centre vaccine stock saved.');
      await loadAll();
    } catch (err) {
      setError(err.message);
    }
  }

  function getHeading() {
    if (isGuardian) return 'My Appointments & Vaccination Records';
    if (isIncharge) return `Centre In-Charge Overview (${user.centreName})`;
    if (isMedical) return `Clinical Vaccination Queue (${user.centreName})`;
    if (isStockkeeper) return `Vaccine Inventory & Centre Appointments (${user.centreName})`;
    return 'All Appointments & Centre Vaccine Stock';
  }

  return (
    <div>
      <h2>{getHeading()}</h2>

      {error && <p className="error-text">Error: {error}</p>}
      {success && <p className="success-text">{success}</p>}

      <h3>{isGuardian ? "My Children's Appointments" : 'Appointments'}</h3>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Child</th>
              <th>Guardian</th>
              <th>Centre</th>
              <th>Vaccine</th>
              <th>Date</th>
              <th>Time Slot</th>
              <th>Status</th>
              {showAppointmentActions && <th>Actions</th>}
            </tr>
          </thead>
          <tbody>
            {appointments.length === 0 ? (
              <tr>
                <td colSpan={showAppointmentActions ? '9' : '8'}>No appointments found.</td>
              </tr>
            ) : (
              appointments.map((appt) => (
                <tr key={appt.appointmentId}>
                  <td>{appt.appointmentId}</td>
                  <td>
                    #{appt.childId} {appt.childName}
                  </td>
                  <td>{appt.guardianName}</td>
                  <td>{appt.centreName}</td>
                  <td>{appt.vaccineName}</td>
                  <td>{appt.appointmentDate}</td>
                  <td>{appt.timeSlot}</td>
                  <td>
                    <span className={`badge badge-${appt.status}`}>{appt.status}</span>
                  </td>
                  {showAppointmentActions && (
                    <td style={{ whiteSpace: 'nowrap' }}>
                      {appt.status === 'PENDING' ? (
                        <>
                          {canComplete && (
                            <button
                              type="button"
                              className="btn-sm"
                              onClick={() => handleStatusChange(appt.appointmentId, 'COMPLETED')}
                            >
                              Complete
                            </button>
                          )}
                          {canCancel && (
                            <button
                              type="button"
                              className="btn-danger btn-sm"
                              onClick={() => handleStatusChange(appt.appointmentId, 'CANCELLED')}
                            >
                              Cancel
                            </button>
                          )}
                        </>
                      ) : (
                        '-'
                      )}
                    </td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {canViewRecords && (
        <>
          <h3>Vaccination Records (Created when Appointments are Completed)</h3>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Record ID</th>
                  <th>Appointment ID</th>
                  <th>Child</th>
                  <th>Vaccine</th>
                  <th>Dose #</th>
                  <th>Administered By</th>
                  <th>Date</th>
                  <th>Remarks</th>
                </tr>
              </thead>
              <tbody>
                {records.length === 0 ? (
                  <tr>
                    <td colSpan="8">No vaccination records yet.</td>
                  </tr>
                ) : (
                  records.map((rec) => (
                    <tr key={rec.recordId}>
                      <td>{rec.recordId}</td>
                      <td>{rec.appointmentId}</td>
                      <td>{rec.childName}</td>
                      <td>{rec.vaccineName}</td>
                      <td>{rec.doseNumber}</td>
                      <td>{rec.staffName}</td>
                      <td>{new Date(rec.administeredAt).toLocaleString()}</td>
                      <td>{rec.remarks}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </>
      )}

      {canViewStock && (
        <>
          <h3>
            {isIncharge
              ? `Centre Vaccine Stock (${user.centreName} — Read-Only)`
              : isStockkeeper
                ? `Centre Vaccine Stock (${user.centreName})`
                : 'Centre Vaccine Stock'}
          </h3>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Stock ID</th>
                  <th>Centre</th>
                  <th>Vaccine</th>
                  <th>Expiry Date</th>
                  <th>Quantity</th>
                  {canEditStock && <th>Update</th>}
                </tr>
              </thead>
              <tbody>
                {stocks.length === 0 ? (
                  <tr>
                    <td colSpan={canEditStock ? '6' : '5'}>No stock records found.</td>
                  </tr>
                ) : (
                  stocks.map((row) => (
                    <tr key={row.stockId}>
                      <td>{row.stockId}</td>
                      <td>{row.centreName}</td>
                      <td>{row.vaccineName}</td>
                      <td>{String(row.expiryDate).slice(0, 10)}</td>
                      <td>
                        {canEditStock ? (
                          <input
                            type="number"
                            min="0"
                            value={stockDrafts[row.stockId] ?? ''}
                            onChange={(e) =>
                              setStockDrafts((prev) => ({ ...prev, [row.stockId]: e.target.value }))
                            }
                            style={{ width: '90px' }}
                          />
                        ) : (
                          <strong>{row.quantity}</strong>
                        )}
                      </td>
                      {canEditStock && (
                        <td>
                          <button
                            type="button"
                            className="btn-sm"
                            onClick={() => handleUpdateStock(row.stockId)}
                          >
                            Update
                          </button>
                        </td>
                      )}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </>
      )}

      {canEditStock && (
        <>
          <h3>Add / Set Stock for Centre &amp; Vaccine</h3>
          <form onSubmit={handleCreateStock}>
            <div className="form-row">
              <label htmlFor="stockCentre">Centre:</label>
              {isStockkeeper ? (
                <span>
                  <strong>
                    #{user.centreId} - {user.centreName}
                  </strong>
                </span>
              ) : (
                <select
                  id="stockCentre"
                  value={newStock.centreId}
                  onChange={(e) => setNewStock({ ...newStock, centreId: e.target.value })}
                  required
                >
                  {centres.map((c) => (
                    <option key={c.centreId} value={c.centreId}>
                      #{c.centreId} - {c.name}
                    </option>
                  ))}
                </select>
              )}
            </div>

            <div className="form-row">
              <label htmlFor="stockVaccine">Vaccine:</label>
              <select
                id="stockVaccine"
                value={newStock.vaccineId}
                onChange={(e) => setNewStock({ ...newStock, vaccineId: e.target.value })}
                required
              >
                {vaccines.map((v) => (
                  <option key={v.vaccineId} value={v.vaccineId}>
                    #{v.vaccineId} - {v.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-row">
              <label htmlFor="stockQty">Quantity:</label>
              <input
                id="stockQty"
                type="number"
                min="0"
                value={newStock.quantity}
                onChange={(e) => setNewStock({ ...newStock, quantity: e.target.value })}
                required
              />
            </div>

            <div className="form-row">
              <label htmlFor="stockExpiry">Expiry Date:</label>
              <input
                id="stockExpiry"
                type="date"
                value={newStock.expiryDate}
                onChange={(e) => setNewStock({ ...newStock, expiryDate: e.target.value })}
                required
              />
            </div>

            <button type="submit">Save Stock</button>
          </form>
        </>
      )}
    </div>
  );
}

export default AppointmentsStockPage;
