import React, { useState } from 'react';

const defaultForm = { title: '', description: '', category: 'Personal', priority: 'Medium', due_date: '' }

export default function TaskForm({ onAdd }) {
  const [form, setForm] = useState(defaultForm);

  const submit = (e) => {
    e.preventDefault();
    if (!form.title.trim()) return alert('Title required');
    onAdd(form);
    setForm(defaultForm);
  }

  return (
    <form className="task-form" onSubmit={submit}>
      <input value={form.title} onChange={e => setForm({...form, title: e.target.value})} placeholder="Task title" />
      <input value={form.description} onChange={e => setForm({...form, description: e.target.value})} placeholder="Description (optional)" />
      <div className="row">
        <select value={form.category} onChange={e => setForm({...form, category: e.target.value})}>
          <option>Personal</option>
          <option>Work</option>
          <option>Study</option>
        </select>
        <select value={form.priority} onChange={e => setForm({...form, priority: e.target.value})}>
          <option>High</option>
          <option>Medium</option>
          <option>Low</option>
        </select>
        <input type="date" value={form.due_date} onChange={e => setForm({...form, due_date: e.target.value})} />
      </div>
      <button type="submit">Add Task</button>
    </form>
  );
}
