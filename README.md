You are building a production-ready web application that simplifies A2P 10DLC compliance and onboarding for Twilio messaging.

The goal of the application is to allow businesses to easily complete the required Twilio A2P registration steps without needing to understand telecom compliance.

The app should guide the user through a step-by-step onboarding wizard that collects all required information and automatically submits it to Twilio using the Twilio API.

Tech Stack
Use the following stack:

Frontend:
React (Next.js)
TypeScript
TailwindCSS
React Hook Form
Zod validation

Backend:
Node.js
Express API routes
Twilio Node SDK
PostgreSQL database
Prisma ORM

Authentication:
Auth via email login or OAuth (Clerk or NextAuth)

Deployment:
Docker compatible
Environment variables for Twilio credentials

Application Name:
A2P Onboarding Manager

Core Features
Build the following features:

1. User Account System
Users can create accounts and manage multiple brands and campaigns.

Database Models:
User
Organization
Brand
Campaign
MessagingUseCase

Relationships:
User -> Organization
Organization -> multiple Brands
Brand -> multiple Campaigns

2. A2P Registration Wizard

Create a multi-step onboarding wizard that collects:

Business Information
- Legal business name
- EIN
- Country
- Address
- Business type
- Website
- Industry

Contact Information
- Contact name
- email
- phone

Messaging Campaign Information
- Campaign description
- Message samples (3 examples)
- Opt-in method description
- Opt-out flow
- Help response message
- Use case type (marketing, notifications, authentication, etc)

Traffic Information
- Estimated message volume
- Number pool
- Local vs toll-free

Each step should:
- validate inputs
- auto-save progress
- show completion status

3. Twilio Integration

Use the Twilio API to:

Create Brand Registration
Create A2P Campaign
Link phone numbers to campaigns
Check approval status

Create a Twilio service layer:

services/twilioService.ts

Functions should include:

registerBrand()
createCampaign()
submitCampaign()
checkCampaignStatus()
linkPhoneNumber()

Handle API errors and status updates.

4. Compliance Helper

Build a compliance validation engine that checks:

Required opt-in language
STOP / HELP messaging compliance
Message sample formatting
Use-case mismatch
Website presence
Privacy policy presence

Display warnings before submission.

5. Dashboard

Create a dashboard where users can:

View brand status
View campaign approval status
View phone number assignments
See compliance warnings
Submit updates if rejected

Include status badges:

Pending
Under Review
Approved
Rejected

6. Admin View

Admin users can:

See all registrations
Assist customers with submissions
Resubmit campaigns
Review compliance flags

7. Webhooks

Create an endpoint:

/api/twilio/webhook

Handle Twilio status callbacks for:

Campaign approval
Brand verification
Number linking

Update database status automatically.

8. UX Design

Design should feel like a modern SaaS compliance tool.

Include:

progress bar wizard
step indicators
auto save
inline compliance warnings
Twilio status timeline

UI should be clean and simple so non-technical users can complete registration.

9. Security

Never expose Twilio API keys in frontend.
Use backend API routes to communicate with Twilio.

Store Twilio credentials in environment variables:

TWILIO_ACCOUNT_SID
TWILIO_AUTH_TOKEN

10. Folder Structure

/src
  /components
  /pages
  /wizard
  /services
  /api
  /lib
  /hooks
  /db

Include example Prisma schema.

11. Additional Feature (optional but recommended)

Add a "Pre-Check Compliance Score" that grades the campaign submission before sending it to Twilio.

Score factors:

opt-in clarity
message examples
business legitimacy
website presence
unsubscribe language

Display score from 0-100.

Goal

The final application should function as a self-serve SaaS platform that automates the entire Twilio A2P onboarding and compliance process.

Focus on clean architecture, clear separation between frontend and backend, and well-documented code.
