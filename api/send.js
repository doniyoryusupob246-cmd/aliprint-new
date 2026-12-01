// Vercel Serverless Function: принимает заявку с сайта и пересылает её в Telegram.
// Токен бота живёт только на сервере — переменная окружения BOT_TOKEN в настройках Vercel.
// TELEGRAM_CHAT_ID необязателен: по умолчанию заявки идут в прежнюю группу.

const CHAT_ID = process.env.TELEGRAM_CHAT_ID || '-4229343235';
const PHONE_RE = /^(\+?998\d{9}|\d{9})$/;
const LIMITS = { name: 100, phone: 30, message: 1000, product: 200 };

const clean = (value, max) => (typeof value === 'string' ? value.trim().slice(0, max) : '');

const escapeHtml = (value) =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const parseBody = (body) => {
  if (body && typeof body === 'object') return body;
  try {
    return JSON.parse(body || '{}');
  } catch {
    return {};
  }
};

module.exports = async (req, res) => {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false, error: 'method_not_allowed' });
  }

  const token = process.env.BOT_TOKEN;
  if (!token) {
    console.error('BOT_TOKEN is not set in Vercel environment variables');
    return res.status(500).json({ ok: false, error: 'not_configured' });
  }

  const body = parseBody(req.body);
  const name = clean(body.name, LIMITS.name);
  const phone = clean(body.phone, LIMITS.phone).replace(/[^\d+]/g, '');
  const message = clean(body.message, LIMITS.message);
  const product = clean(body.product, LIMITS.product);

  if (!name || !message || !PHONE_RE.test(phone)) {
    return res.status(400).json({ ok: false, error: 'invalid' });
  }

  const text = [
    `<b>Имя:</b> ${escapeHtml(name)}`,
    `<b>Телефон:</b> ${escapeHtml(phone)}`,
    `<b>Сообщение:</b> ${escapeHtml(message)}`,
    `<b>Продукт:</b> ${escapeHtml(product || '—')}`,
  ].join('\n');

  try {
    const tgRes = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: CHAT_ID, text, parse_mode: 'HTML' }),
    });
    const data = await tgRes.json().catch(() => ({}));

    if (!tgRes.ok || !data.ok) {
      console.error('Telegram API error', tgRes.status, data.description);
      return res.status(502).json({ ok: false, error: 'telegram' });
    }
    return res.status(200).json({ ok: true });
  } catch (error) {
    console.error('Telegram request failed', error);
    return res.status(502).json({ ok: false, error: 'telegram' });
  }
};
