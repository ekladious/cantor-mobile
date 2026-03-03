import { useState, useEffect } from 'react';
import firestore, {
  FirebaseFirestoreTypes,
} from '@react-native-firebase/firestore';

export type WithId<T> = T & { id: string };

export interface UseCollectionResult<T> {
  data: WithId<T>[] | null;
  isLoading: boolean;
  error: Error | null;
}

/**
 * Subscribes to a Firestore collection in real-time.
 * Pass an optional query builder to filter/order results.
 *
 * @param path         - Collection path, e.g. 'hymns'
 * @param queryBuilder - Optional function to apply where/orderBy/limit to the ref
 *
 * @example
 * const { data } = useCollection<Hymn>('hymns', q =>
 *   q.where('genreId', '==', genreId).orderBy('title')
 * );
 */
export function useCollection<T = any>(
  path: string,
  queryBuilder?: (
    ref: FirebaseFirestoreTypes.CollectionReference,
  ) => FirebaseFirestoreTypes.Query,
): UseCollectionResult<T> {
  const [data, setData] = useState<WithId<T>[] | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    setIsLoading(true);
    setError(null);

    const ref = firestore().collection(path);
    const query = queryBuilder ? queryBuilder(ref) : ref;

    const unsubscribe = query.onSnapshot(
      (snapshot: FirebaseFirestoreTypes.QuerySnapshot) => {
        const results = snapshot.docs.map((doc) => ({
          ...(doc.data() as T),
          id: doc.id,
        }));
        setData(results);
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
  }, [path, queryBuilder]);

  return { data, isLoading, error };
}
