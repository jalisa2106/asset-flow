import { IDS } from '@/lib/mock/seedData';
import AssetDetailClient from './AssetDetailClient';

export function generateStaticParams() {
  return Object.values(IDS.asset).map((assetId) => ({ assetId }));
}

export default function AssetDetailPage() {
  return <AssetDetailClient />;
}
