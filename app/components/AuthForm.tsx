import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet, useWindowDimensions, Platform } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Link, Href } from "expo-router";
import { colors } from "@/constants/appColors";
import { fonts } from "@/constants/fonts";

interface AuthFormProps {
    button : {
        text : string;
        onPress : (email : string, password : string) => void;
    },
    linkText : string;
    linkButton : {
        text : string;
        href : Href;
    },
    headingText : string;
}

const AuthForm: React.FC<AuthFormProps> = ({button, linkButton, linkText, headingText}) => {
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [isPasswordVisible, setIsPasswordVisible] = useState<boolean>(false);
  const [isEmailFocused, setIsEmailFocused] = useState<boolean>(false);
  const [isPasswordFocused, setIsPasswordFocused] = useState<boolean>(false);

  const isSmallScreen = useWindowDimensions().width < 768;

  const togglePasswordVisibility = () => setIsPasswordVisible(!isPasswordVisible);

  return (
    <View style={[styles.centeredContainer, isSmallScreen ? styles.wh7050 : styles.wh3050]}>
      <Text style={styles.loginText}>{headingText}</Text>
      {/* Email */}
      <View style={[styles.inputContainer, isEmailFocused ? styles.emailFocused : styles.emailNotFocused]}>
        <TextInput
          value={email}
          placeholder="Email Address"
          onChangeText={setEmail}
          style={[styles.input, isEmailFocused && styles.inputOnFocus]}
          onFocus={() => setIsEmailFocused(true)}
          onBlur={() => setIsEmailFocused(false)}
          underlineColorAndroid="transparent"
        />
      </View>
      {/* Password */}
      <View style={[styles.inputContainer, isPasswordFocused ? styles.emailFocused : styles.emailNotFocused]}>
        <TextInput
          value={password}
          placeholder="Password"
          onChangeText={setPassword}
          secureTextEntry={!isPasswordVisible}
          style={[styles.input, isPasswordFocused && styles.inputOnFocus]}
          onFocus={() => setIsPasswordFocused(true)}
          onBlur={() => setIsPasswordFocused(false)}
          underlineColorAndroid="transparent"
        />
        <Ionicons
          name={isPasswordVisible ? "eye-off-outline" : "eye-outline"}
          onPress={togglePasswordVisibility}
          size={isSmallScreen ? 16 : 18}
          style={styles.iconStyle}
        />
      </View>
      {/* Button */}
      <TouchableOpacity style={[styles.button, styles.fieldShadowBox]} onPress={()=>button.onPress(email, password)}>
        <Text style={styles.buttonText}>{button.text}</Text>
      </TouchableOpacity>
      {/* Link */}
      <Text style={styles.signupText}>
        {linkText}{" "}
        <Text style={styles.signup}>
          <Link href={linkButton.href}>{linkButton.text}</Link>
        </Text>
      </Text>
    </View>
  );
};

export default AuthForm;

const styles = StyleSheet.create({
    wh7050: { width: '70%', height: '40%' },
    wh3050: { width: '30%', height: '50%' },
    centeredContainer: {
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        width: '70%',
        backgroundColor: colors.coffeePotLight,
        paddingVertical: 20
    },
    loginText: {
        marginBottom: 50,
        fontSize: fonts.heading,
        fontWeight: '800'
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'white',
        paddingVertical: 5,
        paddingHorizontal: 8,
        width: '90%',
        marginBottom: 10,
        position: 'relative'
    },
    input: {
        width: '100%',
        backgroundColor: 'white',
        outline: 'none',
        fontSize: fonts.body
    },
    inputOnFocus: {
        borderWidth: 0,
        outline: 'none'
    },
    emailFocused: {
        borderWidth: 1,
        borderColor: colors.coffeePot
    },
    emailNotFocused: {
        borderWidth: 0
    },
    button: {
        backgroundColor: colors.coffeePot,
        width: '50%',
        marginTop: 20,
        textAlign: 'center',
        paddingVertical: 5,
    },
    buttonText: {
        textAlign: 'center',
        fontSize: fonts.body,
        fontWeight: '500'
    },
    iconStyle: {
        position: 'absolute',
        right: 10
    },
    fieldShadowBox: {
        ...Platform.select({
            web: {
                boxShadow: `
        0px 1.70918px 3.41837px rgba(0, 0, 0, 0.3),
        0px 1.70918px 5.12755px 1.70918px rgba(0, 0, 0, 0.15)
      `,
            },
            ios: {
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 1.70918 },
                shadowOpacity: 0.35,
                shadowRadius: 4.3,
            },
            android: {
                elevation: 5,
            },
        }),
    },
    signupText: {
        fontSize: fonts.caption,
        marginTop: 20
    },
    signup: {
        fontSize: fonts.body,
        color: colors.dustyRose,
        fontWeight: 600,
        paddingLeft: 5
    }
})
