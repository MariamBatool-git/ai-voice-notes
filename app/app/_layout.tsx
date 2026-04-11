import { Stack } from "expo-router";

export default function RootLayout() {
  return (
    <Stack>
      <Stack.Screen name="index" options={{ title: 'Home' }} />
      <Stack.Screen name="login/index" options={{ headerShown : false }} />
      <Stack.Screen name="signup/index" options={{ headerShown : false }} />
      <Stack.Screen name="home/index" options={{title: 'AI Voice Notes' }} />
      <Stack.Screen name="note/[id]" options={{title : ""}}/>
    </Stack>
  )
}
