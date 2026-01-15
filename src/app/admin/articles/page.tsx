"use client";

import { useEffect, useState } from "react";
import {
  Table,
  Button,
  Space,
  Tag,
  message,
  Popconfirm,
  Typography,
  Select,
} from "antd";
import { PlusOutlined, EditOutlined, DeleteOutlined } from "@ant-design/icons";
import Link from "next/link";
import dayjs from "dayjs";

const { Title } = Typography;

interface Article {
  id: string;
  title: string;
  slug: string;
  status: string;
  viewCount: number;
  createdAt: string;
  author: { username: string };
  category: { name: string } | null;
}

interface PaginatedData {
  data: Article[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export default function ArticlesPage() {
  const [data, setData] = useState<PaginatedData | null>(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState<string | undefined>();

  const fetchArticles = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        pageSize: "10",
      });
      if (statusFilter) params.append("status", statusFilter);

      const res = await fetch(`/api/admin/articles?${params}`);
      const result = await res.json();
      if (result.success) {
        setData(result.data);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchArticles();
  }, [page, statusFilter]);

  const handleDelete = async (id: string) => {
    try {
      const res = await fetch(`/api/admin/articles/${id}`, { method: "DELETE" });
      const result = await res.json();
      if (result.success) {
        message.success("删除成功");
        fetchArticles();
      } else {
        message.error(result.error);
      }
    } catch {
      message.error("删除失败");
    }
  };

  const columns = [
    { title: "标题", dataIndex: "title", key: "title" },
    {
      title: "分类",
      dataIndex: ["category", "name"],
      key: "category",
      render: (name: string | null) => name || "-",
    },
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
    { title: "浏览", dataIndex: "viewCount", key: "viewCount" },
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
    {
      title: "操作",
      key: "action",
      render: (_: unknown, record: Article) => (
        <Space>
          <Link href={`/admin/articles/${record.id}`}>
            <Button type="link" icon={<EditOutlined />}>
              编辑
            </Button>
          </Link>
          <Popconfirm
            title="确定删除？"
            onConfirm={() => handleDelete(record.id)}
          >
            <Button type="link" danger icon={<DeleteOutlined />}>
              删除
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          marginBottom: 16,
        }}
      >
        <Title level={4}>文章管理</Title>
        <Space>
          <Select
            placeholder="筛选状态"
            allowClear
            style={{ width: 120 }}
            onChange={setStatusFilter}
            options={[
              { value: "DRAFT", label: "草稿" },
              { value: "PUBLISHED", label: "已发布" },
            ]}
          />
          <Link href="/admin/articles/new">
            <Button type="primary" icon={<PlusOutlined />}>
              新增文章
            </Button>
          </Link>
        </Space>
      </div>

      <Table
        dataSource={data?.data || []}
        columns={columns}
        rowKey="id"
        loading={loading}
        pagination={{
          current: data?.page || 1,
          total: data?.total || 0,
          pageSize: data?.pageSize || 10,
          onChange: setPage,
        }}
      />
    </div>
  );
}
