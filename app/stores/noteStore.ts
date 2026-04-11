import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Alert } from 'react-native';
import { api } from '@/lib/api';
import { CreateNotePayload, Note, UpdateNotePayload } from '@/types/api';

interface NotesState {
    notes: Note[];
    isLoading: boolean;
    error: string | null;
    fetchNotes: () => Promise<void>;
    setNotes: (notes: Note[]) => void;
    addNote: (note: CreateNotePayload) => Promise<void>;
    updateNote: (id: string, updates: UpdateNotePayload) => void;
    deleteNote: (id: string) => void;
}

export const useNotesStore = create<NotesState>()(
    persist(
        (set, get) => ({
            notes: [],
            isLoading: false,
            error: null,

            fetchNotes: async () => {
                set({ isLoading: true, error: null });

                try {
                    const result = await api.getAllNotes();
                    set({ notes: result, isLoading: false });
                } catch (error) {
                    set({ error: String(error), isLoading: false });
                    Alert.alert('Could not fetch notes', String(error));
                }
            },
            setNotes: (notes) => set({ notes }),
            addNote: async (note: CreateNotePayload) => {
                set({ isLoading: true, error: null });

                try {
                    const result = await api.createNote(note);
                    set((state) => {
                        const updated = [...state.notes, result];
                        return { notes: updated, isLoading: false };
                    });
                } catch (error) {
                    set({ error: String(error), isLoading: false });
                    Alert.alert('Could not add note', String(error));
                }
            },
            updateNote: async (id: string, updates: UpdateNotePayload) => {
                set({ isLoading: true, error: null });

                try {
                    const result = await api.updateNote(id, updates);
                    set((state) => ({
                        notes: state.notes.map((note) =>
                            note.id === id ? result : note
                        ), isLoading: false
                    }));
                } catch (error) {
                    set({ error: String(error), isLoading: false });
                    Alert.alert('Could not update note', String(error));
                }
            },
            deleteNote: async (id) => {
                set({ isLoading: true, error: null });

                try {
                    const result = await api.deleteNote(id);
                    set((state) => ({
                        notes: state.notes.filter((note) => note.id !== id), isLoading: false
                    }));
                } catch (error) {
                    set({ error: String(error), isLoading: false });
                    Alert.alert('Could not delete note', String(error));
                }
            },
        }),
        {
            name: 'notes-storage',
            storage: createJSONStorage(() => AsyncStorage),
        }
    )
);