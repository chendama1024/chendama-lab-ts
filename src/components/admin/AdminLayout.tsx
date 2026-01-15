"use client";

import { useState, useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import {
  Layout,
  Menu,
  Button,
  Dropdown,
  Avatar,
  Typography,
  message,
} from "antd";
import {
  DashboardOutlined,
  FileTextOutlined,
  FolderOutlined,
  UserOutlined,
  LogoutOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
} from "@ant-design/icons";
import Link from "next/link";
import type { MenuProps } from "antd";
import { UserPayload } from "@/types";

const { Header, Sider, Content } = Layout;
const { Text } = Typography;

interface AdminLayoutProps {
  children: React.ReactNode;
}

const menuItems: MenuProps["items"] = [
  {
    key: "/admin",
    icon: <DashboardOutlined />,
    label: <Link href="/admin">仪表盘</Link>,
  },
  {
    key: "/admin/articles",
    icon: <FileTextOutlined />,
    label: <Link href="/admin/articles">文章管理</Link>,
  },
  {
    key: "/admin/categories",
    icon: <FolderOutlined />,
    label: <Link href="/admin/categories">分类管理</Link>,
  },
  {
    key: "/admin/users",
    icon: <UserOutlined />,
    label: <Link href="/admin/users">用户管理</Link>,
  },
];

export default function AdminLayout({ children }: AdminLayoutProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [user, setUser] = useState<UserPayload | null>(null);

  useEffect(() => {
    fetch("/api/web/auth/me")
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setUser(data.data);
        }
      });
  }, []);

  const handleLogout = async () => {
    try {
      await fetch("/api/web/auth/logout", { method: "POST" });
      message.success("已退出登录");
      router.push("/login");
      router.refresh();
    } catch {
      message.error("退出失败");
    }
  };

  const getSelectedKey = () => {
    if (pathname === "/admin") return "/admin";
    if (pathname.startsWith("/admin/articles")) return "/admin/articles";
    if (pathname.startsWith("/admin/categories")) return "/admin/categories";
    if (pathname.startsWith("/admin/users")) return "/admin/users";
    return "/admin";
  };

  const userMenuItems: MenuProps["items"] = [
    {
      key: "logout",
      icon: <LogoutOutlined />,
      label: "退出登录",
      onClick: handleLogout,
    },
  ];

  return (
    <Layout style={{ minHeight: "100vh" }}>
      <Sider trigger={null} collapsible collapsed={collapsed} theme="light">
        <div
          style={{
            height: 64,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            borderBottom: "1px solid #f0f0f0",
          }}
        >
          <Text strong style={{ fontSize: collapsed ? 14 : 18 }}>
            {collapsed ? "控" : "控制台"}
          </Text>
        </div>
        <Menu
          mode="inline"
          selectedKeys={[getSelectedKey()]}
          items={menuItems}
          style={{ borderRight: 0 }}
        />
      </Sider>

      <Layout>
        <Header
          style={{
            padding: "0 24px",
            background: "#fff",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderBottom: "1px solid #f0f0f0",
          }}
        >
          <Button
            type="text"
            icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
            onClick={() => setCollapsed(!collapsed)}
          />

          <Dropdown menu={{ items: userMenuItems }} placement="bottomRight">
            <div
              style={{ cursor: "pointer", display: "flex", alignItems: "center", gap: 8 }}
            >
              <Avatar icon={<UserOutlined />} />
              <Text>{user?.username || "用户"}</Text>
            </div>
          </Dropdown>
        </Header>

        <Content
          style={{
            margin: 24,
            padding: 24,
            background: "#fff",
            borderRadius: 8,
            minHeight: 280,
          }}
        >
          {children}
        </Content>
      </Layout>
    </Layout>
  );
}
