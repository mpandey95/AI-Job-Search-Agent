"""
AI Career Agent - Main Application
FastAPI-based autonomous job search and career advisor
"""
import logging
import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from contextlib import asynccontextmanager

from config import settings
from routers import (
    resume_router,
    job_search_router,
    interview_router,
    company_research_router,
    recommendation_router,
    health_router
)

# Configure logging
logging.basicConfig(level=settings.log_level)
logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Startup and shutdown events"""
    logger.info("🚀 Starting AI Career Agent...")
    # Initialize services
    yield
    logger.info("🛑 Shutting down AI Career Agent...")


# Create FastAPI app
app = FastAPI(
    title="AI Career Agent",
    description="Autonomous Job Search & Career Advisor",
    version="1.0.0",
    lifespan=lifespan
)

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(health_router.router, tags=["Health"])
app.include_router(resume_router.router, prefix="/api/resume", tags=["Resume Analysis"])
app.include_router(job_search_router.router, prefix="/api/jobs", tags=["Job Search"])
app.include_router(interview_router.router, prefix="/api/interview", tags=["Interview Prep"])
app.include_router(company_research_router.router, prefix="/api/company", tags=["Company Research"])
app.include_router(recommendation_router.router, prefix="/api/recommendations", tags=["Recommendations"])


# Ensure static directory exists
os.makedirs("static", exist_ok=True)

# Mount static directory
app.mount("/static", StaticFiles(directory="static"), name="static")


@app.get("/")
async def serve_index():
    """Serve SPA index file"""
    index_path = os.path.join("static", "index.html")
    if os.path.exists(index_path):
        return FileResponse(index_path)
    return {
        "message": "Welcome to AI Career Agent API. Web frontend is not yet ready.",
        "status": "operational",
        "version": "1.0.0"
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "main:app",
        host=settings.api_host,
        port=settings.api_port,
        reload=settings.environment == "development"
    )
