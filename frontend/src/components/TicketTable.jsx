import EmptyState from "../common/EmptyState";
function TicketTable({ tickets, onSelect }) {
  return (
    <div className="table-wrapper">
      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Title</th>
            <th>Priority</th>
            <th>Status</th>
            <th>Assignee</th>
            <th>Last Updated</th>
          </tr>
        </thead>

        <tbody>
          {tickets.map((ticket) => (
            <tr
              key={ticket.id}
              onClick={() => onSelect(ticket.id)}
              className="ticket-row"
            >
              <td>#{ticket.id}</td>
              <td>{ticket.title}</td>
              <td>
                <span className={`priority ${ticket.priority}`}>
                  {ticket.priority}
                </span>
              </td>
              <td>
                <span className={`status ${ticket.status}`}>
                  {ticket.status.replace("_", " ")}
                </span>
              </td>
              <td>{ticket.assignee?.name || "Unassigned"}</td>
              <td>{new Date(ticket.updatedAt).toLocaleString()}</td>
            </tr>
          ))}

          {tickets.length === 0 && (
            <tr>
              <td colSpan={6}>
                <EmptyState
                  title="No tickets found"
                  message="Try changing your search or filters."
                />
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

export default TicketTable;
