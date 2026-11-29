import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getTicketById, getUsers, updateTicket } from "../services/ticketApi";
import TicketComments from "../components/TicketComments";
import TicketForm from "../components/TicketForm";
import Loader from "../common/Loader";
import ErrorMessage from "../common/ErrorMessage";

function TicketDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [ticket, setTicket] = useState(null);
  const [users, setUsers] = useState([]);
  const [status, setStatus] = useState("");
  const [assigneeId, setAssigneeId] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [conflict, setConflict] = useState(false);

  const fetchDetails = async () => {
    try {
      setLoading(true);
      setError("");
      setSuccess("");
      setConflict(false);

      const [ticketResult, usersResult] = await Promise.all([
        getTicketById(id),
        getUsers(),
      ]);

      const currentTicket = ticketResult.data;

      setTicket(currentTicket);
      setUsers(usersResult.data);
      setStatus(currentTicket.status);
      setAssigneeId(
        currentTicket.assignee ? String(currentTicket.assignee.id) : "",
      );
    } catch (err) {
      setError(err.message || "Unable to load ticket details.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDetails();
  }, [id]);

  const handleSave = async () => {
    try {
      setSaving(true);
      setError("");
      setSuccess("");
      setConflict(false);

      const result = await updateTicket(id, {
        status,
        assigneeId: assigneeId ? Number(assigneeId) : null,
        version: ticket.version,
      });

      if (result.status === 409 || result.code === "VERSION_CONFLICT") {
        setConflict(true);
        setError(
          "This ticket was updated by someone else. Reload the latest ticket before saving.",
        );
        return;
      }

      if (!result.success) {
        setError(result.message || "Unable to update ticket.");
        return;
      }

      await fetchDetails();
      setSuccess("Ticket updated successfully.");
    } catch (err) {
      if (err.status === 409 || err.code === "VERSION_CONFLICT") {
        setConflict(true);
        setError(
          "This ticket was updated by someone else. Reload the latest ticket before saving.",
        );
      } else {
        setError(err.message || "Unable to update ticket. Please try again.");
      }
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <main className="details-page">
        <Loader message="Loading ticket details..." />
      </main>
    );
  }

  if (!ticket) {
    return (
      <main className="details-page">
        <ErrorMessage message={error || "Ticket not found."} />
        <button onClick={() => navigate("/tickets")}>Back to Tickets</button>
      </main>
    );
  }

  return (
    <main className="details-page">
      <button className="back-button" onClick={() => navigate("/tickets")}>
        ← Back to Tickets
      </button>

      <header className="ticket-page-heading">
        <div>
          <span className="page-eyebrow">
            SUPPORT CENTER / TICKETS / #{ticket.id}
          </span>

          <h1>{ticket.title}</h1>
          <p>Ticket #{ticket.id} · Support request details</p>
        </div>

        <span className={`priority ${ticket.priority}`}>{ticket.priority}</span>
      </header>

      <section className="ticket-summary">
        <div>
          <span>Status</span>
          <strong>{ticket.status.replace("_", " ")}</strong>
        </div>

        <div>
          <span>Assignee</span>
          <strong>{ticket.assignee?.name || "Unassigned"}</strong>
        </div>

        <div>
          <span>Version</span>
          <strong>{ticket.version}</strong>
        </div>

        <div>
          <span>Created</span>
          <strong>{new Date(ticket.createdAt).toLocaleString()}</strong>
        </div>

        <div>
          <span>Last updated</span>
          <strong>{new Date(ticket.updatedAt).toLocaleString()}</strong>
        </div>
      </section>

      <div className="ticket-details-layout">
        <div className="ticket-main-column">
          <section className="details-card">
            <h2>Description</h2>
            <p className="description-text">{ticket.description}</p>
          </section>

          <TicketComments comments={ticket.comments || []} />
        </div>

        <aside className="ticket-side-column">
          <TicketForm
            status={status}
            setStatus={setStatus}
            assigneeId={assigneeId}
            setAssigneeId={setAssigneeId}
            users={users}
            saving={saving}
            onSave={handleSave}
            onReload={fetchDetails}
            error={error}
            success={success}
            conflict={conflict}
          />
        </aside>
      </div>
    </main>
  );
}

export default TicketDetailsPage;
