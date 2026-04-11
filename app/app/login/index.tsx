import { colors } from "@/constants/appColors";
import { StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { api } from "@/lib/api";
import AuthForm from "@/components/AuthForm";

export default function Login() {
    const handleLogin = async (email: string, password: string) => {
        try {
            const res = await api.login(email.trim(), password);
            //console.log("✅ Logged in", res);
        } catch (err: any) {
            //console.log("❌ Error logging in:", err.message);
        }
    }
    return (
        <SafeAreaView style={styles.container}>
            <AuthForm
                button={{
                    text: "Login",
                    onPress: handleLogin
                }}
                linkText="Don't have an account?"
                linkButton={{
                    text: "Sign up",
                    href: "/signup"
                }}
                headingText="Welcome Back!"
            />
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: colors.dustyRose
    },
})
