import { Activity, Clock, UserCheck } from 'lucide-react';

const ACTIVITY = [
  { user: 'Sarah Chen', action: 'purchased', item: 'Executive CV Template Pack', time: '2 min ago', icon: Activity, color: 'text-primary' },
  { user: 'Marcus Wright', action: 'booked', item: '1:1 CV & LinkedIn Audit', time: '15 min ago', icon: Clock, color: 'text-on-surface-variant' },
  { user: 'Priya Sharma', action: 'upgraded', item: 'Pro plan', time: '1 hour ago', icon: UserCheck, color: 'text-primary' },
  { user: 'David Okoro', action: 'downloaded', item: 'Hiring Manager Playbook', time: '3 hours ago', icon: Activity, color: 'text-on-surface-variant' },
];

export default function ActivityFeed() {
  return (
    <div className="rounded-lg border border-outline-variant bg-surface p-gutter-lg shadow-sm flex flex-col h-full">
      <div className="flex items-center justify-between gap-gutter-md mb-gutter-md">
        <h2 className="font-title text-title-lg text-on-surface">Recent activity</h2>
        <a href="#" className="font-label text-label-sm text-primary underline underline-offset-4">View all</a>
      </div>
      <div className="flex flex-col gap-gutter-md">
        {ACTIVITY.map((item, i) => (
          <div key={i} className="flex items-start gap-gutter-md">
            <div className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-surface-container-low text-on-surface-variant">
              <item.icon className="h-4 w-4" aria-hidden="true" />
            </div>
            <div className="flex flex-col gap-0.5">
              <div className="flex items-baseline gap-1">
                <span className="font-label text-label-sm text-on-surface">{item.user}</span>
                <span className="font-label text-label-sm text-primary">{item.action}</span>
                <span className="font-label text-label-sm text-on-surface-variant">{item.item}</span>
              </div>
              <span className="font-body text-body-sm text-on-surface-variant">{item.time}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}