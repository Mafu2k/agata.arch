import { NEUTRAL_COLOR } from '../color';
import type { Project, ProjectImage } from './schema';

export const coverOf = (project: Project): ProjectImage | undefined =>
  project.images.find((image) => image.id === project.coverId) ?? project.images[0];

export const colorOf = (project: Project) => project.color || coverOf(project)?.color || NEUTRAL_COLOR;

export const isPublic = (project: Project) => project.visible && project.images.length > 0;

export const isSample = (project: Pick<Project, 'id'>) => project.id.startsWith('przyklad-');
