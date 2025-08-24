const express = require("express");
const taskRoutes = require('./task.routes');
const mainRouter = express.Router();
mainRouter.use('/tasks', taskRoutes);

module.exports = mainRouter;
