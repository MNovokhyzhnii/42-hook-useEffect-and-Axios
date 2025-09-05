// src/components/DataFetcher.jsx
import { useEffect, useState, useMemo } from "react";
import { api } from "../api/client";

export default function DataFetcher({ initialUserId = 1 }) {
  const [userId, setUserId] = useState(initialUserId);
  const [data, setData] = useState(null); // успішні дані
  const [loading, setLoading] = useState(false); // стан завантаження
  const [error, setError] = useState(null); // текст помилки
  const [refreshKey, setRefreshKey] = useState(0); // щоб примусово перезапустити ефект

  // Маленька валідація id (1..10 для JSONPlaceholder)
  const validUserId = useMemo(() => {
    const n = Number(userId);
    if (Number.isFinite(n) && n >= 1 && n <= 10) return n;
    return null;
  }, [userId]);

  useEffect(() => {
    // не запускати запит, якщо id невалідний
    if (validUserId == null) {
      setData(null);
      setError("Будь ласка, вкажи ID від 1 до 10.");
      return;
    }

    let cancelled = false;
    const controller = new AbortController();

    const fetchUser = async () => {
      try {
        setLoading(true);
        setError(null);

        const res = await api.get(`/users/${validUserId}`, {
          signal: controller.signal,
        });

        if (cancelled) return;
        setData(res.data);
      } catch (err) {
        if (cancelled) return;

        if (err.name === "CanceledError" || err.name === "AbortError") return;
        setError(err.message || "Сталася помилка під час завантаження.");
        setData(null);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchUser();

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [validUserId, refreshKey]);

  const handleRefetch = () => setRefreshKey((k) => k + 1);

  return (
    <div className="card">
      <h2>DataFetcher</h2>
      <label>
        Користувач ID:&nbsp;
        <input
          type="number"
          min={1}
          max={10}
          value={userId}
          onChange={(e) => setUserId(e.target.value)}
          style={{ width: 80 }}
        />
      </label>
      &nbsp;
      <button onClick={handleRefetch}>Рефетч</button>
      <div style={{ marginTop: 12 }}>
        {loading && <p>Завантаження даних...</p>}

        {!loading && error && (
          <p style={{ color: "crimson" }}>Помилка: {error}</p>
        )}

        {!loading && !error && data && (
          <div className="userBox">
            <p>
              <strong>Ім’я:</strong> {data.name}
            </p>
            <p>
              <strong>Нік:</strong> {data.username}
            </p>
            <p>
              <strong>Email:</strong> {data.email}
            </p>
            <p>
              <strong>Місто:</strong> {data.address?.city}
            </p>
            <p>
              <strong>Компанія:</strong> {data.company?.name}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
