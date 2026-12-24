# JobTrack – Your Career, In Motion

A full-stack MERN application designed to help job seekers organize and manage their job search in one place.

## About the Project

JobTrack is a job application management platform that aims to make the job search process easier and more organized.

It provides a user-friendly interface and a backend API for managing user accounts and job application information.

The application is built using the MERN stack: MongoDB, Express.js, React.js and Node.js.

## Problem Statement

Job seekers often apply to multiple companies and struggle to remember application details, statuses and follow-ups.

JobTrack aims to provide a centralized platform to organize this information and make job searching more manageable.

## Features

Include only features that are actually implemented and tested.

- User registration and login.
- Secure password hashing.
- JWT-based authentication.
- Responsive registration and login interface.
- Job application management.
- Application status tracking.
- Backend REST APIs.
- MongoDB database integration.
- Input validation and error handling.

## Technologies Used

**Frontend**
- React.js
- JavaScript
- HTML5
- CSS3
- Vite

**Backend**
- Node.js
- Express.js
- REST APIs
- JWT Authentication
- bcrypt

**Database**
- MongoDB Atlas
- Mongoose

**Development Tools**
- Visual Studio Code
- Git and GitHub
- Code0 VS Code Extension
- Postman (if used)

## Application Architecture

```text
JobTrack/
│
├── frontend/
│   ├── src/
│   ├── public/
│   └── package.json
│
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── tests/
│   ├── utils/
│   ├── app.js
│   ├── server.js
│   └── package.json
│
├── .gitignore
└── README.md
```

## Installation and Setup

### Prerequisites

- Node.js and npm
- MongoDB Atlas account
- Git
- Visual Studio Code

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd JobTrack
```

### 2. Install backend dependencies

```bash
cd backend
npm install
```

### 3. Configure environment variables

Create a `.env` file inside the backend folder.

Add the following configuration using your own private credentials:

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=YOUR_MONGODB_ATLAS_CONNECTION_STRING
JWT_SECRET=YOUR_PRIVATE_RANDOM_SECRET
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173,http://127.0.0.1:5173
```

Never upload your `.env` file or private credentials to GitHub.

### 4. Start the backend

```bash
cd backend
npm run dev
```

### 5. Start the frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the local URL displayed in the terminal, usually:

```text
http://localhost:5173
```

## Testing

The following workflows should be tested before submission:

- User registration with valid details.
- Registration with invalid details.
- Duplicate email handling.
- User login with correct credentials.
- Login with incorrect credentials.
- MongoDB database operations.
- API error handling.
- Responsive interface on mobile devices.

## Screenshots and Demonstration

Add screenshots of the actual working application here.

Suggested screenshots:
1. Registration page.
2. Login page.
3. Dashboard.
4. Job application management page.
5. Application status tracking.

**Live Demo:** [Add deployment URL after deployment]

**GitHub Repository:** [Add public repository URL]

## AI Development Experience – Code0

Code0 was used during the development process to assist with understanding the application, development, debugging and improving code quality.

### Development Activities

Document the actual activities performed using Code0:

| No. | Development Activity | How Code0 Helped | Independent Verification / Outcome |
|---|---|---|---|
| 1 | Project understanding | [Describe actual use] | [What you checked] |
| 2 | Frontend development | [Describe actual use] | [What you checked] |
| 3 | Backend API development | [Describe actual use] | [What you checked] |
| 4 | MongoDB integration and debugging | [Describe actual use] | [What you checked] |
| 5 | Testing and code improvement | [Describe actual use] | [What you checked] |

Code0 assisted with development tasks, while the implementation and generated code were reviewed and tested independently.

## Known Limitations

- [Mention any remaining limitations honestly.]
- [Mention any features that are not yet implemented.]

## Future Improvements

- Email notifications for application updates.
- Interview scheduling and reminders.
- Analytics dashboard for job applications.
- Resume management.
- Advanced job search and filtering.

## Author

**Dimpal Umakant Mangrulkar**

Electronics and Telecommunication Engineering Student

GitHub: [Add your GitHub profile URL]

LinkedIn: [Add your LinkedIn profile URL]

---

Thank you for checking out JobTrack!
