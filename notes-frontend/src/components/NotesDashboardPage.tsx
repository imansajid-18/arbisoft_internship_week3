import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
// @ts-ignore
import '../styles/NotesDashboardPage.css';

export interface Note {
  id: number;
  title: string;
  description: string;
  created_at: string;
}

interface User {
  id: number;
  username: string;
  email: string;
}

export const NotesDashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const [notes, setNotes] = useState<Note[]>([]);
  const [isAdmin, setIsAdmin] = useState(false);
  const [showManageNotes, setShowManageNotes] = useState(false);
  const [users, setUsers] = useState<User[]>([]);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [userNotes, setUserNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(false);
  const [loggedInUser, setLoggedInUser] = useState('');

  // Add & Edit Note States
  const [showAddForm, setShowAddForm] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [editingNoteId, setEditingNoteId] = useState<number | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');

  useEffect(() => {
    const token = localStorage.getItem("access_token");
    if (!token) {
      navigate("/");
      return;
    }
    fetchNotes();
    checkAdminRole();
  }, [navigate]);

  const checkAdminRole = async () => {
    try {
      const response = await api.get("me/");
      setLoggedInUser(response.data.username);
      setIsAdmin(response.data.role === "Admin");
    } catch (err: any) {
      setIsAdmin(false);
    }
  };

  const fetchNotes = async () => {
    try {
      const response = await api.get('notes/');
      const data = Array.isArray(response.data)
        ? response.data
        : response.data.results || [];
      setNotes(data);
    } catch (err: any) {
      console.error("Failed to fetch notes:", err);
      alert(err.response?.data?.detail || "Unable to load notes.");
    }
  };

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('notes/', { title, description });
      setTitle('');
      setDescription('');
      setShowAddForm(false);
      fetchNotes();
    } catch (err: any) {
      console.error("Failed to create note:", err);
      alert(err.response?.data?.detail || "Failed to create note.");
    }
  };

  const handleDeleteNote = async (id: number) => {
    try {
      await api.delete(`notes/${id}/`);
      fetchNotes();
    } catch (err: any) {
      console.error("Failed to delete note:", err);
      alert(err.response?.data?.detail || "Failed to delete note.");
    }
  };

  const handleUpdateNote = async (id: number) => {
    try {
      await api.put(`notes/${id}/`, { title: editTitle, description: editDescription });
      cancelEditing();
      fetchNotes();
    } catch (err: any) {
      console.error("Failed to update note:", err);
      alert(err.response?.data?.detail || "Failed to update note.");
    }
  };

  const cancelEditing = () => {
    setEditingNoteId(null);
    setEditTitle("");
    setEditDescription("");
  };

  const handleManageNotesClick = async () => {
    setShowManageNotes(true);
    setSelectedUser(null);
    setUserNotes([]);
    try {
      const response = await api.get('admin/users/');
      const data = Array.isArray(response.data)
        ? response.data
        : response.data.results || [];
      setUsers(data);
    } catch (err: any) {
      console.error("Failed to fetch users list:", err);
      alert(err.response?.data?.detail || "Failed to fetch users list.");
    }
  };

  const handleUserSelect = async (user: User) => {
    setSelectedUser(user);
    setUserNotes([]);
    setLoading(true);
    try {
      const response = await api.get(`notes/?user=${user.id}`);
      const data = Array.isArray(response.data)
        ? response.data
        : response.data.results || [];
      setUserNotes(data);
    } catch (err: any) {
      console.error("Failed to fetch user notes:", err);
      alert(err.response?.data?.detail || "Failed to fetch user notes.");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    navigate('/');
  };

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h2 className="dashboard-title">Notes Dashboard</h2>
        <div className="header-right">
          <span className="welcome-badge">WELCOME {loggedInUser ? loggedInUser.toUpperCase() : 'USER'}!</span>
          {isAdmin && !showManageNotes && (
            <button type="button" onClick={handleManageNotesClick} className="add-note-toggle-btn">
              Manage Notes
            </button>
          )}
          {showManageNotes && (
            <button type="button" onClick={() => setShowManageNotes(false)} className="add-note-toggle-btn">
              Back to My Notes
            </button>
          )}
          <button type="button" onClick={handleLogout} className="logout-button">
            Logout
          </button>
        </div>
      </div>

      {showManageNotes ? (
        <div className="manage-notes-layout">
          <div className="users-sidebar">
            <h3>All Users</h3>
            <ul className="users-list">
              {users.map((u) => (
                <li 
                  key={u.id} 
                  onClick={() => handleUserSelect(u)}
                  className={`user-item ${selectedUser?.id === u.id ? 'active' : ''}`}
                >
                  <strong>{u.username}</strong>
                  <br />
                  <small className="user-email">{u.email}</small>
                </li>
              ))}
            </ul>
          </div>

          <div className="user-details-section">
            {selectedUser ? (
              <div>
                <h3>Notes for: <span className="highlight-username">{selectedUser.username}</span></h3>
                <p>Email: {selectedUser.email}</p>
                <hr className="dashboard-divider" />
                {loading ? (
                  <p>Loading notes...</p>
                ) : userNotes.length > 0 ? (
                  userNotes.map((note, index) => (
                    <div key={note.id} className="note-card">
                      <div className="note-content-area">
                        <span className="note-number">{index + 1}.</span>
                        <h4 className="note-title">{note.title}</h4>
                        <p className="note-description">{note.description}</p>
                        <small className="note-date">Created at: {new Date(note.created_at).toLocaleString()}</small>
                      </div>
                    </div>
                  ))
                ) : (
                  <p>This user hasn't created any notes yet.</p>
                )}
              </div>
            ) : (
              <p className="select-prompt">Please select a user from the left list to view their notes.</p>
            )}
          </div>
        </div>
      ) : (
        <div className="dashboard-main">
          <div className="main-top-bar">
            <h3>My Notes</h3>
            <button 
              type="button"
              onClick={() => setShowAddForm(!showAddForm)} 
              className="add-note-toggle-btn"
            >
              {showAddForm ? 'Cancel' : '+ Add Note'}
            </button>
          </div>

          {showAddForm && (
            <form onSubmit={handleAddNote} className="add-note-form">
              <input
                type="text"
                placeholder="Note Title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                className="form-input"
              />
              <textarea
                placeholder="Note Description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
                className="form-textarea"
              />
              <button type="submit" className="form-submit-btn">Save Note</button>
            </form>
          )}

          <div className="notes-list-container">
            {notes.length > 0 ? (
              notes.map((note, index) => (
                <div key={note.id} className="note-card">
                  <div className="note-content-area">
                    {editingNoteId === note.id ? (
                      <div>
                        <input
                          type="text"
                          value={editTitle}
                          onChange={(e) => setEditTitle(e.target.value)}
                          className="edit-input-field"
                        />
                        <textarea
                          value={editDescription}
                          onChange={(e) => setEditDescription(e.target.value)}
                          className="edit-textarea-field"
                        />
                        <div className="edit-actions">
                          <button type="button" onClick={() => handleUpdateNote(note.id)} className="save-btn">Save</button>
                          <button type="button" onClick={cancelEditing} className="cancel-btn">
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div>
                        <span className="note-number">{index + 1}.</span>
                        <h4 className="note-title">{note.title}</h4>
                        <p className="note-description">{note.description}</p>
                      </div>
                    )}
                  </div>

                  {editingNoteId !== note.id && (
                    <div className="note-actions">
                      <button 
                        type="button"
                        onClick={() => {
                          setEditingNoteId(note.id);
                          setEditTitle(note.title);
                          setEditDescription(note.description);
                        }} 
                        className="edit-btn"
                      >
                        Edit
                      </button>
                      <button type="button" onClick={() => handleDeleteNote(note.id)} className="delete-btn">Delete</button>
                    </div>
                  )}
                </div>
              ))
            ) : (
              <p>You have no notes found.</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};