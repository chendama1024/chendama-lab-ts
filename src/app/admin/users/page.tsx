"use client";

import { useEffect, useState } from "react";
import { Table, Tag, Select, message, Typography, Alert } from "antd";
import dayjs from "dayjs";

const { Title } = Typography;

interface User {
  id: string;
  email: string;
  username: string;
  role: string;
  status: string;
  createdAt: string;
  _count: { articles: number };
}

export default function UsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchUsers = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/users");
      const data = await res.json();
      if (data.success) {
        setUsers(data.data);
      } else {
        setError(data.error);
      }
    } catch {
      setError("获取用户列表失败");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleStatusChange = async (userId: string, status: string) => {
    try {
      const res = await fetch(`/api/admin/users/${userId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const data = await res.json();
      if (data.success) {
        message.success("更新成功");
        fetchUsers();
      } else {
        message.error(data.error);
      }
    } catch {
      message.error("更新失败");
    }
  };

  const handleRoleChange = async (userId: string, role: string) => {
    try {
      const res = await fetch(`/api/admin/users/${userId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role }),
      });
      const data = await res.json();
      if (data.success) {
        message.success("更新成功");
        fetchUsers();
      } else {
        message.error(data.error);
      }
    } catch {
      message.error("更新失败");
    }
  };

  const columns = [
    { title: "用户名", dataIndex: "username", key: "username" },
    { title: "邮箱", dataIndex: "email", key: "email" },
    {
      title: "角色",
      dataIndex: "role",
      key: "role",
      render: (role: string, record: User) => (
        <Select
          value={role}
          style={{ width: 100 }}
          onChange={(value) => handleRoleChange(record.id, value)}
          options={[
            { value: "ADMIN", label: "管理员" },
            { value: "USER", label: "用户" },
          ]}
        />
      ),
    },
    {
      title: "状态",
      dataIndex: "status",
      key: "status",
      render: (status: string, record: User) => (
        <Select
          value={status}
          style={{ width: 100 }}
          onChange={(value) => handleStatusChange(record.id, value)}
          options={[
            { value: "ACTIVE", label: <Tag color="green">正常</Tag> },
            { value: "DISABLED", label: <Tag color="red">禁用</Tag> },
          ]}
        />
      ),
    },
    {
      title: "文章数",
      dataIndex: ["_count", "articles"],
      key: "articles",
    },
    {
      title: "注册时间",
      dataIndex: "createdAt",
      key: "createdAt",
      render: (date: string) => dayjs(date).format("YYYY-MM-DD HH:mm"),
    },
  ];

  if (error) {
    return (
      <div>
        <Title level={4}>用户管理</Title>
        <Alert message={error} type="error" showIcon />
      </div>
    );
  }

  return (
    <div>
      <Title level={4}>用户管理</Title>
      <Table
        dataSource={users}
        columns={columns}
        rowKey="id"
        loading={loading}
      />
    </div>
  );
}
