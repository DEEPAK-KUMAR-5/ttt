# Altitude Prep Backend API

Backend API for Altitude Prep - Aviation Test Platform built with Node.js, Express, and MongoDB.

## Features

- **User Authentication & Authorization**: JWT-based auth with role-based access control
- **Subscription Management**: Flexible subscription tiers with usage limits
- **Test Management**: Create, take, and manage aviation tests
- **Question Bank**: Comprehensive question management system
- **Real-time Test Sessions**: Live test tracking with timers
- **Analytics & Reporting**: Detailed test results and performance metrics
- **Admin Panel**: Complete admin functionality for content management

## Tech Stack

- **Runtime**: Node.js 18+
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT with refresh tokens
- **Validation**: Express Validator
- **Security**: Helmet, CORS, Rate Limiting, XSS Protection
- **Environment**: dotenv

## API Endpoints

### Authentication

- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/profile` - Update user profile
- `PUT /api/auth/password` - Change password
- `POST /api/auth/refresh` - Refresh token
- `POST /api/auth/logout` - User logout

### Tests

- `GET /api/tests/templates` - Get test templates
- `GET /api/tests/templates/:id` - Get template by ID
- `POST /api/tests/create` - Create new test
- `GET /api/tests/:id` - Get test by ID
- `POST /api/tests/:id/answer` - Submit answer
- `POST /api/tests/:id/navigate` - Navigate to question
- `POST /api/tests/:id/complete` - Complete test
- `POST /api/tests/:id/abandon` - Abandon test
- `GET /api/tests/:id/results` - Get test results
- `GET /api/tests/history` - Get user's test history

### Questions

- `GET /api/questions/subjects` - Get all subjects
- `GET /api/questions/subjects/:id/topics` - Get topics by subject
- `GET /api/questions/search` - Search questions
- `GET /api/questions/:id` - Get question by ID

### Subscriptions

- `GET /api/subscriptions/plans` - Get subscription plans
- `GET /api/subscriptions/me` - Get user subscription
- `GET /api/subscriptions/status` - Check subscription status

### Admin

- `GET /api/admin/dashboard` - Get admin dashboard stats

## Environment Variables

Create a `.env` file in the server directory:

```env
# Server Configuration
NODE_ENV=development
PORT=5000

# Database
MONGODB_URI=mongodb://localhost:27017/altitude_prep

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-here
JWT_EXPIRE=7d
JWT_REFRESH_SECRET=your-super-secret-refresh-key-here
JWT_REFRESH_EXPIRE=30d

# Frontend URL
FRONTEND_URL=http://localhost:3000

# Subscription Configuration
TRIAL_PERIOD_DAYS=7
FREE_TIER_TESTS_PER_MONTH=5
BASIC_TIER_TESTS_PER_MONTH=50
PREMIUM_TIER_TESTS_PER_MONTH=unlimited
```

## Installation

1. Install dependencies:

```bash
npm install
```

2. Set up environment variables:

```bash
cp env.example .env
# Edit .env with your configuration
```

3. Start the development server:

```bash
npm run dev
```

4. Start the production server:

```bash
npm start
```

## Database Models

### User

- Authentication and profile information
- Subscription details
- Test statistics and preferences

### Test

- Test instances with questions and answers
- Real-time tracking and completion
- Results calculation

### Question

- Question bank with options and explanations
- Subject and topic categorization
- Review and approval workflow

### Subscription

- Subscription tiers and features
- Usage tracking and limits
- Payment integration (future)

## Security Features

- **JWT Authentication**: Secure token-based authentication
- **Rate Limiting**: Prevent API abuse
- **Input Validation**: Comprehensive request validation
- **XSS Protection**: Cross-site scripting prevention
- **CORS**: Cross-origin resource sharing configuration
- **Helmet**: Security headers
- **MongoDB Sanitization**: NoSQL injection prevention

## Subscription Tiers

### Free Tier

- 5 tests per month
- Basic features
- Community support

### Basic Tier

- 50 tests per month
- Custom tests
- Export results
- Email support

### Premium Tier

- Unlimited tests
- Advanced analytics
- Priority support
- API access
- All features

## Development

### Project Structure

```
server/
├── src/
│   ├── config/          # Database and app configuration
│   ├── controllers/     # Route controllers
│   ├── middleware/      # Custom middleware
│   ├── models/          # Database models
│   ├── routes/          # API routes
│   ├── services/        # Business logic
│   ├── utils/           # Utility functions
│   └── app.js           # Express app setup
├── package.json
└── README.md
```

### Scripts

- `npm start` - Start production server
- `npm run dev` - Start development server with nodemon
- `npm test` - Run tests
- `npm run lint` - Run ESLint
- `npm run lint:fix` - Fix ESLint errors

## Deployment

The backend is designed to be deployed on Render or similar platforms.

1. Connect your GitHub repository
2. Set environment variables
3. Deploy automatically on push to main branch

## API Documentation

The API follows RESTful conventions and returns JSON responses with consistent structure:

```json
{
	"success": true,
	"message": "Operation successful",
	"data": {
		// Response data
	}
}
```

Error responses:

```json
{
	"success": false,
	"message": "Error description",
	"errors": [
		// Validation errors
	]
}
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

MIT License - see LICENSE file for details







