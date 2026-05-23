import { useEffect, useState } from "react";
import { Refine } from "@refinedev/core";
import routerBindings from "@refinedev/react-router-v6";
import { DataProvider, axiosInstance } from "@refinedev/strapi-v4";
import {
  App as AntdApp,
  ConfigProvider,
  Layout,
  Menu,
  Space,
  Avatar,
  Dropdown,
  Spin,
} from "antd";

import {
  DashboardOutlined,
  FileOutlined,
} from "@ant-design/icons";

import {
  Routes,
  Route,
  Navigate,
  useNavigate,
  useLocation,
} from "react-router-dom";

import { API_URL, authProvider } from "./authProvider";
import { DocumentList } from "./pages/document-list";
import { ReviewDashboard } from "./pages/dashboard";
import { LoginPage } from "./pages/login";

axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("auth_token");

    if (token) {
      config.headers = config.headers ?? {};
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

function ProtectedRoutes() {
  const [isAuthenticated, setIsAuthenticated] =
    useState<boolean | null>(null);

  useEffect(() => {
    const token = localStorage.getItem("auth_token");
    setIsAuthenticated(!!token);
  }, []);

  if (isAuthenticated === null) {
    return <Spin fullscreen spinning />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <AppLayout />;
}

function AppLayout() {
  const navigate = useNavigate();
  const location = useLocation();

  const user = localStorage.getItem("user");
  const userData = user ? JSON.parse(user) : null;

  const handleLogout = () => {
    localStorage.removeItem("auth_token");
    localStorage.removeItem("user");

    navigate("/login", { replace: true });
  };

  const menuItems = [
    {
      key: "/",
      icon: <DashboardOutlined />,
      label: "Dashboard",
      onClick: () => navigate("/"),
    },
    {
      key: "/documents",
      icon: <FileOutlined />,
      label: "Pending Reviews",
      onClick: () => navigate("/documents"),
    },
  ];

  return (
    <Layout style={{ minHeight: "100vh" }}>
      <Layout.Header
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          backgroundColor: "#001529",
          paddingRight: "24px",
        }}
      >
        <div
          style={{
            color: "white",
            fontSize: "18px",
            fontWeight: "bold",
          }}
        >
          📋 Document Review System
        </div>

        <Space>
          <span style={{ color: "white" }}>
            {userData?.username}
          </span>

          <Dropdown
            menu={{
              items: [
                {
                  key: "logout",
                  label: "Logout",
                  onClick: handleLogout,
                },
              ],
            }}
          >
            <Avatar
              style={{
                cursor: "pointer",
                backgroundColor: "#1890ff",
              }}
            >
              {userData?.username?.charAt(0).toUpperCase()}
            </Avatar>
          </Dropdown>
        </Space>
      </Layout.Header>

      <Layout style={{ minHeight: "calc(100vh - 64px)" }}>
        <Layout.Sider width={200} theme="light">
          <Menu
            mode="inline"
            selectedKeys={[location.pathname || "/"]}
            items={menuItems}
            style={{
              height: "100%",
              borderRight: 0,
            }}
          />
        </Layout.Sider>

        <Layout.Content style={{ padding: "24px" }}>
          <Routes>
            <Route
              path="/"
              element={<ReviewDashboard />}
            />

            <Route
              path="/documents"
              element={<DocumentList />}
            />

            <Route
              path="*"
              element={<Navigate to="/" />}
            />
          </Routes>
        </Layout.Content>
      </Layout>
    </Layout>
  );
}

function AppRouter() {
  return (
    <Routes>
      <Route
        path="/login"
        element={<LoginPage />}
      />

      <Route
        path="/*"
        element={<ProtectedRoutes />}
      />
    </Routes>
  );
}

function App() {
  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: "#1890ff",
        },
      }}
    >
      <AntdApp>
        <Refine
          authProvider={authProvider}
          routerProvider={routerBindings}
          dataProvider={DataProvider(
            API_URL,
            axiosInstance
          )}
          resources={[
            {
              name: "review-documents",
              list: "/documents",
            },
          ]}
        >
          <AppRouter />
        </Refine>
      </AntdApp>
    </ConfigProvider>
  );
}

export default App;
