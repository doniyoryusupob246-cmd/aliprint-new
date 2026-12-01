// Только для локальной разработки: `npm start` (create-react-app) подхватывает этот файл сам.
// Отвечает на /api/send той же функцией, что работает на Vercel (api/send.js).
// Токен берётся из .env (BOT_TOKEN). В сборку сайта и на Vercel этот файл не попадает.
const sendHandler = require('../api/send');

module.exports = function setupProxy(app) {
  app.all('/api/send', (req, res) => {
    let raw = '';
    req.setEncoding('utf8');
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 100000) req.destroy();
    });
    req.on('end', () => {
      req.body = raw;
      sendHandler(req, res);
    });
  });
};
