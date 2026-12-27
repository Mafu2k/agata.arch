import { HomePage } from '@/components/site/HomePage';
import { pageMetadata } from '@/lib/metadata';

export const generateMetadata = () => pageMetadata('en', 'home');

export default function Page() {
  return <HomePage locale="en" />;
}
