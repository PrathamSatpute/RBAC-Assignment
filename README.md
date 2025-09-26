# Store Ratings Application

A full-stack web application that allows users to submit ratings for stores with role-based access control.

## Features

### User Roles
- **System Administrator**: Full access to manage users, stores, and view analytics
- **Normal User**: Can browse stores, submit ratings, and manage account
- **Store Owner**: Can view ratings for their stores and manage store information

### Key Functionalities
- User authentication and authorization with JWT
- Role-based access control
- Store management and browsing
- Rating system (1-5 stars)
- Admin dashboard with statistics
- Form validation and error handling
- Responsive design with Tailwind CSS

## Tech Stack

### Backend
- **Framework**: Express.js
- **Database**: PostgreSQL
- **Authentication**: JWT (JSON Web Tokens)
- **Security**: Helmet, CORS, bcryptjs
- **Validation**: express-validator

### Frontend
- **Framework**: React.js
- **Routing**: React Router DOM
- **State Management**: React Context API
- **Styling**: Tailwind CSS
- **HTTP Client**: Axios
- **Forms**: React Hook Form
- **Notifications**: React Toastify

## Prerequisites

Before running this application, make sure you have the following installed:
- Node.js (v14 or higher)
- PostgreSQL (v12 or higher)
- npm or yarn

## Installation & Setup

### 1. Clone the repository
```bash
git clone <repository-url>
cd FullStack Assignment
```

### 2. Install dependencies
```bash
# Install root dependencies
npm install

# Install all dependencies (root, server, and client)
npm run install-all
```

### 3. Database Setup

#### Create PostgreSQL Database
```sql
-- Connect to PostgreSQL and create database
CREATE DATABASE store_ratings_db;

-- Create user (optional)
CREATE USER store_user WITH PASSWORD 'your_password';
GRANT ALL PRIVILEGES ON DATABASE store_ratings_db TO store_user;
```

#### Initialize Database Schema
```bash
# Connect to your PostgreSQL database and run the SQL script
psql -U your_username -d store_ratings_db -f server/config/init.sql
```

### 4. Environment Configuration

Create a `.env` file in the `server` directory:

```env
# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_NAME=store_ratings_db
DB_USER=your_username
DB_PASSWORD=your_password

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_here_make_it_long_and_secure
JWT_EXPIRE=7d

# Server Configuration
PORT=5000
NODE_ENV=development
```

### 5. Run the Application

#### Development Mode (Recommended)
```bash
# Run both server and client concurrently
npm run dev
```

This will start:
- Backend server on http://localhost:5000
- Frontend React app on http://localhost:3000

#### Production Mode
```bash
# Build the React app
npm run build

# Start the server
npm start
```

## Default Admin Account

A default admin account is created automatically:
- **Email**: admin@store-ratings.com
- **Password**: admin123!

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `PUT /api/auth/password` - Update password
- `GET /api/auth/profile` - Get user profile

### Users (Admin only)
- `GET /api/users` - Get all users with pagination and search
- `GET /api/users/:id` - Get user by ID
- `POST /api/users` - Create new user
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user

### Stores
- `GET /api/stores` - Get all stores with ratings
- `GET /api/stores/:id` - Get store by ID
- `POST /api/stores` - Create new store (Admin only)
- `PUT /api/stores/:id` - Update store (Admin only)
- `DELETE /api/stores/:id` - Delete store (Admin only)

### Ratings
- `POST /api/ratings/:storeId` - Submit/update rating
- `GET /api/ratings/:storeId/my-rating` - Get user's rating for store
- `GET /api/ratings/store/:storeId` - Get all ratings for store
- `DELETE /api/ratings/:storeId` - Delete user's rating

### Dashboard
- `GET /api/dashboard/admin` - Admin dashboard statistics
- `GET /api/dashboard/store-owner` - Store owner dashboard
- `GET /api/dashboard/user` - User dashboard

## Database Schema

### Users Table
- `id` (Primary Key)
- `name` (20-60 characters)
- `email` (Unique)
- `password` (Hashed)
- `address` (Max 400 characters)
- `role` (admin, user, store_owner)
- `created_at`, `updated_at`

### Stores Table
- `id` (Primary Key)
- `name`
- `email` (Unique)
- `address`
- `owner_id` (Foreign Key to Users)
- `created_at`, `updated_at`

### Ratings Table
- `id` (Primary Key)
- `user_id` (Foreign Key to Users)
- `store_id` (Foreign Key to Stores)
- `rating` (1-5)
- `created_at`, `updated_at`
- Unique constraint on (user_id, store_id)

## Form Validation Rules

### User Registration/Update
- **Name**: 20-60 characters
- **Email**: Valid email format
- **Password**: 8-16 characters, at least one uppercase letter and one special character
- **Address**: Maximum 400 characters

### Rating Submission
- **Rating**: Integer between 1 and 5

## Security Features

- Password hashing with bcryptjs
- JWT token authentication
- Role-based access control
- Input validation and sanitization
- CORS configuration
- Security headers with Helmet

## Development Notes

- The application uses React Context for state management
- All API calls are handled through Axios with interceptors
- Form validation is implemented using React Hook Form
- Toast notifications provide user feedback
- Responsive design works on mobile and desktop
- Loading states and error handling throughout the app

## Troubleshooting

### Common Issues

1. **Database Connection Error**
   - Ensure PostgreSQL is running
   - Check database credentials in `.env` file
   - Verify database exists and schema is initialized

2. **Port Already in Use**
   - Change PORT in `.env` file
   - Kill existing processes using the port

3. **Build Errors**
   - Clear node_modules and reinstall dependencies
   - Check Node.js version compatibility

4. **Authentication Issues**
   - Verify JWT_SECRET is set in `.env`
   - Check token expiration settings

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License.
