"""Set an admin password from the server, for example when it has been forgotten.

Run from the backend folder:  python change_password.py [username]
"""
import getpass
import sys

from database import SessionLocal
import auth
import models


def main():
    username = sys.argv[1] if len(sys.argv) > 1 else "admin"
    db = SessionLocal()
    try:
        admin = db.query(models.Admin).filter(models.Admin.username == username).first()
        if not admin:
            sys.exit(f"No admin called '{username}'.")
        password = getpass.getpass(f"New password for {username}: ")
        problem = auth.password_problem(password)
        if problem:
            sys.exit(problem)
        if getpass.getpass("Repeat it: ") != password:
            sys.exit("The passwords do not match.")
        admin.hashed_password = auth.get_password_hash(password)
        db.commit()
        print("Password changed. Existing sign-ins no longer work.")
    finally:
        db.close()


if __name__ == "__main__":
    main()
