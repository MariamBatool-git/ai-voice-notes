import { Text, TextInput, View } from "react-native";
import { Link } from "expo-router";

export default function Index() {
    return (
        <View
            style={{
                flex: 1,
                justifyContent: "center",
                alignItems: "center",
            }}
        >
            <Text>Edit app/index.tsx to edit this screen.</Text>
            <TextInput value="test" style={{ borderColor: 'blue', borderWidth: 2 }} />
            <Link href="/login" style={{}}>
                Go to Login screen
            </Link>
            <Link href="/signup" style={{}}>
                Go to Signup screen
            </Link>
            <Link href="/home" style={{}}>
                Go to home screen
            </Link>
        </View>
    );
}
