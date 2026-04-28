import uuid

from sqlalchemy import Boolean, Column, DateTime, ForeignKey, String, Uuid
from sqlalchemy.orm import relationship

from app.core.database_base import Base
from app.models.base import TimestampMixin


class RefreshToken(Base, TimestampMixin):
    __tablename__ = "refresh_tokens"

    id = Column(Uuid, primary_key=True, default=uuid.uuid4)

    jti = Column(String, unique=True, index=True, nullable=False)

    user_id = Column(Uuid, ForeignKey("users.id"), nullable=False)

    user = relationship("User", back_populates="refresh_tokens")

    device_info = Column(String, nullable=True)
    ip_address = Column(String, nullable=True)

    is_revoked = Column(Boolean, default=False)

    expires_at = Column(DateTime(timezone=True), nullable=False)


"""
future Redis migration

Later when you switch:

DB Field	Redis Equivalent
jti	Redis key
user_id	embedded in value
is_revoked	delete key
expires_at	TTL

So this model acts as a drop-in pre-Redis architecture layer
"""
