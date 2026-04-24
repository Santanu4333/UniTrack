# Mobile App

This is the React Native mobile app scaffold for the University Attendance Management System.

Recommended stack:
- Expo
- Expo Router
- Supabase Auth + database
- EAS Build + EAS Update

Setup:

```bash
cd mobile-app
npm install
cp .env.example .env
```

Add your real Supabase values in `.env`:

```env
EXPO_PUBLIC_SUPABASE_URL=...
EXPO_PUBLIC_SUPABASE_ANON_KEY=...
EXPO_PUBLIC_EAS_PROJECT_ID=...
EXPO_PUBLIC_EAS_UPDATE_URL=...
```

For automatic app updates without reinstalling:

```bash
npm install -g eas-cli
eas login
eas init
eas update:configure
```

Then create builds/channels:

```bash
eas build --platform android --profile preview
eas update --channel preview
eas update --channel production
```

After the first installed build, JavaScript/UI changes can be delivered over the air with `eas update` instead of reinstalling the app.

Best path for your project:
- build a real Android app once with EAS
- install it normally on the phone
- use the internet, not the same Wi-Fi as your laptop
- ship later JS/UI changes with `eas update`

Run:

```bash
npm start
```

Current mobile scope:
- login
- session restore
- role-based redirect
- student dashboard
- teacher dashboard
- admin dashboard
- sign out

Notes:
- This mobile app uses the same Supabase project as the web app.
- Admin account creation still happens through the web/admin flow.
- Student and teacher credentials are shared across web and mobile.
