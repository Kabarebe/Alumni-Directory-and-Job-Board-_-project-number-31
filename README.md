# AlumniConnect – Alumni Directory and Job Board

## 1. Project Overview

**AlumniConnect** is a web-based Alumni Directory and Job Board system designed to connect university alumni, support professional networking, and provide a platform for sharing employment opportunities.

The system enables alumni to create profiles, discover fellow graduates, publish job opportunities, and apply for available positions. Administrators can manage alumni verification and monitor platform activities.

The project aims to strengthen alumni connections and improve access to employment opportunities through an integrated digital platform.

## 2. Project Objectives

- Develop a centralized directory of university alumni.
- Allow alumni to search and connect with fellow graduates.
- Provide a platform for verified alumni to publish job opportunities.
- Enable alumni to apply for available jobs.
- Allow job owners to review applications and update application statuses.
- Provide administrators with tools to manage alumni verification.
- Generate analytics about alumni distribution across employers.

## 3. Main Features

### Alumni Directory
- Alumni registration and authentication.
- Alumni profiles containing names, graduation years, and employers.
- Search alumni by name.
- Filter alumni by graduation year.
- View alumni directory information.

### Job Board
- Verified alumni can publish job opportunities.
- Jobs include titles, companies, and application deadlines.
- View available job opportunities.
- Search and explore published jobs.
- Edit and delete jobs according to ownership permissions.
- Automatically close applications after the deadline.

### Job Applications
- Alumni can apply for available jobs.
- Prevent duplicate applications.
- View submitted applications.
- Job owners can view applications received.
- Job owners can update application statuses:
  - Pending
  - Reviewed
  - Accepted
  - Rejected

### Administration
- Administrator authentication and role-based access.
- Verify and unverify alumni accounts.
- Manage alumni and job opportunities.
- View alumni analytics.

### Analytics
- Display alumni distribution by employer.
- Retrieve analytics through the backend API.

## 4. Technologies Used

| Component | Technology |
|---|---|
| Frontend | Next.js and React |
| Programming Language | JavaScript |
| Styling | CSS |
| Backend | Python and Django |
| API | Django REST Framework |
| Database | Supabase (PostgreSQL) |
| Authentication | Supabase Auth |
| Development Environment | Visual Studio Code |

## 5. Project Structure

```text
Alumni_Directory_Job_Board/
│
├── backend/
│   ├── manage.py
│   └── ...
│
├── frontend/
│   ├── src/
│   │   └── app/
│   ├── public/
│   ├── package.json
│   └── ...
│
├── .gitignore
└── README.md
```

## 6. Getting Started

### Prerequisites

Install the following tools:

- Python 3.12 or compatible version
- Node.js and npm
- Visual Studio Code
- A Supabase project

### Backend Setup

1. Open the project in Visual Studio Code.
2. Open a terminal in the backend directory.
3. Activate your Python virtual environment.
4. Install the backend dependencies from `requirements.txt`, if provided.
5. Configure the required environment variables.
6. Start the Django development server.

```bash
python manage.py runserver
```

Backend API:

```text
http://127.0.0.1:8000/api/
```

### Frontend Setup

1. Open another terminal.
2. Navigate to the frontend directory.
3. Install dependencies.

```bash
npm install
```

4. Configure the frontend environment variables.
5. Start the development server.

```bash
npm run dev
```

Open the application at:

```text
http://localhost:3000
```

## 7. Database and Authentication

The application uses Supabase for PostgreSQL database services and user authentication.

Database tables support:

- Alumni profiles
- User profiles and roles
- Job opportunities
- Job applications

Environment variables and database credentials must be configured privately. Never publish secret keys or passwords in the repository.

## 8. Access Control

The system implements role-based access:

- **Alumni:** Manage profiles, browse the directory, apply for jobs, and view their applications.
- **Verified Alumni:** Have additional permission to publish job opportunities.
- **Job Owners:** Manage their own job posts and review applications received.
- **Administrators:** Manage alumni verification and administrative activities.


## 9. Project Purpose

This project was developed as an academic software development project in the field of Business Information Technology.

It demonstrates the application of web development, database management, API development, authentication, access control, and data analytics to solve a practical problem in alumni networking and employment opportunities.


## 10. CREDENTIALS
ROLE       EMAIL                            PASSWORD    
ADMIN     akanakeza179@gmail.com            11111111
ALUMNI    kabarebedenis038@gmail.com        Kabarebe@2004
ALUMNI    ihirwedarcy235@gmail.com          ihirwe@2007


