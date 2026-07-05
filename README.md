# AI Career Agent 🚀
## Overview

Autonomous Job Search & Career Advisor powered by Google Gemini AI.

## Features

✨ **Resume Intelligence**
- ATS analysis and scoring
- Resume rewriting with STAR format
- Skill gap identification
- Tailored resume generation

🎯 **Job Scoring Engine**
- Multi-factor job matching (skills, experience, salary, location, growth)
- Automatic job tier classification (A/B/C/D)
- Match score 0-100

💼 **Job Discovery**
- Support for multiple job platforms (LinkedIn, Indeed, Naukri, etc.)
- Cloud/DevOps/Platform Engineering role specialization
- Automated job tracking and alerts

🏢 **Company Research**
- Comprehensive company analysis
- Technology stack research
- Culture and work environment assessment
- Glassdoor/AmbitionBox sentiment analysis

📋 **Application Preparation**
- Customized resume generation
- Cover letter writing
- LinkedIn connection templates
- Recruiter outreach messages

🎤 **Interview Preparation**
- Question generation (easy/medium/hard)
- Mock interview rounds
- Technical feedback and scoring
- STAR story coaching

📊 **Career Planning**
- Skill gap analysis
- Learning roadmap (3/6/12 months)
- Weekly goal tracking
- Personalized career progression plan

## Prerequisites

