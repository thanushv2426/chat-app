import React from 'react';

const UserList = ({ users, selectedUser, onSelectUser }) => {
  return (
    <div className="user-list">
      <h3>Chats</h3>
      <ul>
        {users.map((user) => (
          <li
            key={user._id}
            className={`user-list-item ${selectedUser?._id === user._id ? 'active' : ''}`}
            onClick={() => onSelectUser(user)}
          >
            <div className="user-avatar">
              {user.name.charAt(0)}
            </div>
            <div className="user-name">
              {user.name}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default UserList;