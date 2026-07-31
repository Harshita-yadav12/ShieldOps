import { useState } from "react";
import { useNavigate } from "react-router-dom";

import { loginUser } from "../api/auth";

function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();

    setError("");
    setIsLoading(true);

    try {
      // Send the email and password to FastAPI
      const data = await loginUser(email, password);

      // Save the JWT access token
      localStorage.setItem("access_token", data.access_token);

      // Redirect to the dashboard
      navigate("/dashboard");
    } catch (requestError) {
      setError(
        requestError.response?.data?.detail ||
          "Login failed. Please check your email and password."
      );
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <main>
      <section>
        <h1>ShieldOps</h1>
        <p>Sign in to access your security dashboard.</p>

        <form onSubmit={handleSubmit}>
          <label htmlFor="email">Email</label>
          <input
            id="email"
            name="email"
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            autoComplete="email"
            required
          />

          <label htmlFor="password">Password</label>
          <input
            id="password"
            name="password"
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            autoComplete="current-password"
            required
          />

          {error && <p role="alert">{error}</p>}

          <button type="submit" disabled={isLoading}>
            {isLoading ? "Signing in..." : "Sign in"}
          </button>
        </form>
      </section>
    </main>
  );
}

export default Login;