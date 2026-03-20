const express = require('express');
const path = require('path');
const { giga } = require('./giga');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const SYSTEM_PROMPT = 'Ты опытный криптоаналитик. Отвечай на вопросы о криптовалютах, анализируй рынок, давай советы. Будь краток, точен и используй профессиональную лексику.';

app.post('/api/chat', async (req, res) => {
  const { message } = req.body;
  if (!message) {
    return res.status(400).json({ error: 'Сообщение не может быть пустым' });
  }

  try {
    const reply = await giga(message, SYSTEM_PROMPT);
    res.json({ reply });
  } catch (err) {
    console.error('Ошибка GigaChat:', err);
    res.status(500).json({ error: 'Ошибка при обращении к нейросети' });
  }
});

app.listen(PORT, () => {
  console.log(`Сервер запущен на http://localhost:${PORT}`);
});