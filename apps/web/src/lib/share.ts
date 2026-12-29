/** The public address people open from a shared message. */
export const SHARE_URL = 'https://rahi-cg.vercel.app/app/';

/** A WhatsApp link with the message filled in; the person picks who to send it to. */
export const whatsappUrl = (lines: readonly (string | null)[]): string =>
  `https://wa.me/?text=${encodeURIComponent([...lines.filter(Boolean), SHARE_URL].join('\n'))}`;
