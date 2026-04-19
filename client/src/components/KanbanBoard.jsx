import { useState } from "react";
import api from "../api/axios";
import toast from "react-hot-toast";
import TaskDetailModal from "./TaskDetailModal";
import TaskModal from "./TaskModal";

const COLUMNS = [
  { id: "todo", label: "Todo", color: "text-slate-400", dot: "bg-slate-400", border: "border-slate-700", count_bg: "bg-slate-700 text-slate-300" },
  { id: "in_progress", label: "In Progress", color: "text-yellow-400", dot: "bg-yellow-400", border: "border-yellow-500/30", count_bg: "bg-yellow-500/20 text-yellow-400" },
  { id: "done", label: "Done", color: "text-emerald-400", dot: "bg-emerald-400", border: "border-emerald-500/30", count_bg: "bg-emerald-500/20 text-emerald-400" },
];

const getInitials = (name = "") =>
  name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2);

const TaskCard = ({ task, onClick }) => (
  <div
    onClick={onClick}
    className="bg-slate-900 border border-slate-700/50 rounded-xl p-4 cursor-pointer hover:border-indigo-500/40 hover:bg-slate-900/80 transition-all duration-200 group"
  >
    <h4 className="text-sm font-medium text-slate-200 group-hover:text-white mb-2 line-clamp-2">
      {task.title}
    </h4>

    {task.description && (
      <p className="text-xs text-slate-500 line-clamp-2 mb-3">{task.description}</p>
    )}

    <div className="flex items-center justify-between mt-3">
      {task.assignedTo ? (
        <div className="flex items-center gap-1.5">
          <div className="w-5 h-5 rounded-full bg-indigo-600 flex items-center justify-center text-xs text-white font-bold">
            {getInitials(task.assignedTo.name)}
          </div>
          <span className="text-xs text-slate-500">{task.assignedTo.name.split(" ")[0]}</span>
        </div>
      ) : (
        <span className="text-xs text-slate-600">Unassigned</span>
      )}

      {task.totalSubtasks > 0 && (
        <div className="flex items-center gap-1 text-xs text-slate-500">
          <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
          </svg>
          <span className={task.completedSubtasks === task.totalSubtasks ? "text-emerald-500" : ""}>
            {task.completedSubtasks}/{task.totalSubtasks}
          </span>
        </div>
      )}
    </div>
  </div>
);

const KanbanBoard = ({ tasks, setTasks, projectId, members, userRole }) => {
  const [selectedTaskId, setSelectedTaskId] = useState(null);
  const [editingTask, setEditingTask] = useState(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [createInColumn, setCreateInColumn] = useState("todo");

  const canManage = ["admin", "project_admin"].includes(userRole);

  const getColumnTasks = (status) => tasks.filter((t) => t.status === status);

  const handleTaskUpdated = (updatedTask) => {
    setTasks((prev) =>
      prev.map((t) => (t._id === updatedTask._id ? { ...t, ...updatedTask } : t))
    );
  };

  const handleTaskDeleted = (taskId) => {
    setTasks((prev) => prev.filter((t) => t._id !== taskId));
  };

  const handleTaskSaved = (savedTask, isEdit) => {
    if (isEdit) {
      handleTaskUpdated(savedTask);
    } else {
      setTasks((prev) => [{ ...savedTask, totalSubtasks: 0, completedSubtasks: 0 }, ...prev]);
    }
  };

  const handleOpenCreate = (columnId) => {
    setCreateInColumn(columnId);
    setShowCreateModal(true);
  };

  // Quick status move buttons
  const handleMoveTask = async (task, newStatus) => {
    try {
      const { data } = await api.put(`/tasks/${projectId}/t/${task._id}`, { status: newStatus });
      handleTaskUpdated(data.data);
    } catch {
      toast.error("Failed to move task");
    }
  };

  return (
    <>
      <div className="flex gap-5 overflow-x-auto pb-4">
        {COLUMNS.map((col) => {
          const colTasks = getColumnTasks(col.id);
          return (
            <div key={col.id} className="flex-1 min-w-[280px]">
              {/* Column header */}
              <div className={`flex items-center justify-between mb-4 p-3 rounded-xl border ${col.border} bg-slate-900/50`}>
                <div className="flex items-center gap-2">
                  <div className={`w-2 h-2 rounded-full ${col.dot}`} />
                  <span className={`text-sm font-semibold ${col.color}`}>{col.label}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`badge text-xs font-bold ${col.count_bg}`}>
                    {colTasks.length}
                  </span>
                  {canManage && (
                    <button
                      onClick={() => handleOpenCreate(col.id)}
                      className="w-5 h-5 rounded flex items-center justify-center text-slate-500 hover:text-indigo-400 hover:bg-indigo-500/10 transition-colors"
                    >
                      <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
                      </svg>
                    </button>
                  )}
                </div>
              </div>

              {/* Tasks */}
              <div className="space-y-3">
                {colTasks.map((task) => (
                  <TaskCard
                    key={task._id}
                    task={task}
                    onClick={() => setSelectedTaskId(task._id)}
                  />
                ))}

                {colTasks.length === 0 && (
                  <div
                    className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-colors ${
                      canManage
                        ? "border-slate-800 hover:border-slate-700"
                        : "border-slate-800"
                    }`}
                    onClick={() => canManage && handleOpenCreate(col.id)}
                  >
                    <p className="text-slate-600 text-xs">
                      {canManage ? "Click + to add a task" : "No tasks here"}
                    </p>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Task Detail Modal */}
      {selectedTaskId && (
        <TaskDetailModal
          taskId={selectedTaskId}
          projectId={projectId}
          userRole={userRole}
          onClose={() => setSelectedTaskId(null)}
          onTaskUpdated={handleTaskUpdated}
          onTaskDeleted={handleTaskDeleted}
        />
      )}

      {/* Create Task Modal */}
      {showCreateModal && (
        <TaskModal
          projectId={projectId}
          task={editingTask ? editingTask : { status: createInColumn }}
          members={members}
          onClose={() => { setShowCreateModal(false); setEditingTask(null); }}
          onSaved={handleTaskSaved}
        />
      )}
    </>
  );
};

export default KanbanBoard;
