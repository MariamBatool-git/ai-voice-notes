import React from "react";
import { colors } from "@/constants/appColors";
import { StyleSheet, Text, TouchableOpacity, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNotesStore } from "@/stores";
import { Note } from "@/types/api";
import { fonts } from "@/constants/fonts";
import { AntDesign, MaterialIcons } from "@expo/vector-icons";
import TranscribedTextModal from "@/components/TranscribedTextModal";
import {router, useLocalSearchParams} from "expo-router";
import LoadingModal from "@/components/LoadingModal";

export default function NoteScreen() {
    const { id } = useLocalSearchParams<{ id: string }>();
    const { notes, updateNote, deleteNote, isLoading } = useNotesStore();
    const note: Note | undefined = notes.find((n) => n.id === id);

    const [isEditing, setIsEditing] = React.useState(false);
    const [noteText, setNoteText] = React.useState<string | undefined>(note?.text);

    const originalNoteText = React.useRef(note?.text);

    function handleEditPress() {
        setIsEditing(true);
    }
    function handleDeletePress() {
        Alert.alert(
            "Delete Note",
            "Are you sure you want to delete this note?",
            [
                {
                    text: "Cancel",
                    style: "cancel"
                },
                {
                    text: "Delete",
                    style: "destructive",
                    onPress: () => {
                        deleteNote(id);
                        router.replace("/home");
                    }
                }
            ]
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            <LoadingModal visible={isLoading} />
            <Text style={styles.noteTitle}>{note?.title}</Text>
            <Text style={styles.noteText}>{noteText}</Text>
            <TouchableOpacity style={styles.editIconContainer} onPress={() => handleEditPress()}>
                <AntDesign name="edit" color={colors.coffeePot} size={50} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.deleteIconContainer} onPress={() => handleDeletePress()}>
                <MaterialIcons name="delete-outline" color={colors.coffeePot} size={50} />
            </TouchableOpacity>
            <TranscribedTextModal
                buttonDidsabled={originalNoteText.current === noteText}
                visible={isEditing}
                text={noteText}
                onChangeText={setNoteText}
                saveVoiceNote={() => {
                    updateNote(id, { text: noteText })
                    setIsEditing(false);
                }}
                onCancel={() => setIsEditing(false)}
            />
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: "flex-start",
        alignItems: "flex-start",
        backgroundColor: colors.dustyRose,
        paddingHorizontal: 20,
        position: 'relative'
    },
    noteTitle: {
        fontSize: fonts.heading,
        fontWeight: 'bold',
        width: '100%',
        marginBottom: 40
    },
    noteText: {
        fontSize: fonts.subheading,
        lineHeight: 20
    },
    editIconContainer: {
        position: 'absolute',
        bottom: 30,
        right: 30,
        backgroundColor: colors.coffeePotLight,
        padding: 10,
        borderRadius: 50
    },
    deleteIconContainer: {
        position: 'absolute',
        bottom: 30,
        right: 120,
        backgroundColor: colors.coffeePotLight,
        padding: 10,
        borderRadius: 50
    }

})
