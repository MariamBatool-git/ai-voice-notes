import speech_recognition as sr
from helpers import get_file_extension
from constants import WAV
from pydub import AudioSegment
from typing import Dict
import os
import whisper



class TranscriptionService:
    def __init__(self, model_size : str = "base"):
        self.model = whisper.load_model(model_size)

    # convert audio file to wav format
    def convert_to_wav(self, audio_file_path: str) -> str:
        try:
            audio_file = audio_file_path.rsplit("/", 1)[1]
            file_ext = get_file_extension(audio_file)
            if file_ext == WAV:
                return audio_file_path
            audio = AudioSegment.from_file(audio_file_path)
            audio = audio.set_channels(1).set_frame_rate(16000)
            wav_path = audio_file_path.rsplit(".", 1)[0] + "_whisper.wav"
            audio.export(wav_path, format="wav")
            return wav_path
        except Exception as e:
            print(f"Error converting audio to WAV: {str(e)}")
            raise e

    # transcribe audio file using offline PocketSphinx engine
    def transcribe_audio_offline(self, audio_file_path: str, language: str = 'en') -> Dict :
        wav_path = None
        try:
            print(f"Starting OFFLINE transcription for: {audio_file_path}")
            # Convert to WAV
            wav_path = self.convert_to_wav(audio_file_path)
            # transcribe using whisper
            result = self.model.transcribe(wav_path, language=language)
             # Get audio duration
            audio_segment = AudioSegment.from_wav(wav_path)
            duration_seconds = len(audio_segment) / 1000.0
            print(f"Audio duration: {duration_seconds:.2f} seconds")
            
            # Clean up converted WAV file
            if wav_path != audio_file_path and os.path.exists(wav_path):
                os.remove(wav_path)
                print("Cleaned up temporary WAV file")
                
            print("Offline transcription completed successfully")
            
            return {
                "success": True,
                "transcript": result.get("text", "").strip(),
                "language": language,
                "duration": duration_seconds,
                "error": None
            }
        except Exception as e:
            # Clean up on error
            if wav_path and wav_path != audio_file_path and os.path.exists(wav_path):
                os.remove(wav_path)
                
            print(f"Unexpected error during offline transcription: {str(e)}")
            return {
                "success": False,
                "transcript": None,
                "language": language,
                "duration": None,
                "error": f"Transcription failed: {str(e)}"
            }
    

    

    