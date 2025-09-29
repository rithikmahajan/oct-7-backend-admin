<!-- Use this file to provide workspace-specific custom instructions to Copilot. For more details, visit https://code.visualstudio.com/docs/copilot/copilot-customization#_use-a-githubcopilotinstructionsmd-file -->

# Yoraa Backend API - Copilot Instructions

## Project Overview
This is a Node.js backend API for the Yoraa e-commerce platform, built with Express.js and MongoDB. The project handles user authentication, product management, order processing, payments, and various other e-commerce functionalities.

## Project Setup Status

- [x] Repository cloned successfully
- [x] Copilot instructions file created
- [x] Project structure analyzed
- [ ] Dependencies installed
- [ ] Environment configuration verified
- [ ] Project compiled and tested
- [ ] Documentation updated

## Tech Stack
- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT, Firebase Auth
- **File Storage**: AWS S3
- **Payment Processing**: Razorpay
- **Email**: Nodemailer
- **SMS**: Twilio
- **Other Services**: Firebase Admin SDK, Google APIs

## Key Features
- User authentication and authorization
- Product catalog management
- Shopping cart and wishlist
- Order management
- Payment processing
- File upload to S3
- Push notifications
- Admin dashboard APIs
- Analytics integration
- Bulk upload functionality

## Development Guidelines
- Follow RESTful API conventions
- Use proper error handling middleware
- Validate all inputs using express-validator
- Implement proper authentication checks
- Use environment variables for sensitive data
- Follow the existing code structure and naming conventions
- Add proper logging using Morgan
- Handle async operations properly with try-catch blocks

## File Structure
- `/src/routes/` - API route definitions
- `/src/controllers/` - Business logic handlers
- `/src/models/` - MongoDB schema definitions
- `/src/middleware/` - Custom middleware functions
- `/src/services/` - External service integrations
- `/src/utils/` - Utility functions
- `/src/config/` - Configuration files
- `/src/database/` - Database connection and setup

## Environment Variables Required
- Database connection strings
- AWS S3 configuration
- Firebase configuration
- Razorpay keys
- JWT secrets
- Email service credentials
- Twilio credentials
