export const PROVIDERS = {
  anthropic: {
    label: 'Anthropic',
    models: ['claude-opus-4-6', 'claude-sonnet-4-5', 'claude-haiku-4-5'],
    defaultModel: 'claude-opus-4-6',
    keyPlaceholder: 'sk-ant-...',
  },
  openai: {
    label: 'OpenAI',
    models: ['gpt-4o', 'gpt-4o-mini', 'gpt-4-turbo', 'gpt-3.5-turbo'],
    defaultModel: 'gpt-4o',
    keyPlaceholder: 'sk-...',
  },
  gemini: {
    label: 'Google Gemini',
    models: ['gemini-2.0-flash', 'gemini-1.5-pro', 'gemini-1.5-flash'],
    defaultModel: 'gemini-2.0-flash',
    keyPlaceholder: 'AIza...',
  },
};

// ── Anthropic ──────────────────────────────────────────────────────────────────
const streamAnthropic = async ({ apiKey, model, messages, systemPrompt, onToken, onDone, onError, signal }) => {
  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true',
    },
    body: JSON.stringify({
      model,
      max_tokens: 16000,
      stream: true,
      system: systemPrompt || 'You are a helpful AI assistant.',
      messages: messages.map((m) => ({ role: m.role, content: m.content })),
    }),
    signal,
  });

  if (!response.ok) {
    let errMsg = `HTTP ${response.status}`;
    try { const b = await response.json(); errMsg = b?.error?.message || errMsg; } catch {}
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
      if (data === '[DONE]') { onDone(); return; }
      try {
        const parsed = JSON.parse(data);
        if (parsed.type === 'content_block_delta' && parsed.delta?.type === 'text_delta') {
          onToken(parsed.delta.text);
        } else if (parsed.type === 'message_stop') {
          onDone(); return;
        } else if (parsed.type === 'error') {
          onError(parsed.error?.message || 'Stream error'); return;
        }
      } catch {}
    }
  }
  onDone();
};

// ── OpenAI ─────────────────────────────────────────────────────────────────────
const streamOpenAI = async ({ apiKey, model, messages, systemPrompt, onToken, onDone, onError, signal }) => {
  const oaiMessages = [];
  if (systemPrompt) oaiMessages.push({ role: 'system', content: systemPrompt });
  oaiMessages.push(...messages.map((m) => ({ role: m.role, content: m.content })));

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
    },
    body: JSON.stringify({ model, stream: true, messages: oaiMessages }),
    signal,
  });

  if (!response.ok) {
    let errMsg = `HTTP ${response.status}`;
    try { const b = await response.json(); errMsg = b?.error?.message || errMsg; } catch {}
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
      if (data === '[DONE]') { onDone(); return; }
      try {
        const parsed = JSON.parse(data);
        const text = parsed.choices?.[0]?.delta?.content;
        if (text) onToken(text);
        if (parsed.choices?.[0]?.finish_reason === 'stop') { onDone(); return; }
      } catch {}
    }
  }
  onDone();
};

// ── Gemini ─────────────────────────────────────────────────────────────────────
const streamGemini = async ({ apiKey, model, messages, systemPrompt, onToken, onDone, onError, signal }) => {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:streamGenerateContent?alt=sse&key=${apiKey}`;

  const contents = messages.map((m) => ({
    role: m.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: m.content }],
  }));

  const body = { contents };
  if (systemPrompt) {
    body.systemInstruction = { parts: [{ text: systemPrompt }] };
  }

  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    signal,
  });

  if (!response.ok) {
    let errMsg = `HTTP ${response.status}`;
    try { const b = await response.json(); errMsg = b?.error?.message || errMsg; } catch {}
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
      try {
        const parsed = JSON.parse(data);
        const text = parsed.candidates?.[0]?.content?.parts?.[0]?.text;
        if (text) onToken(text);
        const finishReason = parsed.candidates?.[0]?.finishReason;
        if (finishReason && finishReason !== 'STOP' && finishReason !== 'MAX_TOKENS') continue;
        if (finishReason) { onDone(); return; }
      } catch {}
    }
  }
  onDone();
};

// ── Public API ─────────────────────────────────────────────────────────────────
export const streamMessage = async ({
  provider = 'anthropic',
  apiKey,
  model,
  messages,
  systemPrompt,
  onToken,
  onDone,
  onError,
  signal,
}) => {
  if (!apiKey) {
    const label = PROVIDERS[provider]?.label || provider;
    onError(`No API key set for ${label}. Go to Admin → API & Models to add it.`);
    return;
  }

  const resolvedModel = model || PROVIDERS[provider]?.defaultModel;

  try {
    if (provider === 'anthropic') {
      await streamAnthropic({ apiKey, model: resolvedModel, messages, systemPrompt, onToken, onDone, onError, signal });
    } else if (provider === 'openai') {
      await streamOpenAI({ apiKey, model: resolvedModel, messages, systemPrompt, onToken, onDone, onError, signal });
    } else if (provider === 'gemini') {
      await streamGemini({ apiKey, model: resolvedModel, messages, systemPrompt, onToken, onDone, onError, signal });
    } else {
      onError(`Unknown provider: ${provider}`);
    }
  } catch (err) {
    if (err.name === 'AbortError') return;
    onError(err.message || 'Network error. Check your connection and try again.');
  }
};
