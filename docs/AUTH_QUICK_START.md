# Authentication Quick Start Guide

## Getting Started

Your FocusFlow authentication system is now fully set up! Here's everything you need to know to start using it.

## What's Been Set Up

### 1. Firebase Configuration
- Environment variables configured in [.env.local](.env.local)
- Firebase initialization using environment variables
- Both client-side and server-side (Admin SDK) configuration

### 2. Authentication Pages
- **Login**: [/login](http://localhost:9002/login)
- **Sign Up**: [/signup](http://localhost:9002/signup)
- **Reset Password**: [/reset-password](http://localhost:9002/reset-password)

### 3. User Management
- Automatic user profile creation in Firestore on signup
- User menu in app header with avatar and sign-out
- Protected routes support
- Anonymous user support for initial exploration

### 4. Security
- Firestore security rules updated to protect user data
- Users can only access their own data
- Profile deletion disabled from client

## Testing the Authentication

### 1. Start the Development Server

```bash
npm run dev
```

Your app should be running at [http://localhost:9002](http://localhost:9002)

### 2. Test Anonymous Access

1. Visit [http://localhost:9002](http://localhost:9002)
2. App should load automatically with anonymous authentication
3. You can explore the planner, but data won't persist across devices

### 3. Test Sign Up

1. Click the user menu (top right) → "Sign In"
2. Click "Sign up" link at the bottom
3. Fill in:
   - Name: Test User
   - Email: test@example.com
   - Password: password123
   - Confirm Password: password123
4. Click "Sign Up"
5. You should be redirected to the home page
6. Check the user menu - you should see your name and avatar

### 4. Test Sign Out

1. Click user menu (top right)
2. Click "Sign Out"
3. You should be redirected to the login page
4. App will auto sign-in anonymously

### 5. Test Sign In

1. Visit [http://localhost:9002/login](http://localhost:9002/login)
2. Enter your credentials:
   - Email: test@example.com
   - Password: password123
3. Click "Sign In"
4. You should be redirected to the home page

### 6. Test Password Reset

1. Visit [http://localhost:9002/reset-password](http://localhost:9002/reset-password)
2. Enter your email
3. Click "Send Reset Link"
4. Check your email for the password reset link
5. Follow the link to reset your password

## Verifying Everything Works

### Check Firebase Console

1. Go to [Firebase Console](https://console.firebase.google.com)
2. Select your project: `focusflow-6wozr`
3. Navigate to **Authentication** → **Users**
4. You should see your test user listed

### Check Firestore

1. In Firebase Console, go to **Firestore Database**
2. Navigate to `users` collection
3. You should see a document with your user ID
4. Document should contain:
   - uid
   - email
   - displayName
   - createdAt
   - updatedAt
   - preferences

### Check User-Specific Data

1. Create a task in the planner while signed in
2. Sign out and sign in with a different account
3. Tasks should be separate for each user
4. Each user only sees their own data

## Common Operations

### Adding Protected Routes

Wrap any page that requires authentication:

```typescript
// src/app/my-protected-page/page.tsx
import { ProtectedRoute } from '@/components/auth/protected-route';

export default function MyProtectedPage() {
  return (
    <ProtectedRoute requireAuth={true}>
      <YourContent />
    </ProtectedRoute>
  );
}
```

### Accessing User Data in Components

```typescript
import { useAuth } from '@/hooks/use-auth';

function MyComponent() {
  const { user, userProfile, isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return <div>Please sign in to continue</div>;
  }

  return (
    <div>
      <h1>Welcome, {userProfile?.displayName}!</h1>
      <p>Email: {user?.email}</p>
    </div>
  );
}
```

### Querying User-Specific Data

```typescript
import { useAuth } from '@/hooks/use-auth';
import { collection, query, where } from 'firebase/firestore';

function MyDataComponent() {
  const { userId, db } = useAuth();

  useEffect(() => {
    if (!userId) return;

    const q = query(
      collection(db, 'tasks'),
      where('userId', '==', userId)
    );

    // Use query to fetch data
  }, [userId]);
}
```

## Deployment Checklist

Before deploying to production:

### 1. Firebase Configuration

- [ ] Enable email/password authentication in Firebase Console
- [ ] Configure email templates (password reset, email verification)
- [ ] Set up authorized domains in Firebase Console
- [ ] Deploy Firestore security rules:
  ```bash
  firebase deploy --only firestore:rules
  ```

### 2. Environment Variables

- [ ] Add all environment variables to your hosting platform
- [ ] Verify API keys are correct for production
- [ ] Test with production Firebase project

### 3. Security

- [ ] Review Firestore security rules
- [ ] Enable email verification (optional)
- [ ] Set up App Check for bot protection (optional)
- [ ] Configure CORS if using custom domains

### 4. Testing

- [ ] Test sign up flow end-to-end
- [ ] Test sign in flow
- [ ] Test password reset
- [ ] Test sign out
- [ ] Test protected routes
- [ ] Test user data isolation

## Troubleshooting

### "Permission denied" errors

**Problem**: Can't read/write to Firestore

**Solution**:
1. Check Firestore rules are deployed: `firebase deploy --only firestore:rules`
2. Verify you're signed in (not anonymous)
3. Check that `userId` matches authenticated user

### Email not sending

**Problem**: Password reset emails not arriving

**Solution**:
1. Check spam folder
2. Verify email/password auth is enabled in Firebase Console
3. Check Firebase Console → Authentication → Templates
4. Ensure email provider is configured

### Environment variables not loading

**Problem**: Firebase config errors

**Solution**:
1. Restart dev server after changing `.env.local`
2. Check variable names start with `NEXT_PUBLIC_` for client-side
3. Verify no typos in variable names

### User already signed in

**Problem**: Can't test sign up because already signed in

**Solution**:
1. Use incognito/private browser window
2. Or sign out first via user menu
3. Or clear browser storage

## Next Steps

Now that authentication is set up, you can:

1. **Customize auth pages** - Update styling to match your brand
2. **Add OAuth providers** - Google, GitHub, etc.
3. **Email verification** - Require users to verify their email
4. **Profile settings page** - Let users update their profile
5. **Multi-factor authentication** - Add extra security layer

## Support

For detailed documentation, see [AUTHENTICATION.md](AUTHENTICATION.md)

For Firebase help, visit [Firebase Documentation](https://firebase.google.com/docs)
