import { useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import { connectWS } from '../ws';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import ChatList from './ChatList';
import '../styles/ChatWindow.css';

const FILE_BASE_URL = "http://192.168.137.1:5000";

const ChatWindow = () => {
  const { conversationId } = useParams();
  const { user } = useAuth();
  const userId = user?.id;
  const userName = user?.username;

  const socket = useRef(null);
  const timer = useRef(null);
  const fileInputRef = useRef(null);

  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [typers, setTypers] = useState([]);
  const [conversationInfo, setConversationInfo] = useState(null);

  useEffect(() => {
    if (!conversationId) return;

    const fetchMessages = async () => {
      try {
        const res = await api.get(`/messages/${conversationId}`);
        setMessages(res.data);
      } catch (err) {
        console.error('Failed to fetch messages:', err);
      }
    };

    const fetchConversationInfo = async () => {
      try {
        const res = await api.get(`/conversation/${conversationId}`);
        setConversationInfo(res.data);
      } catch (err) {
        console.error('Failed to fetch conversation info:', err);
      }
    };

    fetchMessages();
    fetchConversationInfo();
  }, [conversationId]);

  useEffect(() => {
    if (!conversationId || !userId) return;

    socket.current = connectWS();

    socket.current.on('connect', () => {
      socket.current.emit('join', userId);
      socket.current.emit('join_conversation', conversationId);
    });

    socket.current.on('receive_message', (msg) => {
      setMessages((prev) => [...prev, msg]);
    });

    socket.current.on('typing', (name) => {
      setTypers((prev) => (prev.includes(name) ? prev : [...prev, name]));
    });

    socket.current.on('stopTyping', (name) => {
      setTypers((prev) => prev.filter((typer) => typer !== name));
    });

    return () => {
      socket.current?.disconnect();
    };
  }, [userId, conversationId]);

  useEffect(() => {
    if (!conversationId || !socket.current) return;

    if (text.trim()) {
      socket.current.emit('typing', { userName, conversationId });
      clearTimeout(timer.current);

      timer.current = setTimeout(() => {
        socket.current.emit('stopTyping', { userName, conversationId });
      }, 1000);
    } else {
      socket.current.emit('stopTyping', { userName, conversationId });
    }

    return () => clearTimeout(timer.current);
  }, [text, userName, conversationId]);

  const formatTime = (ts) => {
    const d = new Date(ts);
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  };

  const sendMessage = () => {
    const trimmed = text.trim();
    if (!trimmed || !conversationId || !conversationInfo) return;

    const receiverId = conversationInfo.Participants?.find(p => p.userId !== userId)?.userId;
    if (!receiverId) {
      console.warn("Receiver ID not found — message not sent.");
      return;
    }

    const msg = {
      senderId: userId,
      receiverId,
      content: trimmed,
      conversationId,
    };

    socket.current.emit('send_message', msg);
    setText('');
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const getOtherUser = () => {
    if (!conversationInfo || conversationInfo.isGroup) return null;
    return conversationInfo.Participants?.find(p => p.userId !== userId)?.User || null;
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file || !conversationInfo) return;

    const receiverId = conversationInfo.Participants?.find(p => p.userId !== userId)?.userId;
    const formData = new FormData();
    formData.append('file', file);
    formData.append('senderId', userId);
    formData.append('receiverId', receiverId);
    formData.append('conversationId', conversationId);

    try {
      const res = await api.post('/messages/upload', formData);
      socket.current.emit('send_message', res.data);
    } catch (err) {
      console.error('Upload failed:', err);
    }

    // ✅ Clear the input so it doesn't resend the same file
    e.target.value = '';
  };


  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="chat-layout">
      <aside className="chat-sidebar">
        <ChatList userId={userId} />
      </aside>

      <main className="chat-window-wrapper">
        {conversationId ? (
          <div className="chat-app">
            <div className="chat-app-header">
              {getOtherUser() ? (
                <div className='chat-app-avatar-name-wrapper'>
                  <div className="chat-app-avatar">
                    {getOtherUser().profile_pic ? (
                      <img
                        src={getOtherUser().profile_pic}
                        alt="avatar"
                        className="chat-avatar-img"
                      />
                    ) : (
                      getOtherUser().username.charAt(0).toUpperCase()
                    )}
                  </div>
                  <div className="chat-app-title">
                    <div className="chat-app-name">{getOtherUser().username}</div>
                    {typers.length > 0 && (
                      <div className="chat-app-typing">{typers.join(', ')} is typing...</div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="chat-app-title">
                  <div className="chat-app-name">Chat</div>
                </div>
              )}
              <div className="chat-app-user">
                Signed in as <span>{userName}</span>
              </div>
            </div>

            <div className="chat-app-messages">
              {messages.map((m) => {
                const mine = m.senderId === userId;

                // Infer type if not explicitly set
                const fileUrl = FILE_BASE_URL + m.content;
                const isImage = /\.(jpg|jpeg|png|gif)$/i.test(m.content);
                const isFile = !isImage && m.type === 'file';

                return (
                  <div key={m.id} className={`chat-app-message-row ${mine ? 'mine' : 'theirs'}`}>
                    <div className={`chat-app-bubble ${mine ? 'mine' : 'theirs'}`}>
                      {isImage ? (
                        <img src={fileUrl} alt="attachment" className="chat-app-image" />
                      ) : isFile ? (
                        <a href={fileUrl} target="_blank" rel="noopener noreferrer">Download File</a>
                      ) : (
                        <div className="chat-app-text">{m.content}</div>
                      )}
                      <div className="chat-app-meta">
                        <span className="chat-app-sender">{mine ? 'You' : m.sender?.username || 'User'}</span>
                        <span className="chat-app-time">{formatTime(m.timestamp)}</span>
                      </div>
                    </div>
                  </div>
                );
              })}

            </div>

            <div className="chat-app-input">
              <textarea
                rows={1}
                value={text}
                onChange={(e) => setText(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Type a message..."
              />

              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileUpload}
                accept="image/*,application/pdf"
                style={{ display: 'none' }}
              />

              <button className="chat-attach-btn" onClick={triggerFileInput}>📎</button>
              <button onClick={sendMessage}>Send</button>
            </div>
          </div>
        ) : (
          <div className="chat-app-empty">
            <h2>Select a conversation to start chatting</h2>
            <p>Your messages will appear here once you choose a contact.</p>
          </div>
        )}
      </main>
    </div>
  );
};

export default ChatWindow;
