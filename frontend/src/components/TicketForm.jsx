import ErrorMessage from "../common/ErrorMessage";

function TicketForm({
  status,
  setStatus,
  assigneeId,
  setAssigneeId,
  users,
  saving,
  onSave,
  onReload,
  error,
  success,
  conflict,
}) {
  return (
    <section className="details-card update-card">
      <h2>Update Ticket</h2>

      <label>
        Status
        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="open">Open</option>
          <option value="in_progress">In Progress</option>
          <option value="resolved">Resolved</option>
        </select>
      </label>

      <label>
        Assignee
        <select
          value={assigneeId}
          onChange={(e) => setAssigneeId(e.target.value)}
        >
          <option value="">Unassigned</option>

          {users.map((user) => (
            <option key={user.id} value={user.id}>
              {user.name}
            </option>
          ))}
        </select>
      </label>

      <button
        className="save-button"
        onClick={onSave}
        disabled={saving || conflict}
      >
        {saving ? "Saving..." : "Save Changes"}
      </button>

      {error && (
        <div>
          <ErrorMessage message={error} />

          {conflict && <button onClick={onReload}>Reload Latest Ticket</button>}
        </div>
      )}

      {success && <p className="success">{success}</p>}
    </section>
  );
}

export default TicketForm;
