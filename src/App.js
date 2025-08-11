import React, { useState, useEffect } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import LoginPage from "./LoginPage";
import Layout from "./Layout";
import RegisterPage from "./RegisterPage";
import EnterpriseRegisterPage from "./EnterpriseRegisterPage";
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
import UserHomePagePersonal from "./user-home/UserHomePagePersonal";
import UserHomePageEnterprise from "./user-home/UserHomePageEnterprise";
import VehicleCheck from "./VehicleCheck";
import OBDDetection from "./OBDDetection";
function isAuthenticated() {
  // 这里简单示例，实际项目中应根据认证状态判断
  const token = localStorage.getItem("token");
  const loginTimeStr = localStorage.getItem("loginTime");
  if (!token || !loginTimeStr) {
    return false;
  }
  const loginTime = parseInt(loginTimeStr, 10);
  const now = Date.now();
  const twentyFourHours = 24 * 60 * 60 * 1000;
  if (now - loginTime > twentyFourHours) {
    // 超过24小时，清除登录信息
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    localStorage.removeItem("loginUser");
    localStorage.removeItem("loginTime");
    return false;
  }
  return true;
}

function PrivateRoute({ element }) {
  if (isAuthenticated()) {
    return element;
  } else {
    return React.createElement(Navigate, { to: "/login", replace: true });
  }
}

function IndexRedirect() {
  // 根路径默认重定向，根据登录状态跳转到用户主页或登录页
  return isAuthenticated()
    ? React.createElement(Navigate, {
        to: "/user-home/user-tab",
        replace: true,
      })
    : React.createElement(Navigate, { to: "/login", replace: true });
}

function MobileScreenTip() {
  return React.createElement(
    "div",
    {
      className:
        "fixed inset-0 flex items-center justify-center  z-50 p-4 font-sans bg-[#080532]",
    },
    React.createElement(
      "div",
      { className: "text-center max-w-xs mx-auto " },
      React.createElement(
        "p",
        { className: "text-2xl font-extrabold mb-4 text-white" },
        "请使用台式电脑或者笔记本打开"
      ),
      React.createElement(
        "p",
        { className: "text-base text-white" },
        "本系统不支持手机屏幕访问"
      )
    )
  );
}

function App() {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    function checkScreen() {
      // tailwind默认sm断点是640px，小于640px视为手机屏幕
      setIsMobile(window.innerWidth < 640);
    }
    checkScreen();
    window.addEventListener("resize", checkScreen);
    return () => window.removeEventListener("resize", checkScreen);
  }, []);

  if (isMobile) {
    return React.createElement(MobileScreenTip);
  }

  return React.createElement(
    Router,
    null,
    React.createElement(
      Routes,
      null,
      React.createElement(Route, {
        path: "/login",
        element: React.createElement(LoginPage),
      }),
      React.createElement(Route, {
        index: true,
        element: React.createElement(IndexRedirect),
      }),
      React.createElement(Route, {
        path: "register",
        element: React.createElement(RegisterPage),
      }),
      React.createElement(Route, {
        path: "enterprise-register",
        element: React.createElement(EnterpriseRegisterPage),
      }),
      React.createElement(Route, {
        path: "forgot-password",
        element: React.createElement(ForgotPasswordPage),
      }),
      React.createElement(Route, {
        path: "/user-home/user-tab",
        element: React.createElement(PrivateRoute, {
          element: React.createElement(UserHomePagePersonal),
        }),
      }),
      React.createElement(Route, {
        path: "/user-home/enterprise-tab",
        element: React.createElement(PrivateRoute, {
          element: React.createElement(UserHomePageEnterprise),
        }),
      }),
      React.createElement(Route, {
        path: "/repair-level-register",
        element: React.createElement(PrivateRoute, {
          element: React.createElement(RepairLevelRegister),
        }),
      }),
      React.createElement(
        Route,
        {
          path: "/",
          element: React.createElement(PrivateRoute, {
            element: React.createElement(Layout),
          }),
        },
        React.createElement(Route, {
          path: "inspection",
          element: React.createElement(Inspection),
        }),
        React.createElement(Route, {
          path: "store",
          element: React.createElement(StoreManagement),
        }),
        React.createElement(Route, {
          path: "device",
          element: React.createElement(DeviceManagement),
        }),
        React.createElement(Route, {
          path: "report",
          element: React.createElement(ReportManagement),
        }),
        React.createElement(Route, {
          path: "users",
          element: React.createElement(UserManagement),
        }),
        React.createElement(Route, {
          path: "platform",
          element: React.createElement(OtherPlatform),
        }),
        React.createElement(Route, {
          path: "ai",
          element: React.createElement(AiDiagnosis),
        })
      ),
      React.createElement(Route, {
        path: "ai-diagnosis",
        element: React.createElement(PrivateRoute, {
          element: React.createElement(AiChatDiagnosis),
        }),
      }),
      React.createElement(Route, {
        path: "/inspection-list",
        element: React.createElement(PrivateRoute, {
          element: React.createElement(InspectionList),
        }),
      }),
      React.createElement(Route, {
        path: "vehicle-check",
        element: React.createElement(VehicleCheck),
      }),
      React.createElement(Route, {
        path: "diesel-ai-diagnosis",
        element: React.createElement(PrivateRoute, {
          element: React.createElement(
            require("./DieselAIDiagnosisReport").default
          ),
        }),
      }),
      React.createElement(Route, {
        path: "obd-detection",
        element: React.createElement(PrivateRoute, {
          element: React.createElement(OBDDetection),
        }),
      })
    )
  );
}

export default App;
