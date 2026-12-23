"use client";

import React, { useEffect } from "react";
import { createPortal } from "react-dom";
import { X, Search, Download } from "lucide-react";
import { C } from "@/components/production/ui";

// ---------------------------------------------------------------- 页头
export function PageHead({
  icon,
  title,
  subtitle,
  color = "#0d9488",
  color2 = "#0f766e",
  right,
}: {
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  color?: string;
  color2?: string;
  right?: React.ReactNode;
}) {
  return (
    <header
      style={{
        height: 56,
        background: "#fff",
        borderBottom: `1px solid ${C.border}`,
        display: "flex",
        alignItems: "center",
        padding: "0 20px",
        gap: 16,
        flexShrink: 0,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 10, flexShrink: 0 }}>
        <span
          style={{
            width: 32,
            height: 32,
            borderRadius: 8,
            background: `linear-gradient(135deg, ${color}, ${color2})`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "#fff",
          }}
        >
          {icon}
        </span>
        <div>
          <h1 style={{ fontSize: 16, fontWeight: 600, color: "#1e293b", margin: 0, lineHeight: 1.25 }}>{title}</h1>
          <p style={{ fontSize: 11, color: "#64748b", margin: 0 }}>{subtitle}</p>
        </div>
      </div>
      <div style={{ flex: 1 }} />
      {right && <div style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}>{right}</div>}
    </header>
  );
}

// ---------------------------------------------------------------- 下拉筛选
export function Sel({
  label,
  value,
  onChange,
  options,
  w = 128,
  allLabel = "全部",
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: string[];
  w?: number;
  allLabel?: string;
}) {
  return (
    <label style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: C.sub }}>
      {label}
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        style={{
          width: w,
          padding: "6px 8px",
          fontSize: 12,
          color: C.text,
          background: "#fff",
          border: `1px solid ${C.border}`,
          borderRadius: 6,
          outline: "none",
        }}
      >
        <option value="">{allLabel}</option>
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
    </label>
  );
}

// ---------------------------------------------------------------- 搜索框
export function SearchBox({
  value,
  onChange,
  placeholder,
  w = 190,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
  w?: number;
}) {
  return (
    <label
      style={{
        display: "flex",
        alignItems: "center",
        gap: 6,
        padding: "5px 10px",
        border: `1px solid ${C.border}`,
        borderRadius: 6,
        background: "#fff",
      }}
    >
      <Search size={13} style={{ color: C.faint }} />
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        style={{ border: "none", outline: "none", fontSize: 12, width: w, color: C.text, background: "transparent" }}
      />
    </label>
  );
}

// ---------------------------------------------------------------- 弹窗
export function Modal({
  open,
  title,
  desc,
  onClose,
  children,
  footer,
  width = 560,
}: {
  open: boolean;
  title: React.ReactNode;
  desc?: React.ReactNode;
  onClose: () => void;
  children: React.ReactNode;
  footer?: React.ReactNode;
  width?: number;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;
  return createPortal(
    <div
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(15,23,42,.42)",
        zIndex: 1000,
        display: "flex",
        alignItems: "flex-start",
        justifyContent: "center",
        padding: "8vh 16px 24px",
        overflowY: "auto",
      }}
    >
      <div
        style={{
          width,
          maxWidth: "100%",
          background: "#fff",
          borderRadius: 10,
          boxShadow: "0 24px 64px rgba(15,23,42,.24)",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "flex-start",
            gap: 12,
            padding: "14px 18px",
            borderBottom: `1px solid ${C.border}`,
          }}
        >
          <div style={{ flex: 1, minWidth: 0 }}>
            <h3 style={{ margin: 0, fontSize: 15, fontWeight: 600, color: C.text }}>{title}</h3>
            {desc && <p style={{ margin: "4px 0 0", fontSize: 12, color: C.sub, lineHeight: 1.6 }}>{desc}</p>}
          </div>
          <button
            onClick={onClose}
            aria-label="关闭"
            style={{
              width: 26,
              height: 26,
              borderRadius: 6,
              border: "none",
              background: C.bg,
              color: C.sub,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}
          >
            <X size={14} />
          </button>
        </div>
        <div style={{ padding: "16px 18px", maxHeight: "64vh", overflowY: "auto" }}>{children}</div>
        {footer && (
          <div
            style={{
              display: "flex",
              justifyContent: "flex-end",
              gap: 8,
              padding: "12px 18px",
              borderTop: `1px solid ${C.border}`,
              background: C.bg,
            }}
          >
            {footer}
          </div>
        )}
      </div>
    </div>,
    document.body
  );
}

