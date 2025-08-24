const Task = require('../models/task.model');
const { StatusCodes } = require('http-status-codes');

exports.createTask = async (req, res, next) => {
    try {
        if (req.body.deadline) {
            req.body.deadline = new Date(req.body.deadline);
        }

        const task = await Task.create(req.body);
        res.status(StatusCodes.CREATED).json(task);
    } catch (err) {
        next(err);
    }
};

exports.getAllTasks = async (req, res, next) => {
    try {
        const tasks = await Task.find().sort({ createdAt: -1 });
        res.status(StatusCodes.OK).json(tasks);
    } catch (err) {
        next(err);
    }
};

exports.updateTask = async (req, res, next) => {
    try {
        if (req.body.deadline) {
            req.body.deadline = new Date(req.body.deadline);
        }

        const task = await Task.findByIdAndUpdate(req.params.id, req.body, { new: true });
        if (!task) return res.status(StatusCodes.NOT_FOUND).json({ error: 'Task not found' });
        res.status(StatusCodes.OK).json(task);
    } catch (err) {
        next(err);
    }
};

exports.deleteTask = async (req, res, next) => {
    try {
        const task = await Task.findByIdAndDelete(req.params.id);
        if (!task) return res.status(StatusCodes.NOT_FOUND).json({ error: 'Task not found' });
        res.status(StatusCodes.OK).json({ message: 'Task deleted' });
    } catch (err) {
        next(err);
    }
};
