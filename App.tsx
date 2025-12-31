/**
 * React Native Firebase Notifications - Minimal Working Setup
 * @format
 */

import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  PermissionsAndroid,
  Platform,
  Alert,
  View,
  Text,
  Button,
} from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import messaging from '@react-native-firebase/messaging';

const Stack = createStackNavigator();

// Your FCM Token - Hardcoded for testing
const YOUR_FCM_TOKEN = 'ciVxrbb-QDicy77JNJrcNY:APA91bExuSdBHW9zae0O9q1s6XiPCHbevd6IxGXDrbFd8SmxDtp5TBSwlWSMe4ITAdto4x2j-hqw-3yOifGcazsPL6XalNv4N2aZt0k-9Fq9KeRF1Kh9q4g';

// Notification Context
const NotificationContext = React.createContext<{
  lastNotification: any;
  setLastNotification: (n: any) => void;
  fcmToken: string;
}>({
  lastNotification: null,
  setLastNotification: () => { },
  fcmToken: '',
});

function HomeScreen({ navigation }: any) {
  const { lastNotification, fcmToken, setLastNotification } = React.useContext(NotificationContext);

  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 }}>
      <Text style={{ fontSize: 24, fontWeight: 'bold', marginBottom: 20 }}>
        🔔 Notification Demo
      </Text>

      {/* Visual Feedback for Notification */}
      <View style={{
        width: '100%',
        padding: 15,
        backgroundColor: lastNotification ? '#d4edda' : '#f8f9fa',
        borderColor: lastNotification ? '#c3e6cb' : '#ddd',
        borderWidth: 1,
        borderRadius: 8,
        marginBottom: 20
      }}>
        <Text style={{ fontWeight: 'bold', fontSize: 18, marginBottom: 10, color: lastNotification ? '#155724' : '#666' }}>
          {lastNotification ? '📩 Last Received Notification' : '⏳ Waiting for notification...'}
        </Text>

        {lastNotification ? (
          <>
            <Text style={{ fontWeight: 'bold' }}>Title:</Text>
            <Text style={{ marginBottom: 5 }}>{lastNotification.notification?.title || 'N/A'}</Text>
            <Text style={{ fontWeight: 'bold' }}>Body:</Text>
            <Text style={{ marginBottom: 5 }}>{lastNotification.notification?.body || 'N/A'}</Text>
            <Text style={{ fontWeight: 'bold' }}>State:</Text>
            <Text style={{ color: 'blue' }}>{lastNotification.state || 'Foreground'}</Text>
          </>
        ) : (
          <Text style={{ fontStyle: 'italic', color: '#888' }}>
            Notifications received while app is open or opened from background will appear here.
          </Text>
        )}
      </View>

      <Text style={{ fontSize: 16, textAlign: 'center', marginBottom: 20 }}>
        Your app is ready to receive notifications!
      </Text>

      <Text style={{ fontSize: 14, color: fcmToken === YOUR_FCM_TOKEN ? 'green' : 'orange', marginBottom: 30 }}>
        {fcmToken === YOUR_FCM_TOKEN ? '✅ FCM Token matches' : '⚠️ FCM Token mismatch (check logs)'}
      </Text>

      <Button
        title="Simulate Notification"
        onPress={() => {
          // Simulate a notification for testing UI
          setLastNotification({
            notification: {
              title: "Test Notification",
              body: "This is a simulated message to test the UI."
            },
            state: "Simulated"
          });
        }}
      />

      <View style={{ height: 20 }} />

      <Button
        title="Show My FCM Token"
        onPress={() => {
          Alert.alert(
            'Your FCM Token',
            `Copy this token to Firebase Console:\n\n${YOUR_FCM_TOKEN}`,
            [
              { text: 'Copy', onPress: () => console.log('Token to copy:', YOUR_FCM_TOKEN) },
              { text: 'OK' }
            ]
          );
        }}
      />

      <View style={{ marginTop: 20 }}>
        <Button
          title="Go to Settings"
          onPress={() => navigation.navigate('Settings')}
        />
      </View>
    </View>
  );
}

function SettingsScreen() {
  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
      <Text>Settings Screen</Text>
    </View>
  );
}

function App(): React.JSX.Element {
  // const [loading, setLoading] = useState(true); // Optimization: Don't block UI on loading
  const [currentToken, setCurrentToken] = useState<string>('');
  const [lastNotification, setLastNotification] = useState<any>(null);

  useEffect(() => {
    const setupFirebase = async () => {
      try {
        console.log('Starting Firebase setup...');

        // 1. Request permission
        if (Platform.OS === 'android' && Platform.Version >= 33) {
          await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS);
        }

        const authStatus = await messaging().requestPermission();
        console.log('Firebase permission status:', authStatus);

        // 2. Get token
        const deviceToken = await messaging().getToken();
        setCurrentToken(deviceToken);
        console.log('📱 Device FCM Token:', deviceToken);

        // 3. Initial Notification (App Launch from Quit)
        const initialNotification = await messaging().getInitialNotification();
        if (initialNotification) {
          console.log('🚀 App opened from notification:', initialNotification);
          setLastNotification({ ...initialNotification, state: 'Quit/Launch' });
        }

        // 4. Foreground Handler
        const unsubscribeOnMessage = messaging().onMessage(async remoteMessage => {
          console.log('📨 Foreground notification:', remoteMessage);
          setLastNotification({ ...remoteMessage, state: 'Foreground' });
          Alert.alert(
            remoteMessage.notification?.title || 'Notification',
            remoteMessage.notification?.body || 'New message'
          );
        });

        // 5. Background Application Opened Handler
        const unsubscribeOnNotificationOpenedApp = messaging().onNotificationOpenedApp(remoteMessage => {
          console.log('📲 App opened from background:', remoteMessage);
          setLastNotification({ ...remoteMessage, state: 'Background/Resume' });
        });

        // 6. Token refresh
        const unsubscribeTokenRefresh = messaging().onTokenRefresh(token => {
          console.log('Token refreshed:', token);
          setCurrentToken(token);
        });

        // setLoading(false);

        return () => {
          unsubscribeOnMessage();
          unsubscribeOnNotificationOpenedApp();
          unsubscribeTokenRefresh();
        };

      } catch (error) {
        console.error('🔥 Firebase setup failed:', error);
        // setLoading(false);
      }
    };

    setupFirebase();
  }, []);

  // Optimization: Removed blocking loading indicator to allow instant app launch
  /*
  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={{ marginTop: 10 }}>Setting up Firebase...</Text>
      </View>
    );
  }
  */

  return (
    <NotificationContext.Provider value={{ lastNotification, setLastNotification, fcmToken: currentToken }}>
      <NavigationContainer>
        <Stack.Navigator initialRouteName="Home">
          <Stack.Screen
            name="Home"
            component={HomeScreen}
            options={{ title: 'Notification Demo' }}
          />
          <Stack.Screen
            name="Settings"
            component={SettingsScreen}
            options={{ title: 'Settings' }}
          />
        </Stack.Navigator>
      </NavigationContainer>
    </NotificationContext.Provider>
  );
}

export default App;