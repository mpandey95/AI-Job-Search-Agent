/**
 * AI Career Agent - Client Application Core
 * Manages UI routing, local state storage, and backend API interactions.
 */

document.addEventListener('DOMContentLoaded', () => {
    // Initial State Manager
    const state = {
        profile: JSON.parse(localStorage.getItem('agent_profile')) || null,
        applications: JSON.parse(localStorage.getItem('agent_applications')) || [],
        offers: JSON.parse(localStorage.getItem('agent_offers')) || [
            { id: 1, company: 'Company X', role: 'Platform Engineer', base: '₹30 LPA', bonus: '₹3L', equity: '₹5L', wlb: 8, growth: 7 },
            { id: 2, company: 'Company Y', role: 'Staff DevOps', base: '₹38 LPA', bonus: '₹4L', equity: 'No Equity', wlb: 6, growth: 9 }
        ],
        weeklyPlan: JSON.parse(localStorage.getItem('agent_weekly_plan')) || null,
        mockSession: {
            active: false,
            role: '',
            round: '',
            persona: '',
            history: [] // { role: 'interviewer'|'candidate', content: '...' }
        }
    };

    // --- DOM Elements Cache ---
    const menuItems = document.querySelectorAll('.menu-item');
    const tabPanels = document.querySelectorAll('.tab-panel');
    const profileNameDisplay = document.getElementById('user-name-display');
    const profileExpDisplay = document.getElementById('user-exp-display');
    const resetBtn = document.getElementById('reset-profile-btn');

    // Resume elements
    const dropzone = document.getElementById('resume-dropzone');
    const fileInput = document.getElementById('resume-file-input');
    const uploadStatus = document.getElementById('upload-status');
    const candidateOverviewCard = document.getElementById('candidate-overview-card');
    const candidateSkillsCard = document.getElementById('candidate-skills-card');
    const candidateAchievementsCard = document.getElementById('candidate-achievements-card');
    const atsScoreBadge = document.getElementById('ats-score-badge');
    const extExperience = document.getElementById('extracted-experience');
    const extSalary = document.getElementById('extracted-salary');
    const extPositioning = document.getElementById('extracted-positioning');
    const extStrengths = document.getElementById('extracted-strengths');
    const extWeaknesses = document.getElementById('extracted-weaknesses');
    const extSkills = document.getElementById('extracted-skills');
    const extCerts = document.getElementById('extracted-certs');
    const extMissingKeywords = document.getElementById('extracted-missing-keywords');
    const extAchievements = document.getElementById('extracted-achievements');

    // Job Scoring elements
    const scoreJobBtn = document.getElementById('score-job-btn');
    const jdCompanyInput = document.getElementById('jd-company');
    const jdRoleInput = document.getElementById('jd-role');
    const jdTextInput = document.getElementById('jd-text');
    const jobScoringPlaceholder = document.getElementById('job-scoring-placeholder');
    const jobScoringResults = document.getElementById('job-scoring-results');
    const jobTierBadge = document.getElementById('job-tier-badge');
    const scoreSkills = document.getElementById('score-skills');
    const scoreExperience = document.getElementById('score-experience');
    const scoreSalary = document.getElementById('score-salary');
    const scoreLocation = document.getElementById('score-location');
    const scoreGrowth = document.getElementById('score-growth');
    const scoreOverall = document.getElementById('score-overall');
    const barSkills = document.getElementById('bar-skills');
    const barExperience = document.getElementById('bar-experience');
    const barSalary = document.getElementById('bar-salary');
    const barLocation = document.getElementById('bar-location');
    const barGrowth = document.getElementById('bar-growth');
    const barOverall = document.getElementById('bar-overall');
    const scoreReasoning = document.getElementById('score-reasoning');
    const scoreMissingSkills = document.getElementById('score-missing-skills');

    // Asset Tabs
    const assetTabBtns = document.querySelectorAll('.asset-tab-btn');
    const assetPanels = document.querySelectorAll('.asset-panel');
    const assetCoverLetter = document.getElementById('asset-text-cover-letter');
    const assetRecruiterMsg = document.getElementById('asset-text-recruiter-message');
    const assetLinkedinNote = document.getElementById('asset-text-linkedin-note');
    const assetFollowUp = document.getElementById('asset-text-follow-up');
    const assetChecklist = document.getElementById('asset-list-checklist');
    const triggerTailoringBtn = document.getElementById('trigger-tailoring-btn');
    const tailoringLoader = document.getElementById('tailoring-loader');
    const tailoredResumeDisplayWrapper = document.getElementById('tailored-resume-display-wrapper');
    const tailoredResumeText = document.getElementById('tailored-resume-text');

    // Company Research
    const compSearchInput = document.getElementById('company-search-input');
    const compSearchBtn = document.getElementById('company-search-btn');
    const compResults = document.getElementById('company-results');
    const compLoading = document.getElementById('company-loading');

    // Mock Arena
    const mockSubTabBtns = document.querySelectorAll('.sub-tab-btn');
    const mockSubPanels = document.querySelectorAll('.sub-panel');
    const mockRoleSelect = document.getElementById('mock-role');
    const mockRoundSelect = document.getElementById('mock-round');
    const mockPersonaSelect = document.getElementById('mock-persona');
    const startMockBtn = document.getElementById('start-mock-btn');
    const stopMockBtn = document.getElementById('stop-mock-btn');
    const mockArenaPlaceholder = document.getElementById('mock-arena-placeholder');
    const mockArenaTerminal = document.getElementById('mock-arena-terminal');
    const mockChatContainer = document.getElementById('mock-chat-container');
    const mockUserAnswer = document.getElementById('mock-user-answer');
    const sendMockAnswerBtn = document.getElementById('send-mock-answer-btn');

    // Questions Bank
    const bankRoleInput = document.getElementById('bank-role');
    const bankJdInput = document.getElementById('bank-jd');
    const generateBankBtn = document.getElementById('generate-bank-btn');
    const bankPlaceholder = document.getElementById('bank-placeholder');
    const bankResults = document.getElementById('bank-results');
    const bankLoading = document.getElementById('bank-loading');
    const bankTabBtns = document.querySelectorAll('.bank-tab-btn');
    const bankPanels = document.querySelectorAll('.bank-panel');
    const listEasyQuestions = document.getElementById('list-easy-questions');
    const listMediumQuestions = document.getElementById('list-medium-questions');
    const listHardQuestions = document.getElementById('list-hard-questions');
    const storyOutlinesAccordions = document.getElementById('story-outlines-accordions');

    // Offers Comparator
    const offersPlaceholder = document.getElementById('offers-placeholder');
    const offersResults = document.getElementById('offers-results');
    const offersLoading = document.getElementById('offers-loading');
    const addOfferInputBtn = document.getElementById('add-offer-input-btn');
    const compareOffersBtn = document.getElementById('compare-offers-btn');
    const offersRankingsList = document.getElementById('offers-rankings-list');
    const offersScorecardBody = document.getElementById('offers-scorecard-body');
    const offersDetailedAnalysis = document.getElementById('offers-detailed-analysis');
    const offersFinalRec = document.getElementById('offers-final-recommendation');
    const offersListInputs = document.getElementById('offers-list-inputs');

    // Application Modal
    const addAppBtn = document.getElementById('add-app-btn');
    const addAppModal = document.getElementById('add-app-modal');
    const closeModalBtn = document.getElementById('close-modal-btn');
    const saveAppBtn = document.getElementById('save-app-btn');
    const modalAppCompany = document.getElementById('modal-app-company');
    const modalAppRole = document.getElementById('modal-app-role');
    const modalAppScore = document.getElementById('modal-app-score');
    const modalAppStatus = document.getElementById('modal-app-status');

    // Dashboard Items
    const generateWeeklyBtn = document.getElementById('generate-weekly-btn');
    const weeklyGoalsList = document.getElementById('weekly-goals-list');
    const dailyTasksAccordions = document.getElementById('daily-tasks-accordions');
    const appTableBody = document.getElementById('applications-table-body');
    const statAppsSent = document.getElementById('stat-apps-sent');
    const statResponses = document.getElementById('stat-responses');
    const statInterviews = document.getElementById('stat-interviews');
    const statOffers = document.getElementById('stat-offers');

    // --- State Persistence & Helpers ---
    function saveState() {
        localStorage.setItem('agent_profile', JSON.stringify(state.profile));
        localStorage.setItem('agent_applications', JSON.stringify(state.applications));
        localStorage.setItem('agent_offers', JSON.stringify(state.offers));
        localStorage.setItem('agent_weekly_plan', JSON.stringify(state.weeklyPlan));
    }

    function updateProfileUI() {
        if (state.profile) {
            profileNameDisplay.innerText = "Candidate Profile Loaded";
            profileExpDisplay.innerText = `${state.profile.experience_years} Years Experience`;
            
            // Show Cards
            candidateOverviewCard.style.display = 'block';
            candidateSkillsCard.style.display = 'block';
            candidateAchievementsCard.style.display = 'block';
            
            // Text Elements
            atsScoreBadge.innerText = `ATS Score: ${state.profile.ats_score}/100`;
            extExperience.innerText = `${state.profile.experience_years} Years`;
            extSalary.innerText = state.profile.salary_expectations || '₹30-50 LPA';
            extPositioning.innerText = state.profile.market_positioning || '';
            
            // Strengths and Weaknesses
            extStrengths.innerHTML = (state.profile.strengths || []).map(s => `<li>${s}</li>`).join('');
            extWeaknesses.innerHTML = (state.profile.weaknesses || []).map(w => `<li>${w}</li>`).join('');
            
            // Tags
            extSkills.innerHTML = (state.profile.technical_skills || []).map(s => `<span class="tag-item">${s}</span>`).join('');
            extCerts.innerHTML = (state.profile.certifications || []).map(c => `<span class="tag-item">${c}</span>`).join('');
            extMissingKeywords.innerHTML = (state.profile.missing_keywords || []).map(k => `<span class="tag-item">${k}</span>`).join('');
            
            // Achievements
            extAchievements.innerHTML = (state.profile.achievements || []).map(a => `<li>${a}</li>`).join('');
        } else {
            profileNameDisplay.innerText = "No Profile Uploaded";
            profileExpDisplay.innerText = "Ready to analyze resume";
            
            candidateOverviewCard.style.display = 'none';
            candidateSkillsCard.style.display = 'none';
            candidateAchievementsCard.style.display = 'none';
        }
        updateDashboardTracker();
    }

    function updateDashboardTracker() {
        // Stats
        const countSent = state.applications.filter(a => ['Applied', 'Interviewing', 'Offer', 'Rejected'].includes(a.status)).length;
        const countResponses = state.applications.filter(a => ['Interviewing', 'Offer', 'Rejected'].includes(a.status)).length;
        const countInterviews = state.applications.filter(a => a.status === 'Interviewing').length;
        const countOffers = state.applications.filter(a => a.status === 'Offer').length;
        
        statAppsSent.innerText = countSent;
        statResponses.innerText = countResponses;
        statInterviews.innerText = countInterviews;
        statOffers.innerText = countOffers;

        // Render Table
        if (state.applications.length === 0) {
            appTableBody.innerHTML = `<tr><td colspan="5" class="table-empty">No active applications tracked. Use the Job Scoring engine or click Add Application manually.</td></tr>`;
        } else {
            appTableBody.innerHTML = state.applications.map((app, index) => `
                <tr>
                    <td><strong>${escapeHtml(app.company)}</strong></td>
                    <td>${escapeHtml(app.role)}</td>
                    <td><span class="badge ${app.score >= 90 ? 'badge-purple' : 'btn-secondary-outline'}">${app.score || '-'}</span></td>
                    <td><span class="badge" style="background:${getStatusBg(app.status)};color:#fff">${app.status}</span></td>
                    <td>
                        <button class="btn btn-secondary-outline btn-sm delete-app-btn" data-index="${index}"><i class="fa-solid fa-trash"></i></button>
                    </td>
                </tr>
            `).join('');

            // Delete buttons listeners
            document.querySelectorAll('.delete-app-btn').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    const idx = e.currentTarget.getAttribute('data-index');
                    state.applications.splice(idx, 1);
                    saveState();
                    updateDashboardTracker();
                });
            });
        }

        // Render Weekly Plan if present
        if (state.weeklyPlan) {
            weeklyGoalsList.innerHTML = (state.weeklyPlan.weekly_goals || []).map(goal => `
                <li>
                    <input type="checkbox">
                    <span>${goal}</span>
                </li>
            `).join('');

            dailyTasksAccordions.innerHTML = (state.weeklyPlan.daily_tasks || []).map((dayData, idx) => `
                <div class="accordion-item">
                    <div class="accordion-header" data-accordion="day-${idx}">
                        <span>${dayData.day} Focus</span>
                        <i class="fa-solid fa-chevron-down"></i>
                    </div>
                    <div class="accordion-content" id="accordion-content-day-${idx}">
                        <ul class="checklist">
                            ${dayData.tasks.map(task => `
                                <li>
                                    <input type="checkbox">
                                    <span>${task}</span>
                                </li>
                            `).join('')}
                        </ul>
                    </div>
                </div>
            `).join('');

            // Add accordion toggle listeners
            document.querySelectorAll('.accordion-header').forEach(header => {
                header.addEventListener('click', (e) => {
                    const targetId = e.currentTarget.getAttribute('data-accordion');
                    const content = document.getElementById(`accordion-content-${targetId}`);
                    const icon = e.currentTarget.querySelector('i');
                    
                    if (content.classList.contains('active')) {
                        content.classList.remove('active');
                        icon.style.transform = 'rotate(0deg)';
                    } else {
                        content.classList.add('active');
                        icon.style.transform = 'rotate(180deg)';
                    }
                });
            });
        }
    }

    function getStatusBg(status) {
        switch(status) {
            case 'To Apply': return 'var(--text-muted)';
            case 'Applied': return 'var(--blue)';
            case 'Interviewing': return 'var(--yellow)';
            case 'Offer': return 'var(--green)';
            case 'Rejected': return 'var(--red)';
            default: return 'var(--text-muted)';
        }
    }

    // --- Dynamic Routing (Tab Switching) ---
    function handleRouting() {
        const hash = window.location.hash || '#dashboard';
        const tabName = hash.replace('#', '');
        
        menuItems.forEach(item => {
            if (item.getAttribute('data-tab') === tabName) {
                item.classList.add('active');
            } else {
                item.classList.remove('active');
            }
        });
        
        tabPanels.forEach(panel => {
            if (panel.id === tabName) {
                panel.classList.add('active');
            } else {
                panel.classList.remove('active');
            }
        });
    }

    window.addEventListener('hashchange', handleRouting);
    menuItems.forEach(item => {
        item.addEventListener('click', (e) => {
            const tab = e.currentTarget.getAttribute('data-tab');
            window.location.hash = tab;
        });
    });
    handleRouting(); // run on load

    // --- Reset State ---
    resetBtn.addEventListener('click', () => {
        if (confirm('Are you sure you want to reset all profiles, applications trackers, and state? This wipes browser cache.')) {
            localStorage.clear();
            state.profile = null;
            state.applications = [];
            state.weeklyPlan = null;
            state.offers = [];
            saveState();
            window.location.reload();
        }
    });

    // --- Resume Analysis File Upload ---
    // Drag & Drop
    dropzone.addEventListener('dragover', (e) => {
        e.preventDefault();
        dropzone.classList.add('dragover');
    });

    dropzone.addEventListener('dragleave', () => {
        dropzone.classList.remove('dragover');
    });

    dropzone.addEventListener('drop', (e) => {
        e.preventDefault();
        dropzone.classList.remove('dragover');
        if (e.dataTransfer.files.length > 0) {
            handleFileUpload(e.dataTransfer.files[0]);
        }
    });

    dropzone.addEventListener('click', () => {
        fileInput.click();
    });

    fileInput.addEventListener('change', () => {
        if (fileInput.files.length > 0) {
            handleFileUpload(fileInput.files[0]);
        }
    });

    async function handleFileUpload(file) {
        uploadStatus.style.display = 'flex';
        uploadStatus.innerHTML = `<i class="fa-solid fa-circle-notch fa-spin"></i> Reading file and matching ATS parameters...`;
        
        const formData = new FormData();
        formData.append('file', file);
        
        try {
            const response = await fetch('/api/resume/analyze', {
                method: 'POST',
                body: formData
            });
            
            if (!response.ok) {
                const err = await response.json();
                throw new Error(err.detail || 'Failed to analyze resume.');
            }
            
            const data = await response.json();
            state.profile = data.analysis;
            // Also store the raw resume text on the profile state so we can tailer it later
            state.profile.raw_resume_text = data.resume_text;
            
            saveState();
            updateProfileUI();
            
            uploadStatus.innerHTML = `<i class="fa-solid fa-circle-check" style="color:var(--green)"></i> Analysis complete! Profile updated.`;
            setTimeout(() => { uploadStatus.style.display = 'none'; }, 4000);
        } catch (error) {
            loggerError(error);
            uploadStatus.innerHTML = `<i class="fa-solid fa-circle-xmark" style="color:var(--red)"></i> Error: ${error.message}`;
        }
    }

    // --- Job Scoring & Auto Application Prep ---
    scoreJobBtn.addEventListener('click', async () => {
        const company = jdCompanyInput.value.trim();
        const role = jdRoleInput.value.trim();
        const jdText = jdTextInput.value.trim();

        if (!state.profile) {
            alert('Please upload your resume under "Resume Intelligence" before running the Job Scorer.');
            window.location.hash = 'resume';
            return;
        }

        if (!company || !role || !jdText) {
            alert('Please provide Company Name, Job Title, and paste the Job Description.');
            return;
        }

        scoreJobBtn.disabled = true;
        scoreJobBtn.innerHTML = `<i class="fa-solid fa-circle-notch fa-spin"></i> Computing Scorecard & Assets...`;

        try {
            // Step 1: Score Job
            const scoreRes = await fetch('/api/jobs/score', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    candidate_profile: state.profile,
                    job_description: jdText
                })
            });

            if (!scoreRes.ok) throw new Error('Job scoring failed.');
            const scoreData = await scoreRes.json();
            const card = scoreData.match_score;

            // Step 2: Prepare assets
            const assetsRes = await fetch('/api/jobs/prepare-assets', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    candidate_profile: state.profile,
                    job_description: jdText
                })
            });

            if (!assetsRes.ok) throw new Error('Job assets generation failed.');
            const assetsData = await assetsRes.json();

            // Render Results UI
            jobScoringPlaceholder.style.display = 'none';
            jobScoringResults.style.display = 'block';

            // Tier and Score values
            jobTierBadge.className = `badge ${getTierClass(card.tier)}`;
            jobTierBadge.innerText = `Tier ${card.tier}`;

            scoreSkills.innerText = `${card.skills_match}%`;
            barSkills.style.width = `${card.skills_match}%`;

            scoreExperience.innerText = `${card.experience_match}%`;
            barExperience.style.width = `${card.experience_match}%`;

            scoreSalary.innerText = `${card.salary_match}%`;
            barSalary.style.width = `${card.salary_match}%`;

            scoreLocation.innerText = `${card.location_match}%`;
            barLocation.style.width = `${card.location_match}%`;

            scoreGrowth.innerText = `${card.career_growth}%`;
            barGrowth.style.width = `${card.career_growth}%`;

            scoreOverall.innerText = `${card.overall_score}%`;
            barOverall.style.width = `${card.overall_score}%`;

            scoreReasoning.innerText = card.reasoning;

            scoreMissingSkills.innerHTML = (card.missing_skills || []).map(skill => `
                <span class="tag-item">${skill}</span>
            `).join('');

            // Render Assets Text
            assetCoverLetter.value = assetsData.cover_letter || '';
            assetRecruiterMsg.value = assetsData.recruiter_message || '';
            assetLinkedinNote.value = assetsData.linkedin_connection_request || '';
            assetFollowUp.value = assetsData.follow_up_message || '';
            assetChecklist.innerHTML = (assetsData.application_checklist || []).map(item => `
                <li>${item}</li>
            `).join('');

            // Clear legacy tailored resume displays
            tailoredResumeDisplayWrapper.style.display = 'none';
            tailoredResumeText.value = '';

            // Add to tracked applications
            const isTracked = state.applications.some(app => app.company.toLowerCase() === company.toLowerCase() && app.role.toLowerCase() === role.toLowerCase());
            if (!isTracked) {
                state.applications.push({
                    company: company,
                    role: role,
                    score: card.overall_score,
                    status: 'Applied',
                    date: new Date().toLocaleDateString()
                });
                saveState();
                updateDashboardTracker();
            }

        } catch (error) {
            loggerError(error);
            alert(`Error scoring job: ${error.message}`);
        } finally {
            scoreJobBtn.disabled = false;
            scoreJobBtn.innerHTML = `<i class="fa-solid fa-calculator"></i> Score & Prepare Assets`;
        }
    });

    function getTierClass(tier) {
        switch(tier) {
            case 'A': return 'badge-purple';
            case 'B': return 'btn-secondary';
            case 'C': return 'btn-secondary-outline';
            default: return 'btn-danger';
        }
    }

    // Asset Tab switcher
    assetTabBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            assetTabBtns.forEach(b => b.classList.remove('active'));
            assetPanels.forEach(p => p.classList.remove('active'));

            e.currentTarget.classList.add('active');
            const targetId = `asset-${e.currentTarget.getAttribute('data-asset')}`;
            document.getElementById(targetId).classList.add('active');
        });
    });

    // Copy Content Button handler
    document.querySelectorAll('.copy-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const targetId = e.currentTarget.getAttribute('data-target');
            const textarea = document.getElementById(targetId);
            textarea.select();
            document.execCommand('copy');
            
            const originalText = e.currentTarget.innerHTML;
            e.currentTarget.innerHTML = `<i class="fa-solid fa-check" style="color:var(--green)"></i> Copied!`;
            setTimeout(() => {
                e.currentTarget.innerHTML = originalText;
            }, 2000);
        });
    });

    // STAR Resume Tailoring Trigger
    triggerTailoringBtn.addEventListener('click', async () => {
        const jdText = jdTextInput.value.trim();
        const baseResume = state.profile.raw_resume_text || '';

        if (!baseResume) {
            alert('Original resume text not found. Please upload a fresh resume pdf.');
            return;
        }

        triggerTailoringBtn.disabled = true;
        tailoringLoader.style.display = 'block';

        try {
            const res = await fetch('/api/resume/tailor', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    resume_text: baseResume,
                    job_description: jdText
                })
            });

            if (!res.ok) throw new Error('Failed to tailor resume.');
            const data = await res.json();

            tailoredResumeDisplayWrapper.style.display = 'block';
            tailoredResumeText.value = data.tailored_resume || '';

        } catch (error) {
            loggerError(error);
            alert(`Error tailoring resume: ${error.message}`);
        } finally {
            triggerTailoringBtn.disabled = false;
            tailoringLoader.style.display = 'none';
        }
    });

    // --- Company Research Agent ---
    compSearchBtn.addEventListener('click', async () => {
        const companyName = compSearchInput.value.trim();
        if (!companyName) {
            alert('Please enter a company name.');
            return;
        }

        compResults.style.display = 'none';
        compLoading.style.display = 'block';
        compSearchBtn.disabled = true;

        try {
            const res = await fetch('/api/company/research', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ company_name: companyName })
            });

            if (!res.ok) throw new Error('Company research search failed.');
            const raw = await res.json();
            const info = raw.research;

            // Overview Table
            document.getElementById('comp-industry').innerText = info.overview?.industry || '-';
            document.getElementById('comp-stage').innerText = info.overview?.growth_stage || '-';
            document.getElementById('comp-funding').innerText = info.overview?.funding || '-';
            document.getElementById('comp-revenue').innerText = info.overview?.estimated_revenue || '-';
            document.getElementById('comp-employees').innerText = info.overview?.employee_count || '-';
            document.getElementById('comp-founders').innerText = info.overview?.founders || '-';

            // Culture Info
            document.getElementById('comp-devops-maturity').innerText = info.engineering_culture?.devops_maturity || '-';
            document.getElementById('comp-glassdoor').innerText = info.work_culture?.glassdoor_sentiment || '-';
            document.getElementById('comp-ambitionbox').innerText = info.work_culture?.AmbitionBox_sentiment || '-';
            document.getElementById('comp-reddit').innerText = info.work_culture?.reddit_sentiment || '-';
            document.getElementById('comp-blind').innerText = info.work_culture?.blind_discussions || '-';

            // Tech Stack
            renderTags(document.getElementById('comp-stack-clouds'), info.technology_stack?.cloud_platforms || []);
            document.getElementById('comp-stack-k8s').innerText = info.technology_stack?.kubernetes || '-';
            renderTags(document.getElementById('comp-stack-cicd'), info.technology_stack?.ci_cd || []);
            document.getElementById('comp-stack-iac').innerText = info.technology_stack?.terraform || '-';
            renderTags(document.getElementById('comp-stack-languages'), info.technology_stack?.programming_languages || []);
            renderTags(document.getElementById('comp-stack-monitoring'), info.technology_stack?.monitoring_stack || []);

            // Pros, Cons, Red Flags
            document.getElementById('comp-pros').innerHTML = (info.pros || []).map(p => `<li>${p}</li>`).join('');
            document.getElementById('comp-cons').innerHTML = (info.cons || []).map(c => `<li>${c}</li>`).join('');
            document.getElementById('comp-redflags').innerHTML = (info.red_flags || []).map(rf => `<li>${rf}</li>`).join('');

            compResults.style.display = 'block';
        } catch (error) {
            loggerError(error);
            alert(`Error researching company: ${error.message}`);
        } finally {
            compLoading.style.display = 'none';
            compSearchBtn.disabled = false;
        }
    });

    function renderTags(element, array) {
        if (array && array.length > 0) {
            element.innerHTML = array.map(item => `<span class="tag-item">${item}</span>`).join('');
        } else {
            element.innerHTML = `<span class="text-muted">Not disclosed</span>`;
        }
    }

    // --- Interview Coach & Arena ---
    // Sub-tab switching (Mock Arena vs Question Bank)
    mockSubTabBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            mockSubTabBtns.forEach(b => b.classList.remove('active'));
            mockSubPanels.forEach(p => p.classList.remove('active'));

            e.currentTarget.classList.add('active');
            const targetId = `sub-${e.currentTarget.getAttribute('data-sub')}`;
            document.getElementById(targetId).classList.add('active');
        });
    });

    // Mock Arena Sessions
    startMockBtn.addEventListener('click', async () => {
        const role = mockRoleSelect.value;
        const round = mockRoundSelect.value;
        const persona = mockPersonaSelect.value;

        startMockBtn.disabled = true;
        startMockBtn.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> Launching interview session...`;

        try {
            const res = await fetch('/api/interview/mock', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    role: role,
                    round_type: round,
                    persona: persona
                })
            });

            if (!res.ok) throw new Error('Failed to start interview.');
            const data = await res.json();

            // Set state
            state.mockSession = {
                active: true,
                role: role,
                round: round,
                persona: persona,
                history: [
                    { role: 'interviewer', content: data.next_question }
                ]
            };

            // Switch UI
            mockArenaPlaceholder.style.display = 'none';
            mockArenaTerminal.style.display = 'flex';
            startMockBtn.style.display = 'none';
            stopMockBtn.style.display = 'block';

            renderChatHistory();

        } catch (error) {
            loggerError(error);
            alert(`Error starting mock session: ${error.message}`);
        } finally {
            startMockBtn.disabled = false;
            startMockBtn.innerHTML = `<i class="fa-solid fa-play"></i> Start Mock Session`;
        }
    });

    stopMockBtn.addEventListener('click', () => {
        if (confirm('End the current mock interview session? All transcript data will clear.')) {
            state.mockSession = { active: false, role: '', round: '', persona: '', history: [] };
            mockArenaPlaceholder.style.display = 'flex';
            mockArenaTerminal.style.display = 'none';
            startMockBtn.style.display = 'block';
            stopMockBtn.style.display = 'none';
            mockChatContainer.innerHTML = '';
            mockUserAnswer.value = '';
            mockUserAnswer.disabled = false;
            sendMockAnswerBtn.disabled = false;
        }
    });

    sendMockAnswerBtn.addEventListener('click', async () => {
        const answer = mockUserAnswer.value.trim();
        if (!answer) return;

        mockUserAnswer.disabled = true;
        sendMockAnswerBtn.disabled = true;
        sendMockAnswerBtn.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> Submitting...`;

        // Render User answer immediately
        state.mockSession.history.push({ role: 'candidate', content: answer });
        renderChatHistory();
        mockUserAnswer.value = '';

        try {
            const res = await fetch('/api/interview/mock/feedback', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    role: state.mockSession.role,
                    round_type: state.mockSession.round,
                    persona: state.mockSession.persona,
                    chat_history: state.mockSession.history.slice(0, -1), // everything except this latest answer
                    answer: answer
                })
            });

            if (!res.ok) throw new Error('Feedback call failed.');
            const data = await res.json();

            // Append inline feedback parameters
            state.mockSession.history[state.mockSession.history.length - 1].feedback = {
                tech: data.technical_feedback || '',
                comm: data.communication_feedback || '',
                score: data.confidence_score || 0,
                tips: data.improvement_suggestions || ''
            };

            // Push next interviewer question
            state.mockSession.history.push({ role: 'interviewer', content: data.next_question });
            
            if (data.is_finished) {
                state.mockSession.history.push({ 
                    role: 'interviewer', 
                    content: `Interview Round is complete. Here is your evaluation:\n\n${data.overall_evaluation}`
                });
                mockUserAnswer.disabled = true;
                sendMockAnswerBtn.disabled = true;
                sendMockAnswerBtn.innerText = 'Interview Complete';
            } else {
                mockUserAnswer.disabled = false;
                sendMockAnswerBtn.disabled = false;
                sendMockAnswerBtn.innerHTML = `<i class="fa-solid fa-paper-plane"></i> Submit Answer`;
            }

            renderChatHistory();

        } catch (error) {
            loggerError(error);
            alert(`Error during interview: ${error.message}`);
            mockUserAnswer.disabled = false;
            sendMockAnswerBtn.disabled = false;
            sendMockAnswerBtn.innerHTML = `<i class="fa-solid fa-paper-plane"></i> Submit Answer`;
        }
    });

    function renderChatHistory() {
        mockChatContainer.innerHTML = '';
        state.mockSession.history.forEach(msg => {
            const isInterviewer = msg.role === 'interviewer';
            const msgDiv = document.createElement('div');
            msgDiv.className = `chat-message ${isInterviewer ? 'interviewer' : 'candidate'}`;
            msgDiv.innerText = msg.content;
            mockChatContainer.appendChild(msgDiv);

            // If it's candidate and has grading feedback, draw feedback details
            if (!isInterviewer && msg.feedback) {
                const fb = msg.feedback;
                const fbCard = document.createElement('div');
                fbCard.className = 'feedback-card';
                fbCard.innerHTML = `
                    <div class="feedback-card-header">
                        <span><i class="fa-solid fa-ranking-star"></i> AI Response Evaluation</span>
                        <span>Confidence Score: ${fb.score}/10</span>
                    </div>
                    <div class="feedback-details">
                        <p><strong>Technical Accuracy:</strong> ${fb.tech}</p>
                        <p class="margin-top-xs"><strong>Communication:</strong> ${fb.comm}</p>
                        <p class="margin-top-xs"><strong>Suggestions:</strong> ${fb.tips}</p>
                    </div>
                `;
                mockChatContainer.appendChild(fbCard);
            }
        });

        // Scroll to bottom
        mockChatContainer.scrollTop = mockChatContainer.scrollHeight;
    }

    // Question Bank generator
    generateBankBtn.addEventListener('click', async () => {
        const role = bankRoleInput.value.trim();
        const jdText = bankJdInput.value.trim();

        if (!role || !jdText) {
            alert('Please input job title and requirements.');
            return;
        }

        bankPlaceholder.style.display = 'none';
        bankResults.style.display = 'none';
        bankLoading.style.display = 'block';
        generateBankBtn.disabled = true;

        try {
            const res = await fetch('/api/interview/questions', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    job_description: jdText,
                    role: role,
                    difficulty: 'all'
                })
            });

            if (!res.ok) throw new Error('Question bank generation failed.');
            const data = await res.json();
            const bank = data.questions;

            // Render Questions List
            listEasyQuestions.innerHTML = (bank.easy || []).map(q => `<li>${q}</li>`).join('');
            listMediumQuestions.innerHTML = (bank.medium || []).map(q => `<li>${q}</li>`).join('');
            listHardQuestions.innerHTML = (bank.hard || []).map(q => `<li>${q}</li>`).join('');

            // Story outlines accordions
            if (bank.star_storytelling_outlines) {
                const outlines = bank.star_storytelling_outlines;
                storyOutlinesAccordions.innerHTML = Object.keys(outlines).map((key, idx) => `
                    <div class="accordion-item">
                        <div class="accordion-header" data-accordion="story-${idx}">
                            <span>${capitalizeWords(key.replace(/_/g, ' '))} Outline</span>
                            <i class="fa-solid fa-chevron-down"></i>
                        </div>
                        <div class="accordion-content" id="accordion-content-story-${idx}">
                            <p class="text-secondary" style="white-space: pre-line">${outlines[key]}</p>
                        </div>
                    </div>
                `).join('');

                // Register event listeners
                storyOutlinesAccordions.querySelectorAll('.accordion-header').forEach(header => {
                    header.addEventListener('click', (e) => {
                        const targetId = e.currentTarget.getAttribute('data-accordion');
                        const content = document.getElementById(`accordion-content-${targetId}`);
                        const icon = e.currentTarget.querySelector('i');
                        
                        if (content.classList.contains('active')) {
                            content.classList.remove('active');
                            icon.style.transform = 'rotate(0deg)';
                        } else {
                            content.classList.add('active');
                            icon.style.transform = 'rotate(180deg)';
                        }
                    });
                });
            }

            bankResults.style.display = 'block';

        } catch (error) {
            loggerError(error);
            alert(`Error: ${error.message}`);
        } finally {
            bankLoading.style.display = 'none';
            generateBankBtn.disabled = false;
        }
    });

    bankTabBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            bankTabBtns.forEach(b => b.classList.remove('active'));
            bankPanels.forEach(p => p.classList.remove('active'));

            e.currentTarget.classList.add('active');
            const targetId = `bank-${e.currentTarget.getAttribute('data-bank')}-panel`;
            document.getElementById(targetId).classList.add('active');
        });
    });

    // --- Offer Comparator ---
    function renderOfferInputs() {
        offersListInputs.innerHTML = state.offers.map((offer, idx) => `
            <div class="offer-form-card" data-offer-id="${offer.id}">
                <div class="offer-form-header">
                    <span>Offer #${idx + 1}</span>
                    ${state.offers.length > 2 ? `<button type="button" class="modal-close remove-offer-btn" data-index="${idx}">&times;</button>` : ''}
                </div>
                <div class="offer-inputs-grid">
                    <div class="form-group">
                        <label>Company Name</label>
                        <input type="text" value="${escapeHtml(offer.company)}" class="form-control offer-company" placeholder="e.g. PhonePe">
                    </div>
                    <div class="form-group">
                        <label>Role</label>
                        <input type="text" value="${escapeHtml(offer.role)}" class="form-control offer-role" placeholder="e.g. Staff Platform Engineer">
                    </div>
                    <div class="form-group">
                        <label>Base CTC / Salary</label>
                        <input type="text" value="${escapeHtml(offer.base)}" class="form-control offer-base" placeholder="e.g. ₹35 LPA">
                    </div>
                    <div class="form-group">
                        <label>Bonus (Signing/Variable)</label>
                        <input type="text" value="${escapeHtml(offer.bonus)}" class="form-control offer-bonus" placeholder="e.g. ₹4L">
                    </div>
                    <div class="form-group">
                        <label>Equity / Stock Per Year</label>
                        <input type="text" value="${escapeHtml(offer.equity)}" class="form-control offer-equity" placeholder="e.g. ₹10L">
                    </div>
                    <div class="form-group">
                        <label>Work-Life Balance (1-10)</label>
                        <input type="number" value="${offer.wlb}" class="form-control offer-wlb" min="1" max="10">
                    </div>
                    <div class="form-group">
                        <label>Career Growth (1-10)</label>
                        <input type="number" value="${offer.growth}" class="form-control offer-growth" min="1" max="10">
                    </div>
                </div>
            </div>
        `).join('');

        // Remove Offer btn hook
        document.querySelectorAll('.remove-offer-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const index = e.currentTarget.getAttribute('data-index');
                state.offers.splice(index, 1);
                renderOfferInputs();
            });
        });
    }

    addOfferInputBtn.addEventListener('click', () => {
        state.offers.push({
            id: Date.now(),
            company: '',
            role: '',
            base: '',
            bonus: '',
            equity: '',
            wlb: 7,
            growth: 7
        });
        renderOfferInputs();
    });

    compareOffersBtn.addEventListener('click', async () => {
        // Collect offers input values
        const cardElements = document.querySelectorAll('.offer-form-card');
        const offerPayloads = [];

        for (let i = 0; i < cardElements.length; i++) {
            const card = cardElements[i];
            const company = card.querySelector('.offer-company').value.trim();
            const role = card.querySelector('.offer-role').value.trim();
            
            if (!company || !role) {
                alert('Please provide Company Name and Role for all offers.');
                return;
            }

            offerPayloads.push({
                company: company,
                role: role,
                base_salary: card.querySelector('.offer-base').value.trim(),
                bonus: card.querySelector('.offer-bonus').value.trim(),
                equity: card.querySelector('.offer-equity').value.trim(),
                work_life_balance_rating: parseInt(card.querySelector('.offer-wlb').value) || 7,
                career_growth_rating: parseInt(card.querySelector('.offer-growth').value) || 7
            });
        }

        // Save input state locally
        // Format local state to match form
        state.offers = offerPayloads.map((o, idx) => ({
            id: idx + 1,
            company: o.company,
            role: o.role,
            base: o.base_salary,
            bonus: o.bonus,
            equity: o.equity,
            wlb: o.work_life_balance_rating,
            growth: o.career_growth_rating
        }));
        saveState();

        offersPlaceholder.style.display = 'none';
        offersResults.style.display = 'none';
        offersLoading.style.display = 'block';
        compareOffersBtn.disabled = true;

        try {
            const res = await fetch('/api/recommendations/compare-offers', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ offers: offerPayloads })
            });

            if (!res.ok) throw new Error('Offers comparison failed.');
            const data = await res.json();

            // Rankings List
            offersRankingsList.innerHTML = (data.rankings || []).map(r => `
                <li><strong>${escapeHtml(r.company)}</strong> - ${escapeHtml(r.role)} (Rank #${r.rank})</li>
            `).join('');

            // Multi-Factor Scorecard Table
            const scorecard = data.scorecard;
            offersScorecardBody.innerHTML = Object.keys(scorecard).map(comp => `
                <tr>
                    <td><strong>${escapeHtml(comp)}</strong></td>
                    <td>${scorecard[comp].compensation || '-'}</td>
                    <td>${scorecard[comp].work_life_balance || '-'}</td>
                    <td>${scorecard[comp].technology || '-'}</td>
                    <td>${scorecard[comp].growth || '-'}</td>
                    <td>${scorecard[comp].brand || '-'}</td>
                    <td>${scorecard[comp].learning || '-'}</td>
                    <td><strong>${scorecard[comp].overall || '-'}</strong></td>
                </tr>
            `).join('');

            offersDetailedAnalysis.innerText = data.detailed_analysis || '';
            offersFinalRec.innerText = data.final_recommendation || '';

            offersResults.style.display = 'block';

        } catch (error) {
            loggerError(error);
            alert(`Error comparing offers: ${error.message}`);
        } finally {
            offersLoading.style.display = 'none';
            compareOffersBtn.disabled = false;
        }
    });

    renderOfferInputs();

    // --- Dashboard Weekly Plan Generation ---
    generateWeeklyBtn.addEventListener('click', async () => {
        if (!state.profile) {
            alert('Please upload your resume under "Resume Intelligence" before generating a weekly career plan.');
            window.location.hash = 'resume';
            return;
        }

        generateWeeklyBtn.disabled = true;
        generateWeeklyBtn.innerText = 'Generating Plan...';

        try {
            const res = await fetch('/api/recommendations/weekly-plan', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    candidate_profile: state.profile,
                    goals: {
                        target_lpa: "₹30-50L",
                        target_roles: ["Platform Engineer", "Staff DevOps", "SRE"],
                        weekly_applications_count: 5
                    }
                })
            });

            if (!res.ok) throw new Error('Weekly plan request failed.');
            const data = await res.json();

            state.weeklyPlan = data.plan;
            saveState();
            updateDashboardTracker();

        } catch (error) {
            loggerError(error);
            alert(`Error: ${error.message}`);
        } finally {
            generateWeeklyBtn.disabled = false;
            generateWeeklyBtn.innerText = 'Generate Weekly Plan';
        }
    });

    // --- Manual Application Modal ---
    addAppBtn.addEventListener('click', () => {
        addAppModal.style.display = 'flex';
    });

    closeModalBtn.addEventListener('click', () => {
        addAppModal.style.display = 'none';
        clearModalInputs();
    });

    saveAppBtn.addEventListener('click', () => {
        const company = modalAppCompany.value.trim();
        const role = modalAppRole.value.trim();
        const score = parseInt(modalAppScore.value) || 0;
        const status = modalAppStatus.value;

        if (!company || !role) {
            alert('Please input Company Name and Role.');
            return;
        }

        state.applications.push({
            company: company,
            role: role,
            score: score || null,
            status: status,
            date: new Date().toLocaleDateString()
        });

        saveState();
        updateDashboardTracker();

        addAppModal.style.display = 'none';
        clearModalInputs();
    });

    function clearModalInputs() {
        modalAppCompany.value = '';
        modalAppRole.value = '';
        modalAppScore.value = '';
        modalAppStatus.value = 'Applied';
    }

    // --- String Helpers ---
    function escapeHtml(text) {
        if (!text) return '';
        return text
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
    }

    function capitalizeWords(str) {
        return str.replace(/\b\w/g, l => l.toUpperCase());
    }

    function loggerError(err) {
        console.error('[AI Career Agent Error]', err);
    }

    // Initialize UI items
    updateProfileUI();
});
