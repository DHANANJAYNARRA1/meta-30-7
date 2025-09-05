import express from 'express';
import {
  createTask,
  getAllTasks,
  getMyTasks,
  updateTaskStatus,
  deleteTask,
  addTaskComment,
  getTaskStats
} from '../controllers/taskController.js';
import { protect, admin, superAdmin } from '../middleware/authMiddleware.js';

const router = express.Router();

// All routes require authentication
router.use(protect);

// SuperAdmin routes
router.get('/stats', superAdmin, getTaskStats);
router.get('/all', superAdmin, getAllTasks);
router.delete('/:id', superAdmin, deleteTask);

// Admin routes (can view and update their own tasks)
router.get('/my-tasks', admin, getMyTasks);
router.post('/', superAdmin, createTask); // Only SuperAdmin can create tasks
router.put('/:id', admin, updateTaskStatus);
router.post('/:id/comments', admin, addTaskComment);

export default router;