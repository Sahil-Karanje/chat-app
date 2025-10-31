import { useEffect, useState } from 'react';
import api from '../utils/api';
import { useNavigate } from 'react-router-dom';
import '../styles/chatlist.css';

const ChatList = ({ userId }) => {
  const [conversations, setConversations] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [refreshKey, setRefreshKey] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchConversations = async () => {
      try {
        const res = await api.get(`/conversation/user/${userId}`);
        setConversations(res.data);
      } catch (err) {
        console.error('Failed to fetch conversations:', err);
      }
    };

    if (userId) {
      fetchConversations();
    }
  }, [userId, refreshKey]);

  const openChat = (conversationId) => {
    if (!conversationId) return;
    navigate(`/chat/${conversationId}`);
  };

  const handleSearch = async () => {
    if (!searchTerm.trim()) return;
    try {
      const res = await api.get(`/users/search?q=${searchTerm}`);
      const filtered = res.data.filter(user => user.id !== userId);
      setSearchResults(filtered);
    } catch (err) {
      console.error('Search failed:', err);
    }
  };

  const startConversationWith = async (targetUserId) => {
    try {
      const res = await api.post('/conversation/start', {
        userId1: userId,
        userId2: targetUserId,
      });

      const conversationId = res.data?.id;
      if (conversationId) {
        setRefreshKey(prev => prev + 1);
        setSearchResults([]);
        setSearchTerm('');
        navigate(`/chat/${conversationId}`);
      } else {
        console.warn('No conversation ID returned');
      }
    } catch (err) {
      console.error('Failed to start conversation:', err.message);
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    navigate('/login');
  };

  return (
    <div className="chatListContainer">
      <div className="upperwrapper">


        <h2 className="chatListTitle">Your Chats</h2>

        <div className="chatSearchBar">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search users..."
          />
          <button onClick={handleSearch}>Search</button>
        </div>

        {searchResults.length > 0 && (
          <ul className="chatSearchResults">
            {searchResults.map((user) => (
              <li
                key={user.id}
                onClick={() => startConversationWith(user.id)}
                className="chatSearchItem"
              >
                <strong>{user.username}</strong>
                <span className="chatSearchHint">Start chat</span>
              </li>
            ))}
          </ul>
        )}

        <ul className="chatList">
          {conversations.map((conv) => {
            const otherUser = conv.isGroup
              ? null
              : conv.Participants?.find(p => p.userId !== userId)?.User;

            const displayName = conv.isGroup
              ? conv.name
              : otherUser?.username || 'Chat';

            return (
              <li
                key={conv.id}
                onClick={() => openChat(conv.id)}
                className="chatListItem"
              >
                <strong>{displayName}</strong>
                <div className="chatListMeta">Conversation ID: {conv.id}</div>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="chatLogout">
        <button onClick={handleLogout} className="logoutButton">Logout</button>
      </div>
    </div>
  );
};

export default ChatList;
