import React, { useEffect, useState } from 'react';
import Navbar from './Components/Navbar';
import TaskForm from './Components/TaskForm';
import TaskList from './Components/TaskList';
import AuthForm from './Components/AuthForm';
import { tasks as tasksApi } from './api';
import './index.css';

export default function App() {
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem('user');
    return raw ? JSON.parse(raw) : null;
  });
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(false);

  async function loadTasks() {
    if (!user) return;
    setLoading(true);
    try {
      const data = await tasksApi.list();
      setTasks(data);
    } catch (err) {
      console.error(err);
      if (err && err.error === 'invalid token') logout();
    } finally { setLoading(false); }
  }

  useEffect(() => { loadTasks(); }, [user]);

  function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    setTasks([]);
  }

  async function handleAdd(task) {
    try {
      const payload = {
        title: task.title,
        description: task.description,
        category: task.category,
        priority: task.priority,
        due_date: task.due_date || null
      };
      const created = await tasksApi.create(payload);
      setTasks(prev => [created, ...prev]);
    } catch (err) { alert(err?.error || 'Error creating task'); }
  }

  async function handleUpdate(id, updates) {
    try {
      const updated = await tasksApi.update(id, updates);
      setTasks(prev => prev.map(t => t.id === id ? updated : t));
    } catch (err) { alert(err?.error || 'Error updating task'); }
  }

  async function handleDelete(id) {
    try {
      await tasksApi.remove(id);
      setTasks(prev => prev.filter(t => t.id !== id));
    } catch (err) { alert(err?.error || 'Error deleting task'); }
  }

  if (!user) return <AuthForm onAuth={(u) => { setUser(u); }} />;

  return (
    <div className="app-container">
      <Navbar tasks={tasks} onLogout={logout} user={user} />
      <main className="main-content">
        <TaskForm onAdd={handleAdd} />
        {loading ? <p>Loading tasks...</p> :
          <TaskList tasks={tasks} onToggle={id => {
            const t = tasks.find(x => x.id === id);
            handleUpdate(id, { completed: t.completed ? 0 : 1 });
          }} onEdit={handleUpdate} onDelete={handleDelete} />}
      </main>
    </div>
  );
}
