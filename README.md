# JobTrack – MERN Job Application Tracker

A small full-stack MERN application for tracking job applications.

## Features
- Dashboard summary: total applications, interviews, offers, rejections
- Create, view, edit and delete applications
- Search by company or job title
- Filter by application status
- Sort by newest application
- Server-side validation and consistent API errors
- MongoDB persistence with Mongoose

## Tech stack
- MongoDB + Mongoose
- Express.js + Node.js
- React + Vite
- Plain CSS

## Requirements
Node.js 18+ and MongoDB 6+ (local MongoDB or MongoDB Atlas).

## Run locally

### 1. Backend
```bash
cd backend
cp .env.example .env
# Set MONGODB_URI in .env
npm install
npm run dev
```
The API runs at `http://localhost:5000`.

### 2. Frontend
Open another terminal:
```bash
cd frontend
npm install
npm run dev
```
Open the URL printed by Vite (normally `http://localhost:5173`).

## API
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/applications` | List applications; supports `search` and `status` query params |
| GET | `/api/applications/:id` | Get one application |
| POST | `/api/applications` | Create an application |
| PUT | `/api/applications/:id` | Update an application |
| DELETE | `/api/applications/:id` | Delete an application |
| GET | `/api/health` | Health check |

### Example POST body
```json
{
  "company": "Acme Technologies",
  "role": "Junior React Developer",
  "location": "Pune",
  "status": "Applied",
  "appliedDate": "2026-12-18",
  "jobUrl": "https://example.com/jobs/123",
  "notes": "Applied through company careers page"
}
```

Valid statuses: `Applied`, `Interview`, `Offer`, `Rejected`.

## Testing
Backend includes automated API tests using Node's built-in test runner and a mocked model:
```bash
cd backend
npm test
```
The tests cover request validation and API error handling. For full end-to-end verification, run the app with MongoDB and manually create, edit, filter and delete a record.

## Project structure
```text
jobtrack-mern/
├── backend/
│   ├── src/
│   │   ├── config/db.js
│   │   ├── controllers/applicationController.js
│   │   ├── middleware/errorHandler.js
│   │   ├── models/Application.js
│   │   ├── routes/applicationRoutes.js
│   │   ├── utils/asyncHandler.js
│   │   └── server.js
│   ├── tests/
│   ├── .env.example
│   └── package.json
└── frontend/
    ├── src/
    │   ├── components/
    │   ├── services/api.js
    │   ├── App.jsx
    │   ├── main.jsx
    │   └── styles.css
    ├── index.html
    ├── vite.config.js
    └── package.json
```

## Known limitations
- This assignment MVP does not include user authentication or multi-user isolation.
- It does not send email or calendar reminders.
- Dashboard statistics are based on the applications currently stored in the database.
- Add authentication and per-user authorization before deploying for real users.

## Design decisions
- REST API separates routes, controllers, model and middleware.
- Mongoose schema validation is backed by request-level validation.
- The frontend centralizes API calls in `services/api.js`.
- Loading, empty and error states are shown in the UI.

## 👨‍💻 Author

**Satish Dadas**
📍 India

---

## 📜 License

MIT License

Copyright (c) 2026 Satish Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.
