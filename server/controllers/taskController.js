import Task from '../models/Task.js';
import User from '../models/User.js';

// Create a new task
const createTask = async (req, res) => {
  try {
    const {
      title,
      description,
      assignedTo,
      priority,
      category,
      dueDate,
      estimatedHours,
      relatedQuery,
      tags
    } = req.body;

    const task = new Task({
      title,
      description,
      assignedTo,
      assignedBy: req.user._id,
      priority: priority || 'medium',
      category: category || 'other',
      dueDate,
      estimatedHours,
      relatedQuery,
      tags: tags || []
    });

    await task.save();

    // Populate user data for response
    await task.populate('assignedTo', 'name email userType');
    await task.populate('assignedBy', 'name email userType');

    res.status(201).json({
      message: 'Task created successfully',
      task
    });
  } catch (error) {
    console.error('Error creating task:', error);
    res.status(500).json({ message: 'Failed to create task' });
  }
};

// Get all tasks (for admin/superadmin)
const getAllTasks = async (req, res) => {
  try {
    const { status, priority, category, assignedTo, page = 1, limit = 10 } = req.query;

    let filter = {};

    if (status) filter.status = status;
    if (priority) filter.priority = priority;
    if (category) filter.category = category;
    if (assignedTo) filter.assignedTo = assignedTo;

    const tasks = await Task.find(filter)
      .populate('assignedTo', 'name email userType uniqueId')
      .populate('assignedBy', 'name email userType')
      .populate('relatedQuery', 'subject user')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Task.countDocuments(filter);

    res.json({
      tasks,
      pagination: {
        total,
        page: parseInt(page),
        pages: Math.ceil(total / limit),
        limit: parseInt(limit)
      }
    });
  } catch (error) {
    console.error('Error fetching tasks:', error);
    res.status(500).json({ message: 'Failed to fetch tasks' });
  }
};

// Get tasks assigned to current user
const getMyTasks = async (req, res) => {
  try {
    const tasks = await Task.find({ assignedTo: req.user._id })
      .populate('assignedBy', 'name email userType')
      .populate('relatedQuery', 'subject user')
      .sort({ createdAt: -1 });

    res.json(tasks);
  } catch (error) {
    console.error('Error fetching my tasks:', error);
    res.status(500).json({ message: 'Failed to fetch tasks' });
  }
};

// Update task status
const updateTaskStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, progress, actualHours, comment } = req.body;

    const task = await Task.findById(id);
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    // Check if user can update this task
    if (task.assignedTo.toString() !== req.user._id.toString() &&
        req.user.userType !== 'SuperAdmin' &&
        req.user.userType !== 'Admin') {
      return res.status(403).json({ message: 'Access denied' });
    }

    if (status) task.status = status;
    if (progress !== undefined) task.progress = progress;
    if (actualHours !== undefined) task.actualHours = actualHours;

    if (status === 'completed' && !task.completedAt) {
      task.completedAt = new Date();
    }

    // Add comment if provided
    if (comment) {
      task.comments.push({
        user: req.user._id,
        comment,
        createdAt: new Date()
      });
    }

    await task.save();

    // Populate updated data
    await task.populate('assignedTo', 'name email userType');
    await task.populate('assignedBy', 'name email userType');

    res.json({
      message: 'Task updated successfully',
      task
    });
  } catch (error) {
    console.error('Error updating task:', error);
    res.status(500).json({ message: 'Failed to update task' });
  }
};

// Add comment to task
const addTaskComment = async (req, res) => {
  try {
    const { id } = req.params;
    const { comment } = req.body;

    const task = await Task.findById(id);
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    task.comments.push({
      user: req.user._id,
      comment,
      createdAt: new Date()
    });

    await task.save();

    // Populate comment user data
    await task.populate('comments.user', 'name email userType');

    res.json({
      message: 'Comment added successfully',
      task
    });
  } catch (error) {
    console.error('Error adding comment:', error);
    res.status(500).json({ message: 'Failed to add comment' });
  }
};

// Delete task
const deleteTask = async (req, res) => {
  try {
    const { id } = req.params;

    const task = await Task.findById(id);
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    // Only allow deletion by task creator or superadmin
    if (task.assignedBy.toString() !== req.user._id.toString() &&
        req.user.userType !== 'SuperAdmin') {
      return res.status(403).json({ message: 'Access denied' });
    }

    await Task.findByIdAndDelete(id);

    res.json({ message: 'Task deleted successfully' });
  } catch (error) {
    console.error('Error deleting task:', error);
    res.status(500).json({ message: 'Failed to delete task' });
  }
};

// Get task statistics
const getTaskStats = async (req, res) => {
  try {
    const stats = await Task.aggregate([
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          pending: { $sum: { $cond: [{ $eq: ['$status', 'pending'] }, 1, 0] } },
          inProgress: { $sum: { $cond: [{ $eq: ['$status', 'in-progress'] }, 1, 0] } },
          completed: { $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] } },
          cancelled: { $sum: { $cond: [{ $eq: ['$status', 'cancelled'] }, 1, 0] } }
        }
      }
    ]);

    const categoryStats = await Task.aggregate([
      {
        $group: {
          _id: '$category',
          count: { $sum: 1 }
        }
      },
      {
        $sort: { count: -1 }
      }
    ]);

    const priorityStats = await Task.aggregate([
      {
        $group: {
          _id: '$priority',
          count: { $sum: 1 }
        }
      },
      {
        $sort: { count: -1 }
      }
    ]);

    res.json({
      overview: stats[0] || { total: 0, pending: 0, inProgress: 0, completed: 0, cancelled: 0 },
      categories: categoryStats,
      priorities: priorityStats
    });
  } catch (error) {
    console.error('Error fetching task stats:', error);
    res.status(500).json({ message: 'Failed to fetch task statistics' });
  }
};

export {
  createTask,
  getAllTasks,
  getMyTasks,
  updateTaskStatus,
  addTaskComment,
  deleteTask,
  getTaskStats
};