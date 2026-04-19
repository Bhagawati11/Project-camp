import { useState } from "react";
import api from "../api/axios";
import toast from "react-hot-toast";

const NotesPanel = ({ notes, setNotes, projectId, userRole }) => {
  const [showForm, setShowForm] = useState(false);
  const [editingNote, setEditingNote] = useState(null);
  const [form, setForm] = useState({ title: "", content: "" });
  const [loading, setLoading] = useState(false);
  const [expandedNote, setExpandedNote] = useState(null);

  const isAdmin = userRole === "admin";

  const openCreate = () => {
    setEditingNote(null);
    setForm({ title: "", content: "" });
    setShowForm(true);
  };

  const openEdit = (note) => {
    setEditingNote(note);
    setForm({ title: note.title, content: note.content });
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.content.trim()) {
      return toast.error("Title and content are required");
    }
    setLoading(true);
    try {
      if (editingNote) {
        const { data } = await api.put(`/notes/${projectId}/n/${editingNote._id}`, form);
        setNotes((prev) => prev.map((n) => (n._id === editingNote._id ? data.data : n)));
        toast.success("Note updated");
      } else {
        const { data } = await api.post(`/notes/${projectId}`, form);
        setNotes((prev) => [data.data, ...prev]);
        toast.success("Note created");
      }
      setShowForm(false);
      setEditingNote(null);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to save note");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (noteId) => {
    if (!window.confirm("Delete this note?")) return;
    try {
      await api.delete(`/notes/${projectId}/n/${noteId}`);
      setNotes((prev) => prev.filter((n) => n._id !== noteId));
      toast.success("Note deleted");
    } catch {
      toast.error("Failed to delete note");
    }
  };

  return (
    <div className="max-w-3xl">
      {/* Header */}
      {isAdmin && !showForm && (
        <div className="flex justify-end mb-5">
          <button onClick={openCreate} className="btn-primary flex items-center gap-2">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            New Note
          </button>
        </div>
      )}

      {/* Note form */}
      {showForm && (
        <div className="card p-6 mb-6">
          <h3 className="text-sm font-semibold text-slate-300 mb-4">
            {editingNote ? "Edit Note" : "New Note"}
          </h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <input
              type="text"
              value={form.title}
              onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
              placeholder="Note title"
              className="input-field"
              autoFocus
            />
            <textarea
              value={form.content}
              onChange={(e) => setForm((p) => ({ ...p, content: e.target.value }))}
              placeholder="Write your note here..."
              rows={5}
              className="input-field resize-none"
            />
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => { setShowForm(false); setEditingNote(null); }}
                className="btn-secondary flex-1"
              >
                Cancel
              </button>
              <button type="submit" disabled={loading} className="btn-primary flex-1">
                {loading ? "Saving..." : editingNote ? "Update Note" : "Create Note"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Notes list */}
      {notes.length === 0 && !showForm ? (
        <div className="text-center py-20">
          <div className="w-16 h-16 bg-slate-800 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <p className="text-slate-400 font-medium">No notes yet</p>
          <p className="text-slate-500 text-sm mt-1">
            {isAdmin ? "Create a note to document project info." : "No notes have been added."}
          </p>
          {isAdmin && (
            <button onClick={openCreate} className="btn-primary mt-4">Add First Note</button>
          )}
        </div>
      ) : (
        <div className="grid gap-4">
          {notes.map((note) => (
            <div key={note._id} className="card p-5 hover:border-slate-600 transition-colors">
              <div className="flex items-start justify-between gap-4">
                <div
                  className="flex-1 cursor-pointer"
                  onClick={() => setExpandedNote(expandedNote === note._id ? null : note._id)}
                >
                  <h3 className="font-semibold text-white mb-1">{note.title}</h3>
                  <p className={`text-slate-400 text-sm leading-relaxed ${expandedNote === note._id ? "" : "line-clamp-2"}`}>
                    {note.content}
                  </p>
                  {note.content.length > 150 && (
                    <button className="text-indigo-400 text-xs mt-1 hover:text-indigo-300">
                      {expandedNote === note._id ? "Show less" : "Read more"}
                    </button>
                  )}
                </div>

                {isAdmin && (
                  <div className="flex items-center gap-1 flex-shrink-0">
                    <button
                      onClick={() => openEdit(note)}
                      className="text-slate-500 hover:text-indigo-400 transition-colors p-1.5 rounded hover:bg-indigo-400/10"
                    >
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                      </svg>
                    </button>
                    <button
                      onClick={() => handleDelete(note._id)}
                      className="text-slate-500 hover:text-red-400 transition-colors p-1.5 rounded hover:bg-red-400/10"
                    >
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2 mt-3 pt-3 border-t border-slate-700/50 text-xs text-slate-500">
                <span>By {note.createdBy?.name}</span>
                <span>•</span>
                <span>{new Date(note.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default NotesPanel;
