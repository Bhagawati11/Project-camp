import { useState, useEffect } from "react";
import api from "../api/axios";
import toast from "react-hot-toast";

const STATUS_STYLES = {
  todo: "bg-slate-600/30 text-slate-300 border border-slate-600/50",
  in_progress: "bg-yellow-500/20 text-yellow-400 border border-yellow-500/30",
  done: "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30",
};

const STATUS_LABELS = { todo: "Todo", in_progress: "In Progress", done: "Done" };

const TaskDetailModal = ({ taskId, projectId, userRole, onClose, onTaskUpdated, onTaskDeleted }) => {
  const [task, setTask] = useState(null);
  const [loading, setLoading] = useState(true);
  const [newSubtask, setNewSubtask] = useState("");
  const [addingSubtask, setAddingSubtask] = useState(false);
  const [showSubtaskInput, setShowSubtaskInput] = useState(false);

  const canManage = ["admin", "project_admin"].includes(userRole);

  useEffect(() => {
    fetchTask();
  }, [taskId]);

  const fetchTask = async () => {
    try {
      const { data } = await api.get(`/tasks/${projectId}/t/${taskId}`);
      setTask(data.data);
    } catch {
      toast.error("Failed to load task");
      onClose();
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (status) => {
    try {
      const { data } = await api.put(`/tasks/${projectId}/t/${taskId}`, { status });
      setTask((prev) => ({ ...prev, status }));
      onTaskUpdated(data.data);
      toast.success("Status updated");
    } catch {
      toast.error("Failed to update status");
    }
  };

  const handleToggleSubtask = async (subtask) => {
    try {
      await api.put(`/tasks/${projectId}/st/${subtask._id}`, {
        isCompleted: !subtask.isCompleted,
      });
      setTask((prev) => ({
        ...prev,
        subTasks: prev.subTasks.map((s) =>
          s._id === subtask._id ? { ...s, isCompleted: !s.isCompleted } : s
        ),
      }));
    } catch {
      toast.error("Failed to update subtask");
    }
  };

  const handleAddSubtask = async (e) => {
    e.preventDefault();
    if (!newSubtask.trim()) return;
    setAddingSubtask(true);
    try {
      const { data } = await api.post(`/tasks/${projectId}/t/${taskId}/subtasks`, {
        title: newSubtask,
      });
      setTask((prev) => ({ ...prev, subTasks: [...(prev.subTasks || []), data.data] }));
      setNewSubtask("");
      setShowSubtaskInput(false);
      toast.success("Subtask added");
    } catch {
      toast.error("Failed to add subtask");
    } finally {
      setAddingSubtask(false);
    }
  };

  const handleDeleteSubtask = async (subtaskId) => {
    try {
      await api.delete(`/tasks/${projectId}/st/${subtaskId}`);
      setTask((prev) => ({
        ...prev,
        subTasks: prev.subTasks.filter((s) => s._id !== subtaskId),
      }));
      toast.success("Subtask deleted");
    } catch {
      toast.error("Failed to delete subtask");
    }
  };

  const handleDeleteTask = async () => {
    if (!window.confirm("Delete this task and all its subtasks?")) return;
    try {
      await api.delete(`/tasks/${projectId}/t/${taskId}`);
      toast.success("Task deleted");
      onTaskDeleted(taskId);
      onClose();
    } catch {
      toast.error("Failed to delete task");
    }
  };

  const getInitials = (name = "") =>
    name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2);

  const completedCount = task?.subTasks?.filter((s) => s.isCompleted).length || 0;
  const totalCount = task?.subTasks?.length || 0;
  const progress = totalCount > 0 ? (completedCount / totalCount) * 100 : 0;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="bg-slate-800 border border-slate-700 rounded-2xl w-full max-w-2xl shadow-2xl max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          task && (
            <>
              {/* Header */}
              <div className="p-6 border-b border-slate-700">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <h2 className="text-xl font-semibold text-white mb-2">{task.title}</h2>
                    <div className="flex items-center gap-3">
                      {/* Status selector */}
                      <select
                        value={task.status}
                        onChange={(e) => handleStatusChange(e.target.value)}
                        className={`badge border cursor-pointer bg-transparent text-xs font-medium focus:outline-none ${STATUS_STYLES[task.status]}`}
                      >
                        <option value="todo">Todo</option>
                        <option value="in_progress">In Progress</option>
                        <option value="done">Done</option>
                      </select>

                      {/* Assignee */}
                      {task.assignedTo && (
                        <div className="flex items-center gap-1.5 text-sm text-slate-400">
                          <div className="w-5 h-5 rounded-full bg-indigo-600 flex items-center justify-center text-xs text-white font-bold">
                            {getInitials(task.assignedTo.name)}
                          </div>
                          <span>{task.assignedTo.name}</span>
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {canManage && (
                      <button
                        onClick={handleDeleteTask}
                        className="text-slate-500 hover:text-red-400 transition-colors p-1.5 rounded-lg hover:bg-red-400/10"
                        title="Delete task"
                      >
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    )}
                    <button onClick={onClose} className="text-slate-500 hover:text-slate-300 transition-colors p-1.5 rounded-lg hover:bg-slate-700">
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                </div>
              </div>

              <div className="p-6 space-y-6">
                {/* Description */}
                {task.description && (
                  <div>
                    <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Description</h3>
                    <p className="text-slate-300 text-sm leading-relaxed">{task.description}</p>
                  </div>
                )}

                {/* Subtasks */}
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                      Subtasks {totalCount > 0 && `(${completedCount}/${totalCount})`}
                    </h3>
                    {canManage && (
                      <button
                        onClick={() => setShowSubtaskInput(true)}
                        className="text-xs text-indigo-400 hover:text-indigo-300 transition-colors flex items-center gap-1"
                      >
                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                        </svg>
                        Add subtask
                      </button>
                    )}
                  </div>

                  {/* Progress bar */}
                  {totalCount > 0 && (
                    <div className="mb-3">
                      <div className="h-1.5 bg-slate-700 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-indigo-500 rounded-full transition-all duration-300"
                          style={{ width: `${progress}%` }}
                        />
                      </div>
                    </div>
                  )}

                  {/* Subtask list */}
                  <div className="space-y-2">
                    {task.subTasks?.map((subtask) => (
                      <div
                        key={subtask._id}
                        className="flex items-center gap-3 p-3 rounded-lg bg-slate-900/50 group"
                      >
                        <button
                          onClick={() => handleToggleSubtask(subtask)}
                          className={`w-4 h-4 rounded border-2 flex-shrink-0 flex items-center justify-center transition-colors ${
                            subtask.isCompleted
                              ? "bg-indigo-500 border-indigo-500"
                              : "border-slate-600 hover:border-indigo-400"
                          }`}
                        >
                          {subtask.isCompleted && (
                            <svg className="w-2.5 h-2.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                            </svg>
                          )}
                        </button>
                        <span className={`text-sm flex-1 ${subtask.isCompleted ? "line-through text-slate-500" : "text-slate-300"}`}>
                          {subtask.title}
                        </span>
                        {canManage && (
                          <button
                            onClick={() => handleDeleteSubtask(subtask._id)}
                            className="opacity-0 group-hover:opacity-100 text-slate-600 hover:text-red-400 transition-all"
                          >
                            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                          </button>
                        )}
                      </div>
                    ))}

                    {task.subTasks?.length === 0 && !showSubtaskInput && (
                      <p className="text-slate-500 text-sm text-center py-4">No subtasks yet</p>
                    )}

                    {/* Add subtask input */}
                    {showSubtaskInput && (
                      <form onSubmit={handleAddSubtask} className="flex gap-2">
                        <input
                          type="text"
                          value={newSubtask}
                          onChange={(e) => setNewSubtask(e.target.value)}
                          placeholder="Subtask title..."
                          className="input-field text-sm py-2 flex-1"
                          autoFocus
                        />
                        <button type="submit" disabled={addingSubtask} className="btn-primary px-3 py-2 text-sm">
                          Add
                        </button>
                        <button
                          type="button"
                          onClick={() => { setShowSubtaskInput(false); setNewSubtask(""); }}
                          className="btn-secondary px-3 py-2 text-sm"
                        >
                          Cancel
                        </button>
                      </form>
                    )}
                  </div>
                </div>

                {/* Meta info */}
                <div className="pt-4 border-t border-slate-700 flex items-center gap-4 text-xs text-slate-500">
                  <span>Created by {task.createdBy?.name}</span>
                  <span>•</span>
                  <span>{new Date(task.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</span>
                </div>
              </div>
            </>
          )
        )}
      </div>
    </div>
  );
};

export default TaskDetailModal;
