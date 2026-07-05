"""Company research endpoints"""
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from agents.gemini_agent import get_gemini_agent

router = APIRouter()


class CompanyResearchRequest(BaseModel):
    company_name: str


@router.post("/research")
async def research_company(request: CompanyResearchRequest):
    """Research company and get comprehensive insights"""
    try:
        agent = get_gemini_agent()
        research = await agent.research_company(request.company_name)
        
        return {
            "company": request.company_name,
            "research": research
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
