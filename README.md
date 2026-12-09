# BlogSphere Backend – REST API

The backend application for **BlogSphere**, a full-stack blog management platform. Built using Node.js, Express.js, and MySQL, this REST API handles user authentication, blog management, image uploads, and database operations.

## 🚀 Features

- RESTful API architecture.
- User registration and login.
- JWT-based authentication.
- Password hashing using bcryptjs.
- Create, read, update, and delete blog posts.
- Image upload using Multer.
- MySQL database integration.
- Input validation and error handling.
- Environment-based configuration.
- CORS support for frontend integration.

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| Node.js | JavaScript runtime |
| Express.js | Backend framework |
| MySQL | Relational database |
| MySQL2 | MySQL database connection |
| JWT | Authentication |
| bcryptjs | Password hashing |
| Multer | Image upload handling |
| dotenv | Environment configuration |
| CORS | Cross-origin resource sharing |
| Nodemon | Development server |

## 📁 Project Structure

```text
Blog-Backend/
│
├── config/
│   └── db.js
│
├── controllers/
│   ├── authController.js
│   └── blogController.js
│
├── middleware/
│   ├── authMiddleware.js
│   └── upload.js
│
├── routes/
│   ├── authRoutes.js
│   └── blogRoutes.js
│
├── uploads/
│   └── .gitkeep
│
├── .env
├── .env.example
├── .gitignore
├── package.json
├── package-lock.json
├── server.js
└── README.md
```

## ⚙️ Installation and Setup

### 1. Clone the Repository

```bash
git clone YOUR_BACKEND_GITHUB_REPOSITORY_URL
cd Blog-Backend
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env` file in the backend root directory.

```env
PORT=5000
CLIENT_URL=http://localhost:5173

DB_HOST=your_database_host
DB_USER=your_database_user
DB_PASSWORD=your_database_password
DB_NAME=blogsphere
DB_PORT=4000

JWT_SECRET=your_strong_random_secret
JWT_EXPIRES_IN=1d
```

Replace the database values with your actual MySQL or TiDB Cloud credentials.

**Important:** Never upload your actual `.env` file or database credentials to GitHub.

### 4. Database Setup

Create a database named `blogsphere`.

```sql
CREATE DATABASE blogsphere;
USE blogsphere;
```

#### Blogs Table

```sql
CREATE TABLE blogs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    category VARCHAR(100) DEFAULT 'General',
    image VARCHAR(500),
    author VARCHAR(100) DEFAULT 'Admin',
    publish_date DATE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP
);
```

#### Users Table

```sql
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### 5. Run the Backend Server

Development mode:

```bash
npm run dev
```

Production mode:

```bash
npm start
```

Backend server:

```text
http://localhost:5000
```

## 🔗 API Endpoints

### Authentication APIs

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register a new user |
| POST | `/api/auth/login` | Authenticate user |
| GET | `/api/auth/me` | Get authenticated user |

### Blog APIs

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/blogs` | Retrieve all blog posts |
| GET | `/api/blogs/:id` | Retrieve a blog by ID |
| POST | `/api/blogs` | Create a new blog |
| PUT | `/api/blogs/:id` | Update an existing blog |
| DELETE | `/api/blogs/:id` | Delete a blog |

### Image Upload

Uploaded blog images are stored in the `uploads/` directory.

Image URL example:

```text
http://localhost:5000/uploads/example-image.jpg
```

The upload middleware validates supported image formats and file size.

## 🔐 Authentication and Security

- JWT tokens for authenticated requests.
- Password hashing using bcryptjs.
- Protected routes using authentication middleware.
- Environment variables for sensitive configuration.
- Image file type and size validation.
- CORS configuration for frontend communication.

**Note:** The frontend route protection does not replace backend authentication. Apply authentication middleware to blog creation, update, and deletion routes.

## 🔌 Frontend Integration

The BlogSphere frontend is maintained in a separate repository.

Frontend technology:
- React.js
- Vite
- Tailwind CSS
- Axios
- React Router DOM
- Framer Motion

Configure the frontend API base URL:

```javascript
import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:5000/api",
});

export default API;
```

## 🌐 Project Repositories

- **Frontend Repository:** YOUR_FRONTEND_GITHUB_REPOSITORY_URL
- **Backend Repository:** YOUR_BACKEND_GITHUB_REPOSITORY_URL

## 🚀 Future Enhancements

- Role-based authorization.
- Blog ownership management.
- Pagination and advanced filtering.
- Comments and likes.
- Cloud-based image storage.
- API documentation using Swagger.
- Improved logging and testing.

## 👨‍💻 Author

**Jothikumar R**

Aspiring Full Stack Developer

- GitHub: https://github.com/https://github.com/Jothikumar10
- LinkedIn: https://www.linkedin.com/in/jothikumar-r-437b67259

## 📄 License

This project is developed for educational, internship assessment, and portfolio purposes.

---

**BlogSphere Backend – Powering Stories That Inspire.**
