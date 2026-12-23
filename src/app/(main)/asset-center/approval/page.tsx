"use client";

import { useMemo, useState } from "react";
import {
  ClipboardCheck, CircleCheck, CircleX, Eye, Clock, Send, Layers, History,
} from "lucide-react";
import toast from "react-hot-toast";
import { C, Panel, Metric, Table, Tag, Btn, IconBtn, Segmented } from "@/components/production/ui";
import {
  PageHead, Sel, SearchBox, Drawer, Modal, Check, Field, Empty, InfoGrid, textareaStyle,
} from "@/components/asset-center/common";
import {
  APPROVALS, APPROVAL_TYPE_TONE, assetOf, type ApprovalItem, type ApprovalType,
} from "@/components/asset-center/assetData";

const TYPES: ApprovalType[] = ["资产发布", "资产更新", "资产下线", "资产挂接", "更新挂接", "取消挂接"];
const STATUS_TONE: Record<string, string> = { 待审批: "#d97706", 已通过: "#16a34a", 已驳回: "#dc2626" };
const nowText = () => new Date().toLocaleString("zh-CN", { hour12: false }).replace(/\//g, "-").slice(0, 16);

export default function ApprovalPage() {
  const [items, setItems] = useState<ApprovalItem[]>(APPROVALS);
  const [tab, setTab] = useState<"pending" | "done">("pending");
  const [typeFilter, setTypeFilter] = useState("");
  const [resultFilter, setResultFilter] = useState("");
  const [kw, setKw] = useState("");
  const [selected, setSelected] = useState<string[]>([]);
  const [viewing, setViewing] = useState<ApprovalItem | null>(null);
  const [rejectIds, setRejectIds] = useState<string[]>([]);
  const [rejectRemark, setRejectRemark] = useState("");

  const pendingAll = items.filter((x) => x.status === "待审批");
  const doneAll = items.filter((x) => x.status !== "待审批");

  const rows = useMemo(() => {
    const base = tab === "pending" ? pendingAll : doneAll;
    return base.filter((x) => {
      if (typeFilter && x.type !== typeFilter) return false;
      if (tab === "done" && resultFilter && x.status !== resultFilter) return false;
      const k = kw.trim();
      if (k && !x.assetName.includes(k) && !x.assetId.toLowerCase().includes(k.toLowerCase()) && !x.applicant.includes(k) && !x.dept.includes(k) && !x.catalogName.includes(k)) return false;
      return true;
    });
  }, [items, tab, typeFilter, resultFilter, kw]); // eslint-disable-line react-hooks/exhaustive-deps

  const pendingIdsInRows = rows.filter((r) => r.status === "待审批").map((r) => r.id);
  const allChecked = pendingIdsInRows.length > 0 && pendingIdsInRows.every((id) => selected.includes(id));

  const approve = (ids: string[]) => {
    if (!ids.length) return toast.error("请先选择待审批数据");
    const syncCount = items.filter((x) => ids.includes(x.id) && x.syncTag).length;
    setItems((prev) =>
      prev.map((x) => (ids.includes(x.id) && x.status === "待审批" ? { ...x, status: "已通过", approver: "平台管理员", approveTime: nowText(), remark: x.remark || "同意" } : x))
    );
    setSelected((p) => p.filter((id) => !ids.includes(id)));
    toast.success(`已通过 ${ids.length} 条审批${syncCount ? `（其中 ${syncCount} 条为发布/挂接同步审批）` : ""}`);
  };

  const openReject = (ids: string[]) => {
    const valid = ids.filter((id) => {
      const it = items.find((x) => x.id === id);
      return it && it.status === "待审批";
    });
    if (!valid.length) return toast.error("请先选择待审批数据");
    setRejectIds(valid);
    setRejectRemark("");
  };

  const submitReject = () => {
    if (!rejectRemark.trim()) return toast.error("请填写驳回意见");
    setItems((prev) =>
      prev.map((x) => (rejectIds.includes(x.id) && x.status === "待审批" ? { ...x, status: "已驳回", approver: "平台管理员", approveTime: nowText(), remark: rejectRemark.trim() } : x))
    );
    setSelected((p) => p.filter((id) => !rejectIds.includes(id)));
    toast.success(`已驳回 ${rejectIds.length} 条审批`);
    setRejectIds([]);
    setRejectRemark("");
  };

  const pendingCount = pendingAll.length;
  const syncCount = pendingAll.filter((x) => !!x.syncTag).length;

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100vh", background: C.bg }}>
      <PageHead
        icon={<ClipboardCheck size={17} />}
        title="数据资产审批"
        subtitle="数据资产中心 · 数据资源中心 ｜ 资产发布 / 更新 / 下线与挂接 / 更新挂接 / 取消挂接审批，支持批量审批与同步审批"
        right={<Tag tone={C.warn}>待审批 {pendingCount} 条</Tag>}
      />

      <div style={{ flex: 1, overflowY: "auto", padding: 16 }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12 }}>
          <Metric icon={<Clock size={15} />} label="待审批" value={pendingCount} unit="条" tone={C.warn} hint="资产发布 / 挂接等" />
          <Metric icon={<Layers size={15} />} label="同步审批" value={syncCount} unit="条" tone={C.purple} hint="资产发布与挂接同步审批" />
          <Metric icon={<CircleCheck size={15} />} label="已通过" value={doneAll.filter((x) => x.status === "已通过").length} unit="条" tone={C.success} hint="含历史审批" />
          <Metric icon={<CircleX size={15} />} label="已驳回" value={doneAll.filter((x) => x.status === "已驳回").length} unit="条" tone={C.danger} hint="可修改后重新提交" />
        </div>

        <div
          style={{
            display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap",
            padding: "10px 14px", background: "#fff", border: `1px solid ${C.border}`, borderRadius: 8, marginTop: 12,
          }}
        >
          <Segmented
            value={tab}
            onChange={(v) => { setTab(v); setSelected([]); }}
            items={[
              { key: "pending", label: `待审批 ${pendingCount}` },
              { key: "done", label: `已审批 ${doneAll.length}` },
            ]}
          />
          <Sel label="审批类型" value={typeFilter} onChange={setTypeFilter} options={TYPES} w={106} />
          {tab === "done" && <Sel label="审批结果" value={resultFilter} onChange={setResultFilter} options={["已通过", "已驳回"]} w={86} />}
          <SearchBox value={kw} onChange={setKw} placeholder="资产名称 / 编号 / 申请人 / 部门" w={200} />
          <div style={{ flex: 1 }} />
          {tab === "pending" && (
            <>
              <span style={{ fontSize: 11.5, color: C.faint }}>已选 {selected.length} 条</span>
              <Btn size="sm" tone="success" icon={<CircleCheck size={13} />} disabled={selected.length === 0} onClick={() => approve(selected)}>
                批量通过
              </Btn>
              <Btn size="sm" tone="danger" icon={<CircleX size={13} />} disabled={selected.length === 0} onClick={() => openReject(selected)}>
                批量驳回
              </Btn>
            </>
          )}
        </div>

        <Panel
          title={tab === "pending" ? "待审批数据" : "已审批信息"}
          desc={
            tab === "pending"
              ? "支持多条数据批量审批；标记「同步审批」的发布与挂接申请将一并审批通过"
              : "可按审批类型、审批结果与关键词查询历史审批记录"
          }
          style={{ marginTop: 12 }}
          bodyStyle={{ padding: 0 }}
        >
          {rows.length === 0 ? (
            <Empty text={tab === "pending" ? "暂无待审批数据" : "暂无匹配的已审批记录"} />
          ) : (
            <Table
              head={[
                tab === "pending" ? (
                  <Check
                    key="all"
                    checked={allChecked}
                    onChange={(v) =>
                      setSelected((prev) =>
                        v
                          ? Array.from(new Set([...prev, ...pendingIdsInRows]))
                          : prev.filter((id) => !pendingIdsInRows.includes(id))
                      )
                    }
                  />
                ) : (
                  "序号"
                ),
                "审批编号", "审批类型", "资产名称 / 编号", "资产目录", "申请人 / 部门", "申请时间", "审批方式", "状态",
                tab === "done" ? "审批人 / 时间" : "操作",
              ]}
              widths={["42px", "11%", "9%", "18%", "15%", "11%", "11%", "12%", "7%", tab === "done" ? "12%" : "10%"]}
              rowKey={(i) => rows[i].id}
              onRowClick={(i) => setViewing(rows[i])}
              rows={rows.map((x, idx) => [
                tab === "pending" ? (
                  <span key="c" onClick={(e) => e.stopPropagation()}>
                    <Check checked={selected.includes(x.id)} onChange={(v) => setSelected((p) => (v ? [...p, x.id] : p.filter((id) => id !== x.id)))} />
                  </span>
                ) : (
                  <span key="i" style={{ fontSize: 12, color: C.faint }}>{idx + 1}</span>
                ),
                <span key="id" style={{ fontSize: 12, color: C.sub }}>{x.id}</span>,
                <Tag key="t" tone={APPROVAL_TYPE_TONE[x.type]}>{x.type}</Tag>,
                <div key="a">
                  <div style={{ fontSize: 12.5, fontWeight: 500 }}>{x.assetName}</div>
                  <div style={{ fontSize: 11, color: C.faint, marginTop: 2 }}>{x.assetId}</div>
                </div>,
                <span key="c" style={{ fontSize: 12, color: C.sub }}>{x.catalogName}</span>,
                <div key="p">
                  <div style={{ fontSize: 12 }}>{x.applicant}</div>
                  <div style={{ fontSize: 11, color: C.faint }}>{x.dept}</div>
                </div>,
                <span key="tm" style={{ fontSize: 11.5, color: C.sub, whiteSpace: "nowrap" }}>{x.applyTime}</span>,
                x.syncTag ? <Tag key="s" tone={C.purple}>同步审批</Tag> : <span key="s" style={{ fontSize: 11.5, color: C.faint }}>普通审批</span>,
                <Tag key="st" tone={STATUS_TONE[x.status]}>{x.status}</Tag>,
                tab === "pending" ? (
                  <div key="op" style={{ display: "flex", gap: 4 }} onClick={(e) => e.stopPropagation()}>
                    <IconBtn size="sm" tone="success" icon={<CircleCheck size={13} />} label="通过" onClick={() => approve([x.id])} />
                    <IconBtn size="sm" tone="danger" icon={<CircleX size={13} />} label="驳回" onClick={() => openReject([x.id])} />
                    <IconBtn size="sm" tone="primary" icon={<Eye size={13} />} label="查看详情" onClick={() => setViewing(x)} />
                  </div>
                ) : (
                  <div key="op">
                    <div style={{ fontSize: 11.5, color: C.text }}>{x.approver}</div>
                    <div style={{ fontSize: 11, color: C.faint }}>{x.approveTime}</div>
                  </div>
                ),
              ])}
            />
          )}
        </Panel>
      </div>

      {/* 审批详情 */}
      <Drawer
        open={!!viewing}
        onClose={() => setViewing(null)}
        title={viewing ? `审批详情 · ${viewing.type}` : ""}
        desc={viewing ? `${viewing.id} · ${viewing.status}` : ""}
        width={560}
        footer={
          viewing && viewing.status === "待审批" ? (
            <>
              <Btn size="sm" tone="danger" icon={<CircleX size={13} />} onClick={() => { const id = viewing.id; setViewing(null); openReject([id]); }}>驳回</Btn>
              <div style={{ flex: 1 }} />
              <Btn size="sm" tone="success" icon={<CircleCheck size={13} />} onClick={() => { approve([viewing.id]); setViewing(null); }}>
                {viewing.syncTag ? "同步通过" : "通过"}
              </Btn>
            </>
          ) : null
        }
      >
        {viewing && (
          <>
            <InfoGrid
              items={[
                { label: "审批编号", value: viewing.id },
                { label: "审批类型", value: <Tag tone={APPROVAL_TYPE_TONE[viewing.type]}>{viewing.type}</Tag> },
                { label: "资产名称", value: viewing.assetName },
                { label: "资产编号", value: viewing.assetId },
                { label: "资产目录", value: viewing.catalogName },
                { label: "申请人 / 部门", value: `${viewing.applicant} · ${viewing.dept}` },
                { label: "申请时间", value: viewing.applyTime },
                { label: "当前状态", value: <Tag tone={STATUS_TONE[viewing.status]}>{viewing.status}</Tag> },
                { label: "审批方式", value: viewing.syncTag ? <Tag tone={C.purple}>{viewing.syncTag}</Tag> : "普通审批" },
                { label: "审批人 / 时间", value: viewing.approver ? `${viewing.approver} · ${viewing.approveTime}` : "—" },
                { label: "审批意见", value: viewing.remark || "—", span: 2 },
              ]}
            />
            {viewing.syncTag && (
              <div style={{ marginTop: 14, padding: "10px 12px", background: C.purpleSoft, borderRadius: 7, fontSize: 11.5, color: "#6d28d9", lineHeight: 1.8 }}>
                同步审批：本次「{viewing.type}」与关联的挂接 / 更新操作合并审批，通过后一并生效，无需重复提交。
              </div>
            )}
            {assetOf(viewing.assetId) && (
              <>
                <div style={{ marginTop: 16, fontSize: 12, fontWeight: 600, color: C.sub, marginBottom: 8 }}>关联资产摘要</div>
                <InfoGrid
                  items={[
                    { label: "资产类型", value: assetOf(viewing.assetId)!.type },
                    { label: "共享类型", value: assetOf(viewing.assetId)!.share },
                    { label: "数据供方", value: assetOf(viewing.assetId)!.owner },
                    { label: "数据规模", value: `${assetOf(viewing.assetId)!.records.toLocaleString()} 条 · ${assetOf(viewing.assetId)!.size}` },
                    { label: "当前挂接状态", value: assetOf(viewing.assetId)!.mount },
                    { label: "当前发布状态", value: assetOf(viewing.assetId)!.status },
                  ]}
                />
              </>
            )}
          </>
        )}
      </Drawer>

      {/* 驳回意见 */}
      <Modal
        open={rejectIds.length > 0}
        onClose={() => setRejectIds([])}
        title={`驳回审批（${rejectIds.length} 条）`}
        desc="驳回意见将同步给申请人，可在修改后重新提交"
        footer={
          <>
            <Btn size="sm" onClick={() => setRejectIds([])}>取消</Btn>
            <Btn size="sm" tone="danger" icon={<Send size={13} />} onClick={submitReject}>确认驳回</Btn>
          </>
        }
      >
        <Field label="驳回意见" required>
          <textarea style={textareaStyle} value={rejectRemark} onChange={(e) => setRejectRemark(e.target.value)} placeholder="请填写驳回原因与修改建议" />
        </Field>
        <div style={{ marginTop: 10, fontSize: 11.5, color: C.faint, lineHeight: 1.8 }}>
          涉及审批：{rejectIds.map((id) => items.find((x) => x.id === id)).filter(Boolean).map((x) => `${x!.id}（${x!.assetName}）`).join("、")}
        </div>
      </Modal>
    </div>
  );
}
