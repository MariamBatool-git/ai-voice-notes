import { colors } from "@/constants/appColors";
import { StyleSheet, Text, TouchableOpacity, View, Alert, Platform, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { stopCircleIconSize, fonts, microphoneIconSize, pausePlayIconSize } from "@/constants/fonts";
import { formatNoteTitle } from "@/lib/utils";
import { FontAwesome, AntDesign } from "@expo/vector-icons";
import { useEffect, useState, useRef, useCallback } from "react";
import { Audio } from 'expo-av';
import { RECORDING_OPTIONS } from "@/constants/recording";
import { File } from "expo-file-system";
import { api } from "@/lib/api";
import LoadingModal from "@/components/LoadingModal";
import { CreateNotePayload } from "@/types/api";
import TranscribedTextModal from "@/components/TranscribedTextModal";
import { useNotesStore } from "@/stores";
import { router } from "expo-router";

export default function Home() {
    const [isRecording, setIsRecording] = useState<boolean>(false);
    const [recording, setRecording] = useState<Audio.Recording | null>(null);
    const [recordingUri, setRecordingUri] = useState<string | null>(null);
    const [isUploading, setIsUploading] = useState<boolean>(false);
    const [seconds, setSeconds] = useState(0);
    const [transcription, setTranscription] = useState<string | undefined>(undefined);
    const [showModal, setShowModal] = useState<boolean>(false);

    const { notes, isLoading, error, fetchNotes, addNote } = useNotesStore();

    const timerRef = useRef<NodeJS.Timeout | null | number>(null);

    useEffect(() => {
        fetchNotes();
    }, [])

    useEffect(() => {
        if (isRecording) {
            timerRef.current = setInterval(() => {
                setSeconds((prev) => prev + 1);
            }, 1000);
        } else if (timerRef.current) {
            clearInterval(timerRef.current);
            timerRef.current = null;
        }

        return () => {
            if (timerRef.current) {
                clearInterval(timerRef.current);
                timerRef.current = null;
            }
        };
    }, [isRecording]);

    const deleteRecording = useCallback(async () => {
        try {
            if (recording) {
                await recording.stopAndUnloadAsync().catch(() => { });
            }
            setIsRecording(false);
            setRecording(null);
            setRecordingUri(null);
            //console.log("Recording cleared");
        } catch (error) {
            //console.log("DeleteRecording Error", error);
            Alert.alert("Could not delete recording", String(error));
        }
    }, [recording])

    useEffect(() => {
        async function transcribe() {
            if (!recordingUri) {
                Alert.alert("No recording", "Record first and then upload for transcription");
                return;
            }
            setIsUploading(true);
            try {
                const file = new File(recordingUri);
                const info = await file.info();
                if (!info.exists) {
                    //console.log("Information not found. Recording file may not exist for transcription.");
                    return;
                }
                const filename = recordingUri.split("/").pop() ?? `recording_${Date.now()}.m4a`;
                const mimeType = "audio/m4a";
                const formData = new FormData();

                formData.append("audio", {
                    uri: recordingUri,
                    name: filename,
                    type: mimeType
                } as any);
                formData.append("language", "en");
                const result = await api.uploadAudio(formData);
                //console.log("File uploaded and transcribed successfully", result);
                setTranscription(result.transcript)
            } catch (error) {
                //console.error("uploadRecording error", error);
                Alert.alert("Upload failed", String(error));
            } finally {
                setIsUploading(false);
                deleteRecording();
            }

        }
        if (!isRecording && recordingUri && !recording) {
            transcribe();
            setShowModal(true);
        }
    }, [isRecording, recordingUri, recording, deleteRecording])

    useEffect(() => {
        if (transcription === "") {
            Alert.alert("No recording", "Recording is empty. No transcription to show");
        }
    }, [transcription])

    // request microphone permission and prepare audio mode
    async function ensurePermissionsAndAudioMode() {
        const { status } = await Audio.requestPermissionsAsync();
        if (status !== "granted") {
            Alert.alert("Permission required", "PLease allow microphone access.");
            return false;
        }
        await Audio.setAudioModeAsync({
            allowsRecordingIOS: true,
            interruptionModeIOS: 1,
            playsInSilentModeIOS: true,
            staysActiveInBackground: false,
            shouldDuckAndroid: true,
            interruptionModeAndroid: 1,
            playThroughEarpieceAndroid: false
        });
        return true;

    }

    async function startRecording() {
        try {
            setSeconds(0);
            setIsRecording(true);
            const permissionGranted = await ensurePermissionsAndAudioMode();
            if (permissionGranted) {
                const rec = new Audio.Recording();
                await rec.prepareToRecordAsync(RECORDING_OPTIONS);
                await rec.startAsync();
                setRecording(rec);
                setRecordingUri(null);
            }
        }
        catch (error) {
            //console.log("StartRecording error ", error);
            Alert.alert("Could not start recording", String(error));
        }
    }

    async function stopRecording() {
        try {
            if (!recording) {
                return;
            }
            await recording.stopAndUnloadAsync();
            const uri = recording.getURI();
            setRecording(null);
            setIsRecording(false);
            setRecordingUri(uri ?? null);
            //console.log("Recorded file at ", uri);
        } catch (error) {
            //console.log("StopRecording Error ", error);
            Alert.alert("Could not stop recording", String(error));
        }
    }

    async function saveVoiceNote() {
        const n: CreateNotePayload = {
            title: "Note_" + new Date().toISOString(),
            text: transcription ?? "",
            audio_file: recordingUri ?? "",
            media_url: recordingUri ?? ""
        }
        await addNote(n);
        await fetchNotes();
        setShowModal(false);
        setTranscription(undefined);
    }

    function handleCancelPress() {
        setTranscription(undefined);
        setShowModal(false);
    }

    function handleNotePress(id: string) {
        router.push(`/note/${id}`)
    }

    return (
        <SafeAreaView style={styles.container}>
            <LoadingModal visible={isUploading || isLoading} />
            <ScrollView style={styles.scrollContainer} contentContainerStyle={{ alignItems: 'center' }} showsVerticalScrollIndicator={false}>
                <View style={styles.headerTextContainer}>
                    <Text style={styles.headerText}>
                        Your Smart Voice Notes, Instantly Organized
                    </Text>
                    <Text style={styles.text}>
                        Record, transcribe, and manage your ideas with AI-powered notes — always clear, searchable, and ready when you need them.
                    </Text>
                </View>
                <View style={styles.notesList}>
                    {isLoading && <Text>Loading notes...</Text>}
                    {error && <Text>Error: {error}</Text>}
                    {notes?.map((e) => {
                        return (
                            <TouchableOpacity style={styles.note} onPress={() => handleNotePress(e.id)} key={e.id}>
                                <Text style={styles.noteTitle}> {formatNoteTitle(e.title)}</Text>
                                <Text style={styles.noteText} ellipsizeMode="tail" numberOfLines={8}>
                                    {e.text}
                                </Text>
                            </TouchableOpacity>
                        )
                    })}
                </View>
            </ScrollView>

            <View style={styles.recordingContainer}>
                {!isRecording && !recordingUri && !recording && (
                    <TouchableOpacity onPress={() => startRecording()}>
                        <FontAwesome
                            name="microphone"
                            color={colors.coffeePot}
                            size={microphoneIconSize}
                        />
                    </TouchableOpacity>
                )}
                {isRecording && (
                    <>
                        <View style={styles.recordingRow1}>
                            <Text>
                                {String(Math.floor(seconds / 60)).padStart(2, "0")}:
                                {String(seconds % 60).padStart(2, "0")}
                            </Text>
                        </View>
                        <View style={styles.recordingRow2}>
                            <TouchableOpacity onPress={() => deleteRecording()}>
                                <AntDesign name="delete" color={colors.warning} size={pausePlayIconSize} />
                            </TouchableOpacity>
                            <TouchableOpacity onPress={() => stopRecording()}>
                                <FontAwesome name="stop-circle-o" color={colors.dustyRose} size={stopCircleIconSize} />
                            </TouchableOpacity>
                        </View>
                    </>
                )}

            </View>
            <TranscribedTextModal
                visible={showModal && transcription !== "" && transcription !== undefined}
                text={transcription}
                onChangeText={setTranscription}
                saveVoiceNote={saveVoiceNote}
                onCancel={handleCancelPress}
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
    scrollContainer: {
        width: '100%',
        marginBottom: "22%"
    },
    headerTextContainer: {
        width: '100%',
        marginBottom: 30
    },
    headerText: {
        fontSize: fonts.heading,
        textAlign: "left",
        fontWeight: 'bold',
        marginBottom: 20,
        lineHeight: 30
    },
    text: {
        fontSize: fonts.subheading,
        lineHeight: 20,
        textAlign: 'left',
        fontWeight: '500'
    },
    notesList: {
        width: '100%',
        display: 'flex',
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: '2%',
        marginBottom: 60
    },
    note: {
        width: '100%',
        maxHeight: 200,
        backgroundColor: colors.rosewater,
        borderRadius: 8,
        marginBottom: 15,
    },
    noteTitle: {
        fontSize: fonts.subheading,
        fontWeight: '600',
        padding: 5,
        borderBottomColor: colors.coffeePotLight,
        borderBottomWidth: 1,
        color: colors.coffeePot
    },
    noteText: {
        fontSize: fonts.caption,
        fontWeight: '400',
        padding: 5,
    },
    recordingContainer: {
        backgroundColor: colors.coffeePotLight,
        ...StyleSheet.absoluteFillObject,
        height: '12%',
        bottom: 0,
        top: 'auto',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center'
    },
    recordingRow1: {
        display: 'flex',
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        height: "40%"
    },
    recordingRow2: {
        display: 'flex',
        flexDirection: 'row',
        justifyContent: 'space-around',
        alignItems: 'center',
        height: "55%",
        width: '100%',
        paddingHorizontal: 30
    },
    button: {
        backgroundColor: colors.coffeePot,
        width: '50%',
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
