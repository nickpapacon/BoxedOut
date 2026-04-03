const ANTHROPIC_API_URL = 'https://api.anthropic.com/v1/messages';
const MODEL = 'claude-opus-4-6';

/**
 * Stream a message to Claude API using Server-Sent Events.
 * Calls onToken for each text chunk, onDone when complete, onError on failure.
 */
export const streamMessage = async ({
  apiKey,
  messages,
  systemPrompt,
  onToken,
  onDone,
  onError,
}) => {
  if (!apiKey) {
    onError('API key is required. Please add your Anthropic API key in Settings.');
    return;
  }

  try {
    const response = await fetch(ANTHROPIC_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
        'anthropic-dangerous-direct-browser-access': 'true',
      },
      body: JSON.stringify({
        model: MODEL,
        max_tokens: 16000,
        stream: true,
        system: systemPrompt || 'You are a helpful, harmless, and honest AI assistant.',
        messages: messages.map((m) => ({
          role: m.role,
          content: m.content,
        })),
      }),
    });

    if (!response.ok) {
      let errMsg = `HTTP ${response.status}`;
      try {
        const errBody = await response.json();
        errMsg = errBody?.error?.message || errMsg;
      } catch {}
      onError(errMsg);
      return;
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() ?? '';

      for (const line of lines) {
        if (!line.startsWith('data: ')) continue;
        const data = line.slice(6).trim();
        if (data === '[DONE]') {
          onDone();
          return;
        }
        try {
          const parsed = JSON.parse(data);
          if (parsed.type === 'content_block_delta' && parsed.delta?.type === 'text_delta') {
            onToken(parsed.delta.text);
          } else if (parsed.type === 'message_stop') {
            onDone();
            return;
          } else if (parsed.type === 'error') {
            onError(parsed.error?.message || 'Stream error');
            return;
          }
        } catch {
          // skip malformed SSE lines
        }
      }
    }

    onDone();
  } catch (err) {
    if (err.name === 'AbortError') return;
    onError(err.message || 'Network error. Check your connection and try again.');
  }
};

/**
 * Non-streaming single message request (used for title generation etc.)
 */
export const sendSingleMessage = async ({ apiKey, prompt }) => {
  const response = await fetch(ANTHROPIC_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true',
    },
    body: JSON.stringify({
      model: MODEL,
      max_tokens: 64,
      messages: [{ role: 'user', content: prompt }],
    }),
  });
  const data = await response.json();
  return data?.content?.[0]?.text || '';
};
