import { IDS } from '@/lib/mock/seedData';
import AssetHistoryClient from './AssetHistoryClient';

export function generateStaticParams() {
  return Object.values(IDS.asset).map((assetId) => ({ assetId }));
}

export default function AssetHistoryPage() {
  return <AssetHistoryClient />;
}
