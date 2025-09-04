import React, { useState, useEffect, useRef } from 'react';
import EmojiPicker from 'emoji-picker-react';
import Linkify from 'react-linkify';

const formatDateSeparator = (dateString) => {
  const date = new Date(dateString);
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);

  if (date.toDateString() === today.toDateString()) {
    return 'TODAY';
  }
  if (date.toDateString() === yesterday.toDateString()) {
    return 'YESTERDAY';
  }
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};

const ChatWindow = ({ user, selectedUser, onSendMessage, messages, onDeleteChat }) => {
  const [newMessage, setNewMessage] = useState('');
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const chatWindowRef = useRef(null);

  useEffect(() => {
    if (chatWindowRef.current) {
      chatWindowRef.current.scrollTop = chatWindowRef.current.scrollHeight;
    }
  }, [messages]);

  const handleEmojiClick = (emojiObject) => {
    setNewMessage((prevMessage) => prevMessage + emojiObject.emoji);
    setShowEmojiPicker(false);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (newMessage.trim()) {
      onSendMessage(newMessage);
      setNewMessage('');
    }
  };

  const handleFileClick = () => {
    alert("File upload functionality will be added in a future step!");
  };

  const renderMessagesWithDateSeparators = () => {
    let lastMessageDate = null;
    const messageElements = [];

    messages.forEach((msg) => {
      const currentMessageDate = new Date(msg.createdAt).toDateString();

      if (currentMessageDate !== lastMessageDate) {
        messageElements.push(
          <div key={`date-${currentMessageDate}`} className="date-separator">
            <span>{formatDateSeparator(msg.createdAt)}</span>
          </div>
        );
        lastMessageDate = currentMessageDate;
      }

      messageElements.push(
        <div
          key={msg._id}
          className={`message ${msg.senderId === user.info._id ? 'sent' : 'received'}`}
        >
          <div className="sender">{msg.senderName}</div>
          <div className="message-text">
            <Linkify componentDecorator={(decoratedHref, decoratedText, key) => (
              <a target="blank" href={decoratedHref} key={key} style={{color: msg.senderId === user.info._id ? '#fff' : '#007bff'}}>
                {decoratedText}
              </a>
            )}>
              {msg.text}
            </Linkify>
          </div>
          <div className="timestamp">
            {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </div>
        </div>
      );
    });

    return messageElements;
  };

  return (
    <div className="chat-window-container">
      <div className="chat-header">
        <h2>{selectedUser.name}</h2>
        <button className="delete-chat-button" onClick={onDeleteChat} title="Delete Chat History">
          DELETE CHAT
        </button>
      </div>
      <div className="messages-area" ref={chatWindowRef}>
        {renderMessagesWithDateSeparators()}
      </div>
      
      {showEmojiPicker && (
        <div className="emoji-picker-container">
          <EmojiPicker onEmojiClick={handleEmojiClick} />
        </div>
      )}

      {/* --- CORRECTED FORM STRUCTURE --- */}
      <form className="message-form" onSubmit={handleSubmit}>
        <div className="message-input-wrapper">
          <input
            type="text"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Type a message..."
            onFocus={() => setShowEmojiPicker(false)}
          />
          <div className="input-actions">
            <button type="button" className="action-button" onClick={() => setShowEmojiPicker(!showEmojiPicker)} title="Select Emoji">
              <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><path d="M8 14s1.5 2 4 2 4-2 4-2"></path><line x1="9" y1="9" x2="9.01" y2="9"></line><line x1="15" y1="9" x2="15.01" y2="9"></line></svg>
            </button>
          </div>
        </div>
        <button type="submit" className="send-button" title="Send Message">
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>
        </button>
      </form>
    </div>
  );
};

export default ChatWindow;
