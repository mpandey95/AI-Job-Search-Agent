"""
Gemini AI Agent - Core AI engine for career guidance
"""
import json
import logging
import re
from typing import Optional, List, Dict, Any
import google.generativeai as genai
from config import settings

logger = logging.getLogger(__name__)


def parse_json_response(text: str) -> dict:
    """Robustly parse JSON response from Gemini, removing code block wrappers if present"""
    text = text.strip()
    
    # Strip markdown code block wrappers if present
    if text.startswith("```"):
        # Find first newline
        newline_idx = text.find("\n")
        if newline_idx != -1:
            # Check if it specifies json or not
            tag = text[:newline_idx].strip()
            if "json" in tag.lower() or tag == "```":
                text = text[newline_idx:].strip()
        if text.endswith("```"):
            text = text[:-3].strip()
            
    # Try direct parse
    try:
        return json.loads(text)
    except json.JSONDecodeError:
        # Try finding the outer-most JSON structure
        start_idx = text.find("{")
        end_idx = text.rfind("}")
        if start_idx != -1 and end_idx != -1:
            json_str = text[start_idx:end_idx+1]
            try:
                return json.loads(json_str)
            except json.JSONDecodeError as je:
                logger.warning(f"Failed to parse substring JSON. Error: {je}")
        
        # Try finding array structure
        start_idx = text.find("[")
        end_idx = text.rfind("]")
        if start_idx != -1 and end_idx != -1:
            json_str = text[start_idx:end_idx+1]
            try:
                return json.loads(json_str)
            except json.JSONDecodeError as je:
                logger.warning(f"Failed to parse substring JSON array. Error: {je}")
                
        logger.error(f"Failed to parse JSON. Raw Text: {text}")
        raise ValueError("Could not parse a valid JSON response from Gemini.")


