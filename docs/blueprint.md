# **App Name**: Video Diary Pro

## Core Features:

- Google Sign-In: Authenticate users via Google accounts for seamless login using @react-native-google-signin/google-signin and integrate with Firebase Authentication.
- Secure Google Drive Storage: Store each video entry securely in a dedicated 'VideoDiaryEntries' folder within the user's Google Drive.
- Video Recording: Record daily video diary entries using the device's front camera with expo-camera; limit recordings to 5 minutes.
- Firestore Metadata: Store video metadata (date, Drive file ID) in Firestore for quick retrieval and historical listing of diary entries.
- Daily Reminders: Schedule daily push notifications via expo-notifications, encouraging users to record a new video entry.
- User Interface: Intuitive home screen showing calendar of past entries from Firestore; single tap to view entries directly from Google Drive.

## Style Guidelines:

- Primary color: Deep Blue (#3F51B5) for a professional and trustworthy feel.
- Background color: Light Gray (#F0F2F5), providing a clean, neutral backdrop that enhances readability and user focus.
- Accent color: Vibrant Orange (#FF9800) is used for interactive elements like buttons and selected dates on the calendar, drawing the user's eye and creating a clear visual hierarchy.
- Font: 'PT Sans', a versatile humanist sans-serif, is used for both headlines and body text to ensure clarity and readability across all screen sizes and content types.
- Minimalist and clear icons that correspond to each diary entry's status and date.
- Clean, minimalistic layout with a focus on ease of navigation and visual hierarchy.
- Subtle transitions and animations for a smooth, engaging user experience.