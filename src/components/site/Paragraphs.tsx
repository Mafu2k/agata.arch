import { typeset } from '@/lib/i18n';

export function Paragraphs({ text }: { text: string }) {
  return text
    .split(/\n\s*\n/)
    .filter((paragraph) => paragraph.trim())
    .map((paragraph, index) => <p key={index}>{typeset(paragraph.trim())}</p>);
}
