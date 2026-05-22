import pytest
from datetime import timedelta, datetime, timezone
import jwt
from fastapi import HTTPException
from fastapi.security import HTTPAuthorizationCredentials

from core.auth import (
    get_current_user,
    create_access_token,
    SECRET_KEY,
    ALGORITHM,
)


def test_get_current_user_invalid_token():
    # Arrange
    invalid_credentials = HTTPAuthorizationCredentials(
        scheme="Bearer",
        credentials="invalid.jwt.token.here"
    )

    # Act & Assert
    with pytest.raises(HTTPException) as exc_info:
        get_current_user(invalid_credentials)

    assert exc_info.value.status_code == 401
    assert exc_info.value.detail == "Could not validate credentials"


def test_create_access_token_default_expiry():
    # Arrange
    data = {"sub": "testuser"}
    now = datetime.now(timezone.utc)

    # Act
    token = create_access_token(data=data)

    # Assert
    assert token is not None
    assert isinstance(token, str)

    payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
    assert payload["sub"] == "testuser"
    assert "exp" in payload

    # Verify expiration is around 15 minutes from now
    exp_time = datetime.fromtimestamp(payload["exp"], tz=timezone.utc)
    expected_exp = now + timedelta(minutes=15)

    # Allow a small buffer of 5 seconds for execution time
    assert abs((exp_time - expected_exp).total_seconds()) < 5


def test_create_access_token_custom_expiry():
    # Arrange
    data = {"sub": "testuser"}
    expires_delta = timedelta(minutes=30)
    now = datetime.now(timezone.utc)

    # Act
    token = create_access_token(data=data, expires_delta=expires_delta)

    # Assert
    assert token is not None
    assert isinstance(token, str)

    payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
    assert payload["sub"] == "testuser"
    assert "exp" in payload

    # Verify expiration is around 30 minutes from now
    exp_time = datetime.fromtimestamp(payload["exp"], tz=timezone.utc)
    expected_exp = now + expires_delta

    # Allow a small buffer of 5 seconds for execution time
    assert abs((exp_time - expected_exp).total_seconds()) < 5
