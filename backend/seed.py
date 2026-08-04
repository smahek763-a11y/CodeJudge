from sqlalchemy import select

from app.database import SessionLocal
from app.models import Problem, TestCase, User, UserRole
from app.security import hash_password


def main() -> None:
    db = SessionLocal()
    try:
        if db.scalar(select(User).where(User.email == "teacher@kgmp.dev")) is None:
            db.add(
                User(
                    email="teacher@kgmp.dev",
                    password_hash=hash_password("teacher123"),
                    full_name="Demo Teacher",
                    role=UserRole.teacher,
                )
            )
            print("created teacher@kgmp.dev (password: teacher123)")

        if db.scalar(select(User).where(User.email == "student@kgmp.dev")) is None:
            db.add(
                User(
                    email="student@kgmp.dev",
                    password_hash=hash_password("student123"),
                    full_name="Demo Student",
                    role=UserRole.student,
                )
            )
            print("created student@kgmp.dev (password: student123)")

        problem = db.scalar(select(Problem).where(Problem.title == "Sum of Two Numbers"))
        if problem is None:
            problem = Problem(
                title="Sum of Two Numbers",
                statement="Read two integers a and b from stdin and print their sum.",
                constraints="a, b are in the range [-10^9, 10^9].",
                difficulty="easy",
            )
            db.add(problem)
            db.flush()
            db.add_all(
                [
                    TestCase(problem_id=problem.id, input="2 3", expected_output="5", is_hidden=False, weight=1.0),
                    TestCase(problem_id=problem.id, input="-5 5", expected_output="0", is_hidden=False, weight=1.0),
                    TestCase(problem_id=problem.id, input="1000000000 1", expected_output="1000000001", is_hidden=True, weight=1.0),
                ]
            )
            print("created sample problem 'Sum of Two Numbers' + 3 test cases")

        db.commit()
    finally:
        db.close()


if __name__ == "__main__":
    main()
