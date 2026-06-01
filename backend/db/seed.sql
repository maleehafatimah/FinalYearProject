insert into routes (id, name, route_code, category, origin, destination, duration_minutes, buses_assigned)
values
  (1, 'Campus Loop A', 'R-101', 'Pars Campus', 'Main Gate', 'Pars Campus', 30, 3),
  (2, 'City Connector', 'R-204', 'City Pickup', 'City Center', 'Main Campus', 40, 2),
  (3, 'Hostel Shuttle', 'R-305', 'Campus Shuttle', 'Boys Hostel', 'Academic Block', 25, 2)
on conflict (id) do nothing;

insert into stops (route_id, name, latitude, longitude, stop_order)
values
  (1, 'Main Gate', 31.450400, 73.135000, 1),
  (1, 'Admin Block', 31.453000, 73.137200, 2),
  (1, 'Library Stop', 31.455000, 73.140000, 3),
  (1, 'Hostel Stop', 31.460000, 73.145000, 4),
  (1, 'Pars Campus Stop', 31.465000, 73.150000, 5),
  (2, 'City Center', 31.442500, 73.120100, 1),
  (2, 'Mall Road', 31.446200, 73.128300, 2),
  (2, 'Main Gate', 31.450400, 73.135000, 3),
  (2, 'Transport Office', 31.462200, 73.147600, 4),
  (2, 'Main Campus', 31.466800, 73.152000, 5),
  (3, 'Boys Hostel', 31.458400, 73.141300, 1),
  (3, 'Cafeteria Point', 31.458000, 73.142800, 2),
  (3, 'Library Stop', 31.455000, 73.140000, 3),
  (3, 'Hostel Stop', 31.460000, 73.145000, 4),
  (3, 'Academic Block', 31.462500, 73.146500, 5)
on conflict do nothing;

insert into buses (id, code, route_id, capacity, occupied_seats, driver_name, status)
values
  (1, 'BUS-101', 1, 50, 32, 'Ali Raza', 'In Service'),
  (2, 'BUS-204', 2, 45, 27, 'Usman Tariq', 'At Stop'),
  (3, 'BUS-305', 3, 35, 20, 'Hassan Iqbal', 'In Service')
on conflict (id) do nothing;

insert into schedules (route_id, departure_time, arrival_time, service_days, status)
values
  (1, '08:00 AM', '08:30 AM', 'Mon-Fri', 'On Time'),
  (2, '09:00 AM', '09:40 AM', 'Mon-Sat', 'Boarding Soon'),
  (3, '10:00 AM', '10:25 AM', 'Daily', 'On Time'),
  (1, '02:00 PM', '02:30 PM', 'Mon-Fri', 'Delayed')
on conflict do nothing;

insert into bus_locations (bus_id, latitude, longitude)
values
  (1, 31.453000, 73.137200),
  (2, 31.458000, 73.142800),
  (3, 31.460000, 73.145000)
on conflict do nothing;

insert into notifications (title, message, level, stop_id, created_at)
values
  ('Approaching Stop', 'Campus Loop A is 3 minutes away from Library Stop.', 'success', 3, '08:12 AM'),
  ('Route Delay', 'Afternoon Pars Campus trip is running 10 minutes late.', 'warning', 5, '01:54 PM'),
  ('Schedule Reminder', 'City Connector boarding starts in 5 minutes at Main Gate.', 'info', 8, '08:55 AM')
on conflict do nothing;
