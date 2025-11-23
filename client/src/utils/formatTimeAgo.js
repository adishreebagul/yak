export function formatTimeAgo(timestamp) {
  if (!timestamp) return "";
  const diff = Math.floor((new Date() - new Date(timestamp)) / 1000); // in seconds

  if (diff < 60) return "just now";
  if (diff < 3600) return `${Math.floor(diff / 60)} min ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)} hr ago`;
  return new Date(timestamp).toLocaleString();
}
