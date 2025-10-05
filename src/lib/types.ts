import { type User } from 'firebase/auth';

export type VideoEntry = {
  id: string; // This will be the Google Drive file ID
  date: string; // ISO string
};

export type AuthUser = User;

export interface AuthContextType {
  user: AuthUser | null;
  loading: boolean;
  gapiInitialized: boolean;
  signIn: () => Promise<void>;
  signOut: () => Promise<void>;
}