// ---------------------------------------------------------------- 右侧抽屉
export function Drawer({
  open,
  title,
  desc,
  onClose,
  children,
  footer,
  width = 560,
}: {
  open: boolean;
  title: React.ReactNode;
  desc?: React.ReactNode;
  onClose: () => void;
  children: React.ReactNode;
  footer?: React.ReactNode;
  width?: number;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;
  return createPortal(
    <div
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      style={{ position: "fixed", inset: 0, background: "rgba(15,23,42,.42)", zIndex: 1000, display: "flex", justifyContent: "flex-end" }}
    >
      <div
        style={{
          width,
          maxWidth: "94vw",
          height: "100%",
          background: "#fff",
          display: "flex",
          flexDirection: "column",
          boxShadow: "-16px 0 48px rgba(15,23,42,.18)",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "flex-start",
            gap: 12,
            padding: "15px 18px",
            borderBottom: `1px solid ${C.border}`,
            flexShrink: 0,
          }}
        >
          <div style={{ flex: 1, minWidth: 0 }}>
            <h3 style={{ margin: 0, fontSize: 15, fontWeight: 600, color: C.text }}>{title}</h3>
            {desc && <p style={{ margin: "4px 0 0", fontSize: 12, color: C.sub, lineHeight: 1.6 }}>{desc}</p>}
          </div>
          <button
            onClick={onClose}
            aria-label="关闭"
            style={{
              width: 26,
              height: 26,
              borderRadius: 6,
              border: "none",
              background: C.bg,
              color: C.sub,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}
          >
            <X size={14} />
          </button>
        </div>
        <div style={{ flex: 1, overflowY: "auto", padding: "16px 18px" }}>{children}</div>
        {footer && (
          <div
            style={{
              display: "flex",
              justifyContent: "flex-end",
              gap: 8,
              padding: "12px 18px",
              borderTop: `1px solid ${C.border}`,
              background: C.bg,
              flexShrink: 0,
            }}
          >
            {footer}
          </div>
        )}
      </div>
    </div>,
    document.body
  );
}

// ---------------------------------------------------------------- 表单字段
export function Field({
  label,
  required,
  children,
  hint,
  span,
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
  hint?: string;
  span?: number;
}) {
  return (
    <label style={{ display: "block", gridColumn: span ? `span ${span}` : undefined }}>
      <span style={{ display: "block", fontSize: 12, color: C.sub, marginBottom: 5 }}>
        {label}
        {required && <span style={{ color: C.danger, marginLeft: 3 }}>*</span>}
      </span>
      {children}
      {hint && <span style={{ display: "block", fontSize: 11, color: C.faint, marginTop: 4, lineHeight: 1.5 }}>{hint}</span>}
    </label>
  );
}

export const inputStyle: React.CSSProperties = {
  width: "100%",
  boxSizing: "border-box",
  padding: "7px 10px",
  fontSize: 12.5,
  color: C.text,
  background: "#fff",
  border: `1px solid ${C.border}`,
  borderRadius: 6,
  outline: "none",
  fontFamily: "inherit",
};

export const textareaStyle: React.CSSProperties = {
  ...inputStyle,
  minHeight: 70,
  resize: "vertical",
  lineHeight: 1.6,
};

// ---------------------------------------------------------------- 复选框
export function Check({
  checked,
  onChange,
  label,
  disabled,
}: {
  checked: boolean;
  onChange?: (v: boolean) => void;
  label?: React.ReactNode;
  disabled?: boolean;
}) {
  return (
    <label
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 6,
        fontSize: 12,
        color: disabled ? C.faint : C.text,
        cursor: disabled ? "not-allowed" : "pointer",
        userSelect: "none",
      }}
    >
      <input
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange && onChange(e.target.checked)}
        style={{ width: 13, height: 13, accentColor: C.primary, cursor: disabled ? "not-allowed" : "pointer", margin: 0 }}
      />
      {label}
    </label>
  );
}

// ---------------------------------------------------------------- 下载 CSV（带 BOM，Excel 直接打开）
export function downloadCsv(filename: string, head: string[], rows: (string | number)[][]) {
  if (typeof window === "undefined") return;
  const esc = (v: string | number) => {
    const s = String(v ?? "");
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const csv = [head, ...rows].map((r) => r.map(esc).join(",")).join("\r\n");
  const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// ---------------------------------------------------------------- 空状态
export function Empty({ text = "暂无匹配数据", action }: { text?: string; action?: React.ReactNode }) {
  return (
    <div style={{ padding: "42px 16px", textAlign: "center", color: C.faint, fontSize: 12.5 }}>
      <div style={{ marginBottom: action ? 10 : 0 }}>{text}</div>
      {action}
    </div>
  );
}

// ---------------------------------------------------------------- 信息栅格（详情只读字段）
export function InfoGrid({
  items,
  cols = 2,
}: {
  items: { label: string; value: React.ReactNode; span?: number }[];
  cols?: number;
}) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`, gap: "12px 24px" }}>
      {items.map((it) => (
        <div key={it.label} style={{ gridColumn: it.span ? `span ${it.span}` : undefined, minWidth: 0 }}>
          <div style={{ fontSize: 11, color: C.faint, marginBottom: 3 }}>{it.label}</div>
          <div style={{ fontSize: 12.5, color: C.text, lineHeight: 1.6, wordBreak: "break-all" }}>{it.value || "—"}</div>
        </div>
      ))}
    </div>
  );
}

// ---------------------------------------------------------------- 小统计块
export function MiniStat({ label, value, tone = C.text, sub }: { label: string; value: React.ReactNode; tone?: string; sub?: React.ReactNode }) {
  return (
    <div style={{ background: C.bg, borderRadius: 7, padding: "10px 12px", minWidth: 0 }}>
      <div style={{ fontSize: 11, color: C.faint, marginBottom: 4 }}>{label}</div>
      <div style={{ fontSize: 17, fontWeight: 700, color: tone, lineHeight: 1.2 }}>{value}</div>
      {sub && <div style={{ fontSize: 11, color: C.faint, marginTop: 3 }}>{sub}</div>}
    </div>
  );
}

export { Download };
