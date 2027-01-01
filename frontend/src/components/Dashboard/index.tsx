import { useEffect, useState } from "react";
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { fetchLocations } from "../../api/locations/locations";
import {
  fetchSensor,
  fetchSensorsList,
  getData,
} from "../../api/sensors/sensors";
import type { ILocation } from "../../interfaces/locations";
import type { ISensorInfo, ISensors } from "../../interfaces/sensors";
import s from "./style.module.css";

type MetricKey =
  | "co_ppm"
  | "humidity_pct"
  | "light_lux"
  | "no2_ppb"
  | "temperature_c"
  | "voltage_v";

const METRICS: { key: MetricKey; label: string; color: string }[] = [
  { key: "temperature_c", label: "Temperature, °C", color: "#34d399" },
  { key: "humidity_pct", label: "Humidity, %", color: "#60a5fa" },
  { key: "voltage_v", label: "Voltage, V", color: "#ef4444" },
  { key: "co_ppm", label: "CO, ppm", color: "#facc15" },
  { key: "light_lux", label: "Light, lux", color: "#a855f7" },
  { key: "no2_ppb", label: "NO2, ppb", color: "#f97316" },
];

interface DashboardProps {
  username?: string;
  onLogout?: () => void;
}

export const Dashboard = ({ username, onLogout }: DashboardProps) => {
  const [selectedMetrics, setSelectedMetrics] = useState<MetricKey[]>([
    "temperature_c",
  ]);
  const [locations, setLocations] = useState<ILocation[]>([]);
  const [sensorsList, setSensorsList] = useState<ISensors[]>([]);
  const [locationId, setLocationId] = useState<number>(-1);
  const [sensorId, setSensorId] = useState<number>(-1);
  const [sensorInfo, setSensorInfo] = useState<ISensorInfo[] | undefined>();
  const [timeFrom, setTimeFrom] = useState<string>("");
  const [timeTo, setTimeTo] = useState<string>("");
  const [viewData, setViewData] = useState<ISensorInfo[] | undefined>();
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>("");

  useEffect(() => {
    let cancelled = false;
    fetchLocations()
      .then((data) => {
        if (!cancelled) {
          setLocations(data);
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : "Failed to load locations"
          );
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (locationId === -1) {
      return;
    }

    let cancelled = false;
    fetchSensorsList(locationId)
      .then((data) => {
        if (!cancelled) {
          setSensorsList(data);
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : "Failed to load sensors"
          );
        }
      });

    return () => {
      cancelled = true;
    };
  }, [locationId]);

  useEffect(() => {
    if (sensorId === -1) {
      return;
    }

    let cancelled = false;
    fetchSensor(sensorId)
      .then((data) => {
        if (!cancelled) {
          setSensorInfo(data);
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : "Failed to load timestamps"
          );
        }
      });

    return () => {
      cancelled = true;
    };
  }, [sensorId]);

  const handleLocationChange = (value: number) => {
    setLocationId(value);
    setSensorsList([]);
    setSensorId(-1);
    setSensorInfo(undefined);
    setTimeFrom("");
    setTimeTo("");
    setViewData(undefined);
    setError("");
  };

  const handleSensorChange = (value: number) => {
    setSensorId(value);
    setSensorInfo(undefined);
    setTimeFrom("");
    setTimeTo("");
    setViewData(undefined);
    setError("");
  };

  const toggleMetric = (metric: MetricKey) => {
    setSelectedMetrics((prev) =>
      prev.includes(metric)
        ? prev.filter((m) => m !== metric)
        : [...prev, metric]
    );
  };

  const handleApplyFilters = async () => {
    if (locationId === -1 || sensorId === -1 || !timeFrom || !timeTo) {
      return;
    }

    setLoading(true);
    setError("");
    try {
      const data = await getData(sensorId, timeFrom, timeTo);
      setViewData(data);
    } catch (err: unknown) {
      setViewData(undefined);
      setError(
        err instanceof Error ? err.message : "Failed to load measurements"
      );
    } finally {
      setLoading(false);
    }
  };

  const isApplyDisabled =
    locationId === -1 || sensorId === -1 || !timeFrom || !timeTo || loading;

  return (
    <div className={s.root}>
      <div className={s.container}>
        <header className={s.header}>
          <div>
            <h1 className={s.title}>Dashboard</h1>
            <p className={s.subtitle}>A quick overview of your measurements.</p>
          </div>
          {(username || onLogout) && (
            <div className={s.headerActions}>
              {username && <span className={s.userBadge}>{username}</span>}
              {onLogout && (
                <button
                  type="button"
                  className={s.btnLogout}
                  onClick={onLogout}
                >
                  Logout
                </button>
              )}
            </div>
          )}
        </header>

        <section className={s.chartCard}>
          <div className={s.chartHeader}>
            <div>
              <h2 className={s.cardTitle}>Measurements</h2>
              <p className={s.cardText}>
                One flexible chart. Toggle metrics and change filters to explore
                data.
              </p>
            </div>

            <div className={s.chartFilters}>
              <div className={s.filterGroup}>
                <label htmlFor="location-select">Location</label>
                <select
                  id="location-select"
                  value={locationId}
                  onChange={(e) => handleLocationChange(Number(e.target.value))}
                >
                  <option value={-1}>-----||------</option>
                  {locations.map((location) => (
                    <option key={location.id} value={location.id}>
                      {location.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className={s.filterGroup}>
                <label htmlFor="sensor-select">Sensor</label>
                <select
                  id="sensor-select"
                  value={sensorId}
                  disabled={locationId === -1}
                  onChange={(e) => handleSensorChange(Number(e.target.value))}
                >
                  <option value={-1}>-----||------</option>
                  {sensorsList.map((sensor) => (
                    <option key={sensor.id} value={sensor.id}>
                      {sensor.code}
                    </option>
                  ))}
                </select>
              </div>

              <div className={s.filterGroup}>
                <label htmlFor="from-select">From</label>
                <select
                  id="from-select"
                  value={timeFrom}
                  disabled={sensorId === -1 || !sensorInfo?.length}
                  onChange={(e) => setTimeFrom(e.target.value)}
                >
                  <option value="">YYYY-MM-DD HH:MM:SS</option>
                  {sensorInfo?.map((item) => (
                    <option key={`from-${item.ts}`} value={item.ts}>
                      {item.ts}
                    </option>
                  ))}
                </select>
              </div>

              <div className={s.filterGroup}>
                <label htmlFor="to-select">To</label>
                <select
                  id="to-select"
                  value={timeTo}
                  disabled={sensorId === -1 || !sensorInfo?.length}
                  onChange={(e) => setTimeTo(e.target.value)}
                >
                  <option value="">YYYY-MM-DD HH:MM:SS</option>
                  {sensorInfo
                    ?.slice()
                    .reverse()
                    .map((item) => (
                      <option key={`to-${item.ts}`} value={item.ts}>
                        {item.ts}
                      </option>
                    ))}
                </select>
              </div>

              <button
                type="button"
                className={s.btnApply}
                onClick={handleApplyFilters}
                disabled={isApplyDisabled}
              >
                {loading ? "Loading..." : "Apply"}
              </button>
            </div>
          </div>

          <div className={s.chartMetrics}>
            {METRICS.map((m) => (
              <button
                key={m.key}
                type="button"
                className={
                  selectedMetrics.includes(m.key)
                    ? `${s.metricToggle} ${s.metricToggleActive}`
                    : s.metricToggle
                }
                onClick={() => toggleMetric(m.key)}
              >
                <span
                  className={s.metricColorDot}
                  style={{ backgroundColor: m.color }}
                />
                {m.label}
              </button>
            ))}
          </div>

          {error && <div className={s.errorBanner}>{error}</div>}

          <div className={s.chartWrapper}>
            {viewData && viewData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={viewData}
                  margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
                >
                  <CartesianGrid stroke="#1f2937" vertical={false} />
                  <XAxis
                    dataKey="ts"
                    tick={{ fill: "#9ca3af", fontSize: 12 }}
                    tickLine={false}
                    interval="preserveStartEnd"
                    minTickGap={40}
                  />
                  <YAxis
                    tick={{ fill: "#9ca3af", fontSize: 12 }}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#020617",
                      border: "1px solid #1f2937",
                      borderRadius: 8,
                      color: "#e5e7eb",
                      fontSize: 12,
                    }}
                  />
                  <Legend wrapperStyle={{ color: "#9ca3af" }} />
                  {METRICS.filter((m) => selectedMetrics.includes(m.key)).map(
                    (m) => (
                      <Line
                        key={m.key}
                        type="linear"
                        dataKey={m.key}
                        name={m.label}
                        stroke={m.color}
                        strokeWidth={2}
                        dot={false}
                        activeDot={{ r: 4 }}
                      />
                    )
                  )}
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className={s.emptyState}>
                {viewData
                  ? "No measurements found for the selected interval."
                  : "Select location, sensor, time range and click Apply."}
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};

export default Dashboard;