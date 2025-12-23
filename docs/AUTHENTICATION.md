# Authentication System Documentation

## Overview

FocusFlow uses Firebase Authentication for user management with email/password authentication and Firestore for storing user profiles and data. The system supports both authenticated users and anonymous users for initial exploration.

## Features

- Email/password authentication
- User registration with profile creation
- Password reset functionality
- Anonymous user support (for app exploration)
- User profile management in Firestore
- Protected routes
- Persistent authentication state

## Architecture

### Authentication Flow

```
1. User visits app → Firebase checks auth state
2. If no auth → Auto sign-in anonymously
3. User can convert to authenticated account via /signup or /login
4. On successful auth → User profile created/fetched from Firestore
5. Auth state persisted across sessions
```

### Key Components

#### 1. Firebase Configuration ([src/lib/firebase.ts](src/lib/firebase.ts))

Initializes Firebase app with configuration from environment variables:

```typescript
const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID
};
```

#### 2. Authentication Utilities ([src/lib/auth.ts](src/lib/auth.ts))

Core authentication functions:

- `signUp(email, password, displayName)` - Create new user account
- `signIn(email, password)` - Sign in existing user
- `logOut()` - Sign out current user
- `resetPassword(email)` - Send password reset email
- `createUserProfile(user, displayName)` - Create Firestore user profile
- `getUserProfile(uid)` - Fetch user profile from Firestore
- `updateUserProfile(uid, data)` - Update user profile

#### 3. Firebase Provider ([src/components/providers/firebase-provider.tsx](src/components/providers/firebase-provider.tsx))

React context provider that manages authentication state:

**Context Values:**
- `auth` - Firebase Auth instance
- `db` - Firestore instance
- `user` - Current Firebase user object
- `userId` - Current user ID (string)
- `userProfile` - User profile from Firestore
- `isAuthReady` - Boolean indicating auth initialization complete
- `isAuthenticated` - Boolean indicating user is authenticated (not anonymous)
- `isAnonymous` - Boolean indicating user is anonymous

**Usage:**
```typescript
import { useAuth } from '@/hooks/use-auth';

function MyComponent() {
  const { user, userProfile, isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return <p>Please sign in</p>;
  }

  return <p>Welcome, {userProfile?.displayName}!</p>;
}
```

#### 4. Auth Pages

**Login Page** ([src/app/(auth)/login/page.tsx](src/app/(auth)/login/page.tsx))
- Email/password form with validation
- Links to signup and password reset
- Redirects authenticated users to home
- Toast notifications for errors

**Signup Page** ([src/app/(auth)/signup/page.tsx](src/app/(auth)/signup/page.tsx))
- Registration form with name, email, password, confirm password
- Client-side validation
- Automatic profile creation in Firestore
- Redirects to home after successful signup

**Password Reset** ([src/app/(auth)/reset-password/page.tsx](src/app/(auth)/reset-password/page.tsx))
- Email input for password reset
- Success confirmation screen
- Link back to login

#### 5. Protected Routes

**ProtectedRoute Component** ([src/components/auth/protected-route.tsx](src/components/auth/protected-route.tsx))

Wrapper component for pages requiring authentication:

```typescript
<ProtectedRoute requireAuth={true}>
  <YourProtectedContent />
</ProtectedRoute>
```

**Parameters:**
- `requireAuth` (boolean) - If true, requires authenticated user (not anonymous)

#### 6. User Menu ([src/components/auth/user-menu.tsx](src/components/auth/user-menu.tsx))

Dropdown menu in the app header showing:
- User avatar with initials
- Display name and email
- Link to settings
- Sign out button
- Sign in button (for anonymous users)

## Firestore Data Structure

### Users Collection

Path: `users/{userId}`

```typescript
interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
  lastLoginAt?: Timestamp;
  photoURL?: string;
  preferences?: {
    theme?: string;
    notifications?: boolean;
  };
}
```

### Tasks Collection

Path: `tasks/{taskId}`

```typescript
interface Task {
  userId: string;  // Links task to user
  title: string;
  description: string;
  dueDate: Timestamp;
  priority: "High" | "Medium" | "Low";
  isCompleted: boolean;
  createdAt: Timestamp;
  // ... other task fields
}
```

