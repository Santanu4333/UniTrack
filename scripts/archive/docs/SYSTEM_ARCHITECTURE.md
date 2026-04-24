# System Architecture

```mermaid
graph TB
    A[User Interface] --> B[Next.js Frontend]
    B --> C[Supabase Backend]
    C --> D[(PostgreSQL Database)]
    
    subgraph Frontend Layers
        B --> E[Pages Router]
        B --> F[Components]
        B --> G[Context Providers]
        B --> H[Utility Functions]
    end
    
    subgraph Backend Services
        C --> I[Authentication Service]
        C --> J[Database Service]
        C --> K[Storage Service]
        C --> L[Realtime Service]
    end
    
    subgraph User Roles
        M[Admin]
        N[Teacher]
        O[Student]
    end
    
    M --> B
    N --> B
    O --> B
```

## Component Overview

### Frontend (Next.js)
- **Pages**: Route-based components for each page of the application
- **Components**: Reusable UI components
- **Context Providers**: State management for authentication and global state
- **Utility Functions**: Helper functions for common tasks

### Backend (Supabase)
- **Authentication Service**: User registration, login, and session management
- **Database Service**: PostgreSQL database with tables for users, attendance, etc.
- **Storage Service**: File storage for any uploaded documents
- **Realtime Service**: Real-time updates for attendance marking

### User Roles
- **Admin**: Full system access, user management, academic structure management
- **Teacher**: QR code generation, attendance reports, routine management
- **Student**: Attendance marking, view personal attendance records

## Data Flow

1. User accesses the application through the browser
2. Next.js serves the appropriate page based on the route
3. Authentication context manages user sessions
4. API calls are made to Supabase for data operations
5. Supabase handles database queries and returns results
6. Frontend updates UI based on received data