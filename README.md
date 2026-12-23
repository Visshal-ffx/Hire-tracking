About The Project

HireTrack is a web-based Recruitment and Applicant Tracking System designed to simplify and streamline the hiring process.

Recruitment teams often receive applications through job portals, emails and referrals. Managing candidate resumes, interview schedules and application statuses across different platforms can become difficult and time-consuming.

HireTrack provides a centralized recruitment workspace where recruiters can publish job openings, manage candidate applications, review resumes, schedule interviews and track candidates throughout the recruitment process.

Candidates can explore available opportunities, submit applications and monitor their application progress through a dedicated dashboard.

The platform aims to make recruitment more organized, efficient, transparent and manageable.

Project Information

Details

Information

Project Name

HireTrack

Project Number

09

Project Type

Website Development

Project Category

Recruitment Management

Organization

Big Bucks Innovation Private Limited

Project Duration

15 Days

Application Type

Full-Stack Web Application

Project Status

In Development

Development Methodology

Agile / Iterative Development

Project Objectives

Develop a centralized recruitment management platform.

Simplify job publishing and application management.

Provide candidates with an easy application experience.

Enable recruiters to review and manage candidate profiles.

Implement secure resume upload and storage.

Track candidates through different recruitment stages.

Provide interview scheduling and management.

Display recruitment analytics through dashboards.

Maintain secure authentication and role-based access.

Deliver a responsive application for desktop, tablet and mobile devices.

Core Features

1. User Authentication and Authorization

Secure user registration and login.

Candidate and recruiter accounts.

Password hashing.

Role-Based Access Control (RBAC).

Protected application routes.

Secure logout and session management.

2. Job Management

Create and publish job openings.

Update job descriptions.

Manage job eligibility criteria.

Add required technical skills.

Close or remove job openings.

Browse available opportunities.

Search and filter jobs.

3. Candidate Management

Candidate profile creation.

Personal information management.

Educational qualification details.

Technical skills and experience.

Resume upload.

Candidate application history.

4. Application Management

Apply for published job openings.

Submit candidate information.

Upload resumes.

Track application status.

View application history.

Prevent duplicate applications where applicable.

Manage candidate application records.

5. Recruitment Pipeline

HireTrack provides a structured recruitment workflow.

Stage

Description

Applied

Candidate submits an application.

Under Review

Recruiter reviews the candidate profile.

Shortlisted

Candidate is selected for the next stage.

Interview Scheduled

Interview date and time are confirmed.

Interview Completed

Interview process is completed.

Selected

Candidate is selected for the position.

Rejected

Candidate application is rejected.

6. Interview Management

Schedule candidate interviews.

Set interview dates and times.

Specify interview mode.

Assign interviewers.

Maintain interview information.

Update interview status.

7. Recruiter Dashboard

The recruiter dashboard provides an overview of recruitment activities.

Total job openings.

Active job openings.

Total applications.

Applications under review.

Shortlisted candidates.

Scheduled interviews.

Selected candidates.

Rejected applications.

Stage-wise recruitment statistics.

8. Candidate Dashboard

Candidates can access:

Personal profile.

Available job openings.

Applied jobs.

Application status.

Interview information.

Application history.

Technology Stack

The following technology stack follows the recommended architecture in the Big Bucks Innovation project brief.

Frontend

Technology

Purpose

React.js / Next.js

Frontend application

HTML5

Application structure

CSS3

Styling and layouts

JavaScript / TypeScript

Application logic

Figma

UI/UX planning

Backend

Technology

Purpose

Node.js

Backend runtime

Express.js

Backend framework

REST APIs

Frontend-backend communication

Database

Technology

Purpose

PostgreSQL

Primary relational database

MySQL

Alternative database

SQL

Database queries

Authentication and Security

Secure password hashing.

JWT or session-based authentication.

Role-Based Access Control.

Server-side input validation.

Protected API endpoints.

Cloud and Storage

Technology

Purpose

AWS

Cloud deployment

AWS S3

Secure resume storage

Environment Variables

Configuration and secret management

Development and Testing Tools

Tool

Purpose

Google Antigravity

AI-assisted development

GitHub

Version control and collaboration

Postman

API testing

Figma

UI/UX design

VS Code

Code editing

Suitable testing tools

Functional and automated testing

System Architecture

