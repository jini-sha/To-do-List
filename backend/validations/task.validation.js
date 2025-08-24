const { z } = require('zod');

const taskSchema = z.object({
    title: z.string().min(1, "Title is required"),
    description: z.string().optional(),
    deadline: z.string().datetime({ message: "Invalid deadline datetime" }),
    priority: z.enum(['low', 'medium', 'high']).optional(),
    completed: z.boolean().optional()
});

module.exports = taskSchema;
