import React from 'react';

export default function Navbar({ tasks, onLogout, user }) {
  const overdueCount = tasks.filter(t => !t.completed && t.due_date && new Date(t.due_date) < new Date()).length;
  return (
    <header className="navbar">
      <h1>TODO LIST</h1>
      <div className="nav-right">
        <span className="badge">User: {user.username}</span>
        <span className="badge">All: {tasks.length}</span>
        <span className="badge overdue">Overdue: {overdueCount}</span>
        <button onClick={onLogout}>Logout</button>
      </div>
    </header>
  );
}
