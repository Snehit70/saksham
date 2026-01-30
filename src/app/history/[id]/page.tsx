"use client";

import { useRouter } from "next/navigation";

export default function HistoryDetailPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  router.push(`/interview/${params.id}/results`);
  return null; 
}
