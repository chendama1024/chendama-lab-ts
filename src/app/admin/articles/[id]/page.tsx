"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import {
  Form,
  Input,
  Button,
  Select,
  Card,
  message,
  Space,
  Typography,
  Spin,
} from "antd";
import { ArrowLeftOutlined } from "@ant-design/icons";
import Link from "next/link";

const { Title } = Typography;
const { TextArea } = Input;

interface Category {
  id: string;
  name: string;
  slug: string;
}

interface ArticleForm {
  title: string;
  slug: string;
  content: string;
  excerpt?: string;
  categoryId?: string;
  status: string;
}

export default function EditArticlePage() {
  const router = useRouter();
  const params = useParams();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [categories, setCategories] = useState<Category[]>([]);

  useEffect(() => {
    Promise.all([
      fetch("/api/admin/categories").then((res) => res.json()),
      fetch(`/api/admin/articles/${params.id}`).then((res) => res.json()),
    ]).then(([catData, articleData]) => {
      if (catData.success) {
        setCategories(catData.data);
      }
      if (articleData.success) {
        const article = articleData.data;
        form.setFieldsValue({
          title: article.title,
          slug: article.slug,
          content: article.content,
          excerpt: article.excerpt,
          categoryId: article.categoryId,
          status: article.status,
        });
      }
      setFetching(false);
    });
  }, [params.id, form]);

  const handleSubmit = async (values: ArticleForm) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/articles/${params.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });

      const data = await res.json();
      if (data.success) {
        message.success("更新成功");
        router.push("/admin/articles");
      } else {
        message.error(data.error);
      }
    } catch {
      message.error("更新失败");
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <div style={{ textAlign: "center", padding: 50 }}>
        <Spin size="large" />
      </div>
    );
  }

  return (
    <div>
      <Space style={{ marginBottom: 16 }}>
        <Link href="/admin/articles">
          <Button icon={<ArrowLeftOutlined />}>返回</Button>
        </Link>
        <Title level={4} style={{ margin: 0 }}>
          编辑文章
        </Title>
      </Space>

      <Card>
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Form.Item
            name="title"
            label="标题"
            rules={[{ required: true, message: "请输入标题" }]}
          >
            <Input placeholder="文章标题" />
          </Form.Item>

          <Form.Item
            name="slug"
            label="别名"
            rules={[
              { required: true, message: "请输入别名" },
              { pattern: /^[a-z0-9-]+$/, message: "只能包含小写字母、数字和连字符" },
            ]}
          >
            <Input placeholder="url-friendly-slug" />
          </Form.Item>

          <Form.Item name="categoryId" label="分类">
            <Select
              placeholder="选择分类"
              allowClear
              options={categories.map((c) => ({ value: c.id, label: c.name }))}
            />
          </Form.Item>

          <Form.Item name="excerpt" label="摘要">
            <TextArea rows={2} placeholder="文章摘要（可选）" />
          </Form.Item>

          <Form.Item
            name="content"
            label="内容"
            rules={[{ required: true, message: "请输入内容" }]}
          >
            <TextArea rows={12} placeholder="文章内容" />
          </Form.Item>

          <Form.Item name="status" label="状态">
            <Select
              options={[
                { value: "DRAFT", label: "草稿" },
                { value: "PUBLISHED", label: "发布" },
              ]}
            />
          </Form.Item>

          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit" loading={loading}>
                保存
              </Button>
              <Link href="/admin/articles">
                <Button>取消</Button>
              </Link>
            </Space>
          </Form.Item>
        </Form>
      </Card>
    </div>
  );
}
