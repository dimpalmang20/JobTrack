import { STATUS_COLORS } from '../utils/constants.js';

export default function StatusBadge({ status }) {
  return <span className="status-badge" style={{ '--status-color': STATUS_COLORS[status] || '#9299a8' }}>
    <span className="status-dot" />{status}
  </span>;
}
