import sqlite3


def create_database():

    conn = sqlite3.connect(
        'emotion_data.db'
    )

    cursor = conn.cursor()

    # SESSIONS TABLE

    cursor.execute(

        '''

        CREATE TABLE IF NOT EXISTS sessions(

            id INTEGER PRIMARY KEY AUTOINCREMENT,

            user_name TEXT NOT NULL,

            emotion TEXT NOT NULL,

            focus INTEGER NOT NULL,

            confidence REAL NOT NULL,

            time TEXT NOT NULL

        )

        '''

    )

    # USERS TABLE

    cursor.execute(

        '''

        CREATE TABLE IF NOT EXISTS users(

            id INTEGER PRIMARY KEY AUTOINCREMENT,

            name TEXT NOT NULL,

            email TEXT UNIQUE NOT NULL,

            password TEXT NOT NULL

        )

        '''

    )

    conn.commit()

    conn.close()


create_database()