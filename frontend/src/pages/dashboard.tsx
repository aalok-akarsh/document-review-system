import { Card, Row, Col, Statistic, Table, Progress, Spin, Empty } from "antd";
import { useList } from "@refinedev/core";
import {
  CheckCircleOutlined,
  ClockCircleOutlined,
  CloseCircleOutlined,
  FileOutlined,
} from "@ant-design/icons";

export const ReviewDashboard = () => {
  // Fetch all documents with stats
  const { data: allDocs, isLoading: docsLoading } = useList({
    resource: "review-documents",
  });

  const { data: recentReviews, isLoading: reviewsLoading } = useList({
    resource: "review-documents",
    filters: [
      {
        field: "documentStatus",
        operator: "ne",
        value: "draft",
      },
    ],
    sorters: [
      {
        field: "reviewedAt",
        order: "desc",
      },
    ],
    pagination: {
      pageSize: 5,
    },
    meta: {
      populate: ["reviewedBy"],
    },
  });

  const documents = allDocs?.data || [];

  // Calculate statistics
  const stats = {
    total: documents.length,
    pending: documents.filter((d: any) => d.documentStatus === "pending").length,
    approved: documents.filter((d: any) => d.documentStatus === "approved").length,
    rejected: documents.filter((d: any) => d.documentStatus === "rejected").length,
  };

  const completionRate =
    stats.total > 0
      ? Math.round(((stats.approved + stats.rejected) / stats.total) * 100)
      : 0;

  const columns = [
    {
      title: "Document",
      dataIndex: "title",
      key: "title",
      render: (text: string) => <span>{text}</span>,
    },
    {
      title: "Status",
      dataIndex: "documentStatus",
      key: "documentStatus",
      render: (status: string) => {
        const statusConfig: Record<string, { color: string; label: string }> = {
          approved: { color: "green", label: "Approved" },
          rejected: { color: "red", label: "Rejected" },
          pending: { color: "orange", label: "Pending" },
        };
        const config = statusConfig[status] || { color: "default", label: status };
        return (
          <span style={{ color: config.color, fontWeight: "bold" }}>
            {config.label}
          </span>
        );
      },
    },
    {
      title: "Reviewed By",
      dataIndex: ["reviewedBy", "username"],
      key: "reviewedBy",
      render: (username: string) => username || "-",
    },
    {
      title: "Date",
      dataIndex: "reviewedAt",
      key: "reviewedAt",
      render: (date: string) => {
        return date ? new Date(date).toLocaleDateString() : "-";
      },
    },
  ];

  return (
    <div style={{ padding: "24px" }}>
      <Spin spinning={docsLoading}>
        <Row gutter={16} style={{ marginBottom: 24 }}>
          <Col xs={24} sm={12} lg={6}>
            <Card>
              <Statistic
                title="Total Documents"
                value={stats.total}
                prefix={<FileOutlined />}
                valueStyle={{ color: "#1890ff" }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <Card>
              <Statistic
                title="Pending Review"
                value={stats.pending}
                prefix={<ClockCircleOutlined />}
                valueStyle={{ color: "#faad14" }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <Card>
              <Statistic
                title="Approved"
                value={stats.approved}
                prefix={<CheckCircleOutlined />}
                valueStyle={{ color: "#52c41a" }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <Card>
              <Statistic
                title="Rejected"
                value={stats.rejected}
                prefix={<CloseCircleOutlined />}
                valueStyle={{ color: "#f5222d" }}
              />
            </Card>
          </Col>
        </Row>

        <Row gutter={16} style={{ marginBottom: 24 }}>
          <Col xs={24} lg={8}>
            <Card title="Review Completion Rate">
              <Progress
                type="circle"
                percent={completionRate}
                format={(percent) => `${percent}%`}
              />
              <p style={{ marginTop: 16, textAlign: "center", color: "#888" }}>
                {stats.approved + stats.rejected} of {stats.total} documents reviewed
              </p>
            </Card>
          </Col>

          <Col xs={24} lg={16}>
            <Card title="Status Breakdown">
              <Row gutter={16}>
                <Col xs={24} sm={12} lg={6}>
                  <div
                    style={{
                      textAlign: "center",
                      padding: "16px",
                      backgroundColor: "#f0f5ff",
                      borderRadius: "4px",
                    }}
                  >
                    <div style={{ fontSize: "28px", fontWeight: "bold", color: "#1890ff" }}>
                      {stats.total}
                    </div>
                    <div style={{ fontSize: "12px", color: "#888" }}>Total</div>
                  </div>
                </Col>
                <Col xs={24} sm={12} lg={6}>
                  <div
                    style={{
                      textAlign: "center",
                      padding: "16px",
                      backgroundColor: "#fffbe6",
                      borderRadius: "4px",
                    }}
                  >
                    <div style={{ fontSize: "28px", fontWeight: "bold", color: "#faad14" }}>
                      {stats.pending}
                    </div>
                    <div style={{ fontSize: "12px", color: "#888" }}>Pending</div>
                  </div>
                </Col>
                <Col xs={24} sm={12} lg={6}>
                  <div
                    style={{
                      textAlign: "center",
                      padding: "16px",
                      backgroundColor: "#f6ffed",
                      borderRadius: "4px",
                    }}
                  >
                    <div style={{ fontSize: "28px", fontWeight: "bold", color: "#52c41a" }}>
                      {stats.approved}
                    </div>
                    <div style={{ fontSize: "12px", color: "#888" }}>Approved</div>
                  </div>
                </Col>
                <Col xs={24} sm={12} lg={6}>
                  <div
                    style={{
                      textAlign: "center",
                      padding: "16px",
                      backgroundColor: "#fff1f0",
                      borderRadius: "4px",
                    }}
                  >
                    <div style={{ fontSize: "28px", fontWeight: "bold", color: "#f5222d" }}>
                      {stats.rejected}
                    </div>
                    <div style={{ fontSize: "12px", color: "#888" }}>Rejected</div>
                  </div>
                </Col>
              </Row>
            </Card>
          </Col>
        </Row>

        <Card title="Recent Reviews">
          <Spin spinning={reviewsLoading}>
            {recentReviews?.data && recentReviews.data.length > 0 ? (
              <Table
                dataSource={recentReviews.data}
                columns={columns}
                rowKey="id"
                pagination={false}
              />
            ) : (
              <Empty description="No reviews yet" />
            )}
          </Spin>
        </Card>
      </Spin>
    </div>
  );
};
