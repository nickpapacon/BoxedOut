import { createContext, useContext, useState, useEffect } from 'react';
import { PROVIDERS } from '../services/claudeApi';

const AppContext = createContext(null);

const generateId = () => Math.random().toString(36).substring(2) + Date.now().toString(36);

const DEFAULT_PROMPTS = [
  {
    id: 'default-assistant',
    name: 'Default Assistant',
    content: 'You are a helpful, harmless, and honest AI assistant.',
    isDefault: true,
    isBuiltIn: true,
  },
  {
    id: 'coding-assistant',
    name: 'Coding Assistant',
    content: 'You are an expert software engineer with deep knowledge across all programming languages and frameworks. Help with code, debugging, architecture decisions, and technical questions. Provide clear, well-commented code examples with explanations.',
    isDefault: false,
    isBuiltIn: true,
  },
  {
    id: 'writing-assistant',
    name: 'Writing Assistant',
    content: 'You are a professional writing assistant. Help with drafting, editing, and improving written content. Ensure clarity, proper grammar, and engaging prose. Adapt your style to match the user\'s needs.',
    isDefault: false,
    isBuiltIn: true,
  },
];

const loadFromStorage = (key, fallback) => {
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : fallback;
  } catch {
    return fallback;
  }
};

export const AppProvider = ({ children }) => {
  // Multi-provider API keys — migrate old single key if present
  const [apiKeys, setApiKeysState] = useState(() => {
    const stored = loadFromStorage('boxedout_api_keys', null);
    if (stored) return stored;
    // Migrate legacy single key
    const legacy = localStorage.getItem('boxedout_api_key') || '';
    return { anthropic: legacy, openai: '', gemini: '' };
  });

  const [provider, setProviderState] = useState(
    () => localStorage.getItem('boxedout_provider') || 'anthropic'
  );

  const [model, setModelState] = useState(() => {
    const saved = localStorage.getItem('boxedout_model');
    return saved || PROVIDERS.anthropic.defaultModel;
  });

  const [conversations, setConversations] = useState(() =>
    loadFromStorage('boxedout_conversations', [])
  );
  const [activeConversationId, setActiveConversationId] = useState(null);
  const [systemPrompts, setSystemPrompts] = useState(() =>
    loadFromStorage('boxedout_prompts', DEFAULT_PROMPTS)
  );

  // Persist to localStorage
  useEffect(() => {
    localStorage.setItem('boxedout_api_keys', JSON.stringify(apiKeys));
  }, [apiKeys]);

  useEffect(() => {
    localStorage.setItem('boxedout_provider', provider);
  }, [provider]);

  useEffect(() => {
    localStorage.setItem('boxedout_model', model);
  }, [model]);

  useEffect(() => {
    localStorage.setItem('boxedout_conversations', JSON.stringify(conversations));
  }, [conversations]);

  useEffect(() => {
    localStorage.setItem('boxedout_prompts', JSON.stringify(systemPrompts));
  }, [systemPrompts]);

  const setApiKeys = (keys) => setApiKeysState(keys);

  const setProvider = (p) => {
    setProviderState(p);
    // Reset model to the new provider's default
    setModelState(PROVIDERS[p]?.defaultModel || '');
  };

  const setModel = (m) => setModelState(m);

  // Derived values
  const activeApiKey = apiKeys[provider] || '';
  const activeConversation = conversations.find((c) => c.id === activeConversationId) || null;
  const activePrompt = systemPrompts.find((p) => p.isDefault) || systemPrompts[0] || null;

  // Conversation management
  const createConversation = (promptId) => {
    const id = generateId();
    const usedPromptId = promptId || activePrompt?.id || null;
    const newConv = {
      id,
      title: 'New Chat',
      messages: [],
      createdAt: Date.now(),
      systemPromptId: usedPromptId,
    };
    setConversations((prev) => [newConv, ...prev]);
    setActiveConversationId(id);
    return id;
  };

  const deleteConversation = (id) => {
    setConversations((prev) => prev.filter((c) => c.id !== id));
    if (activeConversationId === id) {
      setActiveConversationId(null);
    }
  };

  const clearConversation = (id) => {
    setConversations((prev) =>
      prev.map((c) => (c.id === id ? { ...c, messages: [], title: 'New Chat' } : c))
    );
  };

  const addMessage = (conversationId, message) => {
    setConversations((prev) =>
      prev.map((c) => {
        if (c.id !== conversationId) return c;
        const messages = [...c.messages, message];
        let title = c.title;
        if (title === 'New Chat' && message.role === 'user') {
          title = message.content.length > 50
            ? message.content.slice(0, 50) + '…'
            : message.content;
        }
        return { ...c, messages, title };
      })
    );
  };

  const updateLastMessage = (conversationId, content) => {
    setConversations((prev) =>
      prev.map((c) => {
        if (c.id !== conversationId) return c;
        const messages = [...c.messages];
        if (messages.length > 0) {
          messages[messages.length - 1] = { ...messages[messages.length - 1], content };
        }
        return { ...c, messages };
      })
    );
  };

  const removeLastMessage = (conversationId) => {
    setConversations((prev) =>
      prev.map((c) => {
        if (c.id !== conversationId) return c;
        return { ...c, messages: c.messages.slice(0, -1) };
      })
    );
  };

  // System prompt management
  const addSystemPrompt = (prompt) => {
    const newPrompt = { ...prompt, id: generateId(), isBuiltIn: false };
    setSystemPrompts((prev) => [...prev, newPrompt]);
    return newPrompt.id;
  };

  const updateSystemPrompt = (id, updates) => {
    setSystemPrompts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, ...updates } : p))
    );
  };

  const deleteSystemPrompt = (id) => {
    setSystemPrompts((prev) => prev.filter((p) => p.id !== id));
  };

  const setDefaultPrompt = (id) => {
    setSystemPrompts((prev) => prev.map((p) => ({ ...p, isDefault: p.id === id })));
  };

  return (
    <AppContext.Provider
      value={{
        // API keys / provider / model
        apiKeys,
        setApiKeys,
        provider,
        setProvider,
        model,
        setModel,
        activeApiKey,
        // Conversations
        conversations,
        activeConversationId,
        setActiveConversationId,
        activeConversation,
        activePrompt,
        createConversation,
        deleteConversation,
        clearConversation,
        addMessage,
        updateLastMessage,
        removeLastMessage,
        // System prompts
        systemPrompts,
        addSystemPrompt,
        updateSystemPrompt,
        deleteSystemPrompt,
        setDefaultPrompt,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
};
