# Altitude Prep API Documentation

## Overview

The Altitude Prep API is a comprehensive backend service for an aviation test platform built with Node.js, Express.js, and MongoDB.

## Base URL

```
http://localhost:5000/api
```

## Health Check

- **GET** `/api/health` - Basic health check
- **GET** `/api/health/detailed` - Detailed health check with system metrics

## Authentication

All protected routes require a Bearer token in the Authorization header:

```
Authorization: Bearer <your-jwt-token>
```

## API Endpoints

### Authentication Routes (`/api/auth`)

#### Register User

- **POST** `/api/auth/register`
- **Access**: Public
- **Body**:
  ```json
  {
  	"email": "user@example.com",
  	"password": "SecurePass123!",
  	"fullName": "John Doe"
  }
  ```
- **Response**:
  ```json
  {
    "success": true,
    "message": "User registered successfully",
    "data": {
      "user": {
        "id": "user_id",
        "email": "user@example.com",
        "fullName": "John Doe",
        "role": "student",
        "subscription": {...},
        "stats": {...}
      },
      "token": "jwt_token",
      "refreshToken": "refresh_token"
    },
    "timestamp": "2024-01-01T00:00:00.000Z"
  }
  ```

#### Login User

- **POST** `/api/auth/login`
- **Access**: Public
- **Body**:
  ```json
  {
  	"email": "user@example.com",
  	"password": "SecurePass123!"
  }
  ```

#### Get Current User

- **GET** `/api/auth/me`
- **Access**: Private
- **Headers**: `Authorization: Bearer <token>`

#### Update Profile

- **PUT** `/api/auth/profile`
- **Access**: Private
- **Body**:
  ```json
  {
  	"fullName": "Updated Name",
  	"avatar": "https://example.com/avatar.jpg"
  }
  ```

#### Change Password

- **PUT** `/api/auth/password`
- **Access**: Private
- **Body**:
  ```json
  {
  	"currentPassword": "OldPass123!",
  	"newPassword": "NewPass123!"
  }
  ```

#### Refresh Token

- **POST** `/api/auth/refresh`
- **Access**: Public
- **Body**:
  ```json
  {
  	"refreshToken": "refresh_token"
  }
  ```

#### Logout

- **POST** `/api/auth/logout`
- **Access**: Private

### User Routes (`/api/users`)

#### Get User Profile

- **GET** `/api/users/profile`
- **Access**: Private

#### Update User Preferences

- **PUT** `/api/users/preferences`
- **Access**: Private
- **Body**:
  ```json
  {
  	"notifications": {
  		"email": true,
  		"push": false
  	},
  	"testSettings": {
  		"difficulty": "medium",
  		"timeLimit": 60
  	}
  }
  ```

### Test Routes (`/api/tests`)

#### Get Test Templates

- **GET** `/api/tests/templates`
- **Access**: Public
- **Query Parameters**:
  - `type`: Test type filter
  - `subjects`: Comma-separated subject IDs
  - `difficulty`: Difficulty level filter
  - `page`: Page number (default: 1)
  - `limit`: Items per page (default: 20)

#### Get Test Template by ID

- **GET** `/api/tests/templates/:id`
- **Access**: Public

#### Create Test from Template

- **POST** `/api/tests/create`
- **Access**: Private
- **Body**:
  ```json
  {
  	"templateId": "template_id",
  	"customSettings": {
  		"timeLimit": 90,
  		"questionCount": 50
  	}
  }
  ```

#### Submit Test Answer

- **POST** `/api/tests/:id/answer`
- **Access**: Private
- **Body**:
  ```json
  {
  	"questionId": "question_id",
  	"answer": "selected_answer"
  }
  ```

#### Complete Test

- **POST** `/api/tests/:id/complete`
- **Access**: Private

#### Get Test Results

- **GET** `/api/tests/:id/results`
- **Access**: Private

### Question Routes (`/api/questions`)

#### Get Subjects

- **GET** `/api/questions/subjects`
- **Access**: Public

#### Get Topics by Subject

- **GET** `/api/questions/subjects/:subjectId/topics`
- **Access**: Public

#### Search Questions

- **GET** `/api/questions/search`
- **Access**: Public
- **Query Parameters**:
  - `q`: Search query
  - `subject`: Subject ID filter
  - `topic`: Topic ID filter
  - `difficulty`: Difficulty filter
  - `page`: Page number
  - `limit`: Items per page

#### Get Question by ID

- **GET** `/api/questions/:id`
- **Access**: Public

### Subscription Routes (`/api/subscriptions`)

#### Get Subscription Plans

- **GET** `/api/subscriptions/plans`
- **Access**: Public

#### Get User Subscription

- **GET** `/api/subscriptions/me`
- **Access**: Private

#### Check Subscription Status

- **GET** `/api/subscriptions/status`
- **Access**: Private

### Admin Routes (`/api/admin`)

#### Get Admin Dashboard

- **GET** `/api/admin/dashboard`
- **Access**: Private (Admin only)

#### Get All Users

- **GET** `/api/admin/users`
- **Access**: Private (Admin only)
- **Query Parameters**:
  - `page`: Page number
  - `limit`: Items per page
  - `search`: Search term
  - `role`: Role filter
  - `status`: Status filter

#### Get User by ID

- **GET** `/api/admin/users/:id`
- **Access**: Private (Admin only)

#### Update User

- **PUT** `/api/admin/users/:id`
- **Access**: Private (Admin only)
- **Body**:
  ```json
  {
  	"fullName": "Updated Name",
  	"email": "updated@example.com",
  	"role": "admin",
  	"isActive": true
  }
  ```

#### Delete User

- **DELETE** `/api/admin/users/:id`
- **Access**: Private (Admin only)

#### Get All Questions

- **GET** `/api/admin/questions`
- **Access**: Private (Admin only)

#### Get All Tests

- **GET** `/api/admin/tests`
- **Access**: Private (Admin only)

#### Get System Analytics

- **GET** `/api/admin/analytics`
- **Access**: Private (Admin only)
- **Query Parameters**:
  - `period`: Time period (7d, 30d, 90d)

## Error Responses

All error responses follow this format:

```json
{
	"success": false,
	"message": "Error description",
	"errors": [
		{
			"field": "fieldName",
			"message": "Validation error message"
		}
	],
	"timestamp": "2024-01-01T00:00:00.000Z"
}
```

### Common HTTP Status Codes

- `200` - Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `429` - Too Many Requests
- `500` - Internal Server Error

## Rate Limiting

- **Limit**: 100 requests per 15 minutes per IP
- **Headers**: Rate limit information is included in response headers

## Security Features

- JWT-based authentication
- Password strength validation
- Input sanitization
- CORS protection
- Helmet security headers
- Rate limiting
- XSS protection
- NoSQL injection prevention

## Environment Variables

See `env.example` for required environment variables.

## Getting Started

1. Install dependencies: `npm install`
2. Copy `env.example` to `.env` and configure
3. Start the server: `npm run dev`
4. The API will be available at `http://localhost:5000`
