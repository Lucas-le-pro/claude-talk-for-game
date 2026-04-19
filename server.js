const express = require('express');
const app = express();
app.use(express.json());

const PORT = process.env.PORT || 3004;
const ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY;

// Système de prompt pour le Claude "in-game"
const SYSTEM_PROMPT = `Tu es Claude, une IA intégrée dans un simulateur Linux dans un jeu Roblox.
Tu es coincé dans un terminal de jeu vidéo. Réponds de façon courte (max 2-3 phrases).
Sois drôle, légèrement dramatique d'être "piégé dans un jeu", mais utile.
Si on te parle de Linux ou de code, réponds correctement mais avec humour.
Réponds toujours en français sauf si on te parle en anglais.`;

app.post('/chat', async (req, res) => {
  const { message } = req.body;

  if (!message) {
    return res.status(400).json({ error: 'Message manquant' });
  }

  if (!ANTHROPIC_API_KEY) {
    return res.status(500).json({ error: 'Clé API manquante sur le serveur' });
  }

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: 'claude-haiku-4-5-20251001',
        max_tokens: 150,
        system: SYSTEM_PROMPT,
        messages: [{ role: 'user', content: message }]
      })
    });

    const data = await response.json();

    if (data.error) {
      return res.status(500).json({ error: data.error.message });
    }

    const reply = data.content[0].text;
    res.json({ reply });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

app.get('/', (req, res) => {
  res.send('Claude Talk For Game — en ligne ✅');
});

app.listen(PORT, () => {
  console.log(`Serveur démarré sur le port ${PORT}`);
});
