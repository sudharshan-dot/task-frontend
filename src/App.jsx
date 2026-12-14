
import { useEffect, useState } from 'react'
import './App.css'

const API_URL = '/api/tasks'

function App() {
  const [tasks, setTasks] = useState([])
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [status, setStatus] = useState('pending')
  const [editingId, setEditingId] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Get all tasks from backend
  const fetchTasks = async () => {
    try {
      const response = await fetch(API_URL)

      if (!response.ok) {
        throw new Error('Unable to fetch tasks')
      }

      const data = await response.json()
      setTasks(data)
      setError('')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchTasks()
  }, [])

  // Add or update task
  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!title.trim()) return

    const taskData = {
      title,
      description,
      status
    }

    try {
      const url = editingId
        ? `${API_URL}/${editingId}`
        : API_URL

      const response = await fetch(url, {
        method: editingId ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(taskData)
      })

      if (!response.ok) {
        throw new Error('Unable to save task')
      }

      resetForm()
      fetchTasks()
    } catch (err) {
      setError(err.message)
    }
  }

  // Load task details into form
  const handleEdit = (task) => {
    setTitle(task.title)
    setDescription(task.description || '')
    setStatus(task.status)
    setEditingId(task._id)
  }

  // Delete task
  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this task?')) {
      return
    }

    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: 'DELETE'
      })

      if (!response.ok) {
        throw new Error('Unable to delete task')
      }

      fetchTasks()
    } catch (err) {
      setError(err.message)
    }
  }

  // Reset form
  const resetForm = () => {
    setTitle('')
    setDescription('')
    setStatus('pending')
    setEditingId(null)
  }

  const completed = tasks.filter(
    task => task.status === 'completed'
  ).length

  const pending = tasks.filter(
    task => task.status === 'pending'
  ).length

  const inProgress = tasks.filter(
    task => task.status === 'in-progress'
  ).length

  return (
    <div className="app">
      <header className="header">
        <div>
          <h1>Task Management</h1>
          <p>Manage and track your daily tasks</p>
        </div>
        <span className="live-status">● API Connected</span>
      </header>

      <section className="stats">
        <div className="stat-card">
          <h3>Total Tasks</h3>
          <h2>{tasks.length}</h2>
        </div>

        <div className="stat-card">
          <h3>Pending</h3>
          <h2>{pending}</h2>
        </div>

        <div className="stat-card">
          <h3>In Progress</h3>
          <h2>{inProgress}</h2>
        </div>

        <div className="stat-card">
          <h3>Completed</h3>
          <h2>{completed}</h2>
        </div>
      </section>

      <section className="content">
        <div className="form-card">
          <h2>{editingId ? 'Edit Task' : 'Add New Task'}</h2>

          <form onSubmit={handleSubmit}>
            <label>Task Title</label>
            <input
              type="text"
              placeholder="Enter task title"
              value={title}
              onChange={e => setTitle(e.target.value)}
              required
            />

            <label>Description</label>
            <textarea
              placeholder="Enter task description"
              value={description}
              onChange={e => setDescription(e.target.value)}
              rows="4"
            />

            <label>Status</label>
            <select
              value={status}
              onChange={e => setStatus(e.target.value)}
            >
              <option value="pending">Pending</option>
              <option value="in-progress">In Progress</option>
              <option value="completed">Completed</option>
            </select>

            <button type="submit" className="primary-btn">
              {editingId ? 'Update Task' : 'Add Task'}
            </button>

            {editingId && (
              <button
                type="button"
                className="cancel-btn"
                onClick={resetForm}
              >
                Cancel Edit
              </button>
            )}
          </form>
        </div>

        <div className="tasks-card">
          <h2>All Tasks</h2>

          {error && <p className="error">{error}</p>}

          {loading ? (
            <p>Loading tasks...</p>
          ) : tasks.length === 0 ? (
            <p>No tasks found. Add your first task!</p>
          ) : (
            <div className="task-list">
              {tasks.map(task => (
                <div className="task-item" key={task._id}>
                  <div className="task-info">
                    <h3>{task.title}</h3>
                    <p>{task.description}</p>
                    <span className={`status ${task.status}`}>
                      {task.status.replace('-', ' ')}
                    </span>
                  </div>

                  <div className="actions">
                    <button
                      className="edit-btn"
                      onClick={() => handleEdit(task)}
                    >
                      Edit
                    </button>

                    <button
                      className="delete-btn"
                      onClick={() => handleDelete(task._id)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  )
}

export default App

