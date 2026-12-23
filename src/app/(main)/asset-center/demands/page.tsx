"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Send, Eye, RotateCcw, Clock, CircleCheck, CircleX, ShoppingCart, Layers, FileText,
} from "lucide-react";
import toast from "react-hot-toast";
import { C, Panel, Metric, Table, Tag, Btn, IconBtn, Segmented } from "@/components/production/ui";
import {
  PageHead, Sel, SearchBox, Drawer, Empty, InfoGrid,
} from "@/components/asset-center/common";
import {
  SEED_DEMANDS, loadDemands, saveDemands, assetOf, TYPE_TONE, QUALITY_NOTE,
  type DemandItem, type DemandStatus,
} from "@/components/asset-center/assetData";

const STATUS_TONE: Record<string, string> = { 待审批: "#d97706", 已通过: "#16a34a", 已驳回: "#dc2626", 已撤回: "#94a3b8" };
const SOURCE_TONE: Record<string, string> = { 需求提交: "#2563eb", 购物车申请: "#7c3aed" };

export default function DemandsPage() {
  const router = useRouter();
  const [demands, setDemands] = useState<DemandItem[]>(SEED_DEMANDS);
  const [tab, setTab] = useState<"all" | DemandStatus>("all");
  const [kw, setKw] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [viewing, setViewing] = useState<DemandItem | null>(null);

  useEffect(() => {
    setDemands(loadDemands());
  }, []);

  const rows = useMemo(() => {
    return demands.filter((d) => {
      if (tab !== "all" && d.status !== tab) return false;
      const k = kw.trim();
      if (k && !d.name.includes(k) && !d.catalogName.includes(k) && !d.assetNames.some((n) => n.includes(k)) && !d.id.includes(k)) return false;
      const dt = d.applyTime.slice(0, 10);
      if (fromDate && dt < fromDate) return false;
      if (toDate && dt > toDate) return false;
      return true;
    });
  }, [demands, tab, kw, fromDate, toDate]);

  const withdraw = (d: DemandItem) => {
    const next = demands.map((x) => (x.id === d.id ? { ...x, status: "已撤回" as const, remark: "申请人主动撤回" } : x));
    setDemands(next);
    saveDemands(next);
    setViewing(null);
    toast.success(`需求「${d.name}」已撤回`);
  };

  const count = (s: DemandStatus | "all") => (s === "all" ? demands.length : demands.filter((d) => d.status === s).length);
  const reset = () => { setKw(""); setFromDate(""); setToDate(""); setTab("all"); };

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100vh", background: C.bg }}>
      <PageHead
        icon={<Send size={17} />}
        title="我的需求"
        subtitle="数据资产中心 · 数据资产运营分析 ｜ 数据需方查询已提交的需求列表，并按条件查询与筛选审批进度"
        right={
          <Btn size="sm" tone="primary" icon={<ShoppingCart size={13} />} onClick={() => router.push("/asset-center/public-assets")}>
            去公共数据资产申请
          </Btn>
        }
      />

      <div style={{ flex: 1, overflowY: "auto", padding: 16 }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12 }}>
          <Metric icon={<Layers size={15} />} label="我的需求" value={count("all")} unit="条" hint="含购物车申请与需求提交" tone="#0d9488" />
          <Metric icon={<Clock size={15} />} label="待审批" value={count("待审批")} unit="条" tone={C.warn} hint="等待数据供方审批" />
          <Metric icon={<CircleCheck size={15} />} label="已通过" value={count("已通过")} unit="条" tone={C.success} hint="权限已开通" />
          <Metric icon={<CircleX size={15} />} label="已驳回 / 已撤回" value={count("已驳回") + count("已撤回")} unit="条" tone={C.danger} hint="可修改后重新申请" />
        </div>

        <div
          style={{
            display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap",
            padding: "10px 14px", background: "#fff", border: `1px solid ${C.border}`, borderRadius: 8, marginTop: 12,
          }}
        >
          <Segmented
            value={tab}
            onChange={(v) => setTab(v)}
            items={[
              { key: "all", label: `全部 ${count("all")}` },
              { key: "待审批", label: `待审批 ${count("待审批")}` },
              { key: "已通过", label: `已通过 ${count("已通过")}` },
              { key: "已驳回", label: `已驳回 ${count("已驳回")}` },
              { key: "已撤回", label: `已撤回 ${count("已撤回")}` },
            ]}
          />
          <SearchBox value={kw} onChange={setKw} placeholder="需求名称 / 资产目录 / 资产名" w={190} />
          <label style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: C.sub }}>
            申请时间
            <input type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)}
              style={{ padding: "5px 8px", fontSize: 12, border: `1px solid ${C.border}`, borderRadius: 6, outline: "none", color: C.text }} />
            至
            <input type="date" value={toDate} onChange={(e) => setToDate(e.target.value)}
              style={{ padding: "5px 8px", fontSize: 12, border: `1px solid ${C.border}`, borderRadius: 6, outline: "none", color: C.text }} />
          </label>
          <div style={{ flex: 1 }} />
          <span style={{ fontSize: 11.5, color: C.faint }}>已筛出 {rows.length} / {demands.length}</span>
          <Btn size="sm" icon={<RotateCcw size={13} />} onClick={reset}>重置</Btn>
        </div>

        <Panel title="需求申请列表" desc="点击行查看需求详情、申请资产与审批进度；待审批需求可撤回" style={{ marginTop: 12 }} bodyStyle={{ padding: 0 }}>
          {rows.length === 0 ? (
            <Empty text="暂无匹配的需求" action={<Btn size="sm" onClick={reset}>清空筛选</Btn>} />
          ) : (
            <Table
              head={["需求编号", "需求名称", "申请资产", "资产目录", "申请部门", "申请时间", "使用期限", "来源", "状态", "操作"]}
              widths={["10%", "18%", "15%", "14%", "10%", "10%", "7%", "7%", "6%", "5%"]}
              rowKey={(i) => rows[i].id}
              onRowClick={(i) => setViewing(rows[i])}
              rows={rows.map((d) => [
                <span key="id" style={{ fontSize: 12, color: C.sub }}>{d.id}</span>,
                <div key="n">
                  <div style={{ fontSize: 12.5, fontWeight: 500 }}>{d.name}</div>
                  <div style={{ fontSize: 11, color: C.faint, marginTop: 2 }}>申请人：{d.applicant}</div>
                </div>,
                <div key="a" style={{ display: "flex", flexDirection: "column", gap: 3 }}>
                  {d.assetNames.slice(0, 2).map((n) => (
                    <span key={n} style={{ fontSize: 11.5, color: C.text, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: 170 }}>· {n}</span>
                  ))}
                  {d.assetNames.length > 2 && <span style={{ fontSize: 11, color: C.faint }}>等 {d.assetNames.length} 项</span>}
                </div>,
                <span key="c" style={{ fontSize: 12, color: C.sub }}>{d.catalogName}</span>,
                <span key="de" style={{ fontSize: 12 }}>{d.dept}</span>,
                <span key="t" style={{ fontSize: 11.5, color: C.sub, whiteSpace: "nowrap" }}>{d.applyTime}</span>,
                <span key="u" style={{ fontSize: 12, color: C.sub }}>{d.useTerm}</span>,
                <Tag key="s" tone={SOURCE_TONE[d.source]}>{d.source}</Tag>,
                <Tag key="st" tone={STATUS_TONE[d.status]}>{d.status}</Tag>,
                <div key="a2" style={{ display: "flex", gap: 4 }} onClick={(e) => e.stopPropagation()}>
                  <IconBtn size="sm" tone="primary" icon={<Eye size={13} />} label="查看详情" onClick={() => setViewing(d)} />
                  {d.status === "待审批" && (
                    <IconBtn size="sm" tone="danger" icon={<CircleX size={13} />} label="撤回申请" onClick={() => withdraw(d)} />
                  )}
                </div>,
              ])}
            />
          )}
        </Panel>
      </div>

      <Drawer
        open={!!viewing}
        onClose={() => setViewing(null)}
        title={viewing ? `需求详情 · ${viewing.name}` : ""}
        desc={viewing ? `${viewing.id} · ${viewing.status}` : ""}
        width={600}
        footer={
          viewing ? (
            <>
              {viewing.status === "待审批" && (
                <Btn size="sm" tone="danger" icon={<CircleX size={13} />} onClick={() => withdraw(viewing)}>撤回申请</Btn>
              )}
              <div style={{ flex: 1 }} />
              <Btn size="sm" onClick={() => setViewing(null)}>关闭</Btn>
            </>
          ) : null
        }
      >
        {viewing && (
          <>
            <InfoGrid
              items={[
                { label: "需求编号", value: viewing.id },
                { label: "需求名称", value: viewing.name },
                { label: "申请人 / 部门", value: `${viewing.applicant} · ${viewing.dept}` },
                { label: "申请时间", value: viewing.applyTime },
                { label: "使用期限", value: viewing.useTerm },
                { label: "申请来源", value: <Tag tone={SOURCE_TONE[viewing.source]}>{viewing.source}</Tag> },
                { label: "当前状态", value: <Tag tone={STATUS_TONE[viewing.status]}>{viewing.status}</Tag> },
                { label: "资产目录", value: viewing.catalogName },
                { label: "用途说明", value: viewing.purpose, span: 2 },
                { label: "审批意见", value: viewing.remark || "—", span: 2 },
              ]}
            />

            <div style={{ marginTop: 16, fontSize: 12, fontWeight: 600, color: C.sub, marginBottom: 8 }}>
              申请资产清单（{viewing.assetIds.length} 项）
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
              {viewing.assetIds.map((id, i) => {
                const a = assetOf(id);
                return (
                  <div key={id} style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 10px", border: `1px solid ${C.border}`, borderRadius: 7 }}>
                    {a ? <Tag tone={TYPE_TONE[a.type]}>{a.type}</Tag> : null}
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 12.5, color: C.text, fontWeight: 500 }}>{viewing.assetNames[i] || a?.name || id}</div>
                      <div style={{ fontSize: 11, color: C.faint, marginTop: 2 }}>{id}{a ? ` · ${a.owner} · ${a.share}` : ""}</div>
                    </div>
                    {a && <span style={{ fontSize: 11, color: STATUS_TONE[a.status] }}>{a.status}</span>}
                  </div>
                );
              })}
            </div>

            <div style={{ marginTop: 16, fontSize: 12, fontWeight: 600, color: C.sub, marginBottom: 8 }}>审批进度</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {[
                { name: "提交需求申请", time: viewing.applyTime, state: "完成", desc: `${viewing.applicant}（${viewing.dept}）提交需求` },
                {
                  name: "数据供方审批",
                  time: viewing.approveTime || "—",
                  state: viewing.status === "待审批" ? "进行中" : viewing.status === "已通过" ? "通过" : viewing.status === "已驳回" ? "驳回" : "已撤回",
                  desc: viewing.approver ? `${viewing.approver}：${viewing.remark || "—"}` : viewing.status === "已撤回" ? "申请人主动撤回" : "等待数据供方审批",
                },
                {
                  name: "开通使用权限",
                  time: viewing.status === "已通过" ? viewing.approveTime || "—" : "—",
                  state: viewing.status === "已通过" ? "已开通" : "未开通",
                  desc: viewing.status === "已通过" ? "按资产类型开通库表 / API / 文件访问权限" : "审批通过后自动开通",
                },
              ].map((s) => (
                <div key={s.name} style={{ display: "flex", gap: 9, alignItems: "flex-start" }}>
                  {s.state === "完成" || s.state === "通过" || s.state === "已开通" ? (
                    <CircleCheck size={15} style={{ color: C.success, flexShrink: 0, marginTop: 2 }} />
                  ) : (
                    <Clock size={14} style={{ color: s.state === "进行中" ? C.warn : s.state === "驳回" ? C.danger : C.faint, flexShrink: 0, marginTop: 2 }} />
                  )}
                  <div style={{ flex: 1 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <span style={{ fontSize: 12.5, color: C.text, fontWeight: 500 }}>{s.name}</span>
                      <Tag tone={s.state === "进行中" ? C.warn : s.state === "驳回" ? C.danger : s.state === "完成" || s.state === "通过" || s.state === "已开通" ? C.success : C.faint}>{s.state}</Tag>
                      <span style={{ fontSize: 11, color: C.faint }}>{s.time}</span>
                    </div>
                    <div style={{ fontSize: 11.5, color: C.sub, marginTop: 3, lineHeight: 1.6 }}>{s.desc}</div>
                  </div>
                </div>
              ))}
            </div>

            <div style={{ marginTop: 16, padding: "9px 12px", background: C.bg, borderRadius: 7, fontSize: 11.5, color: C.faint, lineHeight: 1.7, display: "flex", gap: 6 }}>
              <FileText size={13} style={{ flexShrink: 0, marginTop: 2 }} />
              需求审批通过后，系统按资产类型自动生成访问凭证并通知申请人；使用过程需遵守资产共享类型与使用限制。
            </div>
          </>
        )}
      </Drawer>
    </div>
  );
}