class GeminiCareerAgent:
    """AI Career Agent powered by Google Gemini"""
    
    def __init__(self):
        """Initialize Gemini API"""
        genai.configure(api_key=settings.google_api_key)
        self.model = genai.GenerativeModel(settings.gemini_model)
        
    async def analyze_resume(self, resume_text: str) -> dict:
        """Analyze resume and extract detailed candidate profile matching specifications"""
        prompt = f"""
        Analyze this resume and extract the complete candidate profile.
        Identify skills, projects, achievements, and analyze the market positioning.
        
        Resume Content:
        {resume_text}
        
        Return strictly as a JSON object with these exact keys:
        - experience_years (number, total years of experience, e.g. 7.5)
        - technical_skills (list of strings)
        - certifications (list of strings)
        - projects (list of objects with keys: title, description, technologies (list))
        - achievements (list of strings, focusing on quantified results)
        - industry_expertise (list of strings)
        - preferred_locations (list of strings)
        - salary_expectations (string, e.g. "₹30-50 LPA")
        - career_goals (list of strings)
        - strengths (list of strings)
        - weaknesses (list of strings)
        - skill_gaps (list of strings)
        - ats_score (number, between 0 and 100)
        - missing_keywords (list of strings)
        - market_positioning (string, explanation of current positioning in tech market)
        - improvement_suggestions (list of strings on resume format and keywords)
        """
        
        try:
            response = self.model.generate_content(prompt)
            result = parse_json_response(response.text)
            return result
        except Exception as e:
            logger.error(f"Error analyzing resume: {e}")
            raise
    
    async def score_job_match(self, candidate_profile: dict, job_description: str) -> dict:
        """Calculate detailed job match scorecard and tier classification"""
        prompt = f"""
        Given this candidate profile and job description, calculate a detailed match score and assign a tier.
        
        Candidate Profile:
        {json.dumps(candidate_profile, indent=2)}
        
        Job Description:
        {job_description}
        
        Return strictly as a JSON object with:
        - skills_match (number, 0-100)
        - experience_match (number, 0-100)
        - salary_match (number, 0-100)
        - location_match (number, 0-100)
        - career_growth (number, 0-100)
        - overall_score (number, 0-100)
        - tier (string, "A", "B", "C", or "D". A: 90-100, B: 75-89, C: 60-74, D: <60)
        - reasoning (string, detailed justification for this classification and scoring)
        - missing_skills (list of strings)
        - recommendations (list of strings on what to customize in application)
        """
        
        try:
            response = self.model.generate_content(prompt)
            result = parse_json_response(response.text)
            return result
        except Exception as e:
            logger.error(f"Error scoring job: {e}")
            raise
    
    async def generate_tailored_resume(self, base_resume: str, job_description: str) -> str:
        """Generate resume content tailored to specific job"""
        prompt = f"""
        Rewrite this resume to better match the job description.
        - Rewrite bullet points using the STAR format (Situation, Task, Action, Result).
        - Quantify achievements where possible.
        - Emphasize and integrate missing technologies required by the job.
        
        Original Resume:
        {base_resume}
        
        Target Job Description:
        {job_description}
        
        Return only the rewritten resume content in Markdown format. Keep the candidate's name and contact details at the top.
        """
        
        try:
            response = self.model.generate_content(prompt)
            return response.text.strip()
        except Exception as e:
            logger.error(f"Error generating tailored resume: {e}")
            raise
            
    async def generate_job_assets(self, candidate_profile: dict, job_description: str) -> dict:
        """Generate application assets including cover letter, recruiter message, LinkedIn connection, follow-up, and checklist"""
        prompt = f"""
        Generate personalized career application assets for this candidate applying to this job description.
        
        Candidate Profile:
        {json.dumps(candidate_profile, indent=2)}
        
        Job Description:
        {job_description}
        
        Return strictly as a JSON object with these exact keys:
        - cover_letter (string, complete personalized cover letter, ready to send)
        - recruiter_message (string, direct email/outreach message to recruiters, around 150 words)
        - linkedin_connection_request (string, short LinkedIn invite note, STRICTLY under 300 characters including spaces)
        - follow_up_message (string, polite follow-up message to send 5 days after applying)
        - application_checklist (list of strings, step-by-step prep actions for this specific role)
        - elevator_pitch (string, a 30-second summary for introductions)
        """
        try:
            response = self.model.generate_content(prompt)
            result = parse_json_response(response.text)
            return result
        except Exception as e:
            logger.error(f"Error generating job assets: {e}")
            raise
    
    async def generate_cover_letter(self, candidate_profile: dict, company_info: dict, job_desc: str) -> str:
        """Generate customized cover letter (legacy compat)"""
        prompt = f"""
        Generate a professional cover letter for this candidate applying to this company.
        
        Candidate:
        {json.dumps(candidate_profile, indent=2)}
        
        Company:
        {json.dumps(company_info, indent=2)}
        
        Job Description:
        {job_desc}
        
        Make it compelling, specific, and highlight relevant achievements. Return only the letter.
        """
        
        try:
            response = self.model.generate_content(prompt)
            return response.text
        except Exception as e:
            logger.error(f"Error generating cover letter: {e}")
            raise
    
    async def research_company(self, company_name: str) -> dict:
        """Research company and provide insights including culture, tech stack, pros, cons, and red flags"""
        prompt = f"""
        Conduct deep, comprehensive research on this company. Seek information on employee experiences, tech stacks, and company structure.
        
        Company Name: {company_name}
        
        Return strictly as a JSON object with this exact schema:
        - overview (object with keys: industry, funding, estimated_revenue, employee_count, founders, growth_stage)
        - business (object with keys: products, services, customers, competitors)
        - technology_stack (object with keys: cloud_platforms (list), kubernetes (string), ci_cd (list), terraform (string), programming_languages (list), monitoring_stack (list))
        - engineering_culture (object with keys: devops_maturity, engineering_blogs, github_repositories, open_source_contributions, tech_talks)
        - work_culture (object with keys: glassdoor_sentiment, AmbitionBox_sentiment, reddit_sentiment, blind_discussions, linkedin_posts)
        - pros (list of strings, workplace pros)
        - cons (list of strings, workplace cons)
        - red_flags (list of strings, warning signs to watch out for)
        """
        
        try:
            response = self.model.generate_content(prompt)
            result = parse_json_response(response.text)
            return result
        except Exception as e:
            logger.error(f"Error researching company: {e}")
            raise
            
    async def get_compensation_intelligence(self, role: str, company_name: str, experience_years: float, skills: list) -> dict:
        """Get compensation guidelines, ranges, market salaries, and negotiation ranges"""
        prompt = f"""
        You are an expert Salary Negotiation Coach and Tech Recruiter. Compute salary intelligence for this candidate role.
        Focus on Cloud/DevOps/Platform/SRE/AI Infra roles (specifically matching higher bands, e.g. ₹30-50 LPA in India, or equivalent).
        
        Role: {role}
        Company: {company_name}
        Experience: {experience_years} years
        Skills: {", ".join(skills)}
        
        Return strictly as a JSON object with these exact keys:
        - market_salary_range (string, e.g. "₹32L - ₹48L per annum")
        - min_acceptable_salary (string, recommended absolute floor, e.g. "₹30L")
        - target_salary (string, target expectation, e.g. "₹40L")
        - ideal_salary (string, ideal stretch goal, e.g. "₹50L")
        - signing_bonus_potential (string, signing bonus potential, e.g. "₹2L - ₹5L")
        - negotiation_range_min (string, starting salary query range, e.g. "₹35L")
        - negotiation_range_max (string, higher salary query range, e.g. "₹46L")
        - negotiation_strategy (string, detailed tactical advice on how to ask and negotiate this offer)
        """
        try:
            response = self.model.generate_content(prompt)
            result = parse_json_response(response.text)
            return result
        except Exception as e:
            logger.error(f"Error generating compensation: {e}")
            raise
    
    async def generate_interview_questions(self, job_description: str, role: str, difficulty: str = "all") -> dict:
        """Generate interview preparation questions including easy, medium, hard, and STAR story outlines"""
        prompt = f"""
        Generate tailored interview preparation materials for a {role} position.
        
        Job Description:
        {job_description}
        
        Generate a comprehensive list of personalized questions.
        Return strictly as a JSON object with these exact keys:
        - easy (list of 20 questions)
        - medium (list of 30 questions)
        - hard (list of 50 questions)
        - round_wise_prep_plan (object with keys: hr_round, hiring_manager_round, technical_round, system_design_round, leadership_round, each being a short plan summary)
        - star_storytelling_outlines (object mapping story types to suggested STAR response outlines. Include: tell_me_about_yourself, biggest_achievement, failure_story, leadership_story, incident_management_story, cost_optimization_story, kubernetes_migration_story, cloud_migration_story, security_incident_story)
        """
        
        try:
            response = self.model.generate_content(prompt)
            result = parse_json_response(response.text)
            return result
        except Exception as e:
            logger.error(f"Error generating interview questions: {e}")
            raise
    
    async def conduct_mock_interview(self, role: str, round_type: str, persona: str, chat_history: List[Dict[str, str]], user_answer: Optional[str] = None) -> dict:
        """Conduct mock interview round.
        
        If user_answer is None, generate the opening/first question.
        If user_answer is provided, grade it and generate the next question or wrap up.
        """
        history_formatted = ""
        for msg in chat_history:
            role_label = "Interviewer" if msg.get("role") == "interviewer" else "Candidate"
            history_formatted += f"{role_label}: {msg.get('content')}\n"
            
        if not user_answer:
            prompt = f"""
            You are a {round_type} interviewer named Alex, acting as a {persona} for a {role} position.
            Start the interview. Greet the candidate briefly, establish the setting, and ask the first question.
            Keep your response conversational, concise, and professional (under 100 words).
            
            Return strictly as a JSON object with:
            - next_question (string, the greeting and first question)
            - is_finished (boolean, set to false)
            """
        else:
            prompt = f"""
            You are a {round_type} interviewer named Alex, acting as a {persona} for a {role} position.
            Here is the chat history so far:
            {history_formatted}
            
            The candidate just answered: "{user_answer}"
            
            Evaluate this answer. If there have been at least 3 questions in the history, you may choose to wrap up the interview.
            Otherwise, generate the next question.
            
            Return strictly as a JSON object with:
            - technical_feedback (string, critique of technical correctness of their answer)
            - communication_feedback (string, assessment of clarity, tone, and confidence)
            - confidence_score (number, 1-10 rating of candidate confidence)
            - improvement_suggestions (string, concrete ways to improve this specific response)
            - next_question (string, the next question, or a wrap-up comment if is_finished is true)
            - is_finished (boolean, true if wrapping up, false otherwise)
            - overall_evaluation (string, only provide this if is_finished is true. Summary of performance, strengths, weaknesses, and a recommended pass/fail status)
            """
            
        try:
            response = self.model.generate_content(prompt)
            result = parse_json_response(response.text)
            return result
        except Exception as e:
            logger.error(f"Error in mock interview: {e}")
            raise
            
    async def compare_offers(self, offers: list) -> dict:
        """Evaluate and compare multiple job offers using a multi-factor decision framework"""
        prompt = f"""
        You are a Career Decision Coach. Evaluate and compare these job offers.
        
        Offers:
        {json.dumps(offers, indent=2)}
        
        Compare them across:
        - Compensation (base, equity, bonus)
        - Work-life balance
        - Technology Stack
        - Growth & Leadership opportunities
        - Brand Value
        - Learning Curve
        
        Return strictly as a JSON object with these exact keys:
        - rankings (list of objects with keys: company, role, rank (number))
        - scorecard (object mapping each company name to an object with keys: compensation, work_life_balance, technology, growth, brand, learning, overall - each score 1-10)
        - detailed_analysis (string, comparison detailing the pros and cons of each offer)
        - final_recommendation (string, the clear winner, rationale, and negotiation advice)
        """
        try:
            response = self.model.generate_content(prompt)
            result = parse_json_response(response.text)
            return result
        except Exception as e:
            logger.error(f"Error comparing offers: {e}")
            raise
    
    async def gap_analysis(self, candidate_profile: dict, target_role: str) -> dict:
        """Identify skill gaps for target role compared to top 1% DevOps/Platform Engineers"""
        prompt = f"""
        Compare this candidate against a top 1% {target_role} (Staff / Cloud Architect level).
        
        Candidate Profile:
        {json.dumps(candidate_profile, indent=2)}
        
        Return strictly as a JSON object with these exact keys:
        - current_level (string, e.g. "Senior DevOps Engineer")
        - target_level (string, target role)
        - skill_gaps (list of strings, technologies or soft skills missing)
        - missing_certifications (list of strings)
        - missing_projects (list of strings, projects that would bolster the resume)
        - learning_roadmap (object with keys: three_month (list), six_month (list), twelve_month (list))
        - estimated_time_to_ready (string, e.g., "6-9 months")
        - priority_skills_to_learn (list of strings)
        """
        
        try:
            response = self.model.generate_content(prompt)
            result = parse_json_response(response.text)
            return result
        except Exception as e:
            logger.error(f"Error in gap analysis: {e}")
            raise
    
    async def create_weekly_plan(self, candidate_profile: dict, goals: dict) -> dict:
        """Create personalized weekly career plan"""
        prompt = f"""
        Create a detailed weekly career plan for this candidate.
        
        Profile:
        {json.dumps(candidate_profile, indent=2)}
        
        Goals:
        {json.dumps(goals, indent=2)}
        
        Return strictly as a JSON object with these exact keys:
        - daily_tasks (list of objects with keys: day (string, e.g. "Monday"), tasks (list of strings))
        - weekly_goals (list of strings)
        - key_metrics_to_track (list of strings)
        - success_indicators (list of strings)
        """
        
        try:
            response = self.model.generate_content(prompt)
            result = parse_json_response(response.text)
            return result
        except Exception as e:
            logger.error(f"Error creating weekly plan: {e}")
            raise


# Singleton instance
_agent_instance = None


def get_gemini_agent() -> GeminiCareerAgent:
    """Get or create Gemini agent instance"""
    global _agent_instance
    if _agent_instance is None:
        _agent_instance = GeminiCareerAgent()
    return _agent_instance
