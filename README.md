# OpportunityHub

### Discover Opportunities. Build Your Future.

OpportunityHub is a centralized opportunity-discovery platform designed to help college students discover internships, hackathons, competitions, workshops, and other career-building opportunities.

The platform brings relevant opportunities into one place, allowing students to explore listings, search and filter opportunities, save interesting opportunities, and track their application progress.

**Initial Target Audience:** College students, initially focusing on NIT Andhra Pradesh.

**Project Type:** Full-Stack Web Application

**Development Status:** MVP Complete

---

# 1. Product Requirements Document (PRD)

## 1.1 Problem Statement

Students frequently discover internships, hackathons, competitions, and workshops through scattered sources such as LinkedIn, college groups, websites, social media, and individual company career pages.

This creates several problems:

- Opportunities are distributed across multiple platforms.
- Students may miss application deadlines.
- Finding relevant opportunities requires considerable time.
- Students have difficulty keeping track of saved opportunities and application progress.
- There is no single organized platform for discovering different types of opportunities.

OpportunityHub aims to solve these problems by providing a centralized platform for discovering and managing career-building opportunities.

## 1.2 Product Vision

To build a simple, accessible, and reliable platform where students can discover relevant opportunities, stay informed about deadlines, and manage their application journey.

## 1.3 Product Objectives

1. Centralize internship, hackathon, competition, and workshop listings.
2. Make opportunity discovery faster through search and filters.
3. Help students identify deadlines and eligibility requirements.
4. Allow students to save opportunities for later.
5. Provide a simple way to track application status.
6. Allow administrators to manage opportunity listings.

## 1.4 Target Users

### Primary Users: Students

Students who want to:

- Find internships and placements.
- Participate in hackathons and competitions.
- Discover workshops and technical events.
- Explore remote and location-based opportunities.
- Track their applications.

### Secondary Users: Administrators

Administrators who manage the platform and want to:

- Add new opportunities.
- Update existing listings.
- Remove expired or invalid opportunities.
- Highlight featured opportunities.

---

# 2. Functional Requirements

## 2.1 Opportunity Discovery

Students should be able to:

- View all available opportunities.
- Browse opportunities by category.
- Search by opportunity title, organization, or skills.
- Filter by category and location.
- Sort opportunities by newest or closing soon.
- Identify featured opportunities.

## 2.2 Opportunity Details

Every opportunity should display:

- Opportunity title.
- Organization name.
- Category.
- Description.
- Location.
- Eligibility criteria.
- Required skills.
- Application deadline.
- Official application link.
- Current status.

## 2.3 Saved Opportunities

Students should be able to:

- Save interesting opportunities.
- View their saved opportunities.
- Remove saved opportunities.

For the initial MVP, a browser-generated anonymous user ID stored in localStorage will identify a student's activity.

This is not a full authentication system. Clearing browser storage may result in losing the associated identity and saved activity.

## 2.4 Application Tracking

Students should be able to track their application progress using:

- Interested
- Applied
- Rejected

Application tracking is intended as a personal organizational feature, not an actual application submission system.

## 2.5 Admin Dashboard

Administrators should be able to:

- Add opportunities.
- Edit opportunity information.
- Delete opportunities.
- Mark opportunities as featured.
- Update opportunity status.

Administrative operations will be protected using server-side ADMIN_SECRET middleware.

The secret must remain on the backend and must never be exposed in frontend code.

---

# 3. Non-Functional Requirements

- Responsive interface for desktop and mobile.
- Simple and intuitive navigation.
- Secure handling of administrative access.
- Reliable MongoDB data storage.
- Server-side input validation.
- Appropriate API error handling.
- Maintainable project structure.
- Efficient opportunity retrieval.
- Protection of sensitive environment variables.

---

# 4. Minimum Viable Product (MVP)

The initial release will include:

| Feature | Priority |
|---|---|
| Home page | High |
| Explore opportunities | High |
| Search opportunities | High |
| Category filters | High |
| Location filters | High |
| Opportunity details | High |
| Save opportunities | High |
| Application tracking | Medium |
| Admin dashboard | High |
| Add/Edit/Delete opportunities | High |
| Featured opportunities | Medium |
| Responsive design | High |

## Features outside the initial MVP

The following are intentionally excluded from the first release:

- Student authentication and registration.
- Email notifications.
- Resume uploads.
- AI-based recommendations.
- Automated web scraping.
- Chat functionality.
- Complex role-based access control.

These may be considered for future versions.

---

# 5. Technology Stack

## Frontend

- React.js – Component-based user interface.
- Vite – Development server and build tool.
- Tailwind CSS – Styling and responsive layouts.
- React Router – Client-side navigation.
- Axios – HTTP communication with backend APIs.
- Lucide React – Icons.

## Backend

- Node.js – JavaScript runtime.
- Express.js – REST API framework.
- Mongoose – MongoDB object modeling.
- dotenv – Environment variable management.
- CORS – Cross-origin request handling.

## Database

- MongoDB Atlas – Cloud database.
- MongoDB – Document-oriented data storage.

## Deployment

- Render – Application hosting.
- MongoDB Atlas – Database hosting.

---

# 6. System Architecture

The application follows a three-layer architecture.

```text
             STUDENT / ADMIN
                    |
                    v
          REACT FRONTEND (VITE)
                    |
              Axios Requests
                    |
                    v
           EXPRESS REST API
                    |
             Mongoose ODM
                    |
                    v
             MONGODB ATLAS
```

### Architecture Responsibilities

**Frontend**
- Displays opportunities.
- Handles navigation and filters.
- Manages saved opportunities.
- Communicates with backend APIs.

