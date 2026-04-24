# University Attendance Management System (UAMS)

A secure, role-based attendance management system for universities built with Next.js, TypeScript, and Supabase.

## Features

- **Role-based Access Control**: Separate dashboards for Admin, Teacher, and Student roles
- **Admin Dashboard**: Manage users, academic structure, and view system metrics
- **Teacher Dashboard**: Generate QR codes for attendance and view reports
- **Student Dashboard**: Mark attendance via QR code scanning and view attendance records
- **Real-time QR Codes**: Secure, time-limited QR codes for attendance marking
- **Attendance Tracking**: Comprehensive attendance records with reporting capabilities

## Tech Stack

- [Next.js](https://next.js.org/) - React framework for production
- [TypeScript](https://www.typescriptlang.org/) - Typed JavaScript
- [Supabase](https://supabase.io/) - Backend-as-a-Service (Database, Authentication)
- [Tailwind CSS](https://tailwindcss.com/) - Utility-first CSS framework
- [qrcode.react](https://github.com/zpao/qrcode.react) - QR code generation

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://10.10.7.121:3000](http://10.10.7.121:3000) with your browser to see the result.

## Admin User Setup

To access the admin dashboard, you'll need to set up an admin user. 

✅ **Setup Complete!** See [SETUP_COMPLETE.md](SETUP_COMPLETE.md) for a summary of all enhancements.

Follow the instructions in [manual-admin-setup.md](manual-admin-setup.md) to create the initial admin user.

Default Admin Credentials:
- Email: `admin@university.edu`
- Password: `AdminPass123!`

**Important**: Change the default password after first login for security.

## Project Structure

- `/src/app` - Page components and routing
- `/src/components` - Reusable UI components
- `/src/contexts` - React context providers
- `/src/lib` - Library and utility functions
- `/src/types` - TypeScript type definitions
- `/src/utils` - Utility functions

## Authentication

The system uses Supabase Auth for user authentication with role-based access control. Users can register as either students or teachers, while admins are created by the system administrator.

## Deployment

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
