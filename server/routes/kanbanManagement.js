import {Router} from 'express';
import Todo from '../models/kanabanSchema.js';

const router = Router();

router.post('/:projectId/kanban',async(req,res)=>{
    const { projectId } = req.params;
    const { title, description } = req.body;

    try {
        const todo = new Todo({
            title,
            description,
            projectId
        });
        await todo.save();
        res.status(201).json(todo);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
})
router.get('/:projectId/kanban',async(req,res)=>{
    const { projectId } = req.params;

    try {
        const todos = await Todo.find({ projectId });
        res.status(200).json(todos);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

router.patch('/:projectId/kanban/:taskId', async (req, res) => {
    const { projectId, taskId } = req.params;
    const { status } = req.body;
    const allowedStatuses = ['todo', 'in-progress', 'done'];

    if (!allowedStatuses.includes(status)) {
        return res.status(400).json({ message: 'Status must be todo, in-progress, or done.' });
    }

    try {
        const task = await Todo.findOneAndUpdate(
            { _id: taskId, projectId },
            { $set: { status } },
            { new: true, runValidators: true }
        );
        if (!task) return res.status(404).json({ message: 'Task not found.' });
        return res.status(200).json(task);
    } catch (error) {
        return res.status(400).json({ message: error.message });
    }
});

export default router;
