import { usePageTitle } from '@/hooks/usePageTitle';
import { NotFoundContent } from './NotFoundContent';

export default function NotFoundPage() {
  usePageTitle('Page not found');
  return <NotFoundContent />;
}
