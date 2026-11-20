import React, { useState } from "react";
import { authService } from "../api//services/authService";
import type { LoginRequest, Me} from "../api//types/auth";

export default function LoginFields() {
  const [fieldData, setFieldData] = useState<LoginRequest>({
    username: "",
    password: "",
  });

  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const [meData, setMeData] = useState<Me | null>(null);
  const [isMeLoading, setIsMeLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFieldData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.SubmitEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      const tokenPair = await authService.login(fieldData);

      localStorage.setItem("accessToken", tokenPair.access);
      localStorage.setItem("refreshToken", tokenPair.refresh);

      console.log("Logged in");
    } catch (err: any) {
      setError(err.message || "Login failed");
    } finally {
      setIsLoading(false);
    }
  };

  const handleGetMe = async () => {
    setError(null);
    setIsMeLoading(true);

    try {
      const userInfo = await authService.getMe();
      setMeData(userInfo);
    } catch (err: any) {
      setError(err.message || "Login failed");
    } finally {
      setIsMeLoading(false);
    }
  };

  return (
    <>
      <form onSubmit={handleSubmit}>
        {error && <div style={{ color: "red" }}>{error}</div>}

        <div>
          <label htmlFor="username">Username</label>
          <input
            type="text"
            id="username"
            name="username"
            value={fieldData.username}
            onChange={handleChange}
            required
          />
        </div>

        <div>
          <label htmlFor="password">Password</label>
          <input
            type="password"
            id="password"
            name="password"
            value={fieldData.password}
            onChange={handleChange}
            required
          />
        </div>

        <button type="submit" disabled={isLoading}>
          {isLoading ? "Logging in..." : "Login"}
        </button>
      </form>

      <button type="button" onClick={handleGetMe} disabled={isMeLoading}>
        {isMeLoading ? "Loading..." : "Me"}
      </button>

      {meData && (
        <div>
          <strong>Account Info</strong>
          <p>ID: {meData.id}</p>
          <p>Username: {meData.username}</p>
          <p>Role: {meData.role}</p>
        </div>
      )}
    </>
  );
}
