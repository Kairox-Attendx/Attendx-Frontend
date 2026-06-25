import React, { useState, useEffect, useRef } from 'react';
import { api } from '../utils/api';
import { useAppContext } from '../context/AppContext';
import { Send, Trash2, MessageSquare } from 'lucide-react';

export default function ChatPage() {
  const { user } = useAppContext();
  const isAdmin = user?.role === 'admin' || user?.role === 'ceo';

  const [messages, setMessages]   = useState([]);
  const [loading, setLoading]     = useState(true);
  const [text, setText]           = useState('');
  const [sending, setSending]     = useState(false);
  const bottomRef                 = useRef(null);

  const fetchMessages = async () => {
    try {
      const res = await api.getMessages(1);
      const msgs = (res.messages || []).reverse(); // API returns newest first
      setMessages(msgs);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMessages();
    // Poll every 10 seconds for new messages
    const interval = setInterval(fetchMessages, 10000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    setSending(true);
    try {
      await api.sendMessage(text.trim());
      setText('');
      fetchMessages();
    } catch (err) {
      console.error(err);
    } finally {
      setSending(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.deleteMessage(id);
      fetchMessages();
    } catch (e) {
      console.error(e);
    }
  };

  const formatTime = (ts) => {
    if (!ts) return '';
    return new Date(ts).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: 'calc(100vh - 4rem)' }}>
      <div className="page-header">
        <h1>Group Chat</h1>
        <p>Company-wide team communication channel.</p>
      </div>

      {/* Messages Container */}
      <div className="card" style={{ flex: 1, overflowY: 'auto', padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '1rem' }}>
        {loading ? (
          <div style={{ margin: 'auto', color: 'var(--color-text-muted)' }}>Loading messages...</div>
        ) : messages.length === 0 ? (
          <div style={{ margin: 'auto', textAlign: 'center', color: 'var(--color-text-muted)' }}>
            <MessageSquare size={40} style={{ marginBottom: '0.75rem', opacity: 0.3 }} />
            <p>No messages yet. Say something!</p>
          </div>
        ) : (
          messages.map(msg => {
            const isMine = msg.user_id === user?.id;
            const isDeleted = msg.is_deleted;
            return (
              <div key={msg.id} style={{ display: 'flex', flexDirection: isMine ? 'row-reverse' : 'row', gap: '0.75rem', alignItems: 'flex-end' }}>
                {/* Avatar */}
                <div style={{
                  width: '32px', height: '32px', borderRadius: '50%', flexShrink: 0,
                  background: isMine ? 'linear-gradient(135deg, var(--color-primary), #818cf8)' : 'rgba(255,255,255,0.1)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontWeight: 700, fontSize: '0.8rem', color: 'white', border: '1px solid var(--glass-border)'
                }}>
                  {msg.user?.name?.charAt(0)?.toUpperCase() || '?'}
                </div>

                {/* Bubble */}
                <div style={{ maxWidth: '65%' }}>
                  {!isMine && (
                    <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', marginBottom: '0.25rem', paddingLeft: '0.25rem' }}>
                      {msg.user?.name}
                    </div>
                  )}
                  <div style={{
                    padding: '0.65rem 1rem',
                    borderRadius: isMine ? '1rem 1rem 0.25rem 1rem' : '1rem 1rem 1rem 0.25rem',
                    background: isMine ? 'var(--color-primary)' : 'rgba(255,255,255,0.07)',
                    border: '1px solid',
                    borderColor: isMine ? 'transparent' : 'var(--glass-border)',
                    color: isDeleted ? 'var(--color-text-subtle)' : 'var(--color-text)',
                    fontStyle: isDeleted ? 'italic' : 'normal',
                    fontSize: '0.9rem',
                    position: 'relative',
                  }}>
                    {isDeleted ? 'This message was deleted.' : msg.text}
                  </div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--color-text-subtle)', marginTop: '0.2rem', textAlign: isMine ? 'right' : 'left', paddingLeft: '0.25rem' }}>
                    {formatTime(msg.created_at)}
                    {(isMine || isAdmin) && !isDeleted && (
                      <button onClick={() => handleDelete(msg.id)} style={{ marginLeft: '0.5rem', color: 'var(--color-danger)', opacity: 0.6, background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}>
                        <Trash2 size={12} />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
        <div ref={bottomRef} />
      </div>

      {/* Message Input */}
      <form onSubmit={handleSend} style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
        <input
          className="form-input"
          style={{ flex: 1, padding: '0.875rem 1rem' }}
          type="text"
          placeholder="Type a message..."
          value={text}
          onChange={e => setText(e.target.value)}
          disabled={sending}
        />
        <button type="submit" className="btn btn-primary" disabled={sending || !text.trim()} style={{ padding: '0.875rem 1.25rem' }}>
          <Send size={18} />
        </button>
      </form>
    </div>
  );
}
