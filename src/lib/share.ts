/** Builders for "send to supplier" links. Only https and mailto URLs are ever produced. */
const MAX_MESSAGE_CHARS = 1500;

const clip = (text: string): string =>
  text.length > MAX_MESSAGE_CHARS ? `${text.slice(0, MAX_MESSAGE_CHARS - 1)}…` : text;

export function whatsappUrl(message: string): string {
  return `https://wa.me/?text=${encodeURIComponent(clip(message))}`;
}

export function mailtoUrl(subject: string, body: string): string {
  return `mailto:?subject=${encodeURIComponent(subject.slice(0, 150))}&body=${encodeURIComponent(clip(body))}`;
}
