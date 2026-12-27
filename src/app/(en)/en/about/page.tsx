import { AboutPage } from '@/components/site/AboutPage';
import { pageMetadata } from '@/lib/metadata';

export const generateMetadata = () => pageMetadata('en', 'about');

export default function Page() {
  return <AboutPage locale="en" />;
}
