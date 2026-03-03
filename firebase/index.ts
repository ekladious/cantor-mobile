import firebaseApp from '@react-native-firebase/app';
import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';
import storage from '@react-native-firebase/storage';

// @react-native-firebase reads credentials automatically from:
//   iOS: GoogleService-Info.plist (to be added before EAS build)
//   Android: google-services.json (when Android support is added)
//
// No manual initialization needed — the native SDK handles this.
// This file re-exports the service instances for use throughout the app.

export { auth, firestore, storage };
export default firebaseApp;
