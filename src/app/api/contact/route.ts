import { createTransport } from 'nodemailer';
import { checkLetter } from '../../../lib/letter';
import { EMAIL } from '../../../lib/contact';
import { createLimit } from '../../../lib/limit';

export const runtime = 'nodejs';

const BIGGEST = 20_000;
const MINUTES = 60_000;
// Kept in memory, so each running copy of the site counts for itself.
const perVisitor = createLimit(5, 10 * MINUTES);
const everyone = createLimit(100, 60 * MINUTES);

const answer = (status: number, body: object) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });

export async function POST(request: Request) {
  // Only this site's own form. Browsers set these headers and pages can't fake them.
  const origin = request.headers.get('origin');
  const from = request.headers.get('sec-fetch-site');
  if ((from && from !== 'same-origin') || (origin && URL.parse(origin)?.host !== request.headers.get('host'))) return answer(403, { problem: 'refused' });

  const raw = await request.text();
  if (raw.length > BIGGEST) return answer(413, { problem: 'invalid', mistakes: { message: 'Your message is too long to send from here.' } });
  let input: Record<string, unknown>;
  try {
    input = JSON.parse(raw);
    if (typeof input !== 'object' || input === null) throw new TypeError();
  } catch {
    return answer(400, { problem: 'invalid', mistakes: {} });
  }

  const { letter, mistakes } = checkLetter(input);
  if (Object.keys(mistakes).length) return answer(400, { problem: 'invalid', mistakes });
  // People never see this field. Tell a robot it worked and drop the message.
  if (input.website) return answer(200, { sent: true });

  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, CONTACT_FROM, CONTACT_TO } = process.env;
  const sender = CONTACT_FROM || SMTP_USER;
  if (!SMTP_HOST || !sender) return answer(503, { problem: 'off' });

  const visitor = request.headers.get('x-real-ip') ?? request.headers.get('x-forwarded-for')?.split(',')[0].trim() ?? 'unknown';
  if (!perVisitor(visitor) || !everyone('all')) return answer(429, { problem: 'busy' });

  const port = Number(SMTP_PORT) || 587;
  try {
    await createTransport({
      host: SMTP_HOST,
      port,
      secure: port === 465,
      auth: SMTP_USER ? { user: SMTP_USER, pass: SMTP_PASS } : undefined,
      connectionTimeout: 10_000,
      greetingTimeout: 10_000,
      socketTimeout: 15_000,
    }).sendMail({
      from: { name: 'SailorLabs website', address: sender },
      to: CONTACT_TO || EMAIL,
      replyTo: { name: letter.name, address: letter.email },
      subject: `Message from ${letter.name}`,
      text: `${letter.message}\n\n${letter.name}\n${letter.email}\n`,
    });
  } catch (error) {
    // The reason goes in the server's log. Never the letter itself.
    console.error('A contact message could not be sent:', error instanceof Error ? error.message : error);
    return answer(502, { problem: 'failed' });
  }
  return answer(200, { sent: true });
}
