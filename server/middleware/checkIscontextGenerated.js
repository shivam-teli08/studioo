export const checkIsContextGenerated = async (req,res,next)=>{
    const {projectId} = req.params;
    if(!projectId){
        return res.status(400).json({error:"Project ID is required"});
    }
    const isContextGenerated = await Project.findOne({_id:projectId,owner:req.userId,isContextGenerated:true});
    if(!isContextGenerated){
        return res.status(400).json({error:"Context is not generated for this project"});
    }
    next();
}