import type { ILocation } from "../../interfaces/locations";
import type { IRes } from "../../interfaces/response";

const getApiUrl = () => import.meta.env.VITE_API_URL;

export const fetchLocations = async (): Promise<ILocation[]> => {
  const res = await fetch(`${getApiUrl()}/locations/all`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
    },
  });

  if (!res.ok) {
    throw new Error(
      `Failed to fetch locations: ${res.status} ${res.statusText}`
    );
  }

  const body: IRes<ILocation[]> = await res.json();
  return body.data;
};