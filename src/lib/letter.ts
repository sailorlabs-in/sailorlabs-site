export interface Letter {
  name: string;
  email: string;
  message: string;
}

export type Mistakes = Partial<Record<keyof Letter, string>>;

export const LIMITS = { name: 80, email: 200, message: 4000 } as const;

/** Tidies what someone typed and says what needs fixing. Used by the form and by the server. */
export function checkLetter(input: Record<string, unknown>): { letter: Letter; mistakes: Mistakes } {
  const text = (key: keyof Letter) => (typeof input[key] === 'string' ? (input[key] as string).trim() : '');
  const letter: Letter = {
    // Anything that could break out of a mail header becomes a space.
    name: text('name').replace(/[\p{Cc}\s]+/gu, ' '),
    email: text('email'),
    message: text('message'),
  };
  const mistakes: Mistakes = {};
  if (!letter.name) mistakes.name = 'Tell us what to call you.';
  else if (letter.name.length > LIMITS.name) mistakes.name = `Keep your name under ${LIMITS.name} characters.`;
  if (!letter.email) mistakes.email = 'We need an address to reply to.';
  else if (letter.email.length > LIMITS.email || !/^[^\s@<>,;:"()[\]\\]+@[^\s@<>,;:"()[\]\\]+\.[^\s@<>,;:"()[\]\\.]{2,}$/.test(letter.email)) mistakes.email = 'That address doesn’t look complete. It should be like name@example.com.';
  if (!letter.message) mistakes.message = 'Write a line or two first.';
  else if (letter.message.length > LIMITS.message) mistakes.message = `That’s ${letter.message.length - LIMITS.message} characters too long.`;
  return { letter, mistakes };
}

/** The same letter, ready to open in someone's own mail app. */
export function mailto(to: string, { name, message }: Letter) {
  // Long links get cut off by some mail apps, so very long letters are shortened here.
  return `mailto:${to}?subject=${encodeURIComponent(`Message from ${name}`)}&body=${encodeURIComponent(message.slice(0, 1500))}`;
}
