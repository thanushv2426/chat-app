import React, { useState, useEffect, useRef } from 'react';
import EmojiPicker from 'emoji-picker-react';
import Linkify from 'react-linkify';

// Helper function to format the date for the separator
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

const ChatWindow = ({ user, selectedUser, onSendMessage, messages }) => {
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
        <h2>Chat with {selectedUser.name}</h2>
      </div>
      <div className="messages-area" ref={chatWindowRef}>
        {renderMessagesWithDateSeparators()}
      </div>
      
      {showEmojiPicker && (
        <div className="emoji-picker-container">
          <EmojiPicker onEmojiClick={handleEmojiClick} />
        </div>
      )}

      <form className="message-form" onSubmit={handleSubmit}>
        {/* --- NEW STRUCTURE FOR THE INPUT BOX --- */}
        <div className="message-input-container">
          <input
            type="text"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Type a message..."
            onFocus={() => setShowEmojiPicker(false)}
          />
          <div className="input-actions">
            <button type="button" className="action-button" title="Attach File">
              📎
            </button>
            <button type="button" className="action-button" onClick={() => setShowEmojiPicker(!showEmojiPicker)} title="Select Emoji">
              😊
            </button>
          </div>
        </div>
        <button type="submit" className="send-button" title="Send Message">
          ➤
        </button>
      </form>
    </div>
  );
};

export default ChatWindow;
