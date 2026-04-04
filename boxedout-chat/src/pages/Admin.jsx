import { useState } from 'react';
import { useApp } from '../contexts/AppContext';
import { PROVIDERS } from '../services/claudeApi';

// ── API & Models section ───────────────────────────────────────────────────────
const ApiModelsSection = () => {
  const { apiKeys, setApiKeys, provider, setProvider, model, setModel } = useApp();
  const [showKeys, setShowKeys] = useState({});
  const [saved, setSaved] = useState(false);
  const [localKeys, setLocalKeys] = useState({ ...apiKeys });
  const [localProvider, setLocalProvider] = useState(provider);
  const [localModel, setLocalModel] = useState(model);

  const handleProviderChange = (p) => {
    setLocalProvider(p);
    setLocalModel(PROVIDERS[p].defaultModel);
  };

  const handleSave = () => {
    setApiKeys(localKeys);
    setProvider(localProvider);
    setModel(localModel);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const toggleShow = (p) => setShowKeys((prev) => ({ ...prev, [p]: !prev[p] }));

  const providerEntries = Object.entries(PROVIDERS);

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6 mb-8">
      <div className="flex items-center gap-3 mb-5">
        <div className="w-8 h-8 bg-violet-100 rounded-lg flex items-center justify-center">
          <svg className="w-4 h-4 text-violet-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
          </svg>
        </div>
        <div>
          <h2 className="text-base font-semibold text-gray-900">API Keys & Model</h2>
          <p className="text-xs text-gray-500">Keys are stored in your browser only.</p>
        </div>
      </div>

      {/* Provider cards */}
      <div className="space-y-3 mb-5">
        {providerEntries.map(([key, info]) => {
          const isActive = localProvider === key;
          const hasKey = !!localKeys[key];
          return (
            <div
              key={key}
              onClick={() => handleProviderChange(key)}
              className={`rounded-lg border p-4 cursor-pointer transition-all ${
                isActive
                  ? 'border-indigo-400 ring-1 ring-indigo-200 bg-indigo-50/40'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <div className={`w-2 h-2 rounded-full ${isActive ? 'bg-indigo-500' : 'bg-gray-300'}`} />
                  <span className="font-medium text-sm text-gray-900">{info.label}</span>
                  {hasKey && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-700">
                      <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      Connected
                    </span>
                  )}
                </div>
                {isActive && (
                  <span className="text-xs font-medium text-indigo-600 bg-indigo-100 px-2 py-0.5 rounded-full">
                    Active
                  </span>
                )}
              </div>

              {/* API key input */}
              <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                <input
                  type={showKeys[key] ? 'text' : 'password'}
                  value={localKeys[key] || ''}
                  onChange={(e) => setLocalKeys((prev) => ({ ...prev, [key]: e.target.value }))}
                  placeholder={info.keyPlaceholder}
                  className="flex-1 rounded-lg border border-gray-300 px-3 py-1.5 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                <button
                  type="button"
                  onClick={() => toggleShow(key)}
                  className="p-1.5 text-gray-400 hover:text-gray-600 rounded"
                  title={showKeys[key] ? 'Hide key' : 'Show key'}
                >
                  {showKeys[key] ? (
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                    </svg>
                  ) : (
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                  )}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Model selector */}
      <div className="mb-5">
        <label className="block text-sm font-medium text-gray-700 mb-1.5">Model</label>
        <select
          value={localModel}
          onChange={(e) => setLocalModel(e.target.value)}
          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
        >
          {PROVIDERS[localProvider].models.map((m) => (
            <option key={m} value={m}>{m}</option>
          ))}
        </select>
      </div>

      {/* Save button */}
      <div className="flex justify-end">
        <button
          onClick={handleSave}
          className={`px-5 py-2 text-sm font-medium rounded-lg transition-colors ${
            saved
              ? 'bg-green-600 text-white'
              : 'bg-indigo-600 text-white hover:bg-indigo-700'
          }`}
        >
          {saved ? '✓ Saved' : 'Save Settings'}
        </button>
      </div>
    </div>
  );
};

// ── Prompt form ────────────────────────────────────────────────────────────────
const PromptForm = ({ initial, onSave, onCancel }) => {
  const [name, setName] = useState(initial?.name || '');
  const [content, setContent] = useState(initial?.content || '');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim() || !content.trim()) return;
    onSave({ name: name.trim(), content: content.trim() });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Prompt Name</label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Customer Support Agent"
          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          required
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">System Prompt</label>
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="You are a helpful AI assistant that..."
          rows={8}
          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono resize-y"
          required
        />
        <p className="mt-1 text-xs text-gray-500">
          {content.length} characters · approx. {Math.ceil(content.length / 4)} tokens
        </p>
      </div>
      <div className="flex gap-3 justify-end">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
        >
          Cancel
        </button>
        <button
          type="submit"
          className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700"
        >
          {initial ? 'Save Changes' : 'Create Prompt'}
        </button>
      </div>
    </form>
  );
};

// ── Admin page ─────────────────────────────────────────────────────────────────
const Admin = () => {
  const { systemPrompts, addSystemPrompt, updateSystemPrompt, deleteSystemPrompt, setDefaultPrompt } =
    useApp();

  const [mode, setMode] = useState('list'); // 'list' | 'create' | 'edit'
  const [editingPrompt, setEditingPrompt] = useState(null);
  const [previewId, setPreviewId] = useState(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);

  const handleCreate = (data) => {
    addSystemPrompt(data);
    setMode('list');
  };

  const handleUpdate = (data) => {
    updateSystemPrompt(editingPrompt.id, data);
    setEditingPrompt(null);
    setMode('list');
  };

  const handleDelete = (id) => {
    deleteSystemPrompt(id);
    setDeleteConfirmId(null);
    if (previewId === id) setPreviewId(null);
  };

  const previewPrompt = systemPrompts.find((p) => p.id === previewId);

  if (mode === 'create') {
    return (
      <div className="max-w-2xl mx-auto p-8">
        <div className="flex items-center gap-3 mb-6">
          <button
            onClick={() => setMode('list')}
            className="text-gray-500 hover:text-gray-700"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <h1 className="text-xl font-semibold text-gray-900">New System Prompt</h1>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <PromptForm onSave={handleCreate} onCancel={() => setMode('list')} />
        </div>
      </div>
    );
  }

  if (mode === 'edit' && editingPrompt) {
    return (
      <div className="max-w-2xl mx-auto p-8">
        <div className="flex items-center gap-3 mb-6">
          <button
            onClick={() => { setMode('list'); setEditingPrompt(null); }}
            className="text-gray-500 hover:text-gray-700"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <h1 className="text-xl font-semibold text-gray-900">Edit Prompt</h1>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <PromptForm
            initial={editingPrompt}
            onSave={handleUpdate}
            onCancel={() => { setMode('list'); setEditingPrompt(null); }}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="h-full overflow-y-auto">
      <div className="max-w-4xl mx-auto p-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Admin</h1>
            <p className="mt-1 text-sm text-gray-500">
              Configure API keys, models, and system prompts.
            </p>
          </div>
        </div>

        {/* API & Models */}
        <ApiModelsSection />

        {/* System Prompts header */}
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">System Prompts</h2>
            <p className="text-sm text-gray-500">Define how the AI behaves in conversations.</p>
          </div>
          <button
            onClick={() => setMode('create')}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition-colors"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            New Prompt
          </button>
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          {/* Prompt list */}
          <div className="space-y-3">
            {systemPrompts.map((prompt) => (
              <div
                key={prompt.id}
                className={`bg-white rounded-xl border p-4 cursor-pointer transition-colors ${
                  previewId === prompt.id
                    ? 'border-indigo-400 ring-1 ring-indigo-200'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
                onClick={() => setPreviewId(prompt.id === previewId ? null : prompt.id)}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-medium text-gray-900 truncate">{prompt.name}</span>
                      {prompt.isDefault && (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-indigo-100 text-indigo-700">
                          Active
                        </span>
                      )}
                      {prompt.isBuiltIn && (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-600">
                          Built-in
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-sm text-gray-500 line-clamp-2">{prompt.content}</p>
                  </div>
                </div>

                {/* Actions */}
                <div className="mt-3 flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                  {!prompt.isDefault && (
                    <button
                      onClick={() => setDefaultPrompt(prompt.id)}
                      className="text-xs px-3 py-1 rounded-md bg-indigo-50 text-indigo-700 hover:bg-indigo-100 font-medium transition-colors"
                    >
                      Set Active
                    </button>
                  )}
                  {!prompt.isBuiltIn && (
                    <button
                      onClick={() => { setEditingPrompt(prompt); setMode('edit'); }}
                      className="text-xs px-3 py-1 rounded-md bg-gray-50 text-gray-700 hover:bg-gray-100 font-medium transition-colors"
                    >
                      Edit
                    </button>
                  )}
                  {!prompt.isBuiltIn && deleteConfirmId !== prompt.id && (
                    <button
                      onClick={() => setDeleteConfirmId(prompt.id)}
                      className="text-xs px-3 py-1 rounded-md bg-red-50 text-red-700 hover:bg-red-100 font-medium transition-colors"
                    >
                      Delete
                    </button>
                  )}
                  {deleteConfirmId === prompt.id && (
                    <div className="flex gap-2 items-center">
                      <span className="text-xs text-gray-600">Confirm?</span>
                      <button
                        onClick={() => handleDelete(prompt.id)}
                        className="text-xs px-3 py-1 rounded-md bg-red-600 text-white hover:bg-red-700 font-medium"
                      >
                        Yes, delete
                      </button>
                      <button
                        onClick={() => setDeleteConfirmId(null)}
                        className="text-xs px-3 py-1 rounded-md bg-gray-100 text-gray-700 hover:bg-gray-200 font-medium"
                      >
                        Cancel
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}

            {systemPrompts.length === 0 && (
              <div className="text-center py-12 text-gray-400">
                <svg className="w-12 h-12 mx-auto mb-3 opacity-40" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                <p className="text-sm">No prompts yet. Create one to get started.</p>
              </div>
            )}
          </div>

          {/* Preview panel */}
          <div>
            {previewPrompt ? (
              <div className="bg-white rounded-xl border border-gray-200 p-5 sticky top-0">
                <div className="flex items-center gap-2 mb-3">
                  <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                  <span className="text-sm font-medium text-gray-700">Preview</span>
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">{previewPrompt.name}</h3>
                <pre className="text-sm text-gray-700 whitespace-pre-wrap font-sans leading-relaxed bg-gray-50 rounded-lg p-3 max-h-80 overflow-y-auto">
                  {previewPrompt.content}
                </pre>
                <div className="mt-3 flex gap-4 text-xs text-gray-400">
                  <span>{previewPrompt.content.length} chars</span>
                  <span>~{Math.ceil(previewPrompt.content.length / 4)} tokens</span>
                </div>
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-gray-200 p-8 text-center text-gray-400">
                <svg className="w-8 h-8 mx-auto mb-2 opacity-40" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
                <p className="text-sm">Click a prompt to preview it</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Admin;