**Backend**
- Handles HTTP requests.
- Implements business logic.
- Validates incoming data.
- Enforces administrative access.
- Communicates with MongoDB.

**Database**
- Stores opportunity listings.
- Stores student activity.
- Maintains opportunity information and timestamps.

---

# 7. Database Design

The initial version will use two MongoDB collections.

## 7.1 Opportunities Collection

| Field | Data Type | Description |
|---|---|---|
| title | String | Opportunity title |
| organization | String | Company or organizer |
| category | String | Opportunity category |
| location | String | Opportunity location |
| description | String | Detailed description |
| eligibility | String | Eligibility requirements |
| skills | Array | Required skills |
| deadline | Date | Application deadline |
| applicationLink | String | Official application URL |
| featured | Boolean | Featured listing |
| status | String | Active or Closed |
| createdAt | Date | Creation timestamp |
| updatedAt | Date | Last update timestamp |

## 7.2 UserActivities Collection

| Field | Data Type | Description |
|---|---|---|
| userId | String | Anonymous browser-generated ID |
| savedOpportunities | Array | Saved opportunity references |
| applications | Array | Application tracking information |

Each application entry will contain:

- opportunityId
- status

---

# 8. REST API Design

The backend will expose the following APIs.

## 8.1 Opportunity APIs

| Method | Endpoint | Purpose |
|---|---|---|
| GET | /api/opportunities | Retrieve all opportunities |
| GET | /api/opportunities/:id | Retrieve one opportunity |
| POST | /api/opportunities | Create an opportunity |
| PUT | /api/opportunities/:id | Update an opportunity |
| DELETE | /api/opportunities/:id | Delete an opportunity |

POST, PUT, and DELETE operations require administrator authorization.

## 8.2 User Activity APIs

| Method | Endpoint | Purpose |
|---|---|---|
| GET | /api/activities/:userId | Retrieve user activity |
| POST | /api/activities/:userId/save | Save an opportunity |
| PUT | /api/activities/:userId/application | Update application status |

---

# 9. Project Directory Structure

```text
OpportunityHub/
│
├── client/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── context/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   │
│   ├── package.json
│   └── vite.config.js
│
├── server/
│   ├── config/
│   │   └── db.js
│   │
│   ├── models/
│   │   ├── Opportunity.js
│   │   └── UserActivity.js
│   │
│   ├── routes/
│   │   ├── opportunityRoutes.js
│   │   └── activityRoutes.js
│   │
│   ├── middleware/
│   │   └── adminAuth.js
│   │
│   ├── server.js
│   ├── package.json
│   └── .env
│
├── .gitignore
└── README.md
```

*Some folders and files will be created as development progresses.*

---

# 10. Development Roadmap

## Phase 1 – Project Setup
- [x] Create project structure.
- [x] Initialize React + Vite frontend.
- [x] Initialize Node.js + Express backend.
- [x] Install dependencies.
- [x] Configure Tailwind CSS.
- [x] Connect MongoDB Atlas.
- [x] Create initial frontend prototype.

## Phase 2 – Database Development
- [x] Create Opportunity model.
- [x] Create UserActivity model.
- [x] Insert sample opportunity data.
- [x] Verify database operations.

## Phase 3 – Backend API Development
- [x] GET all opportunities.
- [x] GET opportunity by ID.
- [x] POST new opportunity.
- [x] PUT opportunity.
- [x] DELETE opportunity.
- [x] Implement search and filters.
- [x] Implement admin authorization.

## Phase 4 – Frontend Development
- [x] Home page.
- [x] Explore page.
- [x] Opportunity details page.
- [x] Saved opportunities page.
- [x] Admin dashboard.
- [x] Connect frontend with backend.

## Phase 5 – Student Activity
- [x] Generate anonymous user ID.
- [x] Save and remove opportunities.
- [x] Track application status.
- [x] Display saved opportunities.

## Phase 6 – Testing and Deployment
- [ ] Test backend APIs.
- [ ] Test database operations.
- [ ] Test frontend-backend integration.
- [ ] Validate responsive layouts.
- [ ] Configure production environment variables.
- [ ] Deploy application on Render.
- [ ] Perform final deployment testing.

---

# 11. Environment Configuration

Create a `.env` file inside the server directory.

```env
PORT=5000

MONGO_URI=your_mongodb_connection_string

ADMIN_SECRET=your_secure_random_secret
```

**Important:** Never commit `.env` files, database credentials, or administrative secrets to GitHub.

Use environment variables in the production deployment as well.

---

# 12. Running the Project Locally

## Backend

```bash
cd server
npm install
npm run dev
```

Backend development server:

`http://localhost:5000`

Health check:

`http://localhost:5000/api/health`

## Frontend

Open another terminal:

```bash
cd client
npm install
npm run dev
```

Vite development server:

`http://localhost:5173`

---

# 13. Future Enhancements

Potential improvements after the MVP:

- Student registration and authentication.
- Personalized opportunity recommendations.
- Email and deadline notifications.
- College-specific opportunity feeds.
- Advanced filtering.
- Admin analytics dashboard.
- Opportunity verification and reporting.
- Integration with external opportunity providers.

---

# 14. Project Goals

OpportunityHub is intended to be more than a static listing website.

The long-term goal is to develop a useful student-focused platform that simplifies opportunity discovery and application management.

The initial release prioritizes usability, reliability, and a working end-to-end application over unnecessary complexity.

---

**Project:** OpportunityHub  
**Tagline:** Discover Opportunities. Build Your Future.  
**Status:** Under Development
