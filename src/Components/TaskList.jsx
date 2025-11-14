import React, { useState } from 'react';
import TaskItem from './TaskItem';

export default function TaskList({ tasks, onToggle, onEdit, onDelete }) {
  const [sortBy, setSortBy] = useState('date');

  const sorted = [...tasks].sort((a, b) => {
    if (sortBy === 'date') {
      if (!a.due_date) return 1;
      if (!b.due_date) return -1;
      return new Date(a.due_date) - new Date(b.due_date);
    }
    const order = { High: 0, Medium: 1, Low: 2 };
    return (order[a.priority] ?? 1) - (order[b.priority] ?? 1);
  });

  return (
    <section className="task-list">
      <div className="list-controls">
        <label>Sort:
          <select value={sortBy} onChange={e => setSortBy(e.target.value)}>
            <option value="date">Due date</option>
            <option value="priority">Priority</option>
          </select>
        </label>
      </div>

      {sorted.length === 0 ? (
        <p className="empty">No tasks yet — add one!</p>
      ) : (
        <ul>
          {sorted.map(task => (
            <TaskItem key={task.id} task={task} onToggle={onToggle} onEdit={onEdit} onDelete={onDelete} />
          ))}
        </ul>
      )}
    </section>
  );
}
