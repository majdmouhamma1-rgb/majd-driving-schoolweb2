# Majd Driving School - DriveSmart

## CSCI426 - Advanced Web Programming
### Phase 2 - Fall 2026-2027

## Project Description

DriveSmart is a full-stack web application that helps students
prepare for their driving license examination through interactive
traffic sign quizzes.

## Live Links

- Website: https://majdmouhamma1-rgb.github.io/majd-driving-schoolweb2/
- Backend: https://majd-driving-schoolweb2-production.up.railway.app/
- GitHub: https://github.com/majdmouhamma1-rgb/majd-driving-schoolweb2

## Screenshots

### Administrator dashboard

The dashboard shows quiz totals, pass and fail counts, and each student's average score.

![Administrator dashboard showing 25 questions and two completed quizzes](screenshots/phase2-admin-dashboard.webp)

### Add a driving question

Administrators can preview a traffic sign, enter four options, and select the correct answer.

![Add New Question form with a traffic sign preview and four answer fields](screenshots/phase2-add-question.webp)

## Technologies Used

- React.js
- Vite
- HTML and CSS
- Node.js
- Express.js
- MySQL
- JWT Authentication
- bcrypt
- Git and GitHub
- GitHub Pages
- Railway

## Student Features

- Account registration and login
- Random quizzes with 10 questions
- Traffic sign identification
- Automatic score calculation
- Pass or fail evaluation
- Personal dashboard
- Quiz history and performance statistics
- Persistent login

## Administrator Features

- Administrator dashboard
- Student performance monitoring
- Create new questions
- Read existing questions
- Update questions
- Delete questions
- Search questions
- View quiz statistics

## Database Structure

The MySQL database contains four tables:

- users
- questions
- results
- quiz_attempts

Foreign keys connect users to their quiz attempts and results.

## Security

- Password hashing using bcrypt
- JWT-based authentication
- Role-based access control
- Protected routes
- Input validation
- Parameterized SQL queries
- Server-side quiz scoring
- Duplicate submission prevention
- Environment variables for credentials

## Local Installation

Clone the repository:

    git clone https://github.com/majdmouhamma1-rgb/majd-driving-schoolweb2.git

Install frontend dependencies:

    npm install

Install backend dependencies:

    cd backend
    npm install

Create a backend/.env file containing:

    PORT=5000
    DATABASE_URL=your_mysql_connection_url
    JWT_SECRET=your_secure_random_secret

Initialize an empty MySQL database:

    node database/setup.js
    node database/seed.js

Also execute database/attempts.sql in the MySQL database.

Start the backend:

    npm start

Open another terminal in the project root:

    npm run dev

## Deployment

The frontend is hosted on GitHub Pages.
The backend and MySQL database are hosted on Railway.

## Future Improvements

- Email notifications
- Additional driving questions
- Advanced performance charts
- Password recovery
- Multiple difficulty levels

## Academic Purpose

This project was developed for CSCI426 Advanced Web Programming
at Lebanese International University.
