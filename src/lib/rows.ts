type Sized = { width: number; height: number; drawing: boolean };

export const ratioOf = ({ width, height }: Pick<Sized, 'width' | 'height'>) => width / height;

const ROW_RATIO = 2.6;
const FULL_WIDTH_RATIO = 1.9;

export function arrangeRows<T extends Sized>(images: T[]): T[][] {
  const rows: T[][] = [];
  let row: T[] = [];
  let sum = 0;

  const flush = () => {
    if (row.length) rows.push(row);
    row = [];
    sum = 0;
  };

  for (const image of images) {
    const ratio = ratioOf(image);
    if (ratio >= FULL_WIDTH_RATIO) {
      flush();
      rows.push([image]);
      continue;
    }
    row.push(image);
    sum += ratio;
    if (sum >= ROW_RATIO || row.length === 3) flush();
  }
  flush();
  return rows;
}
