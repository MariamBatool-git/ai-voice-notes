import { colors } from "@/constants/appColors";
import { fonts } from "@/constants/fonts";
import { Modal, StyleSheet, TextInput, View, Platform } from "react-native";
import React, { Dispatch, SetStateAction } from "react";
import Button from "./Button";
import { UpdateNotePayload } from "@/types/api";

interface TranscribedTextModalProps {
    visible: boolean;
    text: string | undefined;
    buttonDidsabled?: boolean;
    onChangeText: Dispatch<SetStateAction<string | undefined>>
    saveVoiceNote: ((id : string, updates : UpdateNotePayload) => void) | (() => void),
    onCancel: () => void;
}

export default function TranscribedTextModal({
    visible,
    text,
    saveVoiceNote,
    onCancel,
    onChangeText,
    buttonDidsabled = false
}: TranscribedTextModalProps) {

    return (
        <Modal
            transparent={false}
            presentationStyle="fullScreen"
            visible={visible}
            style={styles.modal}
        >
            <View style={{
                flex: 1, justifyContent: 'center',
                alignItems: "center",
                width: '100%',
            }}>
                <TextInput
                    value={text}
                    onChangeText={onChangeText}
                    style={{ ...styles.textInput, ...styles.fieldShadowBox }}
                    multiline
                />
                <View style={styles.buttonRow}>
                    <Button
                        title="Cancel"
                        onPress={onCancel}
                    />
                    <Button
                        title="Save Note"
                        onPress={saveVoiceNote}
                        disabled={buttonDidsabled}
                    />
                </View>
            </View>
        </Modal>
    )
}

const styles = StyleSheet.create({
    modal: {
        display: 'flex',
        justifyContent: 'center',
        alignItems: "center"
    },
    buttonRow: {
        display: 'flex',
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: '5%'
    },
    button: {
        backgroundColor: colors.coffeePot,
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
    textInput: {
        width: '80%',
        marginBottom: 50,
        //height : 60, 
        paddingHorizontal: 18,
        paddingVertical: 18,
        textAlignVertical: 'center'
        //backgroundColor : colors.rosewater
    },

})