import { ProjectsPage } from '@/components/site/ProjectsPage';
import { pageMetadata } from '@/lib/metadata';

export const generateMetadata = () => pageMetadata('pl', 'projects');

export default function Page() {
  return <ProjectsPage locale="pl" />;
}
