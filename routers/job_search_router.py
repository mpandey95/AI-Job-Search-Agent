"""Job search, matching, and compensation endpoints"""
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List
from agents.gemini_agent import get_gemini_agent

router = APIRouter()


class ScoreJobRequest(BaseModel):
    candidate_profile: dict
    job_description: str


class PrepareAssetsRequest(BaseModel):
    candidate_profile: dict
    job_description: str


class CompensationRequest(BaseModel):
    role: str
    company_name: str
    experience_years: float
    skills: List[str]


@router.post("/score")
async def score_job(request: ScoreJobRequest):
    """Score job match for candidate"""
    try:
        agent = get_gemini_agent()
        score = await agent.score_job_match(request.candidate_profile, request.job_description)
        return {
            "match_score": score
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/prepare-assets")
async def prepare_assets(request: PrepareAssetsRequest):
    """Generate tailored job application assets"""
    try:
        agent = get_gemini_agent()
        assets = await agent.generate_job_assets(request.candidate_profile, request.job_description)
        return assets
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/compensation")
async def get_compensation(request: CompensationRequest):
    """Get compensation intelligence for a specific role and company"""
    try:
        agent = get_gemini_agent()
        comp = await agent.get_compensation_intelligence(
            role=request.role,
            company_name=request.company_name,
            experience_years=request.experience_years,
            skills=request.skills
        )
        return comp
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/tiers")
async def get_job_tiers():
    """Get job tier classifications"""
    return {
        "tiers": {
            "A": {"range": "90-100", "description": "Apply Immediately"},
            "B": {"range": "75-89", "description": "Good Chance"},
            "C": {"range": "60-74", "description": "Stretch - Customize Resume"},
            "D": {"range": "<60", "description": "Skip"}
        }
    }
