const express = require('express');
const taskController = require('../controllers/task.controller');
const validate = require('../middlewares/validate');
const taskSchema = require('../validations/task.validation');

const router = express.Router();

router.get('/', taskController.getAllTasks);
router.post('/', validate(taskSchema), taskController.createTask);
router.put('/:id', validate(taskSchema), taskController.updateTask);
router.delete('/:id', taskController.deleteTask);

module.exports = router;