HireTrack follows a modular full-stack architecture.

              HIRETRACK APPLICATION
                       |
          +------------+------------+
          |                         |
     CANDIDATE PORTAL          RECRUITER PORTAL
          |                         |
          +------------+------------+
                       |
                 FRONTEND LAYER
                 React / Next.js
                       |
                 REST API LAYER
                 Node.js + Express
                       |
             AUTHENTICATION & RBAC
                       |
          +------------+------------+
          |                         |
     DATABASE LAYER            STORAGE LAYER
      PostgreSQL                 AWS S3
          |                         |
          +------------+------------+
                       |
                APPLICATION DATA

Architecture Components

Frontend Layer: Handles user interfaces, dashboards, forms and application interactions.

Backend Layer: Processes business logic, authentication, API requests and recruitment workflows.

Database Layer: Stores candidate information, job details, applications, interview schedules and recruiter records.

Storage Layer: Securely stores uploaded resume files.

Authentication Layer: Controls user identity, permissions and protected resources.

Database Design

The database is designed around the major entities of the recruitment process.

Table

Purpose

Users

Stores authentication and account information

Candidates

Stores candidate profile information

Recruiters

Stores recruiter information

Jobs

Stores job opening details

Applications

Stores candidate job applications

Resumes

Stores resume metadata and file references

Interviews

Stores interview schedules

Recruiter_Notes

Stores authorised recruiter notes

Main Database Relationships

One candidate can submit multiple applications.

One job can receive multiple applications.

Each application belongs to a candidate and a job.

An application can have interview records.

Recruiters can manage authorised job openings.

Resume records are associated with candidates or applications as appropriate.

The final ER diagram will document the complete relationships, primary keys, foreign keys and database constraints.

Project Folder Structure

Recommended repository structure:

HireTrack/
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── layouts/
│   │   ├── hooks/
│   │   ├── services/
│   │   ├── context/
│   │   ├── utils/
│   │   └── App.jsx
│   └── package.json
│
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── validators/
│   │   ├── utils/
│   │   └── server.js
│   └── package.json
│
├── database/
│   ├── migrations/
│   ├── seeds/
│   └── schema.sql
│
├── docs/
│   ├── SRS.md
│   ├── ER-Diagram/
│   ├── User-Flows/
│   ├── Wireframes/
│   ├── API-Documentation.md
│   └── Testing-Report.md
│
├── tests/
│
├── .gitignore
├── .env.example
└── README.md

This is the proposed structure. Adjust it to match the actual implementation.

Installation and Setup

Follow these steps to run the project locally.

Prerequisites

Install the following software:

Node.js (LTS version).

npm.

PostgreSQL or MySQL.

Git.

GitHub account.

Postman (recommended).

Step 1: Clone the Repository

git clone YOUR_GITHUB_REPOSITORY_URL

Navigate into the project:

cd HireTrack

Step 2: Install Frontend Dependencies

cd frontend
npm install

Step 3: Install Backend Dependencies

Open another terminal:

cd backend
npm install

Step 4: Configure Environment Variables

Create a .env file inside the backend directory.

Example:

PORT=5000
NODE_ENV=development

DATABASE_URL=your_database_connection_string

JWT_SECRET=your_secure_random_secret

AWS_ACCESS_KEY_ID=your_aws_access_key
AWS_SECRET_ACCESS_KEY=your_aws_secret_key
AWS_REGION=your_aws_region
AWS_S3_BUCKET=your_bucket_name

CLIENT_URL=http://localhost:3000

Use the actual environment variables required by your implementation.

Important: Never upload the real .env file, passwords, AWS credentials or secret keys to GitHub.

Step 5: Configure the Database

Create a PostgreSQL or MySQL database.

Configure the database connection.

Execute the required migrations.

Add synthetic demonstration data if needed.

Verify the database connection.

Step 6: Start the Backend

cd backend
npm run dev

Expected local backend address:

http://localhost:5000

Step 7: Start the Frontend

cd frontend
npm run dev

For a standard Vite frontend, the default address is:

http://localhost:5173

For Next.js, the default address is usually:

http://localhost:3000

The actual commands and ports depend on the configured project scripts.

API Documentation

The backend uses REST API architecture.

The following is the planned API structure. Actual endpoints should be documented as they are implemented.

Authentication

Method

Endpoint

Purpose

POST

/api/auth/register

Register user

POST

/api/auth/login

Authenticate user

POST

/api/auth/logout

Logout user

GET

/api/auth/me

Get current user

Job Management

Method

Endpoint

Purpose

