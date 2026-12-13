
import { useEffect, useState } from "react";
import axios from "axios";
import Login from "./Login";

const API = "http://localhost:5000/api/auth";

export default function AuthGate({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const logout = () => {
    localStorage.removeItem("twinverse_token");
    delete axios.defaults.headers.common.Authorization;
    setUser(null);
  };

  useEffect(() => {
    const checkLogin = async () => {
      const token = localStorage.getItem("twinverse_token");

      if (!token) {
        setLoading(false);
        return;
      }

      try {
        axios.defaults.headers.common.Authorization = `Bearer ${token}`;

        const response = await axios.get(`${API}/me`);
        setUser(response.data.user);
      } catch (error) {
        logout();
      } finally {
        setLoading(false);
      }
    };

    checkLogin();
  }, []);

  const handleLogin = (data) => {
    localStorage.setItem("twinverse_token", data.token);
    axios.defaults.headers.common.Authorization = `Bearer ${data.token}`;
    setUser(data.user);
  };

  if (loading) {
    return <div style={{ color: "white", padding: 30 }}>Loading TwinVerse...</div>;
  }

  if (!user) {
    return <Login onLogin={handleLogin} />;
  }

  return children({
    user,
    onLogout: logout
  });
}
