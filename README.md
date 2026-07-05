con# Digital Crime Portal

A modern, full-stack web application designed to facilitate the reporting and tracking of digital crimes. The platform allows citizens to securely file complaints, track the status of their cases, and view their complaint history.

## 🚀 Features

- **User Authentication**: Secure user registration and login system.
- **File Complaints**: Easy-to-use form to report digital crimes, with support for file uploads (evidence).
- **Track Cases**: Users can track the real-time progress and status of their filed complaints.
- **Dashboard**: A centralized interface to view complaint history and specific case details.
- **Protected Routes**: Ensures that sensitive information and reporting tools are only accessible to authenticated users.

## 🛠️ Tech Stack

**Frontend:**
- [React](https://react.dev/) (v19)
- [Vite](https://vitejs.dev/) - Next Generation Frontend Tooling
- [React Router DOM](https://reactrouter.com/) - Declarative routing
- Context API - Application state management
- [Axios](https://axios-http.com/) - Promise-based HTTP client

**Backend:**
- [Node.js](https://nodejs.org/) & [Express.js](https://expressjs.com/)
- [MongoDB](https://www.mongodb.com/) & [Mongoose](https://mongoosejs.com/) - Database and Object Data Modeling (ODM)
- [Multer](https://github.com/expressjs/multer) - Middleware for handling `multipart/form-data` (evidence file uploads)
- [CORS](https://github.com/expressjs/cors) & [Dotenv](https://github.com/motdotla/dotenv)

## 📁 Project Structure

The repository contains both the frontend and backend code within a single project folder:

- `/src`: Contains the React frontend code (Components, Contexts, styling, etc.)
- `/server`: Contains the Node.js/Express backend code (Mongoose Models, API Routes, etc.)
- `/public`: Static assets

## 🚦 Getting Started

Follow these instructions to get a copy of the project up and running on your local machine for development and testing.

### Prerequisites

- [Node.js](https://nodejs.org/) installed on your machine
- [MongoDB](https://www.mongodb.com/) running locally or a MongoDB Atlas cluster URI

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/your-username/digital-crime-portal.git
   cd digital-crime-portal
   ```

2. **Install Frontend Dependencies:**
   Run the following command in the root directory:
   ```bash
   npm install
   ```

3. **Install Backend Dependencies:**
   Navigate to the server folder and install dependencies:
   ```bash
   cd server
   npm install
   cd ..
   ```

4. **Environment Variables:**
   - Create a `.env` file inside the `server` directory.
   - Add the required environment variables (e.g., `MONGO_URI`, `PORT`, `JWT_SECRET`).

### Running the Application

You will need two terminal windows to run both the frontend and backend simultaneously.

**1. Start the Backend Server:**
```bash
cd server
node index.js
# or npm start if configured
```

**2. Start the Frontend Development Server:**
```bash
# In the root directory
npm run dev
```

The React app will typically be available at `http://localhost:5173/`, communicating with your backend API.

## 🤝 Contributing

Contributions, issues, and feature requests are welcome!

## Special Thanks

- [Avinash Patel](https://github.com/Avinash231216221005)
- [Chidrup Shrimali](https://github.com/Lord-Chidrup)


## 📝 License

This project is open-source and available under the ISC License.
