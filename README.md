# SkillNova AI: AI – Driven Competency Profiling and Career Enhancement Platform

## 1. Project Overview

SkillNova AI is an AI-powered career guidance and skill development platform designed to help students understand their technical competencies, explore suitable career opportunities and identify the skills they need to improve.

The system combines student academic information, technical skills, project experience, internships, certifications and resume information to generate a Unified Competency Profile. It uses machine learning, natural language processing and text similarity techniques to support career prediction, job compatibility assessment, skill gap analysis and personalized learning recommendations.

The platform also includes a centralized Student Dashboard and an AI Benchmark Dashboard to provide an overview of student career information and evaluate the performance of different machine learning models.

## 2. Problem Statement

Students often find it difficult to identify career opportunities that match their existing technical skills and academic background. Academic scores alone may not represent their complete technical capabilities, including practical experience, projects and certifications.

Students may also lack information about the skills required for particular job roles and the learning resources needed to improve their competencies.

SkillNova AI addresses these challenges by integrating student information, resume analysis, competency evaluation, career prediction, job matching and personalized learning into a single platform.

## 3. Project Objectives

- Develop a platform for student registration and profile management.
- Extract relevant technical information from uploaded resumes.
- Generate a Unified Competency Profile using student and resume information.
- Evaluate student competencies using a rule-based scoring mechanism.
- Predict suitable career roles using a machine learning model.
- Compare student skills with job-role requirements.
- Identify missing required and preferred skills.
- Calculate a skill Gap Index.
- Recommend relevant learning resources.
- Provide a structured learning roadmap with progress tracking.
- Compare machine learning models through an AI Benchmark Dashboard.

## 4. Key Features

### 4.1 Student Profile Management

Allows students to register, log in and maintain their personal, academic and career-related information, including CGPA, department, semester, DSA proficiency, technical skills, projects, internships and certifications.

### 4.2 Resume Analysis

Processes uploaded resumes in PDF and DOCX formats. It extracts relevant textual information and identifies technical skills using text-processing techniques, regular expressions and a Skill Alias Dictionary.

### 4.3 Unified Competency Profile

Combines student profile information and extracted resume skills into a consolidated competency representation. It provides domain-wise competency information across different technical areas.

### 4.4 Career Prediction

Uses a trained XGBoost model with 11 input features and 14 career classes to generate the top three suitable career recommendations with associated confidence scores.

### 4.5 Job Compatibility Analysis

Uses Term Frequency-Inverse Document Frequency (TF-IDF) and Cosine Similarity to compare student profile information with job descriptions and calculate compatibility scores.

### 4.6 Skill Gap Analysis

Compares existing student competencies with the requirements of a selected career role. It identifies matched skills, missing required skills and missing preferred skills, along with a Gap Index.

### 4.7 Personalized Learning Recommendations

Provides learning resources based on identified skill gaps and organizes them into a structured learning roadmap. Students can update their learning activity status and track progress.

### 4.8 Student Dashboard

Provides a centralized overview of student information, competency results, career predictions, job compatibility, skill gaps and learning progress.

### 4.9 AI Benchmark Dashboard

Provides an interface for comparing offline machine learning model performance and monitoring the processing time of supported application pipelines.

The offline benchmarking module compares six algorithms:

- Tuned XGBoost
- Default XGBoost
- Random Forest
- Support Vector Machine (SVM)
- Multi-Layer Perceptron (MLP)
- Logistic Regression

The dashboard presents evaluation measures such as accuracy, Macro F1-score, training time, inference latency and model size.

The pipeline monitoring section displays processing-time information for supported operations such as resume analysis, career prediction and learning path generation.

**Note:** Offline model benchmarking uses a synthetic dataset. Its evaluation results should not be interpreted as real-world student career prediction accuracy. Pipeline measurements represent application execution timings.

## 5. Technologies and Tools Used

