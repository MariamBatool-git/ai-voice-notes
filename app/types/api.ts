export type CreateNotePayload = {
    title: string;
    text: string;
    audio_file: string;
    media_url: string;
};

export type Note = {
    id : string;
    created_at : string;
    audio_file : string;
    media_url : string;
    text : string;
    title : string;
    updated_at : string;
};

export type UpdateNotePayload = {
    title?: string;
    text?: string;
};