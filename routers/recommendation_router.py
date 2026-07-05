"""Recommendation, planning, and decision-making endpoints"""
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List, Dict, Any
from agents.gemini_agent import get_gemini_agent

router = APIRouter()


class GapAnalysisRequest(BaseModel):
    candidate_profile: dict
    target_role: str


class WeeklyPlanRequest(BaseModel):
    candidate_profile: dict
    goals: dict


class CompareOffersRequest(BaseModel):
    offers: List[Dict[str, Any]]


@router.post("/gap-analysis")
async def analyze_gaps(request: GapAnalysisRequest):
    """Analyze skill gaps for target role"""
    try:
        agent = get_gemini_agent()
        analysis = await agent.gap_analysis(request.candidate_profile, request.target_role)
        
        return {
            "target_role": request.target_role,
            "analysis": analysis
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/weekly-plan")
async def create_weekly_plan(request: WeeklyPlanRequest):
    """Generate personalized weekly career plan"""
    try:
        agent = get_gemini_agent()
        plan = await agent.create_weekly_plan(request.candidate_profile, request.goals)
        
        return {
            "plan": plan
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/compare-offers")
async def compare_offers(request: CompareOffersRequest):
    """Compare multiple job offers using a multi-factor framework"""
    try:
        agent = get_gemini_agent()
        comparison = await agent.compare_offers(request.offers)
        return comparison
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
