import {Router} from 'express';
import collabratorsModel from '../models/collabratorsModel.js';
import Project from '../models/projectSchema.js';
import { passRequiredDatatoContextGenerator } from '../github/getDataforContext.js';
import llm from '../ai/model.js'
import { requireAuth } from '../middleware/requireAuth.js';
import {PDFDocument} from 'pdfkit';
import fs from 'fs';
const router = Router();
router.use(requireAuth);
function createProjectPrompt(context, question) {
    return `
    You are an AI project management assistant.
    You are provided with information about a GitHub repository.
    PROJECT INFORMATION:
    ${JSON.stringify(context)}
    USER QUESTION:
    ${question}
    Fill every field in the required output schema using only the repository information.
    The answer field should directly and concisely answer the user's question. If the information
    is insufficient, say so in answer. For other fields, use "unknown" when the repository data
    does not provide the information. Do not infer facts that are not present in the data.
    `;
}

router.post('/sync-collabrators',async (req,res)=>{
    const {projectId} = req.params;
    if(!projectId){
        return res.status(400).json({error: 'Project ID is required'});
    }
    try{
        // Fetch the project from the database
        const project = await Project.findById(projectId)
        if(!project){
            return res.status(404).json({error: 'Project not found'});
        }
        const collabrators = project.githubRepoData.collabrators_url;
        // Do something with the collabrators, e.g., fetch their data and update the database
        const collabratorsData = await collabratorsModel.find({projectId: projectId});
        if(!collabratorsData){
            return res.status(404).json({error: 'No collabrators found for this project'});
        }
        collabratorsModel.create({projectId: projectId, ownerId: req.userId, collabrators: collabratorsData});
        return res.status(200).json({message: 'Collabrators synced successfully'});
    }catch(error){
        console.error('Error syncing collabrators:', error);
        return res.status(500).json({error: 'Internal server error'});
    }
})

router.post('/generate-context',async(req,res)=>{
    const { projectId, question } = req.body;
    if(!projectId){
        return res.status(400).json({error: 'Project ID is required'});
    }
    try{
        const project = await Project.findOne({ _id: projectId, owner: req.userId });
        if (!project) return res.status(404).json({ error: 'Project not found' });
        const [owner, repo] = project.githubRepoName.split('/');
        if (!owner || !repo) return res.status(400).json({ error: 'Project repository name is invalid' });
        const data = await passRequiredDatatoContextGenerator(project._id, req.userId, owner, repo);
        const prompt = createProjectPrompt(data, question || 'Tell me the current status of the project');
        const context = await llm.invoke(prompt);
        console.log('Generated context:', context);
        // Generate a PDF with the context
        const doc = new PDFDocument();
        doc.pipe(fs.createWriteStream('context.pdf'));
        doc.text(Object.entries(context)
            .map(([key, value]) => `${key}: ${value}`)
            .join('\n\n'));
        doc.end();
        return res.status(200).json({ context });
    }catch(error){
        console.error('Error generating context:', error);
        return res.status(500).json({error: 'Internal server error'});
    }

})

export default router;
