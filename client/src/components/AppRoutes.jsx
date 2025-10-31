import { Route, Routes } from "react-router-dom";
import ChatPage from "../pages/ChatPage";

const AppRoutes = () => {
  return (
    <div>
      <Routes>
        <Route path="/chat" element={<ChatPage />} />
      </Routes>
    </div>
  );
};

export default AppRoutes;
