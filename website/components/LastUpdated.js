export default function LastUpdated({ date }) {
  const updated = new Date(date);
  return (
    <p className="last-updated">
      Last updated: <time dateTime={updated.toISOString()}>{updated.toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' })}</time>
    </p>
  );
}
