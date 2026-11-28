
# Mini E-Commerce API

A RESTful API for a mini e-commerce system built with Node.js, Express.js, and MySQL.

## Features

- User registration and login
- Password hashing with bcrypt
- JWT authentication
- Role-based authorization (Admin and User)
- Category management (CRUD)
- Product management (CRUD)
- Product search and filtering
- MySQL database integration

## Technologies Used

- Node.js
- Express.js
- MySQL
- JavaScript
- JWT (JSON Web Token)
- bcrypt


## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/Lyhour2006/mini_ecommerce_api.git
```

### 2. Navigate to the project folder

```bash
cd mini_ecommerce_api
```

### 3. Install dependencies

```bash
npm install
```

### 4. Configure environment variables

Create a `.env` file in the project root directory.

Add the following variables:

```env
port=3000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=mini_ecommerce
JWT_SECRET=your_jwt_secret
```

Replace the example values with your own local configuration.

### 5. Set up the database

Import the `database.sql` file into your MySQL server.

### 6. Start the application

```bash
npm run dev
```

If you don't have a development script, use:

```bash
node server.js
```

## API Endpoints

Base URL: `http://localhost:3000`

### Authentication

| Method | Endpoint | Description | Access |
|---|---|---|---|
| POST | `/api/users/register` | Register a new user | Public |
| POST | `/api/users/login` | Login user | Public |

### Categories

| Method | Endpoint | Description | Access |
|---|---|---|---|
| GET | `/api/categories` | Get all categories | Public |
| GET | `/api/categories/:id` | Get category by ID | Public |
| POST | `/api/categories` | Create category | Admin |
| PUT | `/api/categories/:id` | Update category | Admin |
| DELETE | `/api/categories/:id` | Delete category | Admin |

### Products

| Method | Endpoint | Description | Access |
|---|---|---|---|
| GET | `/api/products` | Get all products | Public |
| GET | `/api/products/:id` | Get product by ID | Public |
| POST | `/api/products` | Create product | Admin |
| PUT | `/api/products/:id` | Update product | Admin |
| DELETE | `/api/products/:id` | Delete product | Admin |

## Authentication

Protected endpoints require a JWT access token.

Add the following header to your request:

```text
Authorization: Bearer YOUR_JWT_TOKEN
```

Admin-only endpoints require an authenticated user with the admin role.

