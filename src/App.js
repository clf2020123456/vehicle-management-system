import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import LoginPage from "./LoginPage";
import Layout from "./Layout";
import RegisterPage from "./RegisterPage";
import ForgotPasswordPage from "./ForgotPasswordPage";
import Dashboard from "./Dashboard";
import Inspection from "./Inspection";
import InspectionList from "./InspectionList";
import StoreManagement from "./StoreManagement";
import DeviceManagement from "./DeviceManagement";
import ReportManagement from "./ReportManagement";
import AiDiagnosis from "./AiDiagnosis";
import AiChatDiagnosis from "./AiChatDiagnosis";
import UserManagement from "./UserManagement";
import OtherPlatform from "./OtherPlatform";
import UserHomePage from "./UserHomePage";
import RepairLevelRegister from "./RepairLevelRegister";

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<LoginPage />} />

        <Route path="register" element={<RegisterPage />} />
        <Route path="forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/user-home" element={React.createElement(UserHomePage)} />
        <Route
          path="/repair-level-register"
          element={React.createElement(RepairLevelRegister)}
        />
        <Route path="/" element={<Layout />}>
          <Route path="inspection" element={<Inspection />} />
          <Route path="store" element={<StoreManagement />} />
          <Route path="device" element={<DeviceManagement />} />
          <Route path="report" element={<ReportManagement />} />
          <Route path="users" element={<UserManagement />} />
          <Route path="platform" element={<OtherPlatform />} />
          <Route path="ai" element={<AiDiagnosis />} />
        </Route>
        <Route path="ai-diagnosis" element={<AiChatDiagnosis />} />
        <Route path="/inspection-list" element={<InspectionList />} />
      </Routes>
    </Router>
  );
}

export default App;
