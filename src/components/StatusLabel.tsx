import { AlertTriangle, CheckCircle2, Clock, Eye } from 'lucide-react';
import { ISSUE_STATUS_META } from '@/src/config/site';
import type { IssueStatus } from '@/src/types/qa';

interface StatusLabelProps {
  status: IssueStatus;
  className?: string;
}

export function StatusLabel({ status, className = '' }: StatusLabelProps) {
  const meta = ISSUE_STATUS_META[status];

  const Icon =
    status === 'open'
      ? AlertTriangle
      : status === 'in_review'
      ? Clock
      : status === 'monitoring'
      ? Eye
      : CheckCircle2;

  return (
    <span className={`inline-flex items-center gap-1.5 font-medium whitespace-nowrap ${meta.textClass} ${className}`}>
      <Icon className="w-3.5 h-3.5 shrink-0" />
      <span>{meta.label}</span>
    </span>
  );
}
