from sqlalchemy import Column, ForeignKey, Integer, String, Text
from sqlalchemy.orm import relationship

from app.core.db import Base
from app.models.base import TimestampMixin


class Issue(Base, TimestampMixin):
    __tablename__ = "issues"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, nullable=False)
    description = Column(Text)

    status = Column(String, default="open")
    priority = Column(String, default="medium")

    assignee_id = Column(Integer, ForeignKey("users.id"))

    assignee = relationship("User")
    comments = relationship("Comment", back_populates="issue")