## Environment Variables

Required environment variables in [.env.local](.env.local):

```env
# Firebase Client-side (Public)
NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your-project-id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your-project.firebasestorage.app
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id

# Firebase Admin SDK (Server-side)
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_PRIVATE_KEY_ID=your_key_id
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
FIREBASE_CLIENT_EMAIL=firebase-adminsdk-xxxxx@your-project.iam.gserviceaccount.com
FIREBASE_CLIENT_ID=your_client_id
```

## Security

### Firestore Security Rules

Update [firestore.rules](firestore.rules) to secure user data:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users can only read/write their own profile
    match /users/{userId} {
      allow read: if request.auth != null && request.auth.uid == userId;
      allow create: if request.auth != null && request.auth.uid == userId;
      allow update: if request.auth != null && request.auth.uid == userId;
      allow delete: if false; // Prevent deletion
    }

    // Users can only access their own tasks
    match /tasks/{taskId} {
      allow read, write: if request.auth != null &&
                           request.auth.uid == resource.data.userId;
      allow create: if request.auth != null &&
                      request.auth.uid == request.resource.data.userId;
    }
  }
}
```

### Best Practices

1. **Never expose private keys** - Keep `.env.local` in `.gitignore`
2. **Use HTTPS only** - Firebase automatically upgrades HTTP to HTTPS
3. **Validate on server** - Always validate user input on the server side
4. **Rate limiting** - Firebase automatically rate limits auth requests
5. **Email verification** - Consider adding email verification for production

## Usage Examples

### Check if user is authenticated

```typescript
import { useAuth } from '@/hooks/use-auth';

function MyComponent() {
  const { isAuthenticated, isAnonymous } = useAuth();

  if (isAnonymous) {
    return <CallToAction />;
  }

  return <AuthenticatedContent />;
}
```

### Access user data

```typescript
import { useAuth } from '@/hooks/use-auth';

function Profile() {
  const { user, userProfile } = useAuth();

  return (
    <div>
      <h1>{userProfile?.displayName}</h1>
      <p>{user?.email}</p>
    </div>
  );
}
```

### Protect a page

```typescript
// In your page component
import { ProtectedRoute } from '@/components/auth/protected-route';

export default function SettingsPage() {
  return (
    <ProtectedRoute requireAuth={true}>
      <SettingsContent />
    </ProtectedRoute>
  );
}
```

### Query user-specific data

```typescript
import { useAuth } from '@/hooks/use-auth';
import { collection, query, where, getDocs } from 'firebase/firestore';

function MyTasks() {
  const { userId, db } = useAuth();

  useEffect(() => {
    if (!userId) return;

    const fetchTasks = async () => {
      const q = query(
        collection(db, 'tasks'),
        where('userId', '==', userId)
      );
      const snapshot = await getDocs(q);
      const tasks = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setTasks(tasks);
    };

    fetchTasks();
  }, [userId]);
}
```

## Troubleshooting

### Common Issues

1. **"No user signed in" errors**
   - Check that FirebaseProvider wraps your app in layout.tsx
   - Wait for `isAuthReady` before accessing user data

2. **Permission denied in Firestore**
   - Verify Firestore security rules are deployed
   - Check that `userId` matches the authenticated user's UID

3. **Environment variables not loading**
   - Restart dev server after changing `.env.local`
   - Verify variable names start with `NEXT_PUBLIC_` for client-side access

4. **Password reset email not sending**
   - Check Firebase Console → Authentication → Templates
   - Verify email/password authentication is enabled
   - Check spam folder

## Next Steps

1. **Email Verification** - Add email verification step after signup
2. **OAuth Providers** - Add Google, GitHub, etc. sign-in
3. **Profile Settings** - Create profile editing page
4. **Account Deletion** - Add account deletion functionality
5. **Session Management** - Add session timeout and refresh logic

## Resources

- [Firebase Authentication Docs](https://firebase.google.com/docs/auth)
- [Firestore Security Rules](https://firebase.google.com/docs/firestore/security/get-started)
- [Next.js Environment Variables](https://nextjs.org/docs/basic-features/environment-variables)
