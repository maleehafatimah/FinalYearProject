create table if not exists users (
  id serial primary key,
  full_name varchar(120) not null,
  email varchar(120) unique not null,
  password_hash varchar(255) not null,
  role varchar(20) not null check (role in ('student', 'admin', 'driver')),
  created_at timestamp default current_timestamp
);

create table if not exists routes (
  id serial primary key,
  name varchar(120) not null,
  route_code varchar(30) unique not null,
  category varchar(30) not null check (category in ('Campus Shuttle', 'Pars Campus', 'City Pickup')),
  origin varchar(120) not null,
  destination varchar(120) not null,
  duration_minutes integer not null,
  buses_assigned integer default 0
);

create table if not exists stops (
  id serial primary key,
  route_id integer not null references routes(id) on delete cascade,
  name varchar(120) not null,
  latitude numeric(10,6) not null,
  longitude numeric(10,6) not null,
  stop_order integer not null
);

create table if not exists buses (
  id serial primary key,
  code varchar(30) unique not null,
  route_id integer references routes(id) on delete set null,
  capacity integer not null,
  occupied_seats integer default 0,
  driver_name varchar(120),
  status varchar(20) not null check (status in ('In Service', 'At Stop', 'Delayed'))
);

create table if not exists schedules (
  id serial primary key,
  route_id integer not null references routes(id) on delete cascade,
  departure_time varchar(20) not null,
  arrival_time varchar(20) not null,
  service_days varchar(40) not null,
  status varchar(20) not null check (status in ('On Time', 'Boarding Soon', 'Delayed'))
);

create table if not exists bus_locations (
  id serial primary key,
  bus_id integer not null references buses(id) on delete cascade,
  latitude numeric(10,6) not null,
  longitude numeric(10,6) not null,
  recorded_at timestamp default current_timestamp
);

create table if not exists notifications (
  id serial primary key,
  title varchar(120) not null,
  message text not null,
  level varchar(20) not null check (level in ('info', 'warning', 'success')),
  stop_id integer references stops(id) on delete set null,
  created_at varchar(30) not null
);
