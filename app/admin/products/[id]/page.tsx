"use client";

import { Suspense } from "react";
import { useParams } from "next/navigation";
import { ProductDetailView } from "@/components/modules/ProductDetailView";

function ProductDetailContent() {
  const params = useParams<{ id: string }>();
  return <ProductDetailView productId={params?.id ?? "p1"} />;
}

export default function ProductDetailPage() {
  return (
    <Suspense fallback={null}>
      <ProductDetailContent />
    </Suspense>
  );
}
