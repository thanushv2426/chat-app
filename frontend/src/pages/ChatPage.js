import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { io } from 'socket.io-client';
import UserList from '../components/UserList';
import ChatWindow from '../components/ChatWindow';

const ChatPage = () => {
  const navigate = useNavigate();
  const socketRef = useRef();

  const [userInfo, setUserInfo] = useState(null);
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [messages, setMessages] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const storedUserInfo = localStorage.getItem('userInfo');
    if (!storedUserInfo) {
      navigate('/login');
    } else {
      setUserInfo(JSON.parse(storedUserInfo));
    }
  }, [navigate]);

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

  useEffect(() => {
    if (selectedUser && userInfo) {
      const fetchMessages = async () => {
        try {
          const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };
          const { data } = await axios.get(
            `http://localhost:5000/api/messages/${selectedUser._id}`,
            config
          );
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
  
  const handleDeleteChat = async () => {
    
    if (window.confirm(`Are you sure you want to delete your chat history with ${selectedUser.name}? This cannot be undone.`)) {
      try {
        const config = {
          headers: { Authorization: `Bearer ${userInfo.token}` },
        };
        
        await axios.delete(
          `http://localhost:5000/api/messages/${selectedUser._id}`,
          config
        );
        
        setMessages([]);
      } catch (error) {
        console.error('Failed to delete chat history', error);
        alert('Could not delete chat history. Please try again.');
      }
    }
  };
  const handleLogout = () => {
    localStorage.removeItem('userInfo');
    navigate('/login');
  };

  const filteredUsers = users.filter(user =>
    user.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="chat-dashboard">
      <div className="sidebar">
        <div className="sidebar-header">
          <h3>Welcome, {userInfo?.name}</h3>
          <button className="logout-button" onClick={handleLogout}>Logout</button>
        </div>
        <div className="search-container">
          <input
            type="text"
            placeholder="Search for a user..."
            className="search-input"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <UserList users={filteredUsers} selectedUser={selectedUser} onSelectUser={setSelectedUser} />
        <div className="add-user-container">
          <Link to="/register" className="add-user-button">+</Link>
        </div>
      </div>
      <div className="chat-area">
        {selectedUser ? (
          <ChatWindow
            user={{ info: userInfo }}
            selectedUser={selectedUser}
            onSendMessage={handleSendMessage}
            messages={messages} 
            onDeleteChat={handleDeleteChat} 
          />
        ) : (
          <div className="chat-placeholder">
            <h2>Lets chat</h2>
          </div>
        )}
      </div>
    </div>
  );
};

export default ChatPage;
