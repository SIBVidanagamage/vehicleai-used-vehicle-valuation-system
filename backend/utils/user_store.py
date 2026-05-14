from repositories.user_repository import UserRepository


_users = UserRepository()


def save_registered_user(user):
    """Compatibility wrapper for existing auth routes."""
    return _users.save(user)


def get_users():
    """Compatibility wrapper for existing admin routes."""
    return _users.list_all()


def authenticate_client_user(email, password):
    """Authenticate client accounts from the same persistent user repository."""
    return _users.authenticate_client(email, password)


def authenticate_admin_user(email, password):
    """Authenticate admin accounts while keeping the default admin credential available."""
    return _users.authenticate_admin(email, password)


def user_email_exists(email):
    """Check whether a user email exists in database or JSON fallback storage."""
    return _users.email_exists(email)


def reset_user_password(email, password):
    """Reset password in the same repository used by registration and login."""
    return _users.reset_password(email, password)