| Category | Technologies |
|---|---|
| Frontend | React.js, Vite, JavaScript |
| UI and Styling | Tailwind CSS, CSS |
| Data Visualization | Recharts |
| Backend | Python, FastAPI |
| Database | PostgreSQL |
| ORM | SQLAlchemy |
| Database Migrations | Alembic |
| Machine Learning | XGBoost, Scikit-learn |
| Text Processing | Regex, spaCy, TF-IDF |
| Similarity Measurement | Cosine Similarity |
| Resume Processing | PyPDF2, DOCX processing |
| Authentication | JWT |
| Version Control | Git, GitHub |
| Development Tools | Visual Studio Code, Antigravity |

## 6. System Architecture

SkillNova AI follows a frontend-backend-database architecture.

1. **Frontend:** React.js provides the user interface and allows students to access the application's functionalities.
2. **Backend:** FastAPI handles application requests, data processing and communication between modules.
3. **Database:** PostgreSQL stores student information, competency details, career information, job-role requirements and learning resources.
4. **Machine Learning:** XGBoost is used for career prediction, while Scikit-learn supports text-based job matching.
5. **Resume Processing:** Document extraction and skill identification techniques process uploaded resumes.
6. **Recommendation System:** Skill gap information is used to prepare personalized learning recommendations.
7. **Dashboard:** Presents the information generated by the application's different modules.

## 7. Machine Learning and Processing Techniques

| Technique | Purpose |
|---|---|
| XGBoost | Career role prediction |
| Rule-Based Scoring | Competency evaluation |
| TF-IDF | Text representation |
| Cosine Similarity | Job compatibility calculation |
| Regular Expressions | Technical skill extraction |
| Skill Alias Dictionary | Skill normalization |
| spaCy | NLP-based text processing |

## 8. Project Structure

```text
Skill-Nova-AI/
│
├── backend/
│   ├── models/
│   ├── routers/
│   ├── services/
│   ├── ml/
│   │   └── benchmarking/
│   ├── tests/
│   ├── migrations/
│   └── requirements.txt
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   └── ...
│   └── package.json
│
├── screenshots/
│
├── README.md
└── .gitignore
```

*Note: This is a logical overview of the project structure. Refer to the actual repository for the complete directory and file names.*

## 9. Installation and Execution

### Prerequisites

- Python
- Node.js and npm
- PostgreSQL
- Git

### 9.1 Backend Setup

Open a terminal and navigate to the backend directory:

```bash
cd backend
```

Create a Python virtual environment:

```bash
python -m venv venv
```

Activate it on Windows:

```bash
venv\Scripts\activate
```

Install the required dependencies:

```bash
pip install -r requirements.txt
```

Configure the PostgreSQL database connection and required environment variables according to the project's configuration.

Run database migrations using the project's configured Alembic setup, if required.

Start the FastAPI application:

```bash
uvicorn main:app --reload
```

Backend address:

```text
http://127.0.0.1:8000
```

API documentation:

```text
http://127.0.0.1:8000/docs
```

### 9.2 Frontend Setup

Open another terminal and navigate to the frontend directory:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Frontend address:

```text
http://localhost:5173
```

*Note: Use the actual configured startup commands and environment variables in your project. Never publish database passwords, API keys or authentication secrets.*

## 10. Application Screenshots

The `screenshots` directory contains screenshots of the implemented SkillNova AI application.

The following interfaces are included:

1. Student Dashboard
2. Student Profile
3. Resume Analysis
4. Unified Competency Profile
5. Career Prediction
6. Job Compatibility Analysis
7. Skill Gap Analysis
8. Personalized Learning Roadmap
9. AI Benchmark Dashboard

## 11. Future Enhancements

- Evaluate career prediction using larger and more diverse real-world student datasets.
- Expand job-role information and technical skill requirements.
- Improve the coverage of learning resources.
- Enhance personalized recommendations using student learning progress.
- Support additional career domains and professional roles.
- Improve the evaluation and monitoring of AI-based modules.

## 12. Conclusion

SkillNova AI integrates student profile management, resume analysis, competency evaluation, career prediction, job compatibility assessment and personalized learning recommendations into a unified application.

By combining machine learning, text-processing techniques and structured competency assessment, the platform helps students understand their existing technical abilities, explore relevant career opportunities and identify the skills required for further development. The Student Dashboard and AI Benchmark Dashboard provide additional facilities for accessing application information and examining model and pipeline performance.

The project aims to provide students with a structured and accessible approach to career planning and continuous skill development.
