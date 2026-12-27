import { notFound } from 'next/navigation';
import { ProjectPage } from '@/components/site/ProjectPage';
import { getPublicContent, getPublicProject } from '@/lib/content/read';
import { projectMetadata } from '@/lib/metadata';

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  const { projects } = await getPublicContent();
  return projects.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props) {
  return projectMetadata('pl', (await params).slug);
}

export default async function Page({ params }: Props) {
  const found = await getPublicProject((await params).slug);
  if (!found) notFound();
  const { site } = await getPublicContent();
  return <ProjectPage {...found} site={site} locale="pl" />;
}
