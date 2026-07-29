const COLORS = {
  submitted: "bg-yellow-100 text-yellow-800",
  approved: "bg-blue-100 text-blue-800",
  rejected: "bg-red-100 text-red-800",
  printed: "bg-purple-100 text-purple-800",
  delivered: "bg-green-100 text-green-800"
};

const StatusBadge = ({ status }) => (
  <span className={`px-2 py-1 rounded text-xs font-medium ${COLORS[status] || "bg-gray-100 text-gray-800"}`}>
    {status}
  </span>
);

export default StatusBadge;
