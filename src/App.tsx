import Sidebar from "./components/SideBar/Sidebar";
import ChatComponent from "./components/ChatContainer/ChatComponent";
import "./App.css";

function App() {
  return (
    <div className="app">
      <Sidebar />
      <ChatComponent />
    </div>
  );
}

export default App;
