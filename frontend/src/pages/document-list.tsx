import { useState } from "react";
import { List, useTable } from "@refinedev/antd";
import { Table, Button, Space, Tag, Tooltip, Avatar, Spin } from "antd";
import { ReviewModal } from "../components/review-modal";

const statusConfig: Record<string, { color: string; label: string }> = {
  draft: { color: "default", label: "Draft" },
  pending: { color: "orange", label: "Pending Review" },
  approved: { color: "green", label: "Approved" },
  rejected: { color: "red", label: "Rejected" },
};

const getSubmittedByUsername = (record: any) => {
  const submittedBy = record?.submittedBy;

  return (
    record?.["submittedBy.username"] ||
    record?.["submittedby.username"] ||
    submittedBy?.username ||
    submittedBy?.data?.username ||
    submittedBy?.data?.attributes?.username ||
    submittedBy?.attributes?.username ||
    record?.attributes?.submittedBy?.data?.attributes?.username ||
    record?.attributes?.submittedBy?.username ||
    "Unknown"
  );
};

export const DocumentList = () => {
  const [selectedRecord, setSelectedRecord] = useState<any>(null);
  const [isModalVisible, setIsModalVisible] = useState(false);

  const { tableProps, tableQueryResult } = useTable({
    resource: "review-documents",
    filters: {
      permanent: [
        {
          field: "documentStatus",
          operator: "eq",
          value: "pending",
        },
      ],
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
      populate: {
        submittedBy: true,
      },
    },
  });

  const handleReviewClick = (record: any) => {
    setSelectedRecord(record);
    setIsModalVisible(true);
  };

  const handleModalClose = () => {
    setIsModalVisible(false);
    setSelectedRecord(null);
  };

  const handleReviewSuccess = () => {
    tableQueryResult?.refetch();
  };

  const columns = [
    {
      title: "Title",
      dataIndex: "title",
      key: "title",
      width: 250,
      ellipsis: true,
      render: (text: string) => (
        <Tooltip title={text}>
          <span>{text}</span>
        </Tooltip>
      ),
    },
    {
      title: "Submitted By",
      key: "submittedBy",
      width: 150,
      render: (_value: unknown, record: any) => {
        const username = getSubmittedByUsername(record);

        return (
          <Space>
            <Avatar size="small">
              {username.charAt(0).toUpperCase()}
            </Avatar>
            <span>{username}</span>
          </Space>
        );
      },
    },
    {
      title: "Submitted",
      dataIndex: "createdAt",
      key: "createdAt",
      width: 150,
      render: (date: string) => {
        return date ? new Date(date).toLocaleDateString() : "-";
      },
    },
    {
      title: "Status",
      dataIndex: "documentStatus",
      key: "documentStatus",
      width: 120,
      render: (status: string) => {
        const config = statusConfig[status] || { color: "default", label: status || "Draft" };
        return <Tag color={config.color}>{config.label}</Tag>;
      },
    },
    {
      title: "Actions",
      key: "actions",
      width: 120,
      render: (_: any, record: any) => (
        <Button
          type="primary"
          size="small"
          onClick={() => handleReviewClick(record)}
        >
          Review
        </Button>
      ),
    },
  ];

  return (
    <>
      <List title="Pending Document Reviews">
        <Spin spinning={tableQueryResult?.isFetching}>
          <Table
            {...tableProps}
            rowKey="id"
            columns={columns}
            scroll={{ x: true }}
            pagination={{
              ...tableProps.pagination,
              showSizeChanger: true,
              pageSizeOptions: ["10", "20", "50"],
              showTotal: (total) => `Total ${total} documents`,
            }}
          />
        </Spin>
      </List>

      {selectedRecord && (
        <ReviewModal
          record={selectedRecord}
          visible={isModalVisible}
          onClose={handleModalClose}
          onSuccess={handleReviewSuccess}
        />
      )}
    </>
  );
};
