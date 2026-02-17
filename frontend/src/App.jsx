import { useState, useEffect } from "react";

const API = "http://localhost:3001";

export default function App() {
  const [url, setUrl] = useState("");
  const [shortUrl, setShortUrl] = useState("");
  const [urls, setUrls] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const fetchUrls = async () => {
    try {
      const res = await fetch(`${API}/api/urls`);
      const data = await res.json();
      setUrls(data);
    } catch {
      // silent fail on list
    }
  };

  useEffect(() => {
    fetchUrls();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setShortUrl("");
    setLoading(true);

    try {
      const res = await fetch(`${API}/api/shorten`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error);
        return;
      }

      setShortUrl(data.shortUrl);
      setUrl("");
      fetchUrls();
    } catch {
      setError("Failed to connect to API");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    await navigator.clipboard.writeText(shortUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="container">
      <h1>URL Shortener</h1>

      <form className="form" onSubmit={handleSubmit}>
        <input
          type="text"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="Cole sua URL aqui..."
        />
        <button type="submit" disabled={loading || !url}>
          {loading ? "..." : "Encurtar"}
        </button>
      </form>

      {error && <p className="error">{error}</p>}

      {shortUrl && (
        <div className="result">
          <a href={shortUrl} target="_blank" rel="noopener noreferrer">
            {shortUrl}
          </a>
          <button onClick={handleCopy}>
            {copied ? "Copiado!" : "Copiar"}
          </button>
        </div>
      )}

      {urls.length > 0 ? (
        <table>
          <thead>
            <tr>
              <th>URL Original</th>
              <th>Curta</th>
              <th>Cliques</th>
            </tr>
          </thead>
          <tbody>
            {urls.map((u) => (
              <tr key={u.id}>
                <td className="original-url" title={u.originalUrl}>
                  <a href={u.originalUrl} target="_blank" rel="noopener noreferrer">
                    {u.originalUrl}
                  </a>
                </td>
                <td>
                  <a href={u.shortUrl} target="_blank" rel="noopener noreferrer">
                    {u.shortCode}
                  </a>
                </td>
                <td className="clicks">{u.clicks}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p className="empty">Nenhuma URL encurtada ainda.</p>
      )}
    </div>
  );
}