GET

/api/jobs

Get published jobs

GET

/api/jobs/:id

Get job details

POST

/api/jobs

Create job

PUT

/api/jobs/:id

Update job

DELETE

/api/jobs/:id

Delete or close job

Candidate Management

Method

Endpoint

Purpose

GET

/api/candidates

Get authorised candidates

GET

/api/candidates/:id

Get candidate profile

PUT

/api/candidates/:id

Update candidate profile

POST

/api/candidates/resume

Upload resume

Application Management

Method

Endpoint

Purpose

GET

/api/applications

Get authorised applications

POST

/api/applications

Submit application

GET

/api/applications/:id

Get application details

PATCH

/api/applications/:id/stage

Update application stage

Interview Management

Method

Endpoint

Purpose

GET

/api/interviews

Get authorised interviews

POST

/api/interviews

Schedule interview

PUT

/api/interviews/:id

Update interview

DELETE

/api/interviews/:id

Cancel interview

All endpoints must enforce authentication, authorisation, validation and record ownership.

Security Standards

Security is a mandatory requirement of HireTrack.

The application must follow these standards:

Secure password hashing.

Authentication and role-based authorisation.

Backend API validation.

Secure resume uploads.

File type and file size restrictions.

Database constraints.

Protection against SQL injection.

Appropriate protection against XSS and CSRF.

Secure environment variables.

Restricted access to candidate records.

Secure cloud storage configuration.

Proper error handling.

Candidate personal information and uploaded resumes must not be accessible to unauthorised users.

Responsive Design Standards

HireTrack must support:

Desktop screens.

Laptop screens.

Tablet screens.

Mobile screens.

All major application pages must maintain proper layouts, readable typography, accessible controls and consistent navigation.

Testing Strategy

Testing is performed throughout development.

Testing Type

Description

Functional Testing

Verify all major application features

API Testing

Verify REST API requests and responses

Authentication Testing

Verify login and access control

Database Testing

Verify data relationships and integrity

File Upload Testing

Verify resume validation and storage

Responsive Testing

Verify different screen sizes

Security Testing

Verify application permissions and security

Integration Testing

Verify frontend and backend communication

Important Test Scenarios

Candidate registration and login.

Recruiter login and job publishing.

Candidate application submission.

Resume upload validation.

Duplicate application prevention.

Application stage updates.

Interview scheduling.

Role-based permissions.

Search and filtering.

Invalid input handling.

Responsive dashboard layouts.

Test execution results and identified defects must be documented.

Development Timeline

The project follows the suggested 15-day development schedule from the Big Bucks Innovation project brief.

Days

Development Activities

Day 1–2

Project planning and requirements

Day 3–4

UI/UX design, ER diagram and API planning

Day 5–7

Database, frontend and backend development

Day 8–10

Core workflows and integration

Day 11–12

Testing and bug fixing

Day 13

Application deployment

Day 14–15

Documentation and final presentation

Project Team

Role

Responsibility

Project Manager

Project planning and coordination

UI/UX Designer

Interface design and wireframes

Frontend Developer

Frontend implementation

Backend Developer

API and business logic

Database / QA Engineer

Database design and testing

Team Members: Add the actual names of your project team here.

Final Submission Requirements

The completed project must include:

Working HireTrack application.

Deployment URL.

Team GitHub repository.

Software Requirements Specification (SRS).

User-flow diagram.

Interface wireframes.

Database ER diagram.

API documentation.

Test cases and execution results.

Testing report.

README documentation.

Environment configuration instructions.

Deployment instructions.

Final project presentation.

Live application demonstration.

Future Enhancements

The following are possible future improvements and are not mandatory requirements of the initial project scope.

AI-assisted resume screening.

Automated candidate-job matching.

Interview feedback analytics.

Email notifications.

Advanced recruitment analytics.

Interview calendar integration.

Automated application reminders.

Project Status

Current Status: In Development

Development progress will be updated as each project milestone is completed.

Organization

BIG BUCKS INNOVATION PRIVATE LIMITED

Website Development Project

Project 09 – HireTrack: Recruitment and Applicant Tracking System

License

This project is developed as part of the Big Bucks Innovation Website Development Project.

Add the applicable license or usage terms before making the repository publicly reusable.

<p align="center">   <strong>HireTrack – Making Recruitment Smarter, Simpler and More Organized.</strong>   <br/>   Built with dedication by the HireTrack Development Team. </p>
