import { ProjectsPage } from '@/components/site/ProjectsPage';
import { pageMetadata } from '@/lib/metadata';

export const generateMetadata = () => pageMetadata('en', 'projects');

export default function Page() {
  return <ProjectsPage locale="en" />;
}
