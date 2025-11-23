import { useState, useEffect } from "react";
import "./Sidebar.css";

interface UserData {
  username: string;
  id?: number;
  email?: string;
  position?: string;
  profileImage?: string;
}

const LeftSide = () => {
  const [userData, setUserData] = useState<UserData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    fetchUserData();
  }, []);

  const fetchUserData = async () => {
    try {
      const response = await fetch("/api/chatSystem/user/5");
      const data = await response.json();
      console.log(data);
      setUserData(data);
    } catch (error) {
      console.error("Error fetching user data:", error);
    } finally {
      setLoading(false);
    }
  };

  const getFirstName = (fullName: string): string => {
    if (!fullName) return "";
    return fullName.split(" ")[0];
  };

  return (
    <div className="left-side">
      <div className="sidebarlift bg-dark text-white position-fixed">
        <div className="name sidebar-sticky">
          <div className="sidebar-header text-center mb-4">
            {loading ? (
              <h4 className="rotated-text loading">Loading...</h4>
            ) : userData ? (
              <h4 className="rotated-text">
                {getFirstName(userData.username)}
              </h4>
            ) : (
              <h4 className="rotated-text">Jualin.</h4>
            )}
          </div>

          <ul className="nav flex-column">
            <li className="nav-item active">
              <a className="nav-link text-white active" href="#">
                <i className="fas fa-home me-2">
                  <span className="Square B">B</span>
                </i>
              </a>
            </li>
            <li className="nav-item">
              <a className="nav-link text-white" href="#">
                <i className="fas fa-user me-2">
                  <span className="Square A">A</span>
                </i>
              </a>
            </li>
            <li className="nav-item">
              <a className="nav-link text-white" href="#">
                <i className="fas fa-envelope me-2">
                  <span className="Square C">C</span>
                </i>
              </a>
            </li>
            <li className="nav-item">
              <a className="nav-link text-white" href="#">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="16"
                  height="16"
                  fill="currentColor"
                  className="Square bi bi-plus-square-dotted"
                  viewBox="0 0 16 16"
                >
                  <path d="M2.5 0q-.25 0-.487.048l.194.98A1.5 1.5 0 0 1 2.5 1h.458V0zm2.292 0h-.917v1h.917zm1.833 0h-.917v1h.917zm1.833 0h-.916v1h.916zm1.834 0h-.917v1h.917zm1.833 0h-.917v1h.917zM13.5 0h-.458v1h.458q.151 0 .293.029l.194-.981A2.5 2.5 0 0 0 13.5 0m2.079 1.11a2.5 2.5 0 0 0-.69-.689l-.556.831q.248.167.415.415l.83-.556zM1.11.421a2.5 2.5 0 0 0-.689.69l.831.556c.11-.164.251-.305.415-.415zM16 2.5q0-.25-.048-.487l-.98.194q.027.141.028.293v.458h1zM.048 2.013A2.5 2.5 0 0 0 0 2.5v.458h1V2.5q0-.151.029-.293zM0 3.875v.917h1v-.917zm16 .917v-.917h-1v.917zM0 5.708v.917h1v-.917zm16 .917v-.917h-1v.917zM0 7.542v.916h1v-.916zm15 .916h1v-.916h-1zM0 9.375v.917h1v-.917zm16 .917v-.917h-1v.917zm-16 .916v.917h1v-.917zm16 .917v-.917h-1v.917zm-16 .917v.458q0 .25.048.487l.98-.194A1.5 1.5 0 0 1 1 13.5v-.458zm16 .458v-.458h-1v.458q0 .151-.029.293l.981.194Q16 13.75 16 13.5M.421 14.89c.183.272.417.506.69.689l.556-.831a1.5 1.5 0 0 1-.415-.415zm14.469.689c.272-.183.506-.417.689-.69l-.831-.556c-.11.164-.251.305-.415.415l.556.83zm-12.877.373Q2.25 16 2.5 16h.458v-1H2.5q-.151 0-.293-.029zM13.5 16q.25 0 .487-.048l-.194-.98A1.5 1.5 0 0 1 13.5 15h-.458v1zm-9.625 0h.917v-1h-.917zm1.833 0h.917v-1h-.917zm1.834-1v1h.916v-1zm1.833 1h.917v-1h-.917zm1.833 0h.917v-1h-.917zM8.5 4.5a.5.5 0 0 0-1 0v3h-3a.5.5 0 0 0 0 1h3v3a.5.5 0 0 0 1 0v-3h3a.5.5 0 0 0 0-1h-3z" />
                </svg>{" "}
              </a>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default LeftSide;