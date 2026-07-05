"""Resume analysis and tailoring endpoints"""
import io
import logging
from fastapi import APIRouter, UploadFile, File, HTTPException
from pydantic import BaseModel
from pypdf import PdfReader
from agents.gemini_agent import get_gemini_agent

logger = logging.getLogger(__name__)
router = APIRouter()


class TailorRequest(BaseModel):
    resume_text: str
    job_description: str


@router.post("/analyze")
async def analyze_resume(file: UploadFile = File(...)):
    """Analyze uploaded resume (supports PDF and TXT)"""
    try:
        content = await file.read()
        filename = file.filename or ""
        
        if filename.lower().endswith(".pdf"):
            try:
                pdf_file = io.BytesIO(content)
                reader = PdfReader(pdf_file)
                resume_text = ""
                for page in reader.pages:
                    text = page.extract_text()
                    if text:
                        resume_text += text + "\n"
                
                # If PDF text extraction yielded nothing, try basic decode
                if not resume_text.strip():
                    resume_text = content.decode('utf-8', errors='ignore')
            except Exception as pdf_err:
                logger.warning(f"Failed to parse PDF with pypdf: {pdf_err}. Falling back to text decode.")
                resume_text = content.decode('utf-8', errors='ignore')
        else:
            resume_text = content.decode('utf-8', errors='ignore')
            
        if not resume_text.strip():
            raise HTTPException(status_code=400, detail="The uploaded file appears to be empty or unreadable.")
            
        agent = get_gemini_agent()
        analysis = await agent.analyze_resume(resume_text)
        
        return {
            "filename": filename,
            "resume_text": resume_text,
            "analysis": analysis
        }
    except Exception as e:
        logger.error(f"Error in analyze_resume: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/tailor")
async def tailor_resume(request: TailorRequest):
    """Generate tailored resume for specific job"""
    try:
        agent = get_gemini_agent()
        tailored = await agent.generate_tailored_resume(request.resume_text, request.job_description)
        return {
            "tailored_resume": tailored
        }
    except Exception as e:
        logger.error(f"Error in tailor_resume: {e}")
        raise HTTPException(status_code=500, detail=str(e))
