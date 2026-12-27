import { HomePage } from '@/components/site/HomePage';
import { pageMetadata } from '@/lib/metadata';

export const generateMetadata = () => pageMetadata('pl', 'home');

export default function Page() {
  return <HomePage locale="pl" />;
}
