from flask import Flask, request, jsonify
from flask_cors import CORS
from deepface import DeepFace
import cv2
import numpy as np
import base64
from datetime import datetime
import sqlite3

app = Flask(__name__)

CORS(app)


# DATABASE CONNECTION

def get_database_connection():

    conn = sqlite3.connect(
        'emotion_data.db'
    )

    conn.row_factory = sqlite3.Row

    return conn


# EMOTION DETECTION API

@app.route(
    '/detect_emotion',
    methods=['POST']
)

def detect_emotion():

    try:

        data = request.json

        image_data = data['image']

        user_name = data.get(
            'user_name',
            'Unknown User'
        )

        image_data = image_data.split(',')[1]

        image_bytes = base64.b64decode(
            image_data
        )

        np_arr = np.frombuffer(
            image_bytes,
            np.uint8
        )

        img = cv2.imdecode(
            np_arr,
            cv2.IMREAD_COLOR
        )

        # RESIZE IMAGE FOR BETTER DETECTION

        img = cv2.resize(

            img,

            (640, 480)

        )

        # DEEPFACE ANALYSIS

        try:

            result = DeepFace.analyze(

                img_path=img,

                actions=['emotion'],

                enforce_detection=False,

                detector_backend='opencv',

                silent=True

            )

        except Exception as deepface_error:

            return jsonify({

                'error': str(deepface_error)

            })

        # HANDLE DIFFERENT DEEPFACE RESPONSE TYPES

        if isinstance(result, list):

            result_data = result[0]

        else:

            result_data = result

        # GET EMOTION

        emotion = result_data[
            'dominant_emotion'
        ]

        confidence = result_data[
            'emotion'
        ][emotion]

        # FOCUS SCORES

        focus_scores = {

            'happy': 92,

            'neutral': 80,

            'surprise': 88,

            'sad': 52,

            'angry': 40,

            'fear': 35,

            'disgust': 30

        }

        focus_value = focus_scores.get(
            emotion,
            50
        )

        current_time = datetime.now().strftime(
            '%I:%M:%S %p'
        )

        # SAVE TO DATABASE

        conn = get_database_connection()

        cursor = conn.cursor()

        cursor.execute(

            '''

            INSERT INTO sessions(

                user_name,
                emotion,
                focus,
                confidence,
                time

            )

            VALUES (?, ?, ?, ?, ?)

            ''',

            (

                str(user_name),

                str(emotion),

                int(focus_value),

                float(round(confidence, 2)),

                str(current_time)

            )

        )

        conn.commit()

        conn.close()

        # RETURN RESPONSE

        return jsonify({

            'emotion': str(emotion),

            'confidence': float(
                round(confidence, 2)
            ),

            'focus': int(
                focus_value
            ),

            'time': str(
                current_time
            )

        })

    except Exception as e:

        return jsonify({

            'error': str(e)

        })


# SIGNUP API

@app.route(
    '/signup',
    methods=['POST']
)

def signup():

    try:

        data = request.json

        name = data['name']

        email = data['email']

        password = data['password']

        conn = get_database_connection()

        cursor = conn.cursor()

        cursor.execute(

            '''

            INSERT INTO users(

                name,
                email,
                password

            )

            VALUES (?, ?, ?)

            ''',

            (

                name,
                email,
                password

            )

        )

        conn.commit()

        conn.close()

        return jsonify({

            'message':'Signup Successful'

        })

    except Exception as e:

        return jsonify({

            'error': str(e)

        })


# LOGIN API

@app.route(
    '/login',
    methods=['POST']
)

def login():

    try:

        data = request.json

        email = data['email']

        password = data['password']

        conn = get_database_connection()

        cursor = conn.cursor()

        cursor.execute(

            '''

            SELECT *

            FROM users

            WHERE email = ?

            AND password = ?

            ''',

            (

                email,
                password

            )

        )

        user = cursor.fetchone()

        conn.close()

        if(user):

            return jsonify({

                'message':'Login Successful'

            })

        else:

            return jsonify({

                'error':'Invalid Email or Password'

            })

    except Exception as e:

        return jsonify({

            'error': str(e)

        })


# ADMIN ANALYTICS API

@app.route(
    '/admin_analytics',
    methods=['GET']
)

def admin_analytics():

    try:

        conn = get_database_connection()

        cursor = conn.cursor()

        # TOTAL USERS

        cursor.execute(

            '''

            SELECT COUNT(*)

            FROM users

            '''

        )

        total_users = cursor.fetchone()[0]

        # TOTAL SESSIONS

        cursor.execute(

            '''

            SELECT COUNT(*)

            FROM sessions

            '''

        )

        total_sessions = cursor.fetchone()[0]

        # LATEST EMOTION

        cursor.execute(

            '''

            SELECT emotion

            FROM sessions

            ORDER BY id DESC

            LIMIT 1

            '''

        )

        latest = cursor.fetchone()

        latest_emotion = (

            latest[0]

            if latest

            else 'No Data'

        )

        # AVERAGE FOCUS

        cursor.execute(

            '''

            SELECT AVG(focus)

            FROM sessions

            '''

        )

        avg_focus = cursor.fetchone()[0]

        if avg_focus is None:

            avg_focus = 0

        conn.close()

        return jsonify({

            'total_users': total_users,

            'total_sessions': total_sessions,

            'latest_emotion': latest_emotion,

            'average_focus': round(avg_focus, 2)

        })

    except Exception as e:

        return jsonify({

            'error': str(e)

        })


# GET ALL SESSIONS

@app.route(
    '/get_sessions',
    methods=['GET']
)

def get_sessions():

    try:

        conn = get_database_connection()

        cursor = conn.cursor()

        cursor.execute(

            '''

            SELECT *

            FROM sessions

            ORDER BY id DESC

            '''

        )

        rows = cursor.fetchall()

        conn.close()

        sessions = []

        for row in rows:

            sessions.append({

                'id': int(row['id']),

                'user_name': str(
                    row['user_name']
                ),

                'emotion': str(
                    row['emotion']
                ),

                'focus': int(
                    row['focus']
                ),

                'confidence': float(
                    row['confidence']
                ),

                'time': str(
                    row['time']
                )

            })

        return jsonify({

            'sessions': sessions

        })

    except Exception as e:

        return jsonify({

            'error': str(e)

        })


# CLEAR SESSION HISTORY

@app.route(
    '/clear_sessions',
    methods=['DELETE']
)

def clear_sessions():

    try:

        conn = get_database_connection()

        cursor = conn.cursor()

        cursor.execute(

            '''

            DELETE FROM sessions

            '''

        )

        conn.commit()

        conn.close()

        return jsonify({

            'message':'Sessions Cleared'

        })

    except Exception as e:

        return jsonify({

            'error': str(e)

        })


# GET USERS

@app.route(
    '/get_users',
    methods=['GET']
)

def get_users():

    try:

        conn = get_database_connection()

        cursor = conn.cursor()

        cursor.execute(

            '''

            SELECT id, name, email

            FROM users

            ORDER BY id ASC

            '''

        )

        rows = cursor.fetchall()

        conn.close()

        users = []

        for row in rows:

            users.append({

                'id': int(row['id']),

                'name': str(
                    row['name']
                ),

                'email': str(
                    row['email']
                )

            })

        return jsonify({

            'users': users

        })

    except Exception as e:

        return jsonify({

            'error': str(e)

        })


# SERVER

if __name__ == '__main__':

    app.run(

        debug=False,

        use_reloader=False,

        port=5001

    )