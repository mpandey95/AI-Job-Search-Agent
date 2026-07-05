"""Interview preparation and mock interview endpoints"""
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List, Dict, Optional
from agents.gemini_agent import get_gemini_agent

router = APIRouter()


class QuestionsRequest(BaseModel):
    job_description: str
    role: str
    difficulty: Optional[str] = "all"


class MockStartRequest(BaseModel):
    role: str
    round_type: str
    persona: str


class MockFeedbackRequest(BaseModel):
    role: str
    round_type: str
    persona: str
    chat_history: List[Dict[str, str]]
    answer: str


@router.post("/questions")
async def generate_interview_questions(request: QuestionsRequest):
    """Generate interview preparation questions and storytelling outlines"""
    try:
        agent = get_gemini_agent()
        questions = await agent.generate_interview_questions(
            job_description=request.job_description,
            role=request.role,
            difficulty=request.difficulty
        )
        return {
            "questions": questions
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/mock")
async def start_mock_interview(request: MockStartRequest):
    """Start mock interview round"""
    try:
        agent = get_gemini_agent()
        result = await agent.conduct_mock_interview(
            role=request.role,
            round_type=request.round_type,
            persona=request.persona,
            chat_history=[]
        )
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/mock/feedback")
async def get_interview_feedback(request: MockFeedbackRequest):
    """Get feedback on mock interview answer and receive the next question"""
    try:
        agent = get_gemini_agent()
        result = await agent.conduct_mock_interview(
            role=request.role,
            round_type=request.round_type,
            persona=request.persona,
            chat_history=request.chat_history,
            user_answer=request.answer
        )
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
