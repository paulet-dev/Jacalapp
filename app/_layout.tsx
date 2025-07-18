import { useFonts } from 'expo-font';
import { Tabs } from "expo-router";
import { Text } from 'react-native';
import CinematographyTabIcon from '../components/CinematographyTabIcon';
import DownloadTabIcon from '../components/DownloadTabIcon';
import HeartTabIcon from '../components/HeartTabIcon';
import SearchTabIcon from '../components/SearchTabIcon';
import SettingsTabIcon from '../components/SettingsTabIcon';
import ViralInspiTabIcon from '../components/ViralInspiTabIcon';
import './globals.css';

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    'Delight': require('../assets/fonts/Delight-VF.ttf'),
  });
  if (!fontsLoaded) return null;
  const customTextProps = {
    style: { fontFamily: 'Delight' },
  };
  const CustomText = (props: React.ComponentProps<typeof Text>) => <Text {...customTextProps} {...props} />;
  return (
    <Tabs
      screenOptions={({ route }) => ({
        tabBarActiveTintColor: '#5090fe',
        tabBarInactiveTintColor: '#888',
        tabBarShowLabel: false,
        headerShown: false,
        tabBarStyle: {
          backgroundColor: '#fff',
          borderTopWidth: 0,
          height: 112,
          paddingTop: 0,
          paddingBottom: 40,
          marginHorizontal: 0,
          marginBottom: 0,
          borderRadius: 0,
          position: 'absolute',
          left: 0,
          right: 0,
          alignSelf: 'stretch',
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.08,
          shadowRadius: 8,
          elevation: 8,
          flexDirection: 'row',
          alignItems: 'center',
        },
        tabBarItemStyle: {
          flex: 1,
          alignItems: 'center',
          marginHorizontal: 40,
          justifyContent: 'center',
        },
        tabBarIcon: ({ color, size, focused }) => {
          if (route.name === 'invoices') {
            return <DownloadTabIcon color={focused ? '#5090fe' : '#888'} size={28} />;
          }
          if (route.name === 'templates') {
            return <ViralInspiTabIcon color={focused ? '#5090fe' : '#888'} size={28} />;
          }
          if (route.name === 'clients') {
            return <SearchTabIcon color={focused ? '#5090fe' : '#888'} size={28} />;
          }
          if (route.name === 'payments') {
            return <HeartTabIcon color={focused ? '#5090fe' : '#888'} size={28} />;
          }
          if (route.name === 'profile') {
            return <CinematographyTabIcon color={focused ? '#5090fe' : '#888'} size={28} />;
          }
          if (route.name === 'settings') {
            return <SettingsTabIcon color={focused ? '#5090fe' : '#888'} size={28} />;
          }
          return null;
        },
      })}
    >
      <Tabs.Screen name="invoices" />
      <Tabs.Screen name="templates" options={{ title: 'Templates' }} />
      <Tabs.Screen name="clients" />
      <Tabs.Screen name="payments" />
      <Tabs.Screen name="profile" />
      <Tabs.Screen name="settings" />
    </Tabs>
  );
}
