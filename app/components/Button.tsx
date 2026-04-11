import { TouchableOpacity, Text , StyleSheet, Platform } from "react-native";
import { colors } from "@/constants/appColors";
import { fonts } from "@/constants/fonts";

interface ButtonProps {
    title: string;
    onPress: (...args : any[]) => void;
    disabled?: boolean;
}

export default function Button({ title, onPress, disabled = false }: ButtonProps) {
    return (
        <TouchableOpacity style={[styles.button, styles.fieldShadowBox, {
            backgroundColor : disabled ? colors.disbaledBackground : colors.coffeePot
        }]} onPress={onPress} disabled={disabled}>
            <Text style={[styles.buttonText, 
                {color : disabled ? colors.disabledText : "black"}
            ]}>{title}</Text>
        </TouchableOpacity>
    )
}

const styles = StyleSheet.create({
    button: {
        width: '40%',
        textAlign: 'center',
        paddingVertical: 5,
    },
    buttonText: {
        textAlign: 'center',
        fontSize: fonts.body,
        fontWeight: '500'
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
})