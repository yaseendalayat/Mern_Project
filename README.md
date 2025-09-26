# Agent Management System

A MERN stack application for managing agents and distributing lists among them.

## Features

- Admin User Login
- Agent Creation & Management
- Uploading and Distributing Lists (CSV/Excel)

## Tech Stack

- MongoDB: Database
- Express.js: Backend framework
- React.js: Frontend library
- Node.js: Runtime environment
- Tailwind CSS: Styling

## Prerequisites

- Node.js (v14 or higher)
- MongoDB (local or Atlas)

## Setup Instructions

1. Clone the repository

2. Install dependencies
   ```
   npm install
   ```

3. Create a `.env` file in the root directory with the following variables:
   ```
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/agent-management
   JWT_SECRET=your_jwt_secret_key
   ```

4. Start the development server
   ```
   # Start the backend server
   npm run dev:server
   
   # In a separate terminal, start the frontend
   npm run dev
   ```

5. Create an admin user
   
   Make a POST request to `http://localhost:5000/api/auth/register` with the following body:
   ```json
   {
     "email": "admin@example.com",
     "password": "password123"
   }
   ```

6. Access the application at `http://localhost:5173`

## Usage

1. **Login**: Use the admin credentials to log in.
2. **Manage Agents**: Add, view, and delete agents.
3. **Upload Lists**: Upload CSV or Excel files with the required columns (FirstName, Phone, Notes).
4. **View Distributed Lists**: See how lists are distributed among agents.

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register admin user
- `POST /api/auth/login` - Login

### Agents
- `GET /api/agents` - Get all agents
- `POST /api/agents` - Create a new agent
- `GET /api/agents/:id` - Get agent by ID
- `PUT /api/agents/:id` - Update agent
- `DELETE /api/agents/:id` - Delete agent

### Lists
- `POST /api/lists/upload` - Upload and distribute list
- `GET /api/lists` - Get all lists
- `GET /api/lists/agent/:agentId` - Get lists for a specific agent

## CSV Format

The CSV file should have the following columns:
- FirstName (Text)
- Phone (Number)
- Notes (Text)

Example:
```
FirstName,Phone,Notes
John,1234567890,Follow up next week
Jane,9876543210,Interested in product A
```

## List Distribution Logic

- Lists are distributed equally among all agents
- If the total number of items is not divisible by the number of agents, the remaining items are distributed sequentially

## License

MIT