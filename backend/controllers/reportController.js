const db = require('../config/db');

// Get high level dashboard metrics (Counts and sums)
async function getDashboardAnalytics(req, res, next) {
  try {
    // Room states count
    const roomCounts = await db.query(
      `SELECT status, COUNT(*) as count FROM rooms GROUP BY status`
    );

    const rooms = { Available: 0, Occupied: 0, Cleaning: 0, Maintenance: 0, Total: 0 };
    roomCounts.forEach(row => {
      rooms[row.status] = row.count;
      rooms.Total += row.count;
    });

    // Customer count
    const customerCountResult = await db.query('SELECT COUNT(*) as count FROM customers');
    const totalCustomers = customerCountResult[0]?.count || 0;

    // Active bookings
    const activeBookingsResult = await db.query(
      "SELECT COUNT(*) as count FROM bookings WHERE status IN ('Confirmed', 'CheckedIn')"
    );
    const activeBookings = activeBookingsResult[0]?.count || 0;

    // Total Revenue
    const revenueResult = await db.query(
      "SELECT SUM(amount) as total FROM payments WHERE payment_status = 'Completed'"
    );
    const totalRevenue = parseFloat(revenueResult[0]?.total || 0).toFixed(2);

    res.json({
      rooms,
      totalCustomers,
      activeBookings,
      totalRevenue
    });
  } catch (err) {
    next(err);
  }
}

// Get Booking trends (Last 6 months booking counts)
async function getBookingTrends(req, res, next) {
  try {
    const trends = await db.query(
      `SELECT DATE_FORMAT(created_at, '%Y-%m') as month, COUNT(*) as bookings_count
       FROM bookings
       GROUP BY month
       ORDER BY month DESC
       LIMIT 6`
    );
    res.json(trends);
  } catch (err) {
    next(err);
  }
}

// Get Monthly Revenue reports
async function getRevenueReport(req, res, next) {
  try {
    const monthlyRev = await db.query(
      `SELECT DATE_FORMAT(payment_date, '%Y-%m') as month, SUM(amount) as revenue
       FROM payments
       WHERE payment_status = 'Completed'
       GROUP BY month
       ORDER BY month DESC`
    );

    const methodBreakdown = await db.query(
      `SELECT payment_method, SUM(amount) as total, COUNT(*) as count
       FROM payments
       WHERE payment_status = 'Completed'
       GROUP BY payment_method`
    );

    res.json({
      monthly: monthlyRev,
      methods: methodBreakdown
    });
  } catch (err) {
    next(err);
  }
}

// Get Occupancy Rate details
async function getOccupancyReport(req, res, next) {
  try {
    const totalRoomsResult = await db.query('SELECT COUNT(*) as count FROM rooms');
    const total = totalRoomsResult[0]?.count || 1;

    const occupiedRoomsResult = await db.query("SELECT COUNT(*) as count FROM rooms WHERE status = 'Occupied'");
    const occupied = occupiedRoomsResult[0]?.count || 0;

    const occupancyRate = ((occupied / total) * 100).toFixed(1);

    res.json({
      totalRooms: total,
      occupiedRooms: occupied,
      occupancyRate: parseFloat(occupancyRate)
    });
  } catch (err) {
    next(err);
  }
}

// Get Staff Performance Report
async function getStaffPerformance(req, res, next) {
  try {
    const performance = await db.query(
      `SELECT s.id as staff_id, s.first_name, s.last_name, s.role,
              COUNT(h.id) as total_tasks,
              SUM(CASE WHEN h.cleaning_status = 'Cleaned' THEN 1 ELSE 0 END) as completed_tasks,
              SUM(CASE WHEN h.inspection_status = 'Passed' THEN 1 ELSE 0 END) as passed_inspections
       FROM staff s
       LEFT JOIN housekeeping h ON s.id = h.staff_id
       GROUP BY s.id
       ORDER BY completed_tasks DESC`
    );
    res.json(performance);
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getDashboardAnalytics,
  getBookingTrends,
  getRevenueReport,
  getOccupancyReport,
  getStaffPerformance
};
