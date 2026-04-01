from db import Base
from sqlalchemy import Column, String, Text, DateTime, ForeignKey
from datetime import datetime
from sqlalchemy.sql import func

class User(Base):
    __tablename__ = "users"

    id = Column(String(32), primary_key=True, index=True)
    email = Column(String(255), unique=True, nullable=False, index=True)
    hashed_password = Column(String(255), nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    def to_dict(self):
        return {
            "id" : self.id,
            "email" : self.email,
            "created_at" : self.created_at.isoformat() + "Z"
        }


class Note(Base):
    __tablename__ = "notes"

    id = Column(String, primary_key=True, index=True)
    title = Column(String, nullable=False, default="Untitled")
    text = Column(Text, default="")
    audio_file = Column(String, nullable=True)
    media_url = Column(String, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow())
    updated_at = Column(DateTime, default=datetime.utcnow(), onupdate=datetime.utcnow())
    owner_id = Column(String(32), ForeignKey("users.id"), nullable=False, index=True)

    def to_dict(self):
        ca = self.created_at.isoformat() + "Z" if self.created_at else None
        ua = self.updated_at.isoformat() + "Z" if self.updated_at else None
        return {
            "id": self.id,
            "title": self.title,
            "text": self.text,
            "audio_file": self.audio_file,
            "media_url": self.media_url,
            "created_at": ca,
            "updated_at": ua,
        }