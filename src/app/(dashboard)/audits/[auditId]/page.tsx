import { IDS } from '@/lib/mock/seedData';
import AuditDetailClient from './AuditDetailClient';

export function generateStaticParams() {
  return Object.values(IDS.audit).map((auditId) => ({ auditId }));
}

export default function AuditDetailPage() {
  return <AuditDetailClient />;
}
