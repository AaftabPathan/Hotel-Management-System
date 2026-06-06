const db = require('../config/db');

// List housekeeping tasks (Staff/Admin)
async function getCleaningTasks(req, res, next) {
  try {
    const tasks = await db.query(
      `SELECT h.*, r.room_number, rt.name as room_type, s.first_name as housekeeper_first, s.last_name as housekeeper_last
       FROM housekeeping h
       JOIN rooms r ON h.room_id = r.id
       JOIN room_types rt ON r.room_type_id = rt.id
       LEFT JOIN staff s ON h.staff_id = s.id
       ORDER BY h.scheduled_time ASC`
    );
    res.json(tasks);
  } catch (err) {
    next(err);
  }
}

// Assign housekeeping task to staff
async function assignCleaningTask(req, res, next) {
  const { id } = req.params; // Housekeeping ID
  const { staff_id } = req.body;
  try {
    const task = await db.query('SELECT id FROM housekeeping WHERE id = ?', [id]);
    if (task.length === 0) {
      return res.status(404).json({ message: 'Housekeeping task not found.' });
    }

    await db.query('UPDATE housekeeping SET staff_id = ?, cleaning_status = "Dirty" WHERE id = ?', [staff_id, id]);
    res.json({ message: 'Housekeeping task assigned successfully!' });
  } catch (err) {
    next(err);
  }
}

// Update cleaning status (Dirty, In Progress, Cleaned)
async function updateCleaningStatus(req, res, next) {
  const { id } = req.params;
  const { status, notes } = req.body; // status: 'Dirty', 'In Progress', 'Cleaned'
  try {
    const task = await db.query('SELECT * FROM housekeeping WHERE id = ?', [id]);
    if (task.length === 0) {
      return res.status(404).json({ message: 'Housekeeping task not found.' });
    }

    const updateParams = [status, notes || null];
    let sql = 'UPDATE housekeeping SET cleaning_status = ?, notes = ?';
    
    if (status === 'Cleaned') {
      sql += ', completed_time = NOW()';
    }
    
    sql += ' WHERE id = ?';
    updateParams.push(id);

    await db.query(sql, updateParams);

    // If cleaning is completed, trigger notification to inspectors
    if (status === 'Cleaned') {
      const room = await db.query(
        'SELECT r.room_number FROM rooms r JOIN housekeeping h ON h.room_id = r.id WHERE h.id = ?',
        [id]
      );
      const roomNum = room[0]?.room_number || '';
      console.log(`Room ${roomNum} is marked as Cleaned. Awaiting manager inspection.`);
    }

    res.json({ message: `Cleaning status updated to: ${status}.` });
  } catch (err) {
    next(err);
  }
}

// Submit inspection report (Passed or Failed)
async function submitInspectionReport(req, res, next) {
  const { id } = req.params; // Housekeeping ID
  const { inspection_status, notes } = req.body; // Passed, Failed

  try {
    const tasks = await db.query('SELECT * FROM housekeeping WHERE id = ?', [id]);
    if (tasks.length === 0) {
      return res.status(404).json({ message: 'Housekeeping task not found.' });
    }
    const task = tasks[0];

    // Find staff record of logged in user
    const inspectors = await db.query('SELECT id FROM staff WHERE user_id = ?', [req.user.id]);
    const inspectorId = inspectors[0]?.id || null;

    await db.query(
      'UPDATE housekeeping SET inspection_status = ?, inspector_id = ?, notes = ? WHERE id = ?',
      [inspection_status, inspectorId, notes || task.notes, id]
    );

    if (inspection_status === 'Passed') {
      // Room status is updated to Available
      await db.query('UPDATE rooms SET status = "Available" WHERE id = ?', [task.room_id]);
    } else {
      // Room status remains Cleaning, but set cleaning status back to Dirty
      await db.query('UPDATE housekeeping SET cleaning_status = "Dirty", inspection_status = "Pending" WHERE id = ?', [id]);
    }

    res.json({ message: `Inspection submitted: ${inspection_status}.` });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getCleaningTasks,
  assignCleaningTask,
  updateCleaningStatus,
  submitInspectionReport
};
