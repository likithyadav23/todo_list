import React, { useState } from 'react';

export default function TaskItem({ task, onToggle, onEdit, onDelete }) {
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(task.title);
  const [dueDate, setDueDate] = useState(task.due_date || '');

  const isOverdue = !task.completed && task.due_date && new Date(task.due_date) < new Date();

  const save = () => {
    onEdit(task.id, { title, due_date: dueDate });
    setEditing(false);
  };

  return (
    <li className={`task-item ${task.completed ? 'completed' : ''} ${isOverdue ? 'overdue' : ''}`}>
      <input type="checkbox" checked={!!task.completed} onChange={() => onToggle(task.id)} />
      {editing ? (
        <>
          <input value={title} onChange={e => setTitle(e.target.value)} />
          <input type="date" value={dueDate} onChange={e => setDueDate(e.target.value)} />
          <button onClick={save}>Save</button>
          <button onClick={() => { setEditing(false); setTitle(task.title); setDueDate(task.due_date || ''); }}>Cancel</button>
        </>
      ) : (
        <>
          <div className="task-main">
            <div className="task-title">{task.title}</div>
            <div className="meta">
              <span>{task.category}</span> • <span>{task.priority}</span> • <span>{task.due_date || 'No due date'}</span>
            </div>
          </div>

          <div className="task-actions">
            <button onClick={() => setEditing(true)}>Edit</button>
            <button onClick={() => onDelete(task.id)}>Delete</button>
          </div>
        </>
      )}
    </li>
  );
}
