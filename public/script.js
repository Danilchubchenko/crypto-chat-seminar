const messagesDiv = document.getElementById('messages');
const userInput = document.getElementById('userInput');
const sendBtn = document.getElementById('sendBtn');

function addMessage(text, sender) {
    const msgDiv = document.createElement('div');
    msgDiv.classList.add('message', sender === 'user' ? 'user-message' : 'bot-message');
    msgDiv.textContent = text;
    messagesDiv.appendChild(msgDiv);
    messagesDiv.scrollTop = messagesDiv.scrollHeight;
}

async function sendMessage() {
    const message = userInput.value.trim();
    if (!message) return;

    sendBtn.disabled = true;
    userInput.disabled = true;

    addMessage(message, 'user');
    userInput.value = '';

    const typingDiv = document.createElement('div');
    typingDiv.classList.add('message', 'bot-message');
    typingDiv.textContent = 'Анализирую...';
    messagesDiv.appendChild(typingDiv);

    try {
        const response = await fetch('/api/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ message })
        });

        const data = await response.json();
        messagesDiv.removeChild(typingDiv);

        if (response.ok) {
            addMessage(data.reply, 'bot');
        } else {
            addMessage(`Ошибка: ${data.error || 'Неизвестная ошибка'}`, 'bot');
        }
    } catch (err) {
        messagesDiv.removeChild(typingDiv);
        addMessage('Ошибка соединения с сервером', 'bot');
        console.error(err);
    } finally {
        sendBtn.disabled = false;
        userInput.disabled = false;
        userInput.focus();
    }
}

sendBtn.addEventListener('click', sendMessage);
userInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') sendMessage();
});