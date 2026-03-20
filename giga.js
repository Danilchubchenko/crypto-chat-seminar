const axios = require('axios');
const qs = require('qs');
const { v4: uuidv4 } = require('uuid');
const { gigaAuth } = require('./config');
const https = require('https'); // Добавляем модуль https

// Создаём агент с отключённой проверкой сертификата
const agent = new https.Agent({  
  rejectUnauthorized: false
});

async function getToken() {
  const config = {
    method: 'post',
    url: 'https://ngw.devices.sberbank.ru:9443/api/v2/oauth',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      Accept: 'application/json',
      RqUID: uuidv4(),
      Authorization: `Basic ${gigaAuth}`,
    },
    data: qs.stringify({ scope: 'GIGACHAT_API_PERS' }),
    httpsAgent: agent // используем агент
  };

  try {
    const response = await axios(config);
    return response.data.access_token;
  } catch (error) {
    console.error('Ошибка получения токена GigaChat:', error.response?.data || error.message);
    throw error;
  }
}

async function giga(content = '', system = '') {
  if (!content) return '';

  const token = await getToken();

  const messages = [];
  if (system) messages.push({ role: 'system', content: system });
  messages.push({ role: 'user', content });

  const data = {
    model: 'GigaChat',
    messages,
    temperature: 0.7,
    max_tokens: 512,
  };

  try {
    const response = await axios.post(
      'https://gigachat.devices.sberbank.ru/api/v1/chat/completions',
      data,
      {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        httpsAgent: agent // используем тот же агент
      }
    );
    return response.data.choices[0].message.content;
  } catch (error) {
    console.error('Ошибка запроса к GigaChat:', error.response?.data || error.message);
    return 'Не удалось обработать запрос к GigaChat.';
  }
}

module.exports = { giga };