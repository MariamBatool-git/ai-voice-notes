from flask import Blueprint, request, jsonify, g
from models import User
from uuid import uuid4
from auth.utils import hash_password, create_access_token, verify_password
from sqlalchemy.exc import IntegrityError
from db import SessionLocal

auth = Blueprint("auth", __name__)

@auth.before_request
def create_session():
    g.db = SessionLocal()

@auth.teardown_request
def close_session(exception=None):
    db = g.pop("db", None)
    if db is not None:
        if exception is not None:
            db.rollback()
        db.close()

@auth.post("/auth/register")
def register():
    data = request.get_json(force=True)
    email = (data.get("email") or "").strip().lower()
    password = data.get("password")
    if not email or not password:
        return jsonify({
            "error" : "Email and Password required"
        }), 400
    user = User(
        id=uuid4().hex,
        email=email,
        hashed_password=hash_password(password)
    )
    g.db.add(user)
    try:
        g.db.commit()
    except IntegrityError:
        g.db.rollback()
        return jsonify({
            "error" : "Email already exists"
        }), 409
    g.db.refresh(user)
    token = create_access_token(user.id)
    return jsonify({
        "user" : user.to_dict(),
        "access_token" : token
    }), 201

@auth.post("/auth/login")
def login():
    data = request.get_json(force=True)
    email = (data.get("email") or "").strip().lower()
    password = data.get("password")
    if not email or not password:
        return jsonify({
            "error" : "Email and Password required"
        }), 400
    user = g.db.query(User).filter(User.email == email).first()
    if not user or not verify_password(password, user.hashed_password):
        return jsonify({
            "error" : "Invalid credentails"
        }), 401
    token = create_access_token(user.id)
    return jsonify({
        "user" : user.to_dict(),
        "access_token" : token
    }), 200