# SkillNova AI: AI – Driven Competency Profiling and Career Enhancement Platform

## Architecture Overview

SkillNova AI is a full-stack, AI-powered career guidance and skill development platform designed to help students understand their competencies, explore suitable career opportunities, identify skill gaps, and follow personalized learning roadmaps.

The platform analyzes student profile information and resumes to assess competencies, predict suitable career roles, evaluate job compatibility, and recommend learning resources for skill improvement.

## Problem Statement

Students often face difficulties identifying career opportunities that match their existing skills and academic backgrounds. They may also find it challenging to evaluate their competencies, understand job requirements, identify missing skills, and select appropriate learning resources.

SkillNova AI addresses these challenges by providing an integrated platform for competency assessment, career prediction, job compatibility analysis, skill gap identification, and personalized learning recommendations.

## Objectives

- To develop a platform for student profile management.
- To analyze resumes and extract relevant skills and information.
- To assess student competencies across different technical and professional domains.
- To predict suitable career roles using machine learning.
- To analyze compatibility between student skills and job requirements.
- To identify missing skills and calculate a skill gap index.
- To recommend personalized learning resources and roadmaps.
- To provide an interactive dashboard for monitoring student information and progress.

## Key Features

### 1. Student Dashboard
Provides an overview of student information, competencies, career recommendations, and learning progress.

### 2. Student Profile
Maintains student details, academic information, technical skills, projects, internships, certifications, and career interests.

### 3. Resume Analysis
Processes uploaded resumes and extracts relevant information, including skills and other career-related details.

### 4. Unified Competency Profile
Combines information from student profiles and resume analysis to assess competencies across different domains.

### 5. Career Prediction
Uses an XGBoost machine learning model to predict suitable career roles based on 11 input features. The system supports 14 career classes and displays the top three predicted career roles with confidence scores.

### 6. Job Compatibility Analysis
Uses Term Frequency–Inverse Document Frequency (TF-IDF) and cosine similarity to compare student skills with job-role requirements and calculate compatibility scores.

### 7. Skill Gap Analysis
Identifies matched and missing skills by comparing student competencies with the requirements of selected career roles. It also calculates a Skill Gap Index.

### 8. Personalized Learning Roadmap
Provides learning recommendations and resources based on identified skill gaps to help students improve their competencies.

### 9. AI Benchmark Dashboard
Provides an experimental comparison of multiple machine learning models, including:

- Tuned XGBoost
- Default XGBoost
- Random Forest
- Support Vector Machine (SVM)
- Multi-Layer Perceptron (MLP)
- Logistic Regression

The benchmark dashboard presents evaluation measures such as accuracy, Macro F1-score, training time, inference latency, and model size. It also provides pipeline timing information for supported application operations.

**Note:** The offline model benchmarking uses a synthetic dataset for experimental comparison. Its results should not be interpreted as verified real-world model performance.

## Technologies and Tools Used

| Category | Technologies |
|---|---|
| Frontend | React, Vite, JavaScript |
| UI and Styling | Tailwind CSS, CSS |
| Data Visualization | Recharts |
| Animations | Framer Motion |
| Backend | Python, FastAPI |
| Database | PostgreSQL |
| ORM | SQLAlchemy |
| Database Migrations | Alembic |
| Machine Learning | XGBoost, Scikit-learn |
| Resume Processing | PDF/DOCX text extraction, Regex |
| Text Processing | NLP techniques, Skill Alias Dictionary |
| Job Matching | TF-IDF, Cosine Similarity |
| Development Tools | Visual Studio Code, Git, GitHub |

## System Architecture

SkillNova AI follows a full-stack architecture consisting of three major layers:

### Frontend Layer
The React-based frontend provides an interactive interface for students to manage profiles, upload resumes, view competency results, explore career predictions, analyze job compatibility, and access learning recommendations.

### Backend Layer
The FastAPI backend handles application requests, processes student and resume information, executes machine learning operations, performs competency assessments, and communicates with the database.

### Database Layer
PostgreSQL stores student information, academic details, competency-related data, career information, job-role requirements, and learning resources. SQLAlchemy is used for database interactions, while Alembic manages database schema migrations.

## Machine Learning and Analysis Techniques

| Technique | Application |
|---|---|
| XGBoost | Career role prediction |
| Scikit-learn | Machine learning model development and evaluation |
| TF-IDF | Text representation for job matching |
| Cosine Similarity | Job compatibility calculation |
| Regex and Skill Alias Dictionary | Resume information and skill extraction |
| Rule-Based Scoring | Competency assessment |
| Skill Gap Analysis | Identification of missing skills |

## Project Screenshots

The following screenshots demonstrate the main modules and functionalities of SkillNova AI.

### 1. Student Dashboard

![Student Dashboard](screenshots/dashboard.png)

### 2. Student Profile

![Student Profile](screenshots/student_profile.png)

### 3. Resume Analysis

![Resume Analysis](screenshots/resume_analysis.png)

### 4. Unified Competency Profile

![Unified Competency Profile](screenshots/competency_profile.png)

### 5. Career Prediction

![Career Prediction](screenshots/career_prediction.png)

### 6. Job Compatibility Analysis

![Job Compatibility Analysis](screenshots/job_matching.png)

### 7. Skill Gap Analysis

![Skill Gap Analysis](screenshots/skill_gap.png)

### 8. Personalized Learning Roadmap

![Personalized Learning Roadmap](screenshots/learning_path.png)

### 9. AI Benchmark Dashboard

![AI Benchmark Dashboard](screenshots/ai_benchmark_dashboard.png)

## Installation and Execution

### Prerequisites

- Python
- Node.js and npm
- PostgreSQL
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/vishalsagar0573-cmyk/Skill-Nova-AI.git
cd Skill-Nova-AI
```

### 2. Backend Setup

Navigate to the backend directory:

```bash
cd backend
```

Create a virtual environment:

```bash
python -m venv venv
```

Activate the virtual environment on Windows:

```bash
venv\Scripts\activate
```

Install the required dependencies:

```bash
pip install -r requirements.txt
```

Configure the PostgreSQL database connection using the project's environment configuration.

Run the backend using the appropriate FastAPI application entry point configured in the project.

### 3. Frontend Setup

Open another terminal and navigate to the frontend directory:

```bash
cd frontend
```

Install the required packages:

```bash
npm install
```

Start the frontend development server:

```bash
npm run dev
```

**Note:** Update the directory names and backend startup command if they differ from the actual project structure.

## Future Enhancements

- Improve career prediction using larger and more diverse datasets.
- Expand the collection of career roles and job requirements.
- Integrate additional learning resources.
- Improve the accuracy and coverage of resume skill extraction.
- Enhance personalized learning recommendations.
- Extend model evaluation using real-world datasets.

## Conclusion

SkillNova AI provides an integrated approach to student competency assessment and career guidance. By combining resume analysis, machine learning-based career prediction, job compatibility analysis, skill gap identification, and personalized learning recommendations, the platform helps students understand their existing capabilities and plan their future skill development.

The system aims to support informed career decisions and continuous professional development.

## Project Repository

GitHub: https://github.com/vishalsagar0573-cmyk/Skill-Nova-AI
