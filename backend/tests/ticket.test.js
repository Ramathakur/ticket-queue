const fs = require("fs");
const path = require("path");
const request = require("supertest");

// Create a separate copy of the supplied database for testing
const originalDbPath = path.resolve(
  __dirname,
  "../../database/ticket-assessment-data.sqlite",
);

const testDbPath = path.join(__dirname, "test.sqlite");

fs.copyFileSync(originalDbPath, testDbPath);

// Set test database path BEFORE importing the app
process.env.DB_PATH = testDbPath;

const app = require("../src/app");
const db = require("../src/config/database");

describe("Ticket Update API", () => {
  let originalVersion;

  beforeAll(() => {
    const ticket = db
      .prepare("SELECT version FROM tickets WHERE id = ?")
      .get(29);

    originalVersion = ticket.version;
  });

  test("should update a ticket successfully", async () => {
    const response = await request(app).patch("/api/tickets/29").send({
      status: "in_progress",
      assigneeId: 3,
      version: originalVersion,
    });

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data.status).toBe("in_progress");
    expect(response.body.data.assignee.id).toBe(3);
    expect(response.body.data.version).toBe(originalVersion + 1);
  });

  test("should reject an update with a stale version", async () => {
    const response = await request(app).patch("/api/tickets/29").send({
      status: "open",
      assigneeId: 1,
      version: originalVersion,
    });

    expect(response.status).toBe(409);
    expect(response.body.success).toBe(false);
    expect(response.body.code).toBe("VERSION_CONFLICT");
    expect(response.body.currentVersion).toBe(originalVersion + 1);

    // Verify that the stale update did not change the ticket
    const ticket = await request(app).get("/api/tickets/29");

    expect(ticket.body.data.status).toBe("in_progress");
    expect(ticket.body.data.assignee.id).toBe(3);
    expect(ticket.body.data.version).toBe(originalVersion + 1);
  });
});

// Close the test database and remove its temporary file
afterAll(() => {
  db.close();

  if (fs.existsSync(testDbPath)) {
    fs.unlinkSync(testDbPath);
  }
});
