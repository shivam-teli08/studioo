import { getProjectReadmeInfo, getFileTreeInfo, getLanguagesInfo, getRecentCommitsInfo, getOpenIssuesInfo } from './getProjectInfoforCotext.js';
export async function passRequiredDatatoContextGenerator(projectId,userId,owner,repo){
    // here we are just calling the above functions to get the required data and then we will pass it to the context generator function
    const readmeData = await getProjectReadmeInfo(projectId,userId,owner,repo);
    const fileTreeData = await getFileTreeInfo(projectId,userId,owner,repo);
    const languagesData = await getLanguagesInfo(projectId,userId,owner,repo);
    const recentCommitsData = await getRecentCommitsInfo(projectId,userId,owner,repo);
    const openIssuesData = await getOpenIssuesInfo(projectId,userId,owner,repo);
    return {
        readmeData,
        fileTreeData,
        languagesData,
        recentCommitsData,
        openIssuesData
    }
}
