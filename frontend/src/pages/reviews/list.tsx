import { useState } from "react";
import { List, useTable } from "@refinedev/antd";
import { Table, Button, Space, Tag, Avatar, Modal, Input, Tooltip, message } from "antd";
import { useUpdate } from "@refinedev/core";

export const ReviewList = () => {
  const [selectedRecord, setSelectedRecord] = useState<any>(null);
  const [rejectModalVisible, setRejectModalVisible] = useState(false);
  const [rejectionReason, setRejectionReason] = useState("");

  const { tableProps, tableQueryResult } = useTable({
    resource: "review-documents",
    filters: {
      permanent: [{ field: "documentStatus", operator: "eq", value: "pending" }]
    },
    pagination: {
      pageSize: 10,
    },
    sorters: {
      initial: [
        {
          field: "createdAt",
          order: "asc",
        },
      ],
    },
    meta: {
      populate: ["submittedBy"],
    },
  });

  const { mutate } = useUpdate();

  const handleApprove = (record: any) => {
    mutate({
      resource: "review-documents",
      id: record.id,
      values: { documentStatus: "approved", approvedAt: new Date().toISOString() }
    }, {
      onSuccess: () => {
        message.success(`Document "${record.title}" approved successfully`);
        tableQueryResult?.refetch();
      },
      onError: (error: any) => {
        const errorMessage =
          error?.response?.data?.error?.message ||
          error?.message ||
          "Failed to approve document";
        if (error?.response?.status === 403) {
          message.error("You don't have permission to approve documents");
        } else if (error?.response?.status === 404) {
          message.error("Document not found");
        } else if (error?.response?.status === 409) {
          message.error("Document was already updated. Please refresh and try again");
        } else {
          message.error(errorMessage);
        }
      }
    });
  };

  const handleRejectClick = (record: any) => {
    setSelectedRecord(record);
    setRejectionReason("");
    setRejectModalVisible(true);
  };

  const handleRejectConfirm = () => {
    if (!selectedRecord) return;
    
    mutate({
      resource: "review-documents",
      id: selectedRecord.id,
      values: { 
        documentStatus: "rejected", 
        rejectionReason: rejectionReason,
        rejectedAt: new Date().toISOString()
      }
    }, {
      onSuccess: () => {
        message.success(`Document "${selectedRecord.title}" rejected successfully`);
        setRejectModalVisible(false);
        setSelectedRecord(null);
        tableQueryResult?.refetch();
      },
      onError: (error: any) => {
        const errorMessage =
          error?.response?.data?.error?.message ||
          error?.message ||
          "Failed to reject document";
        message.error(errorMessage);
      }
    });
  };

  const statusConfig: Record<string, { color: string; label: string }> = {
    draft: { color: "default", label: "Draft" },
    pending: { color: "orange", label: "Pending Review" },
    approved: { color: "green", label: "Approved" },
    rejected: { color: "red", label: "Rejected" },
  };

  return (
    <>
      <List title="Pending Approvals">
        <Table {...tableProps} rowKey="id" scroll={{ x: true }}>
          <Table.Column 
            dataIndex="title" 
            title="Title" 
            width={250}
            ellipsis
            render={(text) => <Tooltip title={text}><span>{text}</span></Tooltip>}
          />
          <Table.Column
            title="Submitted By"
            key="submittedBy"
            width={150}
            render={(_value: unknown, record: any) => {
              const username =
                record["submittedBy.username"] ||
                record["submittedby.username"] || 
                record?.submittedBy?.username ||
                record?.submittedBy?.document?.username ||
                "Unknown";

              return (
                <Space>
                  <Avatar size="small">
                    {username.charAt(0).toUpperCase()}
                  </Avatar>
                  <span>{username}</span>
                </Space>
              );
            }}
          />
          <Table.Column
            dataIndex="createdAt"
            title="Submitted"
            width={150}
            render={(date: string) => date ? new Date(date).toLocaleDateString() : "-"}
          />
          <Table.Column 
            dataIndex="documentStatus" 
            title="Status" 
            width={120}
            render={(status: string) => {
              const config = statusConfig[status] || statusConfig.draft;
              return <Tag color={config.color}>{config.label}</Tag>;
            }}
          />
          <Table.Column
            title="Actions"
            width={200}
            render={(_, record: any) => (
              <Space>
                <Button 
                  type="primary" 
                  size="small"
                  onClick={() => handleApprove(record)}
                >
                  Approve
                </Button>
                <Button 
                  danger 
                  size="small"
                  onClick={() => handleRejectClick(record)}
                >
                  Reject
                </Button>
              </Space>
            )}
          />
        </Table>
      </List>

      <Modal
        title="Reject Document"
        open={rejectModalVisible}
        onOk={handleRejectConfirm}
        onCancel={() => setRejectModalVisible(false)}
        okText="Reject"
        okButtonProps={{ danger: true }}
      >
        <p>Are you sure you want to reject this document?</p>
        <Input.TextArea
          placeholder="Enter rejection reason..."
          value={rejectionReason}
          onChange={(e) => setRejectionReason(e.target.value)}
          rows={4}
        />
      </Modal>
    </>
  );
};
