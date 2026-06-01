# Smart University Transport Management System

This project contains a React Native Expo mobile app and a Node.js/Express backend for a smart university transport management system.

## Main Features

- Student dashboard with active buses, routes, trips, and stops.
- Routes screen for campus, Pars Campus, and city pickup routes.
- Schedules screen for bus timings and service status.
- Live tracking screen with map, ETA, bus markers, stop monitoring, and alerts.
- Backend admin panel for adding, editing, and deleting routes, buses, and schedules.
- Admin panel can also send notifications and simulate driver location updates.

## Run Backend

```powershell
cd C:\Users\PMLS\SmartTransportApp\backend
npm.cmd install
npm.cmd run dev
```

If PowerShell shows `EADDRINUSE`, the backend is already running.

Open admin panel:

```text
http://127.0.0.1:4010/admin
```

## Run Mobile App

```powershell
cd C:\Users\PMLS\SmartTransportApp
npm.cmd install
npm.cmd start -- --clear
```

Then scan the Expo QR code using Expo Go on Android.

## Backend API Test

```text
http://127.0.0.1:4010/health
http://127.0.0.1:4010/api/overview
```

For phone testing, use the laptop Wi-Fi IP shown by Expo or `ipconfig`, for example:

```text
http://192.168.1.7:4010/api/overview
```

## Important Note

The project runs in demo/mock backend mode by default. PostgreSQL schema and seed files are available in `backend/db` for database-backed deployment.
