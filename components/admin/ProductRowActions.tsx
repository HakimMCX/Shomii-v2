"use client";

import Link from "next/link";
import { Copy, Eye, EyeOff, Pencil, Send, Trash2 } from "lucide-react";
import { ConfirmAction } from "@/components/admin/ConfirmAction";
import { deleteProduct, duplicateProduct, setProductStatus } from "@/lib/actions/products";

const iconBtn = "a-btn-ghost p-2";

export function ProductRowActions({ id, name, status }: { id: string; name: string; status: "draft" | "published" }) {
  return (
    <div className="flex items-center justify-end gap-0.5">
      <Link href={`/admin/products/${id}/edit`} className={iconBtn} aria-label={`Edit ${name}`} title="Edit">
        <Pencil className="h-4 w-4" aria-hidden />
      </Link>
      <Link href={`/admin/products/${id}/preview`} target="_blank" className={iconBtn} aria-label={`Preview ${name} (opens in a new tab)`} title="Preview">
        <Eye className="h-4 w-4" aria-hidden />
      </Link>
      <ConfirmAction
        action={setProductStatus}
        fields={{ id, status: status === "published" ? "draft" : "published" }}
        skipConfirm
        title=""
        triggerClassName={iconBtn}
        triggerLabel={status === "published" ? `Unpublish ${name}` : `Publish ${name}`}
        trigger={status === "published" ? <EyeOff className="h-4 w-4" aria-hidden /> : <Send className="h-4 w-4" aria-hidden />}
      />
      <ConfirmAction
        action={duplicateProduct}
        fields={{ id }}
        title={`Duplicate “${name}”?`}
        description="A draft copy will be created with the same details and images. It won't be featured and starts with zero clicks."
        confirmLabel="Duplicate"
        triggerClassName={iconBtn}
        triggerLabel={`Duplicate ${name}`}
        trigger={<Copy className="h-4 w-4" aria-hidden />}
      />
      <ConfirmAction
        action={deleteProduct}
        fields={{ id }}
        tone="danger"
        title={`Delete “${name}”?`}
        description="This permanently removes the product, its click history and its place in any collections. This can't be undone."
        confirmLabel="Delete product"
        triggerClassName={`${iconBtn} hover:text-red-300`}
        triggerLabel={`Delete ${name}`}
        trigger={<Trash2 className="h-4 w-4" aria-hidden />}
      />
    </div>
  );
}
