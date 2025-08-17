import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { io } from 'socket.io-client';
import UserList from '../components/UserList';
import ChatWindow from '../components/ChatWindow';

const ChatPage = () => {
  const navigate = useNavigate();
  const socketRef = useRef();

  // State Management
  const [userInfo, setUserInfo] = useState(null);
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [messages, setMessages] = useState([]);
  const [searchTerm, setSearchTerm] = useState(''); // New state for search

  // 1. Authentication and User Info Setup
  useEffect(() => {
    const storedUserInfo = localStorage.getItem('userInfo');
    if (!storedUserInfo) {
      navigate('/login');
    } else {
      setUserInfo(JSON.parse(storedUserInfo));
    }
  }, [navigate]);

  // 2. Socket Connection and User List Fetching
  useEffect(() => {
    if (userInfo) {
      socketRef.current = io('http://localhost:5000');
      socketRef.current.emit('setup', userInfo);
      socketRef.current.on('chat message', (newMessage) => {
        setMessages((prevMessages) => [...prevMessages, newMessage]);
      });

      const fetchUsers = async () => {
        try {
          const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };
          const { data } = await axios.get('http://localhost:5000/api/users', config);
          setUsers(data);
        } catch (error) {
          console.error('Failed to fetch users', error);
        }
      };
      fetchUsers();

      return () => socketRef.current.disconnect();
    }
  }, [userInfo]);

  // 3. Fetch Chat History when a user is selected
  useEffect(() => {
    if (selectedUser && userInfo) {
      const fetchMessages = async () => {
        try {
          const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };
          const { data } = await axios.get(`http://localhost:5000/api/messages/${selectedUser._id}`, config);
          setMessages(data);
        } catch (error) {
          console.error('Failed to fetch chat history', error);
        }
      };
      fetchMessages();
    }
  }, [selectedUser, userInfo]);

  const handleSendMessage = (text) => {
    if (socketRef.current && selectedUser) {
      const messageData = {
        senderId: userInfo._id,
        senderName: userInfo.name,
        receiverId: selectedUser._id,
        text: text,
      };
      socketRef.current.emit('chat message', messageData);
    }
  };
  
  const handleLogout = () => {
    localStorage.removeItem('userInfo');
    navigate('/login');
  };

  // Filter users based on the search term
  const filteredUsers = users.filter(user =>
    user.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const currentChatMessages = messages.filter(
    (msg) =>
      (msg.senderId === userInfo?._id && msg.receiverId === selectedUser?._id) ||
      (msg.senderId === selectedUser?._id && msg.receiverId === userInfo?._id)
  );

  if (!userInfo) return null;

  return (
    <div className="chat-dashboard">
      <div className="sidebar">
        <div className="sidebar-header">
          <h3>Welcome, {userInfo.name}</h3>
          <button className="logout-button" onClick={handleLogout}>Logout</button>
        </div>
        {/* --- NEW SEARCH BAR --- */}
        <div className="search-container">
          <input
            type="text"
            placeholder="Search or start a new chat"
            className="search-input"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        {/* Pass the filtered list to the UserList component */}
        <UserList users={filteredUsers} selectedUser={selectedUser} onSelectUser={setSelectedUser} />
        <div className="add-user-container">
          <Link to="/register" className="add-user-button" title="Add New User">
            +
          </Link>
        </div>
      </div>
      <div className="chat-area">
        {selectedUser ? (
          <ChatWindow
            user={{ info: userInfo }}
            selectedUser={selectedUser}
            onSendMessage={handleSendMessage}
            messages={currentChatMessages}
          />
        ) : (
          <div className="chat-placeholder">
            <h2>Select a user to start chatting</h2>
          </div>
        )}
      </div>
    </div>
  );
};

export default ChatPage;
