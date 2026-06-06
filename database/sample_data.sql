-- MySQL Sample Data for Hotel Management System
-- Default password for all seeded accounts is 'password123'
-- Hashed using bcrypt: $2a$10$vI8aWBndcE4WlWn7P6G0EepgT8616/bW8o2dD23p32yD5aM5O3C9y

USE hotel_management;

-- 1. Users Setup (Seed admin, manager, receptionist, customer, housekeeper)
INSERT INTO users (username, email, password_hash, role, status) VALUES
('admin', 'admin@granddeluxe.com', '$2a$10$vI8aWBndcE4WlWn7P6G0EepgT8616/bW8o2dD23p32yD5aM5O3C9y', 'admin', 'active'),
('manager1', 'manager1@granddeluxe.com', '$2a$10$vI8aWBndcE4WlWn7P6G0EepgT8616/bW8o2dD23p32yD5aM5O3C9y', 'manager', 'active'),
('receptionist1', 'receptionist1@granddeluxe.com', '$2a$10$vI8aWBndcE4WlWn7P6G0EepgT8616/bW8o2dD23p32yD5aM5O3C9y', 'receptionist', 'active'),
('housekeeper1', 'housekeeper1@granddeluxe.com', '$2a$10$vI8aWBndcE4WlWn7P6G0EepgT8616/bW8o2dD23p32yD5aM5O3C9y', 'customer', 'active'), -- User entry for staff
('johndoe', 'johndoe@gmail.com', '$2a$10$vI8aWBndcE4WlWn7P6G0EepgT8616/bW8o2dD23p32yD5aM5O3C9y', 'customer', 'active'),
('janedoe', 'janedoe@gmail.com', '$2a$10$vI8aWBndcE4WlWn7P6G0EepgT8616/bW8o2dD23p32yD5aM5O3C9y', 'customer', 'active');

-- 2. Customers Details
INSERT INTO customers (user_id, first_name, last_name, phone, address, loyalty_points) VALUES
(5, 'John', 'Doe', '+1234567890', '123 Luxury Lane, NY', 120),
(6, 'Jane', 'Doe', '+1987654321', '456 Garden St, CA', 50);

-- 3. Room Types
INSERT INTO room_types (name, base_price, capacity, description, amenities, images) VALUES
('Standard Room', 99.00, 2, 'Cozy room with queen-sized bed, perfect for individuals or couples.', 'WiFi, AC, TV, Coffee Maker, Toiletries', 'assets/images/rooms/standard.jpg'),
('Deluxe Room', 149.00, 2, 'Spacious room with king-sized bed, city view, and extra working space.', 'WiFi, AC, Smart TV, Coffee Maker, Mini Bar, Toiletries', 'assets/images/rooms/deluxe.jpg'),
('Suite Room', 249.00, 4, 'Luxurious suite featuring a separate living room area, private balcony, and king bed.', 'WiFi, AC, 2x Smart TV, Coffee Maker, Mini Bar, Bathtub, Safe Box', 'assets/images/rooms/suite.jpg'),
('Family Room', 199.00, 4, 'Generously sized room featuring two double beds, tailored for families.', 'WiFi, AC, TV, Coffee Maker, Mini Fridge, Kid Friendly Amenities', 'assets/images/rooms/family.jpg'),
('Executive Room', 299.00, 2, 'Premium room with skyline view, lounge access, and executive business amenities.', 'WiFi, AC, Smart TV, Espresso Machine, Mini Bar, Bathtub, Safe Box, Office Desk', 'assets/images/rooms/executive.jpg');

-- 4. Rooms Inventory
INSERT INTO rooms (room_number, room_type_id, status) VALUES
('101', 1, 'Available'),
('102', 1, 'Available'),
('103', 1, 'Cleaning'),
('201', 2, 'Available'),
('202', 2, 'Occupied'),
('203', 2, 'Available'),
('301', 3, 'Available'),
('302', 3, 'Occupied'),
('401', 4, 'Available'),
('402', 4, 'Maintenance'),
('501', 5, 'Available');

