import { useState, useEffect } from "react";
import "./Header.css";

interface UserData {
  id: number;
  username: string;
  position: string;
  profileImage: string;
  email?: string; 
}

const Header = () => {
  const [category, setCategory] = useState("");
  const [inputText, setInputText] = useState("");
  const [userData, setUserData] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const categories = [""];

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        setLoading(true);
        const response = await fetch("/api/chatSystem/user/5");

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        setUserData(data);
        setError(null);
      } catch (err) {
        console.error("Error fetching user data:", err);
        setError("Failed to load user data");
        setUserData({
          id: 5,
          username: "Harry Potter",
          position: "Interviewee",
          profileImage: "https://picsum.photos/id/9/500/500",
        });
      } finally {
        setLoading(false);
      }
    };

    fetchUserData();
  }, []);

  const handleImageError = (e: React.SyntheticEvent<HTMLImageElement, Event>) => {
    const target = e.target as HTMLImageElement;
    if (userData?.profileImage) {
      target.src = userData.profileImage;
    } else {
      target.src = "https://via.placeholder.com/40x40/4a5568/ffffff?text=U";
    }
  };

  const handleTooltipImageError = (e: React.SyntheticEvent<HTMLImageElement, Event>) => {
    const target = e.target as HTMLImageElement;
    if (userData?.profileImage) {
      target.src = userData.profileImage;
    } else {
      target.src = "https://via.placeholder.com/60x60/4a5568/ffffff?text=U";
    }
  };

  return (
    <div className="Search">
      <div className="grid-split-input">
        <select
          className="category-select"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          <option value="">category</option>
          {categories.map((cat, index) => (
            <option key={index} value={cat}>
              {cat}
            </option>
          ))}
        </select>

        <div className="vertical-divider"></div>

        <input
          type="text"
          className="text-input"
          placeholder="search here...."
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
        />
      </div>

      <div className="icons-container">
        <button className="icon-btn notification-btn">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="18"
            height="18"
            fill="currentColor"
            className="bi bi-bell"
            viewBox="0 0 16 16"
          >
            <path d="M8 16a2 2 0 0 0 2-2H6a2 2 0 0 0 2 2M8 1.918l-.797.161A4 4 0 0 0 4 6c0 .628-.134 2.197-.459 3.742-.16.767-.376 1.566-.663 2.258h10.244c-.287-.692-.502-1.49-.663-2.258C12.134 8.197 12 6.628 12 6a4 4 0 0 0-3.203-3.92zM14.22 12c.223.447.481.801.78 1H1c.299-.199.557-.553.78-1C2.68 10.2 3 6.88 3 6c0-2.42 1.72-4.44 4.005-4.901a1 1 0 1 1 1.99 0A5 5 0 0 1 13 6c0 .88.32 4.2 1.22 6" />
          </svg>
          <span className="notification-badge">3</span>
        </button>

        <div className="user-profile">
          {loading ? (
            <div className="user-image-skeleton"></div>
          ) : error ? (
            <div className="user-image-error">
              <span>⚠️</span>
            </div>
          ) : (
            <img
              src="/api/chatSystem/user/5"
              alt={userData?.username || "User"}
              className="user-avatar"
              onError={handleImageError}
            />
          )}

          {userData && !loading && (
            <div className="user-info-tooltip">
              <div className="tooltip-content">
                <img
                  src="/api/chatSystem/user/5"
                  alt={userData.username}
                  className="tooltip-image"
                  onError={handleTooltipImageError}
                />
                <div className="tooltip-details">
                  <h4>{userData.username}</h4>
                  <p>{userData.position}</p>
                  {userData.email && <p className="user-email">{userData.email}</p>}
                </div>
              </div>
            </div>
          )}
        </div>

        <button className="icon-btn menu-btn">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="16"
            height="16"
            fill="currentColor"
            className="bi bi-three-dots-vertical"
            viewBox="0 0 16 16"
          >
            <path d="M9.5 13a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0m0-5a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0m0-5a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0" />
          </svg>
        </button>
      </div>
    </div>
  );
};

export default Header;