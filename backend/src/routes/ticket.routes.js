const express = require("express");

const {
  getTickets,
  getTicketById,
  updateTicket,
} = require("../controllers/ticket.controller");

const router = express.Router();

router.get("/", getTickets);
router.get("/:id", getTicketById);
router.patch("/:id", updateTicket);

module.exports = router;
