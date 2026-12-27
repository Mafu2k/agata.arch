import { Instrument_Sans, Marcellus } from 'next/font/google';

const display = Marcellus({ weight: '400', subsets: ['latin', 'latin-ext'], variable: '--font-display', display: 'swap' });
const text = Instrument_Sans({ subsets: ['latin', 'latin-ext'], variable: '--font-text', display: 'swap' });

export const fontClasses = `${display.variable} ${text.variable}`;
