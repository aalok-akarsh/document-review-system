import { useState } from "react";
import { useNotification } from "@refinedev/core";
import { axiosInstance } from "@refinedev/strapi-v4";
import { Modal, Form, Input, Select, Button, Space, Spin, message } from "antd";
import { CheckOutlined, CloseOutlined } from "@ant-design/icons";
import { API_URL } from "../authProvider";

interface ReviewModalProps {
  record: any;
  visible: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

const renderContent = (content: any) => {
  if (!content) {
    return <p>No content available</p>;
  }

  if (typeof content === "string") {
    return <div dangerouslySetInnerHTML={{ __html: content }} />;
  }

  if (Array.isArray(content)) {
    return content.map((block, blockIndex) => {
      const text = block?.children
        ?.map((child: any) => child?.text)
        .filter(Boolean)
        .join("");

      if (!text) {
        return null;
      }

      if (block?.type === "heading") {
        return <h3 key={blockIndex}>{text}</h3>;
      }

      return <p key={blockIndex}>{text}</p>;
    });
  }

  return <p>No content available</p>;
};

export const ReviewModal: React.FC<ReviewModalProps> = ({
  record,
  visible,
  onClose,
  onSuccess,
}) => {
  const [form] = Form.useForm();
  const [decision, setDecision] = useState<"approve" | "reject" | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { open } = useNotification();
  const recordId = record?.documentId || record?.id;

  const handleApprove = async (values: any) => {
    if (!recordId) {
      message.error("Document id is missing. Please refresh and try again");
      return;
    }

    setIsLoading(true);

    try {
      await axiosInstance.put(`${API_URL}/review-documents/${recordId}`, {
        data: {
          documentStatus: "approved",
          reviewComments: values.approvalNotes || "",
          approvedAt: new Date().toISOString(),
        },
      });

      message.success("Document approved successfully");
      open?.({
        type: "success",
        message: "Success",
        description: `Document "${record.title}" has been approved`,
      });
      form.resetFields();
      setDecision(null);
      onClose();
      onSuccess?.();
    } catch (error: any) {
      const errorMessage =
        error?.response?.data?.error?.message ||
        error?.message ||
        "An error occurred";

      if (error?.response?.status === 401) {
        message.error("Your session expired. Please log in again");
      } else if (error?.response?.status === 403) {
        message.error("You don't have permission to approve documents");
      } else if (error?.response?.status === 404) {
        message.error("Document not found");
      } else if (error?.response?.status === 409) {
        message.error(
          "Document was already updated. Please refresh and try again"
        );
      } else {
        message.error(errorMessage);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleReject = async (values: any) => {
    if (!recordId) {
      message.error("Document id is missing. Please refresh and try again");
      return;
    }

    setIsLoading(true);

    try {
      await axiosInstance.put(`${API_URL}/review-documents/${recordId}`, {
        data: {
          documentStatus: "rejected",
          rejectionReason: values.rejectionReason,
          reviewComments: values.rejectionComment || "",
          rejectedAt: new Date().toISOString(),
        },
      });

      message.success("Document rejected successfully");
      open?.({
        type: "error",
        message: "Rejected",
        description: `Document "${record.title}" has been rejected`,
      });
      form.resetFields();
      setDecision(null);
      onClose();
      onSuccess?.();
    } catch (error: any) {
      const errorMessage =
        error?.response?.data?.error?.message ||
        error?.message ||
        "An error occurred";
      message.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFormSubmit = (values: any) => {
    if (decision === "approve") {
      handleApprove(values);
    } else if (decision === "reject") {
      handleReject(values);
    }
  };

  return (
    <Modal
      title={`Review Document: ${record?.title}`}
      open={visible}
      onCancel={() => {
        onClose();
        form.resetFields();
        setDecision(null);
      }}
      width={800}
      footer={null}
      confirmLoading={isLoading}
    >
      <Spin spinning={isLoading}>
        <div style={{ maxHeight: "400px", overflowY: "auto", marginBottom: 20 }}>
          <h3>Document Content</h3>
          <div
            style={{
              padding: "12px",
              backgroundColor: "#fafafa",
              borderRadius: "4px",
              border: "1px solid #d9d9d9",
            }}
          >
            {renderContent(record?.content)}
          </div>
        </div>

        <Form form={form} layout="vertical" onFinish={handleFormSubmit}>
          <Form.Item
            name="decision"
            label="Your Decision"
            required
            rules={[
              { required: true, message: "Please select a decision" },
            ]}
          >
            <Space>
              <Button
                type={decision === "approve" ? "primary" : "default"}
                icon={<CheckOutlined />}
                onClick={() => {
                  setDecision("approve");
                  form.setFieldsValue({ decision: "approve" });
                }}
              >
                Approve
              </Button>
              <Button
                danger
                type={decision === "reject" ? "primary" : "default"}
                icon={<CloseOutlined />}
                onClick={() => {
                  setDecision("reject");
                  form.setFieldsValue({ decision: "reject" });
                }}
              >
                Reject
              </Button>
            </Space>
          </Form.Item>

          {decision === "reject" && (
            <>
              <Form.Item
                name="rejectionReason"
                label="Rejection Reason"
                rules={[
                  { required: true, message: "Please select a rejection reason" },
                ]}
              >
                <Select placeholder="Select a reason">
                  <Select.Option value="incomplete">Incomplete</Select.Option>
                  <Select.Option value="inaccurate">Inaccurate</Select.Option>
                  <Select.Option value="policy-violation">
                    Policy Violation
                  </Select.Option>
                  <Select.Option value="other">Other</Select.Option>
                </Select>
              </Form.Item>

              <Form.Item
                name="rejectionComment"
                label="Comments/Feedback"
                rules={[
                  { required: true, message: "Please provide feedback" },
                ]}
              >
                <Input.TextArea
                  rows={4}
                  placeholder="Provide detailed feedback for the submitter"
                />
              </Form.Item>
            </>
          )}

          {decision === "approve" && (
            <Form.Item name="approvalNotes" label="Approval Notes (Optional)">
              <Input.TextArea
                rows={3}
                placeholder="Add any notes or comments (optional)"
              />
            </Form.Item>
          )}

          {decision && (
            <Form.Item>
              <Space style={{ width: "100%", justifyContent: "flex-end" }}>
                <Button onClick={onClose} disabled={isLoading}>
                  Cancel
                </Button>
                <Button
                  type="primary"
                  htmlType="submit"
                  danger={decision === "reject"}
                  loading={isLoading}
                >
                  {decision === "approve" ? "Confirm Approval" : "Confirm Rejection"}
                </Button>
              </Space>
            </Form.Item>
          )}
        </Form>
      </Spin>
    </Modal>
  );
};