- Python 3.11+
- Git (for cloning the repository)
- Docker & Docker Compose (Docker Desktop or engine)
- Google Gemini API Key (get it from [Google AI Studio](https://aistudio.google.com/app/apikey))

## Quick Start

### 1. Clone and Setup

```bash
git clone https://github.com/mpandey95/AI-Job-Search-Agent.git
cd AI-Job-Search-Agent
cp .env.example .env
```

### 2. Configure Environment

Edit `.env` and add your Google API key:

```bash
GOOGLE_API_KEY=your_actual_key_here
```

### 3. Deploy with Docker

```bash
# Build and start all services
docker-compose up -d

# View logs
docker-compose logs -f api

# Check health
curl http://localhost:8000/health
```
## Management Commands

The helper script `manage.py` provides convenient shortcuts:

- `python manage.py start` – Build Docker images and start all services.
- `python manage.py stop` – Stop services (prompts to delete volumes).
- `python manage.py status` – Show container status.
- `python manage.py logs` – Tail API logs.
- `python manage.py run-local` – Run FastAPI directly on host (no Docker).

## Deploy Script

`deploy.py` is a Python wrapper that simply runs:

```bash
python manage.py start
```

### 4. Access the API

- **API**: http://localhost:8000
- **API Docs**: http://localhost:8000/docs
- **Health Check**: http://localhost:8000/health

## API Endpoints

### Resume Analysis
```bash
POST /api/resume/analyze
Upload and analyze resume

POST /api/resume/tailor
Generate tailored resume for job
```

### Job Matching
```bash
POST /api/jobs/score
Score job match for candidate

GET /api/jobs/tiers
Get job tier classifications
```

### Interview Preparation
```bash
POST /api/interview/questions
Generate interview questions

POST /api/interview/mock
Start mock interview

POST /api/interview/mock/feedback
Get feedback on answer
```

### Company Research
```bash
POST /api/company/research
Research company insights
```

### Recommendations
```bash
POST /api/recommendations/gap-analysis
Analyze skill gaps for target role

POST /api/recommendations/weekly-plan
Generate personalized weekly plan
```

## Example Usage

### Analyze Resume

```bash
curl -X POST "http://localhost:8000/api/resume/analyze" \
  -F "file=@resume.pdf"
```

### Score Job Match

```bash
curl -X POST "http://localhost:8000/api/jobs/score" \
  -H "Content-Type: application/json" \
  -d '{
    "candidate_profile": {
      "experience_years": 7,
      "technical_skills": ["Kubernetes", "AWS", "Terraform", "Go"],
      "certifications": ["CKA", "AWS Solutions Architect"]
    },
    "job_description": "Looking for experienced Platform Engineer..."
  }'
```

### Start Mock Interview

```bash
curl -X POST "http://localhost:8000/api/interview/mock" \
  -H "Content-Type: application/json" \
  -d '{
    "role": "Platform Engineer",
    "round_type": "Technical"
  }'
```

## Project Structure

```
job_serach_agent/
├── main.py                 # FastAPI application
├── config.py               # Configuration management
├── requirements.txt        # Python dependencies
├── Dockerfile             # Container definition
├── docker-compose.yml     # Multi-container setup
├── agents/
│   ├── gemini_agent.py    # Core AI engine
│   └── __init__.py
├── routers/
│   ├── resume_router.py
│   ├── job_search_router.py
│   ├── interview_router.py
│   ├── company_research_router.py
│   ├── recommendation_router.py
│   ├── health_router.py
│   └── __init__.py
├── uploads/               # Resume uploads
├── outputs/               # Generated documents
└── .env                   # Environment variables
```

## Docker Services

The `docker-compose.yml` includes:

- **API Service** (FastAPI): Main application on port 8000
- **PostgreSQL**: Data persistence on port 5432
- **MongoDB**: Document store on port 27017
- **Redis**: Caching layer on port 6379

## Development

### Install Dependencies Locally

```bash
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
```

### Run Development Server

```bash
export GOOGLE_API_KEY=your_key_here
python main.py
```

### Run with Docker Development Mode

```bash
docker-compose up --build
```

## Environment Variables

See `.env.example` for all available configuration options.

Key variables:
- `GOOGLE_API_KEY`: Your Gemini API key
- `GEMINI_MODEL`: Model to use (default: gemini-2.0-flash)
- `DATABASE_URL`: PostgreSQL connection string
- `MONGODB_URL`: MongoDB connection string
- `REDIS_URL`: Redis connection string

## Docker Commands

```bash
# Start services
docker-compose up -d

# Stop services
docker-compose down

# View logs
docker-compose logs -f api

# Rebuild containers
docker-compose up -d --build

# Remove all data
docker-compose down -v

# Run a command in a container
docker-compose exec api bash
```
## Running Locally without Docker

To run the FastAPI server directly on your host without Docker:

```bash
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
export GOOGLE_API_KEY=your_key_here
python main.py
```

## Troubleshooting

### Gemini API Error: model not found

Ensure you're using `gemini-2.0-flash` or `gemini-1.5-pro`. Update in `.env`:
```
GEMINI_MODEL=gemini-2.0-flash
```

### Port Already in Use

Change ports in `docker-compose.yml`:
```yaml
ports:
  - "8001:8000"  # API on 8001
```

### Database Connection Error

Ensure database services are healthy:
```bash
docker-compose ps
```

### GPU Memory Issues

Add to docker-compose.yml:
```yaml
deploy:
  resources:
    limits:
      memory: 2G
```

## Performance Tips

1. **Use Redis Cache**: Enable caching for job matching and company research
2. **Batch Operations**: Process multiple jobs in one request
3. **Async Processing**: Long-running operations use async/await
4. **Database Indexing**: Add indexes for frequently searched fields

## Security

- Change `SECRET_KEY` in production
- Use environment variables for sensitive data
- Enable authentication for API endpoints
- Use HTTPS in production
- Rotate API keys regularly

## License

MIT License

## Support

For issues or questions, create an issue in the repository.

## Author

**Manish Pandey — Senior DevOps/Platform Engineer**

🛠️ **Technology Stack**  
☁️ **Cloud & Platforms**: GCP, AWS  

⚙️ **Platform & DevOps**: Kubernetes, Docker, Terraform, Helm, Ansible, CI/CD  

🔐 **Security & Ops**: IAM, Networking, Monitoring, Secrets Management  

🧑💻 **Programming**: Python, Bash, YAML  

💾 **Database**: SQL, MongoDB  

**Connect With Me**  
- GitHub: [@mpandey95](https://github.com/mpandey95)  
- LinkedIn: [manish-pandey95](https://www.linkedin.com/in/manish-pandey95)  
- Email: mnshkmrpnd@gmail.com  

**License**  
See LICENSE | Support: GitHub • LinkedIn
---

**Built with ❤️ for your career success**
