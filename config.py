"""
Configuration management for AI Career Agent
"""
from pydantic_settings import BaseSettings
from typing import Optional


class Settings(BaseSettings):
    """Application settings"""
    
    # API Configuration
    api_host: str = "0.0.0.0"
    api_port: int = 8000
    environment: str = "development"
    
    # Google Gemini API
    google_api_key: str
    gemini_model: str = "gemini-2.0-flash"
    
    # Database
    database_url: Optional[str] = "postgresql://user:password@localhost:5432/career_agent"
    mongodb_url: Optional[str] = "mongodb://localhost:27017"
    redis_url: Optional[str] = "redis://localhost:6379/0"
    
    # Job Platforms
    linkedin_api_key: Optional[str] = None
    indeed_api_key: Optional[str] = None
    github_token: Optional[str] = None
    
    # Logging
    log_level: str = "INFO"
    
    # Security
    secret_key: str = "your-secret-key-change-in-production"
    algorithm: str = "HS256"
    
    # Application Settings
    resume_upload_dir: str = "./uploads/resumes"
    generated_docs_dir: str = "./outputs/generated"
    max_file_size: int = 10485760
    
    # Feature Flags
    enable_mock_interview: bool = True
    enable_company_research: bool = True
    enable_job_search: bool = True
    enable_resume_analysis: bool = True
    
    class Config:
        env_file = ".env"
        case_sensitive = False


settings = Settings()
