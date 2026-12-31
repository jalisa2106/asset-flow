"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { MoreHorizontal, Eye, History, ArrowRightLeft, Wrench } from "lucide-react";
import { AssetStatusBadge, BadgeStatus } from "@/components/assets/AssetStatusBadge";
import { useAuthStore } from "@/store/authStore";
import { can } from "@/lib/permissions";

export interface Asset {
  id: string;
  tag: string;
  name: string;
  category: string;
  status: BadgeStatus;
  location: string;
}

interface AssetTableProps {
  assets: Asset[];
}

export function AssetTable({ assets }: AssetTableProps) {
  const router = useRouter();
  const profile = useAuthStore((s) => s.profile);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const menuContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!openMenuId) return;

    function handleClickOutside(event: MouseEvent) {
      if (
        menuContainerRef.current &&
        !menuContainerRef.current.contains(event.target as Node)
      ) {
        setOpenMenuId(null);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpenMenuId(null);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [openMenuId]);

  const canAllocate = can.allocateAsset(profile);

  const renderMenu = (asset: Asset) => (
    <div
      className="absolute right-0 top-full z-50 mt-1 w-48 rounded-xl border border-border bg-card p-1.5 shadow-lg text-left"
      role="menu"
    >
      <button
        type="button"
        role="menuitem"
        onClick={() => {
          setOpenMenuId(null);
          router.push(`/assets/${asset.id}`);
        }}
        className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-foreground hover:bg-muted transition-colors"
      >
        <Eye className="h-3.5 w-3.5 text-muted-foreground" />
        View Details
      </button>
      <button
        type="button"
        role="menuitem"
        onClick={() => {
          setOpenMenuId(null);
          router.push(`/assets/${asset.id}/history`);
        }}
        className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-foreground hover:bg-muted transition-colors"
      >
        <History className="h-3.5 w-3.5 text-muted-foreground" />
        View History
      </button>
      {canAllocate && (
        <button
          type="button"
          role="menuitem"
          onClick={() => {
            setOpenMenuId(null);
            router.push("/allocations");
          }}
          className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-foreground hover:bg-muted transition-colors"
        >
          <ArrowRightLeft className="h-3.5 w-3.5 text-muted-foreground" />
          Allocate / Transfer
        </button>
      )}
      <button
        type="button"
        role="menuitem"
        onClick={() => {
          setOpenMenuId(null);
          router.push("/maintenance");
        }}
        className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-foreground hover:bg-muted transition-colors"
      >
        <Wrench className="h-3.5 w-3.5 text-muted-foreground" />
        Raise Maintenance
      </button>
    </div>
  );

  return (
    <div
      ref={menuContainerRef}
      className="rounded-xl border border-border bg-card shadow-sm overflow-visible"
    >
      {/* Desktop/Tablet Table View */}
      <div className="hidden md:block overflow-visible">
        <table className="w-full text-left text-sm">
          <thead className="bg-muted/50 text-muted-foreground">
            <tr>
              <th className="px-6 py-4 font-semibold uppercase tracking-wider text-xs">Tag</th>
              <th className="px-6 py-4 font-semibold uppercase tracking-wider text-xs">Name</th>
              <th className="px-6 py-4 font-semibold uppercase tracking-wider text-xs">Category</th>
              <th className="px-6 py-4 font-semibold uppercase tracking-wider text-xs">Status</th>
              <th className="px-6 py-4 font-semibold uppercase tracking-wider text-xs">Location</th>
              <th className="px-6 py-4 font-semibold uppercase tracking-wider text-xs text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {assets.map((asset) => {
              const isOpen = openMenuId === asset.id;
              return (
                <tr key={asset.id} className="hover:bg-muted/30 transition-colors group">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <Link href={`/assets/${asset.id}`} className="font-medium text-primary hover:underline">
                      {asset.tag}
                    </Link>
                  </td>
                  <td className="px-6 py-4 font-medium text-foreground">{asset.name}</td>
                  <td className="px-6 py-4 text-muted-foreground">{asset.category}</td>
                  <td className="px-6 py-4">
                    <AssetStatusBadge status={asset.status} />
                  </td>
                  <td className="px-6 py-4 text-muted-foreground">{asset.location}</td>
                  <td className="px-6 py-4 text-right">
                    <div className="relative inline-block">
                      <button
                        type="button"
                        aria-label={`Actions for ${asset.name}`}
                        aria-expanded={isOpen}
                        onClick={() => setOpenMenuId(isOpen ? null : asset.id)}
                        className={`p-1.5 text-muted-foreground hover:text-foreground rounded-md hover:bg-muted transition-colors ${
                          isOpen ? "opacity-100 bg-muted text-foreground" : "opacity-60 group-hover:opacity-100 focus:opacity-100"
                        }`}
                      >
                        <MoreHorizontal className="h-5 w-5" />
                      </button>
                      {isOpen && renderMenu(asset)}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile Flashcard View */}
      <div className="md:hidden flex flex-col divide-y divide-border">
        {assets.map((asset) => {
          const isOpen = openMenuId === `mobile-${asset.id}`;
          return (
            <div key={asset.id} className="p-4 space-y-3">
              <div className="flex items-start justify-between">
                <div>
                  <Link href={`/assets/${asset.id}`} className="font-medium text-primary hover:underline text-sm block">
                    {asset.tag}
                  </Link>
                  <span className="font-semibold text-foreground">{asset.name}</span>
                </div>
                <div className="relative">
                  <button
                    type="button"
                    aria-label={`Actions for ${asset.name}`}
                    aria-expanded={isOpen}
                    onClick={() => setOpenMenuId(isOpen ? null : `mobile-${asset.id}`)}
                    className="p-1 text-muted-foreground hover:text-foreground rounded-md hover:bg-muted"
                  >
                    <MoreHorizontal className="h-5 w-5" />
                  </button>
                  {isOpen && renderMenu(asset)}
                </div>
              </div>

              <div className="flex flex-wrap gap-2 text-sm text-muted-foreground">
                <div className="bg-muted/50 px-2 py-1 rounded-md">{asset.category}</div>
                <div className="bg-muted/50 px-2 py-1 rounded-md">{asset.location}</div>
              </div>

              <div>
                <AssetStatusBadge status={asset.status} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
