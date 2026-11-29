import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getTickets } from "../services/ticketApi";
import TicketTable from "../components/TicketTable";
import Loader from "../common/Loader";
import ErrorMessage from "../common/ErrorMessage";

function TicketsPage() {
  const navigate = useNavigate();

  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [priority, setPriority] = useState("");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({});

  useEffect(() => {
    let cancelled = false;

    const fetchTickets = async () => {
      try {
        setLoading(true);
        setError("");

        const result = await getTickets({
          search,
          status,
          priority,
          page,
          limit: 10,
        });

        if (!cancelled) {
          setTickets(result.data);
          setPagination(result.pagination);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || "Unable to load tickets.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchTickets();

    return () => {
      cancelled = true;
    };
  }, [search, status, priority, page]);

  return (
    <div className="dashboard">
      <header className="header">
        <h1>Ticket Queue</h1>
        <p>Manage and track support tickets</p>
      </header>

      <main className="content">
        <div className="filters">
          <input
            type="text"
            placeholder="Search tickets..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />

          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
          >
            <option value="">All Statuses</option>
            <option value="open">Open</option>
            <option value="in_progress">In Progress</option>
            <option value="resolved">Resolved</option>
          </select>

          <select
            value={priority}
            onChange={(e) => {
              setPriority(e.target.value);
              setPage(1);
            }}
          >
            <option value="">All Priorities</option>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
            <option value="critical">Critical</option>
          </select>
        </div>

        {loading && <Loader message="Loading tickets..." />}

        {!loading && error && <ErrorMessage message={error} />}

        {!loading && !error && (
          <>
            <TicketTable
              tickets={tickets}
              onSelect={(id) => navigate(`/tickets/${id}`)}
            />

            <div className="pagination">
              <button
                disabled={page <= 1}
                onClick={() => setPage((prev) => prev - 1)}
              >
                Previous
              </button>

              <span>
                Page {pagination.page || 1} of {pagination.totalPages || 1}
              </span>

              <button
                disabled={page >= (pagination.totalPages || 1)}
                onClick={() => setPage((prev) => prev + 1)}
              >
                Next
              </button>
            </div>
          </>
        )}
      </main>
    </div>
  );
}

export default TicketsPage;