-- 5. Staff Details
-- Add staff linking to users
INSERT INTO staff (user_id, first_name, last_name, role, shift_start, shift_end, status) VALUES
(2, 'Alice', 'Smith', 'manager', '09:00:00', '17:00:00', 'active'),
(3, 'Bob', 'Jones', 'receptionist', '08:00:00', '16:00:00', 'active'),
(4, 'Charlie', 'Brown', 'housekeeping', '07:00:00', '15:00:00', 'active');

-- Update user role for housekeeper user
UPDATE users SET role = 'customer' WHERE id = 4; -- housekeeper is customer in user table but has staff entry

-- 6. Coupons
INSERT INTO coupons (code, discount_type, discount_value, min_booking_amount, max_discount, expiry_date, status) VALUES
('WELCOME10', 'percentage', 10.00, 50.00, 50.00, '2027-12-31', 'active'),
('SUMMER25', 'percentage', 25.00, 150.00, 100.00, '2026-09-30', 'active'),
('HOTELSAVE50', 'fixed', 50.00, 200.00, 50.00, '2027-06-30', 'active');

-- 7. Bookings (Sample past/active/upcoming bookings)
INSERT INTO bookings (customer_id, room_id, check_in_date, check_out_date, status, total_price, coupon_id, discount_applied, qr_code_token, online_check_in, online_check_out) VALUES
(1, 4, '2026-06-01', '2026-06-04', 'CheckedOut', 447.00, 1, 49.70, 'QR_TOKEN_PAST_1', 'Completed', 'Completed'),
(1, 5, '2026-06-05', '2026-06-08', 'CheckedIn', 447.00, NULL, 0.00, 'QR_TOKEN_ACTIVE_1', 'Completed', 'Pending'),
(2, 8, '2026-06-10', '2026-06-15', 'Confirmed', 1245.00, NULL, 0.00, 'QR_TOKEN_FUTURE_1', 'Pending', 'Pending');

-- 8. Payments
INSERT INTO payments (booking_id, amount, payment_method, payment_status, transaction_id) VALUES
(1, 397.30, 'Credit Card', 'Completed', 'TXN_654128954'),
(2, 447.00, 'UPI', 'Completed', 'TXN_987514236'),
(3, 1245.00, 'Net Banking', 'Completed', 'TXN_458129653');

-- 9. Invoices
INSERT INTO invoices (booking_id, payment_id, invoice_number, issue_date, amount, status) VALUES
(1, 1, 'INV-2026-001', '2026-06-04', 397.30, 'Paid'),
(2, 2, 'INV-2026-002', '2026-06-05', 447.00, 'Paid'),
(3, 3, 'INV-2026-003', '2026-06-06', 1245.00, 'Paid');

-- 10. Housekeeping Logs
INSERT INTO housekeeping (room_id, staff_id, cleaning_status, scheduled_time, completed_time, notes, inspector_id, inspection_status) VALUES
(3, 3, 'In Progress', '2026-06-06 08:00:00', NULL, 'Clean linens and restock coffee.', NULL, 'Pending'),
(10, 3, 'Dirty', '2026-06-06 09:00:00', NULL, 'AC needs inspection - remote missing.', NULL, 'Pending'),
(1, 3, 'Cleaned', '2026-06-05 10:00:00', '2026-06-05 11:30:00', 'Routine clean.', 1, 'Passed');

-- 11. Notifications
INSERT INTO notifications (user_id, title, message, status) VALUES
(5, 'Booking Confirmed', 'Your booking for Deluxe Room 201 has been confirmed!', 'unread'),
(5, 'Check-In Reminder', 'Remember to perform online check-in for your stay starting today.', 'read'),
(6, 'Payment Received', 'Thank you! Payment for Invoice INV-2026-003 was processed successfully.', 'unread');

-- 12. Feedback
INSERT INTO feedback (customer_id, booking_id, rating, comment) VALUES
(1, 1, 5, 'Exceptional service! The Deluxe Room was spotless and the city view was breathtaking. Will definitely visit again.');
