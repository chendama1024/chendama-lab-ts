"use client";

import { useEffect, useState } from "react";
import { Row, Col, Card, Statistic, Table, Tag, Spin, Typography } from "antd";
import {
  FileTextOutlined,
  FolderOutlined,
  UserOutlined,
  EyeOutlined,
} from "@ant-design/icons";
import dayjs from "dayjs";

const { Title } = Typography;

interface DashboardData {
  stats: {
    articleCount: number;
    categoryCount: number;
    userCount: number;
    totalViews: number;
  };
  recentArticles: {
    id: string;
    title: string;
    status: string;
    createdAt: string;
    author: { username: string };
  }[];
}

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/dashboard")
      .then((res) => res.json())
      .then((res) => {
        if (res.success) {
          setData(res.data);
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const columns = [
    { title: "标题", dataIndex: "title", key: "title" },
    {
      title: "状态",
      dataIndex: "status",
      key: "status",
      render: (status: string) => (
        <Tag color={status === "PUBLISHED" ? "green" : "orange"}>
          {status === "PUBLISHED" ? "已发布" : "草稿"}
        </Tag>
      ),
    },
    {
      title: "作者",
      dataIndex: ["author", "username"],
      key: "author",
    },
    {
      title: "创建时间",
      dataIndex: "createdAt",
      key: "createdAt",
      render: (date: string) => dayjs(date).format("YYYY-MM-DD HH:mm"),
    },
  ];

  if (loading) {
    return (
      <div style={{ textAlign: "center", padding: 50 }}>
        <Spin size="large" />
      </div>
    );
  }

  return (
    <div>
      <Title level={4}>仪表盘</Title>

      <Row gutter={16} style={{ marginBottom: 24 }}>
        <Col span={6}>
          <Card>
            <Statistic
              title="文章数量"
              value={data?.stats.articleCount || 0}
              prefix={<FileTextOutlined />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="分类数量"
              value={data?.stats.categoryCount || 0}
              prefix={<FolderOutlined />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="用户数量"
              value={data?.stats.userCount || 0}
              prefix={<UserOutlined />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="总浏览量"
              value={data?.stats.totalViews || 0}
              prefix={<EyeOutlined />}
            />
          </Card>
        </Col>
      </Row>

      <Card title="最新文章">
        <Table
          dataSource={data?.recentArticles || []}
          columns={columns}
          rowKey="id"
          pagination={false}
        />
      </Card>
    </div>
  );
}
