import { ViewTransition, type ReactNode } from 'react';
import styles from './Page.module.css';

const motion = { door: 'page-door', enter: 'page-fade', default: 'none' };

export function PageFrame({ children }: { children: ReactNode }) {
  return (
    <ViewTransition enter={motion} exit={motion} default="none">
      <div className={styles.page}>{children}</div>
    </ViewTransition>
  );
}
