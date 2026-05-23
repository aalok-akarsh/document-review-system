import { useState } from "react";
import { useLogin } from "@refinedev/core";
import { Form, Input, Button, Card, Row, Col, message, Spin, Space, Checkbox } from "antd";
import { UserOutlined, LockOutlined } from "@ant-design/icons";

export const LoginPage = () => {
  const [form] = Form.useForm();
  const { mutate: login, isLoading } = useLogin();
  const [rememberMe, setRememberMe] = useState(false);

  const handleSubmit = async (values: any) => {
    try {
      login(
        {
          email: values.email,
          password: values.password,
        },
        {
          onSuccess: () => {
            if (rememberMe) {
              localStorage.setItem("rememberMe", "true");
              localStorage.setItem("rememberedEmail", values.email);
            } else {
              localStorage.removeItem("rememberMe");
              localStorage.removeItem("rememberedEmail");
            }
            message.success("Login successful!");
          },
          onError: (error: any) => {
            message.error(
              error?.response?.data?.error?.message || "Login failed"
            );
          },
        }
      );
    } catch (error) {
      message.error("An error occurred during login");
    }
  };

  // Load remembered email
  const rememberedEmail = localStorage.getItem("rememberedEmail") || "";
  const isRemembered = localStorage.getItem("rememberMe") === "true";

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
      }}
    >
      <Row justify="center" align="middle" style={{ width: "100%", height: "100vh" }}>
        <Col xs={22} sm={20} md={12} lg={8}>
          <Card
            style={{
              borderRadius: "8px",
              boxShadow: "0 10px 40px rgba(0, 0, 0, 0.2)",
            }}
          >
            <div style={{ textAlign: "center", marginBottom: "30px" }}>
              <h1 style={{ fontSize: "28px", fontWeight: "bold", margin: "0 0 10px 0" }}>
                📋 Document Review
              </h1>
              <p style={{ color: "#999", margin: 0 }}>Login to your account</p>
            </div>

            <Spin spinning={isLoading}>
              <Form
                form={form}
                layout="vertical"
                onFinish={handleSubmit}
                requiredMark="optional"
                initialValues={{
                  email: rememberedEmail,
                  rememberMe: isRemembered,
                }}
              >
                <Form.Item
                  name="email"
                  label="Email"
                  rules={[
                    { required: true, message: "Please enter your email" },
                    { type: "email", message: "Please enter a valid email" },
                  ]}
                >
                  <Input
                    size="large"
                    placeholder="Enter your email"
                    prefix={<UserOutlined />}
                    disabled={isLoading}
                  />
                </Form.Item>

                <Form.Item
                  name="password"
                  label="Password"
                  rules={[
                    { required: true, message: "Please enter your password" },
                    { min: 6, message: "Password must be at least 6 characters" },
                  ]}
                >
                  <Input.Password
                    size="large"
                    placeholder="Enter your password"
                    prefix={<LockOutlined />}
                    disabled={isLoading}
                  />
                </Form.Item>

                <Form.Item name="rememberMe" valuePropName="checked">
                  <Checkbox onChange={(e) => setRememberMe(e.target.checked)}>
                    Remember me
                  </Checkbox>
                </Form.Item>

                <Form.Item>
                  <Button
                    type="primary"
                    htmlType="submit"
                    size="large"
                    block
                    loading={isLoading}
                    style={{ marginTop: "10px" }}
                  >
                    {isLoading ? "Signing in..." : "Sign In"}
                  </Button>
                </Form.Item>
              </Form>

              <div style={{ marginTop: "20px", textAlign: "center" }}>
                <p style={{ color: "#999", fontSize: "12px" }}>
                  Demo Credentials:
                </p>
                <p style={{ color: "#666", fontSize: "12px" }}>
                  <code>reviewer@example.com</code> / <code>password123</code>
                </p>
              </div>

              <div style={{ marginTop: "15px", paddingTop: "15px", borderTop: "1px solid #eee" }}>
                <p style={{ color: "#999", fontSize: "12px", textAlign: "center" }}>
                  System Status:
                </p>
                <Space direction="vertical" size="small" style={{ width: "100%", textAlign: "center" }}>
                  <p style={{ color: "#666", fontSize: "11px", margin: 0 }}>
                    API: <span style={{ color: "#52c41a" }}>●</span> http://localhost:1337
                  </p>
                  <p style={{ color: "#666", fontSize: "11px", margin: 0 }}>
                    Auth: <span style={{ color: "#52c41a" }}>●</span> JWT
                  </p>
                </Space>
              </div>
            </Spin>
          </Card>
        </Col>
      </Row>
    </div>
  );
};
