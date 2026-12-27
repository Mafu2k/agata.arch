import { ViewTransition, type ReactNode } from 'react';
import styles from './Page.module.css';

const onCut = { cut: 'page-cut', default: 'none' };

export function PageCut({ children }: { children: ReactNode }) {
  return (
    <ViewTransition enter={onCut} exit={onCut} default="none">
      <div className={styles.sheet}>{children}</div>
    </ViewTransition>
  );
}
