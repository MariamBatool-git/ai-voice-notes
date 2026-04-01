from flask import Blueprint, jsonify, request, send_from_directory, g
from datetime import datetime
from uuid import uuid4
import os
from helpers import get_file_extension, allowed_file, new_id
from constants import UPLOAD_DIR
from transcription import TranscriptionService
from db import SessionLocal
from models import Note
from sqlalchemy import or_
from auth.decorators import require_auth

routes = Blueprint("routes", __name__)
transcription_service = TranscriptionService()


@routes.before_request
def create_session():
    g.db = SessionLocal()

@routes.teardown_request
def close_session(exception=None):
    db = g.pop("db", None)
    if db is not None:
        if exception is not None:
            db.rollback()
        db.close()

# server health check
@routes.get("/health")
def health():
    return jsonify({
        "status" : "OK",
        "time" : datetime.utcnow().isoformat() + "Z"
    }), 200
    
# upload your note as audio file    
@routes.post("/upload")
def upload():
    if "audio" not in request.files: 
        return jsonify({
            "error" : "Missing 'audio' file field."
        }), 400
    file = request.files["audio"]
    if file.filename == "":
        return({
            "error" : "Emmpty filename"
        }), 400
    if not allowed_file(file.filename):
        return jsonify({
            "error" : "Unsupported file type"
        }), 400
    ext = get_file_extension(file.filename)
    fname = f"{uuid4().hex}.{ext}"
    path = os.path.join(UPLOAD_DIR, fname)
    file.save(path)

    language = request.form.get('language', 'en')
    print(language)
    transcription_result = transcription_service.transcribe_audio_offline(path, language)

    response_data = {
        "audio_file" : fname, 
        "media_url" : f"/media/{fname}",
        "transcript" : transcription_result.get("transcript"),
        "duration" : transcription_result.get("duration"),
        "created_at" : datetime.utcnow().isoformat() + "Z"
    } 

    if not transcription_result["success"]:
        response_data["error"] = transcription_result["error"]
        response_data["transcript"] = ""

    return jsonify(response_data), 201

@routes.get("/media/<path:filename>")
def serve_media(filename):
    return send_from_directory(UPLOAD_DIR, filename, as_attachment=False), 200

# Create a note (could be from transcript or manual)
@routes.post("/notes")
#@require_auth
def create_note():
    data = request.get_json(force=True)
    note_id = new_id()
    note = Note(
        id=note_id,
        title=data.get("title") or "Untitled",
        text=data.get("text") or "",
        audio_file= data.get("audio_file"),
        media_url=data.get("media_url"),
        created_at=datetime.utcnow(),
        updated_at=datetime.utcnow(),
        #owner_id=g.current_user.id
        owner_id="1"
    )
    g.db.add(note)
    g.db.commit()
    g.db.refresh(note)
    return jsonify(note.to_dict()), 201

# get all notes
@routes.get("/notes")
#@require_auth
def list_notes():
    q = request.args.get("q")
    limit = min(int(request.args.get("limit", 50)), 100)
    offset = int(request.args.get("offset", 0))
    #query = g.db.query(Note).filter(Note.owner_id == g.current_user.id)
    query = g.db.query(Note)
    if q:
        query = query.filter(or_(Note.title.contains(q), Note.text.contains(q)))
    items = (query.order_by(Note.created_at.desc()).offset(offset).limit(limit).all())
    return jsonify([note.to_dict() for note in items])

# get note by id
@routes.get("/notes/<note_id>")
#@require_auth
def get_note(note_id):
    note = g.db.get(Note, note_id)
    if not note:
        return jsonify({
            "error" :f"Note with id = {note_id} not found"
        }), 404
    return jsonify(note.to_dict()), 200

# update note
@routes.put("/notes/<note_id>")
#@require_auth
def update_note(note_id):
    data = request.get_json(force=True)
    note = g.db.get(Note, note_id)
    if not note:
        return jsonify({
            "error" :f"Note with id = {note_id} not found"
        }), 404
    if "title" in data and data["title"] is not None:
        note["title"] = data["title"].strip() or note.title
    if "text" in data and data["text"] is not None:
        note["text"] = data["text"].strip() or note.text
    note["updated_at"] = datetime.utcnow().isoformat() + "Z"
    g.db.commit()
    g.db.refresh(note)
    return jsonify(note.to_dict()), 201

# delete note
@routes.delete("/notes/<note_id>")
#@require_auth
def delete_note(note_id):
    note = g.db.get(Note, note_id)
    if not note:
        return jsonify({
            "error": f"Note with id = {note_id} not found"
        }), 404
    g.db.delete(note)
    g.db.commit()
    return jsonify({
        "status" : "OK",
        "message" : f"Note with id = {note_id} has been deleted successfully"
    })
