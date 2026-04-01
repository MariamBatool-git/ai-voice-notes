
from functools import wraps
from flask import request, jsonify, g
from auth.utils import decode_access_token
from models import User

def require_auth(fn):
    @wraps(fn)
    def wrapper(*args, **kwargs):
        auth_header = request.headers.get("Authorization", "")
        if not auth_header.startswith("Bearer "):
            return jsonify({
                "error" : "Missing auth token"
            }), 401
        token = auth_header.split(" ", 1)[1].strip()
        try:
            payload = decode_access_token(token)
            user_id = payload.get("sub")
            user = g.db.get(User, user_id)
            if not user:
                return jsonify({
                    "error" : "Invalid token"
                }), 401
            g.current_user = user
        except Exception as e:
            return jsonify({
                "Invalid or Expired token"
            }), 401
        return fn(*args, **kwargs)
    return wrapper
        