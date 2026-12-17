# JN CareerFlow

**Your career journey, organized.**

JN CareerFlow is a web-based job application tracking platform designed to help job seekers organize their job search activities in one place. It allows users to manage job applications, schedule interviews, take notes, monitor application progress, and gain insights into their career journey through a personalized dashboard.

The platform supports individual user accounts, allowing anyone to register and manage their own job search information privately.

## Features

### Authentication and Account Management

- User registration and login.
- Email verification.
- Secure authentication using JSON Web Tokens (JWT).
- Automatic access token refresh.
- User profile management.
- Logout confirmation modal.

### Job Application Management

- Create, view, update, and delete job applications.
- Track application statuses:
  - Wishlist
  - Applied
  - Assessment
  - Interview
  - Offer
  - Rejected
  - Withdrawn
- Store job details, company information, salary expectations, and application dates.
- Filter and organize applications.
- Search through application records.

### Interview Management

- Schedule and manage job interviews.
- Record interview types, dates, times, locations, meeting links, and interviewer details.
- Track interview statuses.
- View interviews through calendar and table layouts.
- Synchronize application statuses with scheduled interviews.

### Notes Management

- Create, edit, and delete personal notes.
- Organize notes using categories.
- Pin important notes.
- Associate notes with job applications.

### Dashboard and Analytics

- View an overview of job application activities.
- Monitor application status statistics.
- Track upcoming interviews.
- View recent job applications.
- Get a clearer picture of job search progress.

### Notifications

- Receive notifications for application updates.
- Get notified about interview scheduling, rescheduling, and status changes.
- View unread notification counts.
- Mark individual or all notifications as read.
- Delete notifications.

### Additional Features

- Global search functionality.
- Responsive application layout.
- Custom logout confirmation.
- Public Privacy Policy page.
- Custom 404 – Page Not Found page.

## Technology Stack

### Frontend

- React
- TypeScript
- Vite
- React Router DOM
- Axios
- CSS
- Lucide React
- Recharts

### Backend

- Python
- Django
- Django REST Framework
- Django REST Framework Simple JWT
- django-filter

### Database

- PostgreSQL

### Development Tools

- Git and GitHub
- Visual Studio Code
- npm
- Python Virtual Environment

## Project Structure

```text
JN-CareerFlow/
├── backend/
│   ├── accounts/
│   ├── applications/
│   ├── dashboard/
│   ├── job_interviews/
│   ├── notes/
│   ├── notifications/
│   └── config/
│
├── frontend/
│   ├── public/
│   └── src/
│       ├── components/
│       ├── contexts/
│       ├── pages/
│       ├── services/
│       └── styles/
│
└── README.md
```

## Getting Started

### Prerequisites

Make sure you have the following installed:

- Python
- Node.js and npm
- PostgreSQL
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/Feitannx/JN-CareerFlow.git
cd JN-CareerFlow
```

### 2. Backend Setup

Navigate to the backend directory:

```bash
cd backend
```

Create and activate a virtual environment:

```powershell
python -m venv .venv
.venv\Scripts\Activate.ps1
```

Install the backend dependencies:

```bash
pip install -r requirements.txt
```

Configure your environment variables and PostgreSQL database according to your local setup.

Apply database migrations:

```bash
python manage.py migrate
```

Start the Django development server:

```bash
python manage.py runserver
```

The backend API will be available at:

`http://127.0.0.1:8000/`

### 3. Frontend Setup

Open another terminal and navigate to the frontend directory:

```bash
cd frontend
```

Install the dependencies:

```bash
npm install
```

Configure the frontend API base URL in your `.env` file:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000/api
```

Start the Vite development server:

```bash
npm run dev
```

The frontend will be available at:

`http://localhost:5173/`

## Project Status

**Active Development**

JN CareerFlow is an ongoing personal development project. Core features for authentication, job application tracking, interview management, notes, dashboard analytics, notifications, and user profiles have been implemented.

Additional improvements, testing, and enhancements are planned as the project continues to develop.

## Developer

**Jerone Naling**

- GitHub: [@Feitannx](https://github.com/Feitannx)
- Portfolio: [jerone-naling.vercel.app](https://jerone-naling.vercel.app)

---

_JN CareerFlow – Your career journey, organized._
