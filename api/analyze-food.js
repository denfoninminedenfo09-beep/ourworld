const MAX_IMAGE_CHARS = 16 * 1024 * 1024;

function json(res, status, body) {
  res.status(status).setHeader('Content-Type', 'application/json; charset=utf-8').end(JSON.stringify(body));
}

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') return json(res, 405, { error: 'Метод не поддерживается' });
  if (!process.env.CODY_AI_URL || !process.env.CODY_AI_TOKEN) {
    return json(res, 503, { error: 'Распознавание ещё не подключено на сервере' });
  }
  const image = typeof req.body?.image === 'string' ? req.body.image : '';
  if (!/^data:image\/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(image) || image.length > MAX_IMAGE_CHARS) {
    return json(res, 400, { error: 'Некорректное или слишком большое изображение' });
  }
  const prompt = `Ты помогаешь считать калории по фотографии блюда. Определи только продукты, которые реально видны на фото. Для каждого продукта оцени съедобный вес порции в граммах и пищевую ценность на 100 г: kcal, p, f, c. Не придумывай невидимые ингредиенты. Если соус или масло заметны, добавь их отдельно с низкой уверенностью. Всегда верни JSON без markdown строго в формате {"items":[{"name":"...","grams":100,"kcal":0,"p":0,"f":0,"c":0}],"note":"..."}. Все числа должны быть числовыми, не строками. Напиши note по-русски и обязательно укажи, что оценки приблизительные`;
  try {
    const response = await fetch(`${process.env.CODY_AI_URL}/v1/chat/completions`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${process.env.CODY_AI_TOKEN}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: process.env.CODY_AI_MODEL || 'gpt-6.1-sol',
        temperature: 0.1,
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: 'Ты аккуратный нутрициолог-оценщик. Не выдавай оценку за медицинскую или лабораторную точность.' },
          { role: 'user', content: [{ type: 'text', text: prompt }, { type: 'image_url', image_url: { url: image, detail: 'low' } }] }
        ]
      })
    });
    const raw = await response.json().catch(() => ({}));
    if (!response.ok) return json(res, 502, { error: 'Сервис распознавания временно недоступен' });
    const content = raw.choices?.[0]?.message?.content;
    const parsed = typeof content === 'string' ? JSON.parse(content) : content;
    const items = Array.isArray(parsed?.items) ? parsed.items.slice(0, 20).map(item => ({
      name: String(item.name || 'Продукт').slice(0, 120),
      grams: Math.max(1, Number(item.grams) || 100),
      kcal: Math.max(0, Number(item.kcal) || 0),
      p: Math.max(0, Number(item.p) || 0),
      f: Math.max(0, Number(item.f) || 0),
      c: Math.max(0, Number(item.c) || 0)
    })) : [];
    return json(res, 200, { items, note: String(parsed?.note || 'Оценка приблизительная. Проверь продукты и граммовку перед сохранением.') });
  } catch (error) {
    return json(res, 502, { error: 'Не удалось обработать результат распознавания' });
  }
};
