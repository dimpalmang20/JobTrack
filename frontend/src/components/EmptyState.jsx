import { BriefcaseBusiness } from 'lucide-react';

export default function EmptyState({ title = 'Your next opportunity starts here', description = 'Add your first application and keep every detail in one place.', action }) {
  return <div className="empty-state">
    <div className="empty-icon"><BriefcaseBusiness size={24} /></div>
    <h3>{title}</h3>
    <p>{description}</p>
    {action}
  </div>;
}
