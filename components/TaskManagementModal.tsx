import React, { useState, useEffect } from 'react';
import { X, User, Calendar, AlertCircle, CheckCircle } from 'lucide-react';

interface Admin {
  _id: string;
  name: string;
  email: string;
  uniqueId: string;
  permissions?: string[];
  profileImage?: string;
}

interface TaskManagementModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAssignTask: (taskData: any) => void;
  admins: Admin[];
}

const TaskManagementModal: React.FC<TaskManagementModalProps> = ({
  isOpen,
  onClose,
  onAssignTask,
  admins
}) => {
  const [selectedAdmin, setSelectedAdmin] = useState<Admin | null>(null);
  const [taskForm, setTaskForm] = useState({
    title: '',
    description: '',
    priority: 'Medium',
    category: 'Other',
    dueDate: '',
    estimatedHours: '',
    tags: ''
  });

  useEffect(() => {
    if (!isOpen) {
      // Reset form when modal closes
      setSelectedAdmin(null);
      setTaskForm({
        title: '',
        description: '',
        priority: 'Medium',
        category: 'Other',
        dueDate: '',
        estimatedHours: '',
        tags: ''
      });
    }
  }, [isOpen]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setTaskForm(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedAdmin || !taskForm.title || !taskForm.description || !taskForm.dueDate) {
      alert('Please fill in all required fields');
      return;
    }

    const taskData = {
      title: taskForm.title,
      description: taskForm.description,
      assignedTo: selectedAdmin._id,
      priority: taskForm.priority.toLowerCase(),
      category: taskForm.category.toLowerCase().replace(' ', '_'),
      dueDate: new Date(taskForm.dueDate).toISOString(),
      estimatedHours: taskForm.estimatedHours ? parseInt(taskForm.estimatedHours) : undefined,
      tags: taskForm.tags ? taskForm.tags.split(',').map(tag => tag.trim()) : []
    };

    onAssignTask(taskData);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          {/* Header */}
          <div className="flex justify-between items-center mb-6">
            <div>
              <h2 className="text-2xl font-bold text-gray-800">Assign Task to Admin</h2>
              <p className="text-gray-600 mt-1">Create and assign a new task to an admin</p>
            </div>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X size={24} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Admin Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                Select Admin *
              </label>
              <div className="grid grid-cols-1 gap-3 max-h-48 overflow-y-auto border border-gray-200 rounded-md p-3">
                {admins.map((admin) => (
                  <div
                    key={admin._id}
                    onClick={() => setSelectedAdmin(admin)}
                    className={`p-3 rounded-lg border cursor-pointer transition-all ${
                      selectedAdmin?._id === admin._id
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full overflow-hidden bg-gray-100 flex items-center justify-center">
                          {admin.profileImage ? (
                            <img src={`${window.location.hostname === 'localhost' ? 'http://localhost:5001' : ''}${admin.profileImage}`} alt={admin.name} className="w-full h-full object-cover" />
                          ) : (
                            <User size={20} className="text-gray-400" />
                          )}
                        </div>
                        <div>
                          <div className="font-medium text-gray-900">{admin.name}</div>
                          <div className="text-sm text-gray-500">{admin.email}</div>
                          <div className="text-xs text-gray-400">ID: {admin.uniqueId}</div>
                        </div>
                      </div>
                      {selectedAdmin?._id === admin._id && (
                        <CheckCircle className="text-blue-500" size={20} />
                      )}
                    </div>
                    {admin.permissions && admin.permissions.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1">
                        {admin.permissions.slice(0, 3).map((permission, index) => (
                          <span key={index} className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">
                            {permission.charAt(0).toUpperCase() + permission.slice(1)}
                          </span>
                        ))}
                        {admin.permissions.length > 3 && (
                          <span className="text-xs text-gray-400">+{admin.permissions.length - 3} more</span>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
              {selectedAdmin && (
                <div className="mt-2 p-2 bg-blue-50 border border-blue-200 rounded-md">
                  <div className="text-sm text-blue-800">
                    <strong>Selected:</strong> {selectedAdmin.name} ({selectedAdmin.uniqueId})
                  </div>
                </div>
              )}
            </div>

            {/* Task Details */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Task Title *
                </label>
                <input
                  type="text"
                  name="title"
                  value={taskForm.title}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Enter task title"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Priority
                </label>
                <select
                  name="priority"
                  value={taskForm.priority}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                  <option value="Urgent">Urgent</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Description *
              </label>
              <textarea
                name="description"
                value={taskForm.description}
                onChange={handleInputChange}
                rows={4}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Describe the task in detail"
                required
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Category
                </label>
                <select
                  name="category"
                  value={taskForm.category}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="Query Management">Query Management</option>
                  <option value="User Support">User Support</option>
                  <option value="Content Moderation">Content Moderation</option>
                  <option value="System Maintenance">System Maintenance</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Due Date *
                </label>
                <input
                  type="datetime-local"
                  name="dueDate"
                  value={taskForm.dueDate}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Estimated Hours
                </label>
                <input
                  type="number"
                  name="estimatedHours"
                  value={taskForm.estimatedHours}
                  onChange={handleInputChange}
                  min="0"
                  step="0.5"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="e.g., 2.5"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Tags (comma-separated)
                </label>
                <input
                  type="text"
                  name="tags"
                  value={taskForm.tags}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="urgent, important, review"
                />
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex justify-end gap-3 pt-6 border-t">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={!selectedAdmin || !taskForm.title || !taskForm.description || !taskForm.dueDate}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
              >
                <CheckCircle size={16} />
                Assign Task
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default TaskManagementModal;