from app.db.db import get_db


def sensors_all():
    database = get_db()
    cur = database.execute("SELECT * FROM sensors ORDER BY id ASC")
    res = cur.fetchall()
    return [dict(row) for row in res]


def sensors_by_location(location_id: int):
    database = get_db()
    cur = database.execute(
        """
        SELECT *
        FROM sensors
        WHERE location_id = ?
        ORDER BY code ASC
        """,
        (location_id,),
    )
    res = cur.fetchall()
    return [dict(row) for row in res]


def get_all_measurements_by_sensor(sensor_id: int):
    database = get_db()
    cur = database.execute(
        """
        SELECT *
        FROM readings
        WHERE sensor_id = ?
        ORDER BY ts ASC
        """,
        (sensor_id,),
    )
    res = cur.fetchall()
    return [dict(row) for row in res]


def get_measurement_by_sensor_from_to(sensor_id: int, time_from: str, time_to: str):
    database = get_db()
    cur = database.execute(
        """
        SELECT *
        FROM readings
        WHERE sensor_id = ?
          AND ts BETWEEN ? AND ?
        ORDER BY ts ASC
        """,
        (sensor_id, time_from, time_to),
    )
    res = cur.fetchall()
    return [dict(row) for row in res]