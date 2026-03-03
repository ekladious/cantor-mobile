import { useState, useEffect } from 'react';
import firestore, {
  FirebaseFirestoreTypes,
} from '@react-native-firebase/firestore';

export type WithId<T> = T & { id: string };

export interface UseDocResult<T> {
  data: WithId<T> | null;
  isLoading: boolean;
  error: Error | null;
}

/**
 * Subscribes to a single Firestore document in real-time.
 * Returns null data while loading or if the document does not exist.
 *
 * @param path  - Collection path, e.g. 'hymns'
 * @param docId - Document ID. Pass null/undefined to suspend the subscription.
 */
export function useDoc<T = any>(
  path: string,
  docId: string | null | undefined,
): UseDocResult<T> {
  const [data, setData] = useState<WithId<T> | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!docId) {
      setData(null);
      setIsLoading(false);
      setError(null);
      return;
    }

    setIsLoading(true);
    setError(null);

    const unsubscribe = firestore()
      .collection(path)
      .doc(docId)
      .onSnapshot(
        (snapshot: FirebaseFirestoreTypes.DocumentSnapshot) => {
          if (snapshot.exists) {
            setData({ ...(snapshot.data() as T), id: snapshot.id });
          } else {
            setData(null);
          }
          setIsLoading(false);
          setError(null);
        },
        (e: Error) => {
          setError(e);
          setData(null);
          setIsLoading(false);
        },
      );

    return unsubscribe;
  }, [path, docId]);

  return { data, isLoading, error };
}
