# Environment Setup Guide

## Prerequisites

1. Node.js (version 18 or higher)
2. A Supabase account (free tier available at https://supabase.io)

## Setting Up Supabase

### 1. Create a Supabase Project

1. Go to [Supabase Dashboard](https://app.supabase.io/)
2. Click "New Project"
3. Enter your project details:
   - Name: University Attendance Management System
   - Database Password: Create a strong password
   - Region: Select the region closest to you
4. Click "Create New Project"
5. Wait for the project to be provisioned (this may take a few minutes)

### 2. Get Your API Credentials

1. Once your project is ready, go to the project dashboard
2. In the left sidebar, click on "Project Settings" (gear icon)
3. Click on "API" in the settings menu
4. Copy the following values:
   - Project URL (NEXT_PUBLIC_SUPABASE_URL)
   - anon key (NEXT_PUBLIC_SUPABASE_ANON_KEY)

### 3. Create Environment Files

In your project root directory, create two files:

#### .env.local

Create a file named `.env.local` in the root of your project with the following content:

```
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

Replace `your_supabase_project_url` and `your_supabase_anon_key` with the values you copied from the Supabase dashboard.

#### .env.example

This file already exists in your project and serves as a template:

```
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### 4. Environment Variable Details

- `NEXT_PUBLIC_SUPABASE_URL`: This is your Supabase project URL. It's required for connecting to your Supabase backend.
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`: This is your Supabase anonymous key. It allows public access to your Supabase services with controlled permissions.

These environment variables are prefixed with `NEXT_PUBLIC_` which makes them available to the browser. This is necessary for client-side Supabase operations.

## Verifying Your Setup

After setting up your environment variables:

1. Restart your development server if it's running:
   ```
   npm run dev
   ```

2. Check the terminal for any errors related to Supabase client creation.

3. Open your browser's developer tools and check the console for any errors.

## Troubleshooting

### Common Issues

1. **Environment Variables Not Loading**
   - Make sure you've created `.env.local` (not just `.env`)
   - Ensure there are no spaces around the `=` sign
   - Restart your development server after adding environment variables

2. **Invalid Supabase URL or Key**
   - Double-check that you've copied the correct values from your Supabase dashboard
   - Ensure there are no extra spaces or characters in your environment variables

3. **CORS Errors**
   - In your Supabase dashboard, go to "Authentication" → "Settings"
   - Add `http://10.10.7.121:3000` to the "Additional Redirect URLs"

### Debugging Tips

1. Add this temporary code to a page to verify your environment variables are loaded:
   ```javascript
   console.log('Supabase URL:', process.env.NEXT_PUBLIC_SUPABASE_URL);
   console.log('Supabase Key:', process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
   ```

2. Check that your environment variables are not undefined:
   ```javascript
   if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
     console.error('Supabase environment variables are not set');
   }
   ```

## Security Notes

- Never commit your `.env.local` file to version control
- The `.gitignore` file in your project already excludes `.env*` files
- In production, set environment variables through your deployment platform's interface

## Production Deployment

When deploying to production:

1. Set the same environment variables in your deployment platform
2. Update the Supabase "Additional Redirect URLs" to include your production domain
3. Consider using a service role key for server-side operations if needed