import { Instrument_Sans, Poltawski_Nowy } from 'next/font/google';

const display = Poltawski_Nowy({ subsets: ['latin', 'latin-ext'], variable: '--font-display', display: 'swap' });
const text = Instrument_Sans({ subsets: ['latin', 'latin-ext'], variable: '--font-text', display: 'swap' });

export const fontClasses = `${display.variable} ${text.variable}`;
