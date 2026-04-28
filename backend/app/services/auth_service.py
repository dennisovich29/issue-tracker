import uuid
from datetime import timedelta

from fastapi import HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import settings
from app.core.security import (
    create_access_token,
    create_refresh_token,
    hash_password,
    verify_password,
)
from app.models.user import User
from app.repositories import refresh_token_repo, user_repo
from app.schemas.auth import RegisterRequest


async def register_user(db: AsyncSession, payload: RegisterRequest) -> User:
    existing_email = await user_repo.get_by_email(db, payload.email)
    existing_username = await user_repo.get_by_username(db, payload.username)
    if existing_email or existing_username:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An account with these credentials already exists.",
        )

    return await user_repo.create(
        db,
        email=payload.email,
        username=payload.username,
        hashed_password=hash_password(payload.password),
    )


# Pre-computed bcrypt hash for constant-time comparison when user doesn't exist
DUMMY_HASH = "$2b$12$mh6yzVp0RQFT1tPKxI5pwu6AIsDn9sOGeZs..xIC9VdV3Lvy0ahX6"


async def authenticate_user(db: AsyncSession, email: str, password: str) -> User | None:
    user = await user_repo.get_by_email(db, email)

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
    active_token_ids = await refresh_token_repo.get_active_token_ids(db, user.id)  # type: ignore[arg-type]

    if len(active_token_ids) >= settings.MAX_SESSIONS_PER_USER:
        tokens_to_revoke = active_token_ids[settings.MAX_SESSIONS_PER_USER - 1 :]
        await refresh_token_repo.revoke_by_ids(db, tokens_to_revoke)

    access_token = create_access_token(subject=user.id)  # type: ignore[arg-type]

    refresh_delta = timedelta(days=settings.REFRESH_TOKEN_EXPIRE_DAYS)
    refresh_jwt, jti = create_refresh_token(
        subject=user.id,  # type: ignore[arg-type]
        expires_delta=refresh_delta,
    )

    await refresh_token_repo.create(
        db,
        jti=jti,
        user_id=user.id,  # type: ignore[arg-type]
        expires_delta=refresh_delta,
        device_info=device_info,
        ip_address=ip_address,
    )
    await db.commit()

    return access_token, refresh_jwt


async def refresh_tokens(
    db: AsyncSession,
    jti: str,
    user_id: uuid.UUID,
    device_info: str | None = None,
    ip_address: str | None = None,
) -> tuple[str, str]:
    db_token = await refresh_token_repo.get_by_jti_and_user(db, jti, user_id)

    if db_token is None or db_token.is_revoked:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid refresh token.",
        )

    from datetime import datetime, timezone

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

    await refresh_token_repo.create(
        db,
        jti=new_jti,
        user_id=user_id,
        expires_delta=refresh_delta,
        device_info=device_info,
        ip_address=ip_address,
    )
    await db.commit()  # commits revocation + new token atomically

    return access_token, refresh_jwt


async def revoke_refresh_token(db: AsyncSession, jti: str) -> None:
    await refresh_token_repo.revoke_by_jti(db, jti)
    await db.commit()
