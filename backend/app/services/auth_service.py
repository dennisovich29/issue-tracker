from datetime import datetime, timedelta, timezone

from fastapi import HTTPException, status
from sqlalchemy import select, update
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import settings
from app.core.security import (
    create_access_token,
    create_refresh_token,
    hash_password,
    verify_password,
)
from app.models.refresh_token import RefreshToken
from app.models.user import User
from app.schemas.auth import RegisterRequest


async def register_user(db: AsyncSession, payload: RegisterRequest) -> User:
    result = await db.execute(
        select(User).where(
            (User.email == payload.email) | (User.username == payload.username)
        )
    )
    existing = result.scalar_one_or_none()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An account with these credentials already exists.",
        )

    user = User(
        email=payload.email,
        username=payload.username,
        hashed_password=hash_password(payload.password),
    )
    db.add(user)
    await db.commit()
    await db.refresh(user)
    return user


# Pre-computed bcrypt hash for constant-time comparison when user doesn't exist
DUMMY_HASH = "$2b$12$mh6yzVp0RQFT1tPKxI5pwu6AIsDn9sOGeZs..xIC9VdV3Lvy0ahX6"


async def authenticate_user(db: AsyncSession, email: str, password: str) -> User | None:
    result = await db.execute(select(User).where(User.email == email))
    user = result.scalar_one_or_none()

    password_to_check = user.hashed_password if user else DUMMY_HASH
    is_valid = verify_password(password, password_to_check)  # type: ignore[arg-type]

    if user is None or not is_valid:
        return None
    return user


async def create_token_pair(
    db: AsyncSession,
    user: User,
    device_info: str | None = None,
    ip_address: str | None = None,
) -> tuple[str, str]:
    """Return (access_token, refresh_jwt). Cookie setting is the caller's job."""
    # Limit active sessions: revoke oldest tokens beyond the configured max
    active_tokens = (
        (
            await db.execute(
                select(RefreshToken.id)
                .where(
                    RefreshToken.user_id == user.id,
                    RefreshToken.is_revoked == False,  # noqa: E712
                )
                .order_by(RefreshToken.created_at.asc())
            )
        )
        .scalars()
        .all()
    )

    if len(active_tokens) >= settings.MAX_SESSIONS_PER_USER:
        tokens_to_revoke = active_tokens[settings.MAX_SESSIONS_PER_USER - 1 :]
        await db.execute(
            update(RefreshToken)
            .where(RefreshToken.id.in_(tokens_to_revoke))
            .values(is_revoked=True)
        )

    access_token = create_access_token(subject=user.id)  # type: ignore[arg-type]

    refresh_delta = timedelta(days=settings.REFRESH_TOKEN_EXPIRE_DAYS)
    refresh_jwt, jti = create_refresh_token(
        subject=user.id,  # type: ignore[arg-type]
        expires_delta=refresh_delta,
    )

    db_token = RefreshToken(
        jti=jti,
        user_id=user.id,
        device_info=device_info,
        ip_address=ip_address,
        expires_at=datetime.now(timezone.utc) + refresh_delta,
    )
    db.add(db_token)
    await db.commit()

    return access_token, refresh_jwt


async def refresh_tokens(
    db: AsyncSession,
    jti: str,
    user_id: int,
    device_info: str | None = None,
    ip_address: str | None = None,
) -> tuple[str, str]:
    result = await db.execute(
        select(RefreshToken).where(
            RefreshToken.jti == jti,
            RefreshToken.user_id == user_id,
        )
    )
    db_token = result.scalar_one_or_none()

    if db_token is None or db_token.is_revoked:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid refresh token.",
        )

    if db_token.expires_at < datetime.now(timezone.utc):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid refresh token.",
        )

    # Rotate: revoke old, issue new pair atomically
    db_token.is_revoked = True  # type: ignore[assignment]
    await db.flush()

    access_token = create_access_token(subject=user_id)
    refresh_delta = timedelta(days=settings.REFRESH_TOKEN_EXPIRE_DAYS)
    refresh_jwt, new_jti = create_refresh_token(
        subject=user_id, expires_delta=refresh_delta
    )

    new_db_token = RefreshToken(
        jti=new_jti,
        user_id=user_id,
        device_info=device_info,
        ip_address=ip_address,
        expires_at=datetime.now(timezone.utc) + refresh_delta,
    )
    db.add(new_db_token)
    await db.commit()  # commits revocation + new token atomically

    return access_token, refresh_jwt


async def revoke_refresh_token(db: AsyncSession, jti: str) -> None:
    await db.execute(
        update(RefreshToken)
        .where(
            RefreshToken.jti == jti,
            RefreshToken.is_revoked == False,  # noqa: E712
        )
        .values(is_revoked=True)
    )
    await db.commit()
