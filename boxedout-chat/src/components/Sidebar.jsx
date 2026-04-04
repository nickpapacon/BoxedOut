import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useApp } from '../contexts/AppContext';

const formatDate = (ts) => {
  const date = new Date(ts);
  const now = new Date();
  const diffMs = now - date;
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays} days ago`;
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
};

const groupConversations = (conversations) => {
  const groups = {};
  conversations.forEach((conv) => {
    const label = formatDate(conv.createdAt);
    if (!groups[label]) groups[label] = [];
    groups[label].push(conv);
  });
  return groups;
};

const Sidebar = () => {
  const navigate = useNavigate();
  const {
    conversations,
    activeConversationId,
    setActiveConversationId,
    createConversation,
    deleteConversation,
    apiKey,
  } = useApp();

  const [search, setSearch] = useState('');
  const [hoveredId, setHoveredId] = useState(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);

  const filtered = conversations.filter((c) =>
    c.title.toLowerCase().includes(search.toLowerCase())
  );

  const grouped = groupConversations(filtered);

  const handleNewChat = () => {
    const id = createConversation();
    setActiveConversationId(id);
    navigate('/');
  };

  const handleSelectConversation = (id) => {
    setActiveConversationId(id);
    navigate('/');
  };

  const handleDelete = (e, id) => {
    e.stopPropagation();
    if (deleteConfirmId === id) {
      deleteConversation(id);
      setDeleteConfirmId(null);
    } else {
      setDeleteConfirmId(id);
    }
  };

  return (
    <aside className="w-64 bg-gray-900 text-gray-100 flex flex-col h-screen select-none">
      {/* Logo + New Chat */}
      <div className="p-3 border-b border-gray-700/60">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2 px-1">
            <div className="w-7 h-7 bg-indigo-500 rounded-lg flex items-center justify-center">
              <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
              </svg>
            </div>
            <span className="font-bold text-white text-base">BoxedOut</span>
          </div>
          {!apiKey && (
            <span className="text-xs text-amber-400 font-medium px-1.5 py-0.5 bg-amber-400/10 rounded">
              No key
            </span>
          )}
        </div>

        <button
          onClick={handleNewChat}
          className="w-full flex items-center gap-2 px-3 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium transition-colors"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          New Chat
        </button>
      </div>

      {/* Search */}
      <div className="px-3 py-2 border-b border-gray-700/60">
        <div className="flex items-center gap-2 px-2 py-1.5 bg-gray-800 rounded-lg">
          <svg className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search chats…"
            className="flex-1 bg-transparent text-sm text-gray-200 placeholder-gray-500 focus:outline-none"
          />
          {search && (
            <button onClick={() => setSearch('')} className="text-gray-500 hover:text-gray-300">
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          )}
        </div>
      </div>

      {/* Conversation list */}
      <nav className="flex-1 overflow-y-auto py-2 px-2">
        {Object.keys(grouped).length === 0 ? (
          <div className="text-center py-8 px-4">
            <svg className="w-8 h-8 text-gray-600 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
            </svg>
            <p className="text-xs text-gray-500">
              {search ? 'No chats match your search' : 'No conversations yet'}
            </p>
          </div>
        ) : (
          Object.entries(grouped).map(([label, convs]) => (
            <div key={label} className="mb-3">
              <p className="text-xs text-gray-500 font-medium px-2 py-1 uppercase tracking-wider">
                {label}
              </p>
              <ul className="space-y-0.5">
                {convs.map((conv) => (
                  <li key={conv.id}>
                    <div
                      className={`group relative flex items-center rounded-lg px-2 py-2 cursor-pointer transition-colors ${
                        activeConversationId === conv.id
                          ? 'bg-gray-700 text-white'
                          : 'text-gray-300 hover:bg-gray-800'
                      }`}
                      onClick={() => handleSelectConversation(conv.id)}
                      onMouseEnter={() => setHoveredId(conv.id)}
                      onMouseLeave={() => { setHoveredId(null); setDeleteConfirmId(null); }}
                    >
                      <svg className="w-4 h-4 flex-shrink-0 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                      </svg>
                      <span className="ml-2 text-sm truncate flex-1">{conv.title}</span>

                      {/* Delete button */}
                      {(hoveredId === conv.id || activeConversationId === conv.id) && (
                        <button
                          onClick={(e) => handleDelete(e, conv.id)}
                          title={deleteConfirmId === conv.id ? 'Click again to confirm' : 'Delete'}
                          className={`ml-1 flex-shrink-0 p-1 rounded transition-colors ${
                            deleteConfirmId === conv.id
                              ? 'text-red-400 bg-red-400/10'
                              : 'text-gray-500 hover:text-red-400'
                          }`}
                        >
                          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          ))
        )}
      </nav>

      {/* Bottom nav */}
      <div className="border-t border-gray-700/60 p-2 space-y-0.5">
        <NavLink
          to="/admin"
          className={({ isActive }) =>
            `flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${
              isActive
                ? 'bg-gray-700 text-white'
                : 'text-gray-400 hover:bg-gray-800 hover:text-gray-200'
            }`
          }
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          <span className="font-medium">Prompt Admin</span>
        </NavLink>

        <NavLink
          to="/upload"
          className={({ isActive }) =>
            `flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${
              isActive
                ? 'bg-gray-700 text-white'
                : 'text-gray-400 hover:bg-gray-800 hover:text-gray-200'
            }`
          }
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
          </svg>
          <span className="font-medium">Upload</span>
        </NavLink>

        <div className="px-3 py-2 text-xs text-gray-600">
          {conversations.length} conversation{conversations.length !== 1 ? 's' : ''} · v2.0
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
