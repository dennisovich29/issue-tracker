"use server";

import { redirect } from "next/navigation";
import { apiFetch } from "@/lib/api";

export async function createIssueAction(_prevState, formData) {
  const title = formData.get("title")?.trim();
  const description = formData.get("description")?.trim() || null;
  const priority = formData.get("priority") || "medium";
  const assigneeRaw = formData.get("assignee_id")?.trim();
  const reviewerRaw = formData.get("reviewer_id")?.trim();

  if (!title) {
    return { errors: { title: ["Title is required."] } };
  }

  const body = {
    title,
    ...(description ? { description } : {}),
    priority,
    ...(assigneeRaw ? { assignee_id: Number(assigneeRaw) } : {}),
    ...(reviewerRaw ? { reviewer_id: Number(reviewerRaw) } : {}),
  };

  let res;
  try {
    res = await apiFetch("/api/v1/issues", {
      method: "POST",
      body: JSON.stringify(body),
    });
  } catch {
    return { message: "Network error. Please try again." };
  }

  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    const message =
      data?.error?.message ||
      (Array.isArray(data?.detail) ? data.detail[0]?.msg : data?.detail) ||
      "Failed to create issue. Please try again.";
    return { message };
  }

  const issue = await res.json();
  redirect(`/issues/${issue.id}`);
}
