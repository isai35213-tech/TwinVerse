# TwinVerse – Industrial IoT Digital Twin Monitoring System

 Project Description

TwinVerse is an Industrial IoT-based Digital Twin Monitoring System developed to monitor industrial machines, analyze machine conditions, identify potential risks, and improve machine monitoring and management.

The application provides a centralized dashboard to monitor machine parameters such as temperature, vibration, and pressure.

##  Features

- Interactive Industrial Monitoring Dashboard
- Machine Management (Add, View, Edit, Delete)
- Real-Time Machine Parameter Monitoring (when connected to live data sources)
- Temperature, Vibration, and Pressure Monitoring
- Machine Risk-Level Identification (Low, Normal, High)
- Machine Status Monitoring
- 3D/Digital Twin Visualization (include only if implemented)
- Analytics and Data Visualization
- Machine Alerts and Notifications
- Role-Based Access Control (RBAC)
- User Authentication and Authorization

##  Technologies Used

### Frontend
- React.js
- JavaScript
- HTML5
- CSS3
- Vite
- Axios
- Recharts
- Lucide React

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- JSON Web Token (JWT)
- bcryptjs

### Tools
- Visual Studio Code
- Git
- GitHub
- MongoDB

##  Application Architecture

TwinVerse follows the MERN stack architecture.

```text
TwinVerse
│
├── frontend
│   ├── src
│   ├── public
│   └── package.json
│
├── backend
│   ├── models
│   ├── routes
│   ├── middleware
│   ├── server.js
│   └── package.json
│
└── README.md
```

### Architecture Flow

1. Users interact with the React frontend.
2. Axios sends API requests to the Express backend.
3. Backend processes requests and communicates with MongoDB.
4. MongoDB stores machine and user information.
5. API responses are displayed on the dashboard.

##  Installation and Setup

### Prerequisites

- Node.js
- npm
- MongoDB
- Git

### Step 1: Clone Repository

```bash
git clone https://github.com/isai35213-tech/TwinVerse.git
cd TwinVerse



### Step 2: Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/twinverse
JWT_SECRET=your_secret_key
```

Start backend:

```bash
npm run dev
```

### Step 3: Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

### Step 4: Open Application

Open the local URL displayed in the terminal, usually:

http://localhost:5173

## 📊 Application Modules

1. Dashboard – Displays machine monitoring information.
2. Machine Management – Manage industrial machine details.
3. Digital Twin – Visual representation of machine information.
4. Analytics – Displays machine performance data.
5. Alerts – Shows abnormal machine conditions.
6. User Management – Manages users and access permissions.

##  AI Development Experience – Code0

Code0 was used as an AI development assistant during the development of TwinVerse.

It helped improve the development process through code suggestions, debugging assistance, technical explanations, and implementation guidance.

### Specific AI-Assisted Tasks

1. React frontend component development and dashboard structure.
2. Express.js backend API development for machine management.
3. JWT authentication and Role-Based Access Control implementation guidance.
4. Machine monitoring, risk-level logic, and Digital Twin development assistance.
5. Debugging errors and improving frontend-backend integration.

## Screenshots and Demo

Add screenshots of your actual application inside a folder named `screenshots`.

Example:

```markdown
![TwinVerse Dashboard](screenshots/dashboard.png)
```

Recommended screenshots:
- Dashboard
- Machine Management
- Digital Twin
- Analytics
- Alerts
- Login and User Management

## Project Objective

The main objective of TwinVerse is to provide an efficient industrial machine monitoring solution using modern web technologies and Digital Twin concepts.

##  Developer

**Developed as an Industrial IoT and Digital Twin project.**

GitHub:GitHub: https://github.com/isai35213-tech/TwinVerse 
