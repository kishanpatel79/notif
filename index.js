/**
 * @format
 */

import { AppRegistry } from 'react-native';
import messaging from '@react-native-firebase/messaging';
import App from './App';
import { name as appName } from './app.json';

// ✅ CRITICAL: Background message handler MUST be registered here
// This handles notifications when app is in background/quit state
messaging().setBackgroundMessageHandler(async remoteMessage => {
  console.log('🔔 Background notification received:', remoteMessage);
  // Background handler runs in a headless JS environment
  // Do NOT use any UI components here (no Alert, no navigation)
});

AppRegistry.registerComponent(appName, () => App);
