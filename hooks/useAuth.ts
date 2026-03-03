import { useState, useEffect } from 'react';
import auth, { FirebaseAuthTypes } from '@react-native-firebase/auth';

export interface AuthState {
  user: FirebaseAuthTypes.User | null;
  isLoading: boolean;
  error: Error | null;
}

/**
 * Manages anonymous Firebase Auth session.
 * Signs in anonymously on first launch; persists via iOS Keychain across restarts.
 */
export function useAuth(): AuthState {
  const [user, setUser] = useState<FirebaseAuthTypes.User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    // Listen for auth state changes (fires immediately with current state)
    const unsubscribe = auth().onAuthStateChanged(async (firebaseUser) => {
      if (firebaseUser) {
        setUser(firebaseUser);
        setIsLoading(false);
      } else {
        // No session — sign in anonymously
        try {
          await auth().signInAnonymously();
          // onAuthStateChanged will fire again with the new user
        } catch (e) {
          setError(e instanceof Error ? e : new Error('Anonymous sign-in failed'));
          setIsLoading(false);
        }
      }
    });

    return unsubscribe;
  }, []);

  return { user, isLoading, error };
}
