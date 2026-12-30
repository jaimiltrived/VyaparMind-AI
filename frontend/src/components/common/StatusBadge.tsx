import { Badge } from '@/components/ui/badge'

type KnownStatus =
  | 'Paid'
  | 'Completed'
  | 'Active'
  | 'Approved'
  | 'On-Time'
  | 'Pending'
  | 'Pending Review'
  | 'Occasional Delay'
  | 'Invited'
  | 'Needs Review'
  | 'Overdue'
  | 'Failed'
  | 'Rejected'
  | 'Frequent Late Payer'
  | 'Draft'
  | 'Inactive'

export function StatusBadge({ status }: { status: KnownStatus | string }) {
  switch (status) {
    case 'Paid':
    case 'Completed':
    case 'Approved':
    case 'Active':
    case 'On-Time':
      return <Badge variant="success">{status}</Badge>
    case 'Pending':
    case 'Pending Review':
    case 'Occasional Delay':
    case 'Invited':
    case 'Needs Review':
      return <Badge variant="warning">{status}</Badge>
    case 'Overdue':
    case 'Failed':
    case 'Rejected':
    case 'Frequent Late Payer':
      return <Badge variant="destructive">{status}</Badge>
    case 'Draft':
    case 'Inactive':
    default:
      return <Badge variant="secondary">{status}</Badge>
  }
}
