# 🎓 How to Get Your Supabase Service Role Key - Step by Step Guide

## ⚠️ IMPORTANT: You Currently Have the WRONG Key!

Your current `.env.local` has a **database password** (`sb_secret_...`) instead of a **service role key** (`eyJ...`).

---

## 📖 Visual Step-by-Step Guide

### Step 1: Open Supabase Dashboard
```
🌐 URL: https://app.supabase.com
```
- You'll see your projects list
- Look for project: **zoqdtiscfyieyiqtlbmm**

---

### Step 2: Select Your Project
- Click on your project card
- You'll enter the project dashboard

---

### Step 3: Go to Settings
- Look at the **left sidebar**
- Find the **gear icon ⚙️** (usually near the bottom)
- Click on **Settings**

---

### Step 4: Navigate to API
- In the Settings menu (left side)
- Click on **"API"**
- You'll see the API configuration page

---

### Step 5: Find Project API Keys
Scroll down to the section called: **"Project API keys"**

You'll see **TWO keys**:

1. **`anon` `public`** - This is your current `NEXT_PUBLIC_SUPABASE_ANON_KEY` ✅
2. **`service_role` `secret`** - This is what you need! 🔑

---

### Step 6: Copy the Service Role Key
1. Find the **`service_role`** key
2. Click the **"Reveal"** button (eye icon 👁️)
3. Click the **"Copy"** button (clipboard icon 📋)
4. The key will be **very long** (150+ characters)
5. It should start with: **`eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...`**

---

### Step 7: Update Your .env.local File

Open: `c:\Users\lenovo\university-attendance-system\.env.local`

**BEFORE (WRONG):**
```env
NEXT_PUBLIC_SUPABASE_URL=https://zoqdtiscfyieyiqtlbmm.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpvcWR0aXNjZnlpZXlpcXRsYm1tIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjU4OTg0MDMsImV4cCI6MjA4MTQ3NDQwM30.fY35Q02qx-VlzOLDXqaVPg8fzPWwnK_APSVEMriDEBQ
SUPABASE_SERVICE_ROLE_KEY=sb_secret_28AiIKE661-HHIDzl33AqQ_6wjJJHI4
```

**AFTER (CORRECT):**
```env
NEXT_PUBLIC_SUPABASE_URL=https://zoqdtiscfyieyiqtlbmm.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpvcWR0aXNjZnlpZXlpcXRsYm1tIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjU4OTg0MDMsImV4cCI6MjA4MTQ3NDQwM30.fY35Q02qx-VlzOLDXqaVPg8fzPWwnK_APSVEMriDEBQ
SUPABASE_SERVICE_ROLE_KEY=PASTE_YOUR_NEW_SERVICE_ROLE_KEY_HERE
```

⚠️ **IMPORTANT:**
- The service role key will be **MUCH LONGER** than your current one
- It will start with **`eyJ`** not `sb_secret`
- Don't change the other two values (URL and ANON_KEY)

---

### Step 8: Save the File
- Press **Ctrl+S** to save `.env.local`

---

### Step 9: Restart Your Development Server

1. **Stop the current server:**
   - Go to your terminal
   - Press **Ctrl+C**

2. **Start it again:**
   ```bash
   npm run dev
   ```

---

### Step 10: Verify It Works

Run this command:
```bash
node check-service-role-key.js
```

**Expected Output:**
```
✅ Service role key format looks correct!
✅ Service role key is working!
   Total users in system: X
🎉 You can now create teachers from the admin panel!
```

---

## 🎯 Quick Checklist

- [ ] Opened https://app.supabase.com
- [ ] Selected my project
- [ ] Went to Settings ⚙️ → API
- [ ] Found the **service_role** key (not anon, not database password)
- [ ] Copied the full key (150+ characters, starts with "eyJ")
- [ ] Updated `.env.local` file
- [ ] Saved the file
- [ ] Restarted dev server (Ctrl+C, then npm run dev)
- [ ] Ran `node check-service-role-key.js`
- [ ] Got ✅ success message

---

## 🔍 How to Verify You Have the Right Key

### ✅ CORRECT Service Role Key:
```
eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpvcWR0aXNjZnlpZXlpcXRsYm1tIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2NTg5ODQwMywiZXhwIjoyMDgxNDc0NDAzf.XxXxXxXxXxXxXxXxXxXxXx
```
- Length: 150+ characters
- Starts with: `eyJhbGciOi`
- Contains: Two dots (`.`) separating JWT parts

### ❌ WRONG (Database Password):
```
sb_secret_28AiIKE661-HHIDzl33AqQ_6wjJJHI4
```
- Length: ~40 characters
- Starts with: `sb_secret_`
- No dots

---

## 🆘 Common Mistakes

### ❌ Mistake 1: Using Database Password
**Where you might have looked:**
- Database → Settings → Database password
- This gives you `sb_secret_...` ← WRONG!

**Where you SHOULD look:**
- Settings ⚙️ → API → Project API keys → service_role ← CORRECT! ✅

---

### ❌ Mistake 2: Using Anon Key
**Don't confuse the two keys:**
- `anon` `public` → This is your `NEXT_PUBLIC_SUPABASE_ANON_KEY` (already set correctly)
- `service_role` `secret` → This is your `SUPABASE_SERVICE_ROLE_KEY` (what you need!)

---

### ❌ Mistake 3: Not Restarting Server
After changing `.env.local`, you **MUST restart** the dev server:
```bash
# Ctrl+C to stop
npm run dev  # to start again
```

---

## 📸 What You Should See in Supabase

```
Project API keys
─────────────────────────────────────────

🔑 anon  public
   eyJhbGciOiJIUzI1NiIs... (your current anon key - already set ✅)

🔑 service_role  secret
   [Reveal 👁️] [Copy 📋]
   ← This is what you need! Click Copy!
```

---

## ✅ After Updating - Test Teacher Creation

1. **Login as admin:**
   - URL: http://localhost:3000/login
   - Email: `admin@university.edu`
   - Password: `AdminPass123!`

2. **Go to Admin → Manage Teachers**

3. **Click "Add New Teacher"**

4. **Fill the form:**
   - Name: `Dr. Test Teacher`
   - Email: `test.teacher@university.edu`
   - Password: `TestPass123`
   - Employee ID: `EMP001`
   - Department: `Computer Science`

5. **Click "Create Teacher Account"**

6. **Success! You should see:**
   - ✅ Green success message
   - Alert with credentials
   - Teacher appears in the list

---

## 🎉 That's It!

Once you follow these steps, you'll be able to:
- ✅ Create teacher accounts
- ✅ Teachers can log in immediately
- ✅ Full authentication works
- ✅ No more errors!

---

## 💡 Need More Help?

If you're still stuck:
1. Check the Supabase URL is correct: `https://zoqdtiscfyieyiqtlbmm.supabase.co`
2. Make sure you're looking at the **right project** in Supabase
3. Verify the key starts with `eyJ`
4. Check you **restarted** the dev server
5. Run `node check-service-role-key.js` to diagnose

---

**Good luck! You've got this! 🚀**
