import EmptyState from "../common/EmptyState";

function TicketComments({ comments }) {
  return (
    <section className="details-card">
      <h2>Comments ({comments.length})</h2>

      {comments.length === 0 ? (
        <EmptyState
          title="No comments yet"
          message="There are no comments on this ticket."
        />
      ) : (
        comments.map((comment) => (
          <div className="comment" key={comment.id}>
            <strong>{comment.author.name}</strong>
            <p>{comment.body}</p>
            <small>{new Date(comment.createdAt).toLocaleString()}</small>
          </div>
        ))
      )}
    </section>
  );
}

export default TicketComments;
