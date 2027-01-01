from datetime import datetime
from flask import Blueprint, jsonify, request
from app.db.sensors import (
    get_all_measurements_by_sensor,
    get_measurement_by_sensor_from_to,
    sensors_all,
    sensors_by_location,
)

bp = Blueprint("sensors", __name__)
DATETIME_FORMAT = "%Y-%m-%d %H:%M:%S"


@bp.get("/all")
def all_sensors():
    sensors = sensors_all()
    return jsonify({"data": sensors}), 200


@bp.get("/all/location/<int:location_id>")
def all_sensors_by_location(location_id: int):
    sensors = sensors_by_location(location_id)
    return jsonify({"data": sensors}), 200


@bp.get("/sensor")
def measurement_by_sensor_from_to():
    sensor_id = request.args.get("sensor_id", type=int)
    time_from = request.args.get("time_from")
    time_to = request.args.get("time_to")

    if sensor_id is None or sensor_id <= 0:
        return jsonify({"error": "Invalid or missing sensor_id"}), 400
    if not time_from or not time_to:
        return jsonify({"error": "time_from and time_to are required"}), 400

    try:
        dt_from = datetime.strptime(time_from, DATETIME_FORMAT)
        dt_to = datetime.strptime(time_to, DATETIME_FORMAT)
    except ValueError:
        return (
            jsonify({"error": f"Invalid datetime format. Use {DATETIME_FORMAT}"}),
            400,
        )

    if dt_from > dt_to:
        return jsonify({"error": "time_from must be less than or equal to time_to"}), 400

    sensor_info = get_measurement_by_sensor_from_to(sensor_id, time_from, time_to)
    return jsonify({"data": sensor_info}), 200


@bp.get("/sensor/<int:sensor_id>")
def measurements_by_sensor(sensor_id: int):
    measurements_sensor = get_all_measurements_by_sensor(sensor_id)
    if not measurements_sensor:
        return jsonify({"error": "No measurements for this sensor"}), 404
    return jsonify({"data": measurements_sensor}), 200