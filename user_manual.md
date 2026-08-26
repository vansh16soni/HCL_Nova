# LearnWise AI — Developer Manual & Exploration Guide

Welcome to the official developer manual and user guide for **LearnWise AI**! LearnWise AI is an adaptive, AI-powered learning mentor designed to help students master skills using a goal-first ("backward-designed") methodology. 

This document details the system architecture, navigation flow, local setup steps, and comprehensive interactive use cases.

---

## Table of Contents
1. [System Architecture & Website Flow](#1-system-architecture--website-flow)
2. [Local Setup & Health Verification](#2-local-setup--health-verification)
3. [Core Navigation & Use Cases](#3-core-navigation-&-use-cases)
   - [Use Case 1: Dynamic Profile Onboarding & Roadmapping](#use-case-1-dynamic-profile-onboarding--roadmapping)
   - [Use Case 2: Tracking Progress & Understanding Recommendations](#use-case-2-tracking-progress--understanding-recommendations)
   - [Use Case 3: Interactive Dependency Graph Inspection](#use-case-3-interactive-dependency-graph-inspection)
   - [Use Case 4: Simulating Career Projections ("What-If" Analysis)](#use-case-4-simulating-career-projections-what-if-analysis)
   - [Use Case 5: Diagnosing Struggles & Prescribing Fix Modules](#use-case-5-diagnosing-struggles--prescribing-fix-modules)
   - [Use Case 6: Logging Mistakes to Track Failure Patterns](#use-case-6-logging-mistake-instances-to-track-failure-patterns)
   - [Use Case 7: Real-Time Job Market Assessment](#use-case-7-real-time-job-market-assessment)
   - [Use Case 8: Interface Personalization (Dark vs. Light Mode)](#use-case-8-interface-personalization-dark-vs-light-mode)
4. [Source Code Mapping & API References](#4-source-code-mapping--api-references)

---

## 1. System Architecture & Website Flow

LearnWise AI works by dynamically connecting a client-side Vite React SPA with an Express/MongoDB backend configured with LLM capabilities. The flow of user interactions across the platform is mapped below:

```mermaid
graph TD
    %% Welcome/Authentication
    Landing[landing_page.html / LandingPage.jsx] -->|Register Account| Register[RegisterPage.jsx]
    Landing -->|Authenticate| Login[LoginPage.jsx]
    Register -->|Auto Login| Login
    
    %% Onboarding Flow
    Login -->|Check Onboarding Status| OnboardDecision{Is Profile Created?}
    OnboardDecision -->|No| Step1[Step 1: Goal Entry]
    OnboardDecision -->|Yes| Dashboard[DashboardPage.jsx]
    
    Step1 -->|Extract Job & Timeline| Step2[Step 2: Clarifying Questions]
    Step2 -->|Solve Quiz| Step3[Step 3: Skill Assessment MCQ]
    Step3 -->|Select Pedagogy Style| Step4[Step 4: Select Style & Generate]
    Step4 -->|Build Path & Set Profile| Dashboard
    
    %% Main Dashboard & Router Routes
    Dashboard -->|Sidebar Navigation| Path[LearningPathPage.jsx]
    Dashboard -->|Sidebar Navigation| Graph[SkillGraphPage.jsx]
    Dashboard -->|Sidebar Navigation| Simulator[SimulatorPage.jsx]
    Dashboard -->|Sidebar Navigation| Doctor[LearningDoctorPage.jsx]
    Dashboard -->|Sidebar Navigation| Radar[SkillRadarPage.jsx]
    Dashboard -->|Sidebar Navigation| Settings[SettingsPage.jsx]
    
    %% Sub-Actions
    Path -->|Why Learn This?| AIInsightDrawer[AI Recommendation Drawer]
    Path -->|Complete Node| UpdateMetrics[Update Progress Metrics]
    UpdateMetrics --> Dashboard
    
    Graph -->|Click Node| NodeInspector[Skill Inspector Drawer]
    
    Simulator -->|Input Time & Habits| ProjectionCharts[Line Chart & Milestone Timeline]
    
    Doctor -->|Diagnose Block| FixPlan[Generate Fix Plan]
    FixPlan -->|Start Fix Plan| AddRemedialModule[Insert Course into Learning Path]
    AddRemedialModule --> Path
    Doctor -->|Log Mistake| MistakeLogger[Track Mistake Patterns]
    
    Settings -->|Toggle Theme| ThemeManager[Persist Light/Dark Mode CSS]
```

### 🔁 Execution Pipeline Summary
1. **Dynamic Profiling**: When you input your goal (e.g., *“I want to become a Full Stack Developer in 6 months”*), the backend [aiService.js](file:///c:/Users/LENOVO/Downloads/learnwise_AI/learnwise-ai/backend/src/services/aiService.js) extracts the target role, timeline, and baseline experience level.
2. **Onboarding Clarification**: The AI builds 3 dynamic clarifying questions to tailor the curriculum.
3. **Assessment Quiz**: A customized 5-question technical quiz checks your current knowledge of the target role.
4. **Backward Path Synthesis**: Once a pedagogy style (Project-Based, Theory-First, or Career-Focused) is selected, the [backwardLearningService.js](file:///c:/Users/LENOVO/Downloads/learnwise_AI/learnwise-ai/backend/src/services/backwardLearningService.js) generates a milestone-driven roadmap. It starts from target career competencies and designs prerequisites backwards to the student's current baseline.
5. **Dashboard Optimization**: The system performs a "Don't Learn This" analysis via [dontLearnService.js](file:///c:/Users/LENOVO/Downloads/learnwise_AI/learnwise-ai/backend/src/services/dontLearnService.js) to identify tools/skills you can safely skip.

---

## 2. Local Setup & Health Verification

To run and verify the codebase locally, execute the following commands in order:

### Step 1: Install Dependencies
```bash
# Navigate to the backend directory and install Node modules
cd backend
npm install

# Navigate to the frontend directory and install dependencies
cd ../frontend
npm install
```

### Step 2: Seed the Database
Seed the database with default courses, skills, target job requirements, and projects:
```bash
cd ../backend
npm run seed
```
> [!NOTE]
> Ensure your local MongoDB instance is running at `mongodb://127.0.0.1:27017` or update the `MONGODB_URI` inside `backend/.env`.

Seeder completion output:
```text
Starting database seeding...
Courses seeded
Stale paths and progress cleared, profiles reset
Skills seeded
Jobs seeded
Projects seeded
Seeding completed!
```

### Step 3: Run the Application Server
Start the Express server on port 5000:
```bash
npm start
```
This serves the API endpoints at `http://localhost:5000/api/v1` and hosts the compiled React frontend static files from `frontend/dist` at `http://localhost:5000`.

### Step 4: Health Verification
Confirm the server status by running:
```powershell
Invoke-RestMethod -Uri http://localhost:5000/health
```
Expected Response:
```json
{
  "status": "healthy",
  "timestamp": "2026-08-26T07:18:47.091Z"
}
```

---

## 3. Core Navigation & Use Cases

### Use Case 1: Dynamic Profile Onboarding & Roadmapping
* **User Goal**: Build a targeted learning path to transition into a new career path.
* **User Action**: 
  1. Navigate to `http://localhost:5000/login`, log in with `demo@example.com` / `password123`.
  2. The system checks onboarding state. Since it is empty, the user enters their career goal: *"I want to become a Full Stack Developer in 6 months. I have basic HTML and CSS knowledge."*
  3. The user answers 3 clarifying questions and completes the 5-question multiple choice skill assessment quiz.
  4. The user selects **Project-Based** as their pedagogy style and clicks **Generate Roadmap**.
* **System Response**:
  - The [backwardLearningService.js](file:///c:/Users/LENOVO/Downloads/learnwise_AI/learnwise-ai/backend/src/services/backwardLearningService.js) creates a custom profile.
  - The system generates chronological milestones matching courses, projects, and assessments.
  - The user is redirected to the dashboard showing their generated target role, customized metrics, and active curriculum.

#### Onboarding Step 2 Questionnaire:
![Onboarding Step 2](file:///C:/Users/LENOVO/.gemini/antigravity-ide/brain/c9c5191e-e6b0-4ce5-bd33-b4853c155b77/onboarding_step2_filled_1787729991846.png)

#### Active Dashboard Page:
![Active Dashboard](file:///C:/Users/LENOVO/.gemini/antigravity-ide/brain/c9c5191e-e6b0-4ce5-bd33-b4853c155b77/dashboard_page_active_1787730568928.png)

---

### Use Case 2: Tracking Progress & Understanding Recommendations
* **User Goal**: Manage learning progress and understand the reasoning behind curriculum recommendations.
* **User Action**:
  1. Open the **Learning Path** from the sidebar.
  2. Click **Why Learn This?** on the *Full Stack Developer Basics* course.
  3. Mark the checkbox for the first course as completed.
* **System Response**:
  - The **Why Learn This?** drawer slides out from the right, showing an AI Insight detailing exactly why this course is a critical prerequisite for a Full Stack Developer.
  - Toggling completion updates progress: the dashboard metrics instantly increment the completed courses count and update the circular progress gauge.

#### Learning Path AI Mentor Drawer:
![Learning Path AI Drawer](file:///C:/Users/LENOVO/.gemini/antigravity-ide/brain/c9c5191e-e6b0-4ce5-bd33-b4853c155b77/learning_path_ai_mentor_drawer_1787730701813.png)

---

### Use Case 3: Interactive Dependency Graph Inspection
* **User Goal**: Visualize the sequence of concepts and explore prerequisite-downstream relationships.
* **User Action**:
  1. Go to the **Skill Graph** page.
  2. View the node-link network (Green for learned, Orange for remaining, Pulsing outline for active focus).
  3. Click on the node labeled **Full Stack Developer Basics**.
* **System Response**:
  - The **Skill Inspector Drawer** opens on the right side of the screen.
  - Displays market metrics (Demand Score 90/100, Growth Rate +12%), immediate Prerequisites, and downstream skills unlocked by completing this node.

#### Skill Graph Inspector:
![Skill Graph Inspector](file:///C:/Users/LENOVO/.gemini/antigravity-ide/brain/c9c5191e-e6b0-4ce5-bd33-b4853c155b77/skill_graph_inspector_drawer_1787731065316.png)

---

### Use Case 4: Simulating Career Projections ("What-If" Analysis)
* **User Goal**: Estimate career trajectory, milestones, and salary growth based on custom study habits.
* **User Action**:
  1. Click **Simulator** in the sidebar.
  2. Type a study scenario: *"I want to study 15 hours/week for 6 months and focus heavily on Node.js and REST APIs."*
  3. Click **Simulate Projections**.
* **System Response**:
  - The [simulatorService.js](file:///c:/Users/LENOVO/Downloads/learnwise_AI/learnwise-ai/backend/src/services/simulatorService.js) runs a "What-If" projection.
  - Renders a Salary Projection Chart comparing the simulated path (LPA) to the market average over time.
  - Populates matched job cards with alignment percentages (e.g., Software Engineer - 85% Match) and predicted salary ranges.
  - Displays a timeline of simulated skill milestones achieved during the 6-month window.

#### Simulator Projections Chart:
![Simulator Page](file:///C:/Users/LENOVO/.gemini/antigravity-ide/brain/c9c5191e-e6b0-4ce5-bd33-b4853c155b77/simulator_results_page_1787731320176.png)

---

### Use Case 5: Diagnosing Struggles & Prescribing Fix Modules
* **User Goal**: Solve conceptual blocks and dynamically adapt the roadmap.
* **User Action**:
  1. Go to the **Learning Doctor** page.
  2. Input a struggle: *"I don't understand SQL joins and keep getting syntax errors when querying multiple tables."*
  3. Click **Diagnose**.
  4. Click **Start Fix Plan**.
* **System Response**:
  - The backend calls the [learningDoctorService.js](file:///c:/Users/LENOVO/Downloads/learnwise_AI/learnwise-ai/backend/src/services/learningDoctorService.js) which generates a Clinical Learning Chart listing the diagnosis, symptoms, and an actionable Fix Plan.
  - Clicking **Start Fix Plan** inserts a remedial module (e.g., *"Remedial: SQL Joins Masterclass"*) directly at the start of the student's active **Learning Path**.

#### AI Learning Doctor Struggle Diagnostic Chart:
![Learning Doctor Diagnosis](file:///C:/Users/LENOVO/.gemini/antigravity-ide/brain/c9c5191e-e6b0-4ce5-bd33-b4853c155b77/learning_doctor_diagnosis_results_1787731798890.png)

---

### Use Case 6: Logging Mistake Instances to Track Failure Patterns
* **User Goal**: Maintain a log of errors during practice tasks to identify error patterns.
* **User Action**:
  1. Under the **AI Learning Doctor** page, navigate to the **Log Mistake Instance** form.
  2. Enter the Topic (`SQL Inner Join`), select Error Type (`Conceptual Error`), write a description, and describe the correct approach.
  3. Click **Log Mistake**.
* **System Response**:
  - Saves the mistake instance to the database.
  - Updates the mistake analytics counter and increments the conceptual error count.
  - Helps the user track persistent patterns of failure in real-time.

---

### Use Case 7: Real-Time Job Market Assessment
* **User Goal**: Stay updated on real-world job demand and salaries to adjust learning goals.
* **User Action**:
  1. Open the **Skill Radar** page from the sidebar.
* **System Response**:
  - Renders a tabular grid containing the seeded job market dataset.
  - Lists skills (React, Next.js, Cloud Computing, etc.) with their real-time Market Demand Score, YoY Growth Rate, and average salary range (in LPA).

#### Skill Radar Market Grid:
![Skill Radar](file:///C:/Users/LENOVO/.gemini/antigravity-ide/brain/c9c5191e-e6b0-4ce5-bd33-b4853c155b77/skill_radar_page_1787733200961.png)

---

### Use Case 8: Interface Personalization (Dark vs. Light Mode)
* **User Goal**: Change the platform's visual appearance to match preferred environments.
* **User Action**:
  1. Open **Settings** from the sidebar.
  2. Locate the **Visual Customization** section and toggle **Dark Mode** on/off.
* **System Response**:
  - Swaps stylesheets and updates class list flags (e.g. `dark` class on parent elements).
  - Switches visual styling from a light, crisp slate layout to a dark glassmorphic palette.

#### Light Mode View:
![Settings Light](file:///C:/Users/LENOVO/.gemini/antigravity-ide/brain/c9c5191e-e6b0-4ce5-bd33-b4853c155b77/settings_light_mode_178773528160.png)

#### Dark Mode View:
![Settings Dark](file:///C:/Users/LENOVO/.gemini/antigravity-ide/brain/c9c5191e-e6b0-4ce5-bd33-b4853c155b77/settings_dark_mode_1787733409648.png)

---

## 4. Source Code Mapping & API References

For engineers and system administrators looking to customize or maintain the codebase, here is the file-to-endpoint structure:

### Frontend Components
- **Dashboard View**: [DashboardPage.jsx](file:///c:/Users/LENOVO/Downloads/learnwise_AI/learnwise-ai/frontend/src/pages/DashboardPage.jsx)
- **Roadmap Interactive Checklist**: [LearningPathPage.jsx](file:///c:/Users/LENOVO/Downloads/learnwise_AI/learnwise-ai/frontend/src/pages/LearningPathPage.jsx)
- **Dependency Network visualizer**: [SkillGraphPage.jsx](file:///c:/Users/LENOVO/Downloads/learnwise_AI/learnwise-ai/frontend/src/pages/SkillGraphPage.jsx)
- **Career Scenario form & charts**: [SimulatorPage.jsx](file:///c:/Users/LENOVO/Downloads/learnwise_AI/learnwise-ai/frontend/src/pages/SimulatorPage.jsx)
- **Diagnostics and Mistake Log form**: [LearningDoctorPage.jsx](file:///c:/Users/LENOVO/Downloads/learnwise_AI/learnwise-ai/frontend/src/pages/LearningDoctorPage.jsx)
- **Settings page & theme toggles**: [SettingsPage.jsx](file:///c:/Users/LENOVO/Downloads/learnwise_AI/learnwise-ai/frontend/src/pages/SettingsPage.jsx)

### Backend Services & Routers
- **Express Main Routing Entry**: [src/routes/index.js](file:///c:/Users/LENOVO/Downloads/learnwise_AI/learnwise-ai/backend/src/routes/index.js)
- **AI Service (LLM Interface)**: [src/services/aiService.js](file:///c:/Users/LENOVO/Downloads/learnwise_AI/learnwise-ai/backend/src/services/aiService.js)
- **Backward Learning Path generator**: [src/services/backwardLearningService.js](file:///c:/Users/LENOVO/Downloads/learnwise_AI/learnwise-ai/backend/src/services/backwardLearningService.js)
- **Dynamic roadmap adjuster**: [src/services/adaptiveRoadmapService.js](file:///c:/Users/LENOVO/Downloads/learnwise_AI/learnwise-ai/backend/src/services/adaptiveRoadmapService.js)
- **Doctor diagnosis & mistake tracker**: [src/services/learningDoctorService.js](file:///c:/Users/LENOVO/Downloads/learnwise_AI/learnwise-ai/backend/src/services/learningDoctorService.js)
- **Time Machine simulator**: [src/services/simulatorService.js](file:///c:/Users/LENOVO/Downloads/learnwise_AI/learnwise-ai/backend/src/services/simulatorService.js)
- **Bypass recommendations analyzer**: [src/services/dontLearnService.js](file:///c:/Users/LENOVO/Downloads/learnwise_AI/learnwise-ai/backend/src/services/dontLearnService.js)

### Supported Endpoints Mapping
- **Authentication**: `POST /auth/register`, `POST /auth/login`, `POST /auth/refresh`, `POST /auth/logout`
- **Onboarding Flow**:
  - `POST /onboarding/goal` (Goal entry analysis)
  - `POST /onboarding/clarify` (Onboarding questions generation)
  - `POST /onboarding/profile` (Save answers and generate quiz)
  - `POST /onboarding/complete` (Finalize profile and create path)
- **Dashboard Sub-resources**: `GET /dashboard/progress`, `GET /dashboard/skills`, `GET /dashboard/doctor`, `GET /dashboard/paths`
- **Career Simulator**: `POST /career/simulate` (Generate what-if predictions)
- **AI Learning Doctor**:
  - `POST /doctor/diagnose` (Analyze learning struggle block)
  - `POST /doctor/fix-plan` (Commit fix module to path)
  - `POST /doctor/mistakes` (Log error item)
