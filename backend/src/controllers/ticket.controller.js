const db = require("../config/database");

const ALLOWED_STATUSES = ["open", "in_progress", "resolved"];
const ALLOWED_PRIORITIES = ["low", "medium", "high", "critical"];

const getTickets = (req, res) => {
  try {
    const {
      status,
      priority,
      search = "",
      page = "1",
      limit = "10",
    } = req.query;

    // Validate filters
    if (status && !ALLOWED_STATUSES.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid status",
      });
    }

    if (priority && !ALLOWED_PRIORITIES.includes(priority)) {
      return res.status(400).json({
        success: false,
        message: "Invalid priority",
      });
    }

    const currentPage = Number(page);
    const pageSize = Number(limit);

    if (
      !Number.isInteger(currentPage) ||
      currentPage < 1 ||
      !Number.isInteger(pageSize) ||
      pageSize < 10 ||
      pageSize > 20
    ) {
      return res.status(400).json({
        success: false,
        message: "Page must be positive and limit must be between 10 and 20",
      });
    }

    // Build filters
    let whereClause = "WHERE 1 = 1";
    const params = [];

    if (status) {
      whereClause += " AND t.status = ?";
      params.push(status);
    }

    if (priority) {
      whereClause += " AND t.priority = ?";
      params.push(priority);
    }

    if (search.trim()) {
      whereClause += " AND t.title LIKE ?";
      params.push(`%${search.trim()}%`);
    }

    // Get total matching records
    const countQuery = `
      SELECT COUNT(*) AS total
      FROM tickets t
      ${whereClause}
    `;

    const { total } = db.prepare(countQuery).get(...params);

    // Calculate pagination
    const offset = (currentPage - 1) * pageSize;

    // Get tickets
    const ticketsQuery = `
      SELECT
        t.id,
        t.title,
        t.priority,
        t.status,
        t.version,
        t.updated_at AS updatedAt,
        u.id AS assigneeId,
        u.name AS assigneeName
      FROM tickets t
      LEFT JOIN users u ON t.assignee_id = u.id
      ${whereClause}
      ORDER BY t.updated_at DESC, t.id DESC
      LIMIT ? OFFSET ?
    `;

    const tickets = db.prepare(ticketsQuery).all(...params, pageSize, offset);

    const data = tickets.map((ticket) => ({
      id: ticket.id,
      title: ticket.title,
      priority: ticket.priority,
      status: ticket.status,
      assignee: ticket.assigneeId
        ? {
            id: ticket.assigneeId,
            name: ticket.assigneeName,
          }
        : null,
      updatedAt: ticket.updatedAt,
      version: ticket.version,
    }));

    return res.status(200).json({
      success: true,
      data,
      pagination: {
        page: currentPage,
        limit: pageSize,
        total,
        totalPages: Math.ceil(total / pageSize),
      },
    });
  } catch (error) {
    console.error("Get tickets error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

const getTicketById = (req, res) => {
  try {
    const ticketId = Number(req.params.id);

    // Validate ticket ID
    if (!Number.isInteger(ticketId) || ticketId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid ticket ID",
      });
    }

    // Get ticket details with assignee
    const ticket = db
      .prepare(
        `
      SELECT
        t.id,
        t.title,
        t.description,
        t.priority,
        t.status,
        t.version,
        t.created_at AS createdAt,
        t.updated_at AS updatedAt,
        u.id AS assigneeId,
        u.name AS assigneeName
      FROM tickets t
      LEFT JOIN users u ON t.assignee_id = u.id
      WHERE t.id = ?
    `,
      )
      .get(ticketId);

    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: "Ticket not found",
      });
    }

    // Get comments with their authors
    const comments = db
      .prepare(
        `
      SELECT
        c.id,
        c.body,
        c.created_at AS createdAt,
        u.id AS authorId,
        u.name AS authorName
      FROM comments c
      INNER JOIN users u ON c.author_id = u.id
      WHERE c.ticket_id = ?
      ORDER BY c.created_at ASC, c.id ASC
    `,
      )
      .all(ticketId);

    const data = {
      id: ticket.id,
      title: ticket.title,
      description: ticket.description,
      priority: ticket.priority,
      status: ticket.status,
      assignee: ticket.assigneeId
        ? {
            id: ticket.assigneeId,
            name: ticket.assigneeName,
          }
        : null,
      createdAt: ticket.createdAt,
      updatedAt: ticket.updatedAt,
      version: ticket.version,
      comments: comments.map((comment) => ({
        id: comment.id,
        body: comment.body,
        author: {
          id: comment.authorId,
          name: comment.authorName,
        },
        createdAt: comment.createdAt,
      })),
    };

    return res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    console.error("Get ticket details error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

const updateTicket = (req, res) => {
  try {
    const ticketId = Number(req.params.id);
    const { status, assigneeId, version } = req.body;

    // Validate ticket ID
    if (!Number.isInteger(ticketId) || ticketId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid ticket ID",
      });
    }

    // Validate request body
    if (
      status === undefined ||
      assigneeId === undefined ||
      version === undefined
    ) {
      return res.status(400).json({
        success: false,
        message: "Status, assigneeId and version are required",
      });
    }

    // Validate status
    if (!ALLOWED_STATUSES.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid status",
      });
    }

    // Validate assignee ID
    if (
      assigneeId !== null &&
      (!Number.isInteger(assigneeId) || assigneeId <= 0)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid assignee ID",
      });
    }

    // Validate version
    if (!Number.isInteger(version) || version < 1) {
      return res.status(400).json({
        success: false,
        message: "Invalid version",
      });
    }

    // Check whether the assignee exists
    if (assigneeId !== null) {
      const user = db
        .prepare("SELECT id FROM users WHERE id = ?")
        .get(assigneeId);

      if (!user) {
        return res.status(400).json({
          success: false,
          message: "Assignee does not exist",
        });
      }
    }

    // Atomic update: version check and update happen together
    const result = db
      .prepare(
        `
      UPDATE tickets
      SET
        status = ?,
        assignee_id = ?,
        version = version + 1,
        updated_at = ?
      WHERE id = ?
        AND version = ?
    `,
      )
      .run(status, assigneeId, new Date().toISOString(), ticketId, version);

    // No row updated: distinguish missing ticket from stale version
    if (result.changes === 0) {
      const existingTicket = db
        .prepare("SELECT id, version FROM tickets WHERE id = ?")
        .get(ticketId);

      if (!existingTicket) {
        return res.status(404).json({
          success: false,
          message: "Ticket not found",
        });
      }

      return res.status(409).json({
        success: false,
        code: "VERSION_CONFLICT",
        message: "Ticket has been updated by someone else. Please reload.",
        currentVersion: existingTicket.version,
      });
    }

    // Fetch updated ticket
    const updatedTicket = db
      .prepare(
        `
      SELECT
        t.id,
        t.status,
        t.version,
        u.id AS assigneeId,
        u.name AS assigneeName
      FROM tickets t
      LEFT JOIN users u ON t.assignee_id = u.id
      WHERE t.id = ?
    `,
      )
      .get(ticketId);

    return res.status(200).json({
      success: true,
      message: "Ticket updated successfully",
      data: {
        id: updatedTicket.id,
        status: updatedTicket.status,
        assignee: updatedTicket.assigneeId
          ? {
              id: updatedTicket.assigneeId,
              name: updatedTicket.assigneeName,
            }
          : null,
        version: updatedTicket.version,
      },
    });
  } catch (error) {
    console.error("Update ticket error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

module.exports = {
  getTickets,
  getTicketById,
  updateTicket,
};
