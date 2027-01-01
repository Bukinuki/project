import type { IRes } from "../../interfaces/response";
import type { ISensorInfo, ISensors } from "../../interfaces/sensors";

const getApiUrl = () => import.meta.env.VITE_API_URL;

export const fetchSensorsList = async (
  locationId: number
): Promise<ISensors[]> => {
  const res = await fetch(
    `${getApiUrl()}/sensors/all/location/${locationId}`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    }
  );

  if (!res.ok) {
    throw new Error(
      `Failed to fetch sensors: ${res.status} ${res.statusText}`
    );
  }

  const body: IRes<ISensors[]> = await res.json();
  return body.data;
};

export const fetchSensor = async (
  sensorId: number
): Promise<ISensorInfo[]> => {
  const res = await fetch(`${getApiUrl()}/sensors/sensor/${sensorId}`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
    },
  });

  if (!res.ok) {
    throw new Error(
      `Failed to fetch sensor timestamps: ${res.status} ${res.statusText}`
    );
  }

  const body: IRes<ISensorInfo[]> = await res.json();
  return body.data;
};

export const getData = async (
  sensorId: number,
  timeFrom: string,
  timeTo: string
): Promise<ISensorInfo[]> => {
  const query =
    `sensor_id=${encodeURIComponent(String(sensorId))}` +
    `&time_from=${encodeURIComponent(timeFrom)}` +
    `&time_to=${encodeURIComponent(timeTo)}`;

  const res = await fetch(`${getApiUrl()}/sensors/sensor?${query}`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
    },
  });

  if (!res.ok) {
    const errBody = (await res.json().catch(() => null)) as {
      error?: string;
    } | null;
    throw new Error(
      errBody?.error ||
        `Failed to fetch measurements: ${res.status} ${res.statusText}`
    );
  }

  const body: IRes<ISensorInfo[]> = await res.json();
  return body.data;
};