# Setup Instructions

## Prerequisites

1. Node.js (version 18 or higher)
2. npm (comes with Node.js)
3. A Supabase account (free tier available at https://supabase.io)

## Installation Steps

### 1. Clone the Repository

```bash
git clone <repository-url>
cd university-attendance-system
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Set Up Supabase

1. Go to [Supabase Dashboard](https://app.supabase.io/)
2. Create a new project
3. Copy your project URL and anon key from the API settings
4. Create a `.env.local` file in the root directory with the following content:

```
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### 4. Set Up Database Tables

Instead of manually copying the SQL queries, you can use the provided `DATABASE_SCHEMA.sql` file which contains all the necessary table definitions.

In your Supabase SQL editor:

1. Open the `DATABASE_SCHEMA.sql` file from this project
2. Copy its entire contents
3. Paste it into the Supabase SQL Editor
4. Click "Run" to execute the script

This will create all the necessary tables with the correct relationships and constraints.

### 5. Set Up Authentication

1. In your Supabase project, go to Authentication > Settings
2. Disable "Enable email confirmations" if you want users to be able to log in immediately after registration
3. In Authentication > Policies, add the following policies:

For the `users` table:
- Select: `CREATE POLICY "Users can view their own profile" ON users FOR SELECT USING (auth.uid() = id);`
- Insert: `CREATE POLICY "Users can insert their own profile" ON users FOR INSERT WITH CHECK (auth.uid() = id);`
- Update: `CREATE POLICY "Users can update their own profile" ON users FOR UPDATE USING (auth.uid() = id);`

### 6. Run the Development Server

```bash
npm run dev
```

Visit `http://10.10.7.121:3000` in your browser to see the application.

## Deployment

To deploy your application, you can use Vercel (the creators of Next.js):

1. Push your code to a GitHub repository
2. Sign up for a Vercel account at [vercel.com](https://vercel.com)
3. Create a new project and import your GitHub repository
4. Add your environment variables in the Vercel project settings
5. Deploy!

Make sure to add your Supabase URL and anon key as environment variables in your Vercel project settings.