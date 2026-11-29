function EmptyState({ title, message }) {
  return (
    <div className="empty-comments">
      <div className="empty-comments-icon">
        <span>☰</span>
      </div>
      <strong>{title}</strong>
      <p>{message}</p>
    </div>
  );
}

export default EmptyState;
