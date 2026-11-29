# Ticket Queue

A full-stack ticket management application built with React, Node.js, Express and SQLite. The application allows users to browse, search, filter, view and update support tickets through REST APIs.

## 1. Technology Stack

**Frontend**
- React 19
- React Router
- Vite
- JavaScript

**Backend**
- Node.js
- Express 5
- SQLite
- better-sqlite3

**Testing**
- Jest
- Supertest

## 2. Features

- View support tickets with ID, title, priority, status, assignee and last-updated time.
- Search tickets by title.
- Filter tickets by status and priority.
- Server-side pagination with 10 tickets per page.
- View complete ticket details and comments.
- Update ticket status and assignee.
- Handle validation errors and API failures.
- Optimistic concurrency control using ticket versioning to prevent stale updates.
- Automated tests for successful updates and version conflicts.

## 3. Project Structure

```text
ticket-queue/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── routes/
│   │   ├── app.js
│   │   └── server.js
│   ├── tests/
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── common/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── package.json
│
├── database/
│   └── ticket-assessment-data.sqlite
│
└── README.md
```

## 4. Prerequisites

- Node.js
- npm

## 5. Installation and Setup

Clone or extract the project.

### Backend setup

```bash
cd backend
npm install
```

### Frontend setup

Open another terminal:

```bash
cd frontend
npm install
```

Ensure the supplied SQLite database is available at the expected project path.

## 6. Running the Application

### Start the backend

```bash
cd backend
npm run dev
```

The backend runs at:

`http://localhost:5000`

### Start the frontend

```bash
cd frontend
npm run dev
```

Vite displays the frontend URL in the terminal, normally:

`http://localhost:5173`

## 7. REST API Endpoints

Base URL: `http://localhost:5000/api`

| Method | Endpoint | Description |
|---|---|---|
| GET | `/tickets` | List tickets with search, filters and pagination |
| GET | `/tickets/:id` | Retrieve ticket details and comments |
| GET | `/users` | Retrieve available assignees |
| PATCH | `/tickets/:id` | Update ticket status and assignee |

### Ticket listing query parameters

- `search`: Search by ticket title.
- `status`: Filter by ticket status.
- `priority`: Filter by ticket priority.
- `page`: Page number.
- `limit`: Number of records per page.

### Update ticket request example

```json
{
  "status": "in_progress",
  "assigneeId": 3,
  "version": 2
}
```

The version is used for optimistic concurrency control.

If the ticket has changed since it was retrieved, the API rejects the stale update with HTTP `409 Conflict`.

## 8. Running Tests

Run backend automated tests:

```bash
cd backend
npm test
```

The tests cover:
- Successful ticket updates.
- Rejection of stale updates using version conflict handling.

## 9. Design Decisions and Assumptions

- React pages manage route-level state and data fetching.
- Reusable components handle ticket-related UI.
- Shared UI components handle loading, error and empty states.
- API communication is separated into a frontend service module.
- The backend uses Express routes and controllers.
- SQLite is accessed using better-sqlite3 and parameterized queries.
- Optimistic concurrency is implemented using the ticket version column and an atomic database update.
- Authentication and production deployment are outside the scope of this assessment.

## 10. Future Improvements

- Add more comprehensive frontend and backend test coverage.
- Improve accessibility and form validation.
- Introduce centralized API error handling.
- Add authentication and authorization if required in a production environment.

## 11. AI Usage Disclosure

AI Tool Used: ChatGPT (OpenAI).

AI assistance was used for:
- Understanding assessment requirements and planning the application structure.
- Technical explanations and implementation guidance.
- Code suggestions and debugging assistance.
- Frontend component organization.
- README preparation.

The developer reviewed, integrated, executed and tested the implementation.

Approximate AI contribution: Approximately 40%.

## 12. Time Spent

Approximate development time: 

## 12. Time Spent

**Total Development Time: Approximately 5 Hours**

| Activity | Time Spent |
|---|---:|
| Understanding requirements, reviewing database and planning | 1 hour |
| Application implementation (backend and frontend) | 2 hours |
| Completing implementation, integration, debugging and testing | 2 hours |
| **Total** | **5 hours** |
