// Input validation middleware
const validateEmail = (email) => {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
};

const validationRules = {
  register: (req, res, next) => {
    const { username, email, password, first_name, last_name } = req.body;
    if (!username || !email || !password || !first_name || !last_name) {
      return res.status(400).json({ message: 'All fields (username, email, password, first_name, last_name) are required.' });
    }
    if (!validateEmail(email)) {
      return res.status(400).json({ message: 'Please provide a valid email address.' });
    }
    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters long.' });
    }
    next();
  },

  login: (req, res, next) => {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ message: 'Username and password are required.' });
    }
    next();
  },

  booking: (req, res, next) => {
    const { room_id, check_in_date, check_out_date } = req.body;
    if (!room_id || !check_in_date || !check_out_date) {
      return res.status(400).json({ message: 'Room ID, check-in date, and check-out date are required.' });
    }

    const checkIn = new Date(check_in_date);
    const checkOut = new Date(check_out_date);
    const today = new Date();
    today.setHours(0,0,0,0);

    if (isNaN(checkIn.getTime()) || isNaN(checkOut.getTime())) {
      return res.status(400).json({ message: 'Invalid check-in or check-out date format.' });
    }

    if (checkIn < today) {
      return res.status(400).json({ message: 'Check-in date cannot be in the past.' });
    }

    if (checkIn >= checkOut) {
      return res.status(400).json({ message: 'Check-out date must be after check-in date.' });
    }

    next();
  },

  room: (req, res, next) => {
    const { room_number, room_type_id, status } = req.body;
    if (!room_number || !room_type_id) {
      return res.status(400).json({ message: 'Room number and room type ID are required.' });
    }
    if (status && !['Available', 'Occupied', 'Cleaning', 'Maintenance'].includes(status)) {
      return res.status(400).json({ message: 'Invalid room status.' });
    }
    next();
  },

  payment: (req, res, next) => {
    const { booking_id, amount, payment_method } = req.body;
    if (!booking_id || !amount || !payment_method) {
      return res.status(400).json({ message: 'Booking ID, amount, and payment method are required.' });
    }
    if (isNaN(amount) || amount <= 0) {
      return res.status(400).json({ message: 'Amount must be a positive number.' });
    }
    if (!['Credit Card', 'Debit Card', 'UPI', 'Net Banking', 'Cash'].includes(payment_method)) {
      return res.status(400).json({ message: 'Invalid payment method.' });
    }
    next();
  }
};

module.exports = validationRules;
