# Route Zero API

Backend API for the Route Zero fleet management platform. Built with Express.js and MongoDB.

## Features

- **Authentication:** AWS Cognito integration with JWT tokens
- **User Management:** User profiles and organization membership
- **Organizations:** Multi-tenant organization management
- **Modules:** Configurable feature modules per organization
- **Route Zero Services:**
  - Vehicle types management
  - Tractor units with battery specifications
  - Energy consumption models
  - Cargo types
- **Email Service:** Transactional emails via Resend
- **File Uploads:** UploadThing integration

## Tech Stack

- **Runtime:** Node.js with TypeScript
- **Framework:** Express.js 5
- **Database:** MongoDB with Mongoose
- **Auth:** AWS Cognito + JWT
- **Validation:** Zod
- **Email:** Resend + React Email
- **File Storage:** UploadThing

## Getting Started

### Prerequisites

- Node.js 18+
- MongoDB (local or Atlas)
- AWS Cognito User Pool (for auth)

### Installation

```bash
npm install
```

### Environment Variables

Create a `.env` file in the root directory:

```env
NODE_ENV=development
PORT=4000
MONGO_URI=mongodb://localhost:27017/route-zero
JWT_SECRET=your_jwt_secret
CORS_ORIGIN=http://localhost:3000

# AWS Cognito
AWS_REGION=your_region
COGNITO_USER_POOL_ID=your_pool_id
COGNITO_CLIENT_ID=your_client_id
COGNITO_CLIENT_SECRET=your_client_secret

# Email (Resend)
RESEND_API_KEY=your_resend_key
EMAIL_FROM=Your App <noreply@yourdomain.com>

# File Uploads
UPLOADTHING_TOKEN=your_uploadthing_token
```

### Development

```bash
npm run dev
```

The server will start at `http://localhost:4000`.

### Build

```bash
npm run build
```

### Production

```bash
npm start
```

## API Structure

```
/api
├── /auth              # Authentication (login, register, refresh)
├── /users             # User management
├── /organizations     # Organization CRUD
├── /modules           # Module configuration
├── /invitations       # User invitations
└── /route-zero        # Fleet management
    ├── /vehicle-types
    ├── /tractor-units
    ├── /energy-models
    └── /cargo-types
```

## Project Structure

```
src/
├── auth/              # Authentication logic
├── config/            # Environment and DB config
├── invitation/        # Invitation management
├── middleware/        # Auth, validation, error handling
├── modules/           # Module management
├── organization/      # Organization management
├── routes/            # API route definitions
├── services/
│   ├── email/        # Email templates and sending
│   └── route-zero/   # Fleet management services
├── user/             # User management
└── utils/            # Helpers and utilities
```

## License

Private