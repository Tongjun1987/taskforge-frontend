"use client";

import { useMemo, useState } from "react";
import { Eye, RotateCcw, Database, Layers, TrendingUp, BadgeDollarSign } from "lucide-react";
import { C, Panel, Metric, Table, Tag, Btn, IconBtn } from "@/components/production/ui";
import { PageHead, Sel, SearchBox, Empty } from "@/components/asset-center/common";
import AssetProfileDetail from "@/components/asset-center/AssetProfileDetail";
import {
  MY_ASSETS, ASSET_TYPES, SHARE_TYPES, TYPE_TONE, SHARE_TONE, STATUS_TONE,
  MOUNT_TONE, money, type AssetItem,
} from "@/components/asset-center/assetData";

const DOMAINS = Array.from(new Set(MY_ASSETS.map((a) => a.domain)));

export default function MyAssetsPage() {
  const [detail, setDetail] = useState<AssetItem | null>(null);
  const [domain, setDomain] = useState("");
  const [type, setType] = useState("");
  const [share, setShare] = useState("");
  const [status, setStatus] = useState("");
  const [kw, setKw] = useState("");

  const rows = useMemo(
    () =>
      MY_ASSETS.filter(
        (a) =>
          (!domain || a.domain === domain) &&
          (!type || a.type === type) &&
          (!share || a.share === share) &&
          (!status || a.status === status) &&
          (!kw.trim() || a.name.includes(kw.trim()) || a.id.toLowerCase().includes(kw.trim().toLowerCase()) || a.tags.some((t) => t.includes(kw.trim())))
      ),
    [domain, type, share, status, kw]
  );

  const reset = () => { setDomain(""); setType(""); setShare(""); setStatus(""); setKw(""); };

  if (detail) return <AssetProfileDetail asset={detail} onBack={() => setDetail(null)} />;

  const calls = MY_ASSETS.reduce((s, a) => s + a.calls, 0);
  const revenue = MY_ASSETS.reduce((s, a) => s + a.revenue, 0);

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100vh", background: C.bg }}>
      <PageHead
        icon={<Layers size={17} />}
        title="我的数据资产"
        subtitle="数据资产中心 · 数据资源中心 ｜ 展示本账号已登记的数据资源，可查看基本信息、三权信息、审核信息、血缘图谱、生命周期、安全图谱"
      />

      <div style={{ flex: 1, overflowY: "auto", padding: 16 }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12 }}>
          <Metric icon={<Database size={15} />} label="我的数据资产" value={MY_ASSETS.length} unit="项" hint={`已发布 ${MY_ASSETS.filter((a) => a.status === "已发布").length} · 审核中 ${MY_ASSETS.filter((a) => a.status === "审核中").length} · 已下线 ${MY_ASSETS.filter((a) => a.status === "已下线").length}`} tone="#0d9488" />
          <Metric icon={<Layers size={15} />} label="已挂接资产" value={MY_ASSETS.filter((a) => a.mount === "已挂接").length} unit="项" tone={C.primary} hint="资源挂接完成方可开放" />
          <Metric icon={<TrendingUp size={15} />} label="累计调用量" value={calls.toLocaleString()} unit="次" tone={C.purple} hint="近 12 个月" />
          <Metric icon={<BadgeDollarSign size={15} />} label="累计资产收益" value={`¥${money(revenue)}`} unit="万" tone={C.success} hint="按分配规则结算" />
        </div>

        <div
          style={{
            display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap",
            padding: "10px 14px", background: "#fff", border: `1px solid ${C.border}`, borderRadius: 8, marginTop: 12,
          }}
        >
          <Sel label="主题领域" value={domain} onChange={setDomain} options={DOMAINS} w={108} />
          <Sel label="资产类型" value={type} onChange={setType} options={ASSET_TYPES} w={84} />
          <Sel label="共享类型" value={share} onChange={setShare} options={SHARE_TYPES} w={104} />
          <Sel label="状态" value={status} onChange={setStatus} options={["已发布", "审核中", "已下线"]} w={84} />
          <SearchBox value={kw} onChange={setKw} placeholder="资产名称 / 编号 / 标签" w={180} />
          <div style={{ flex: 1 }} />
          <span style={{ fontSize: 11.5, color: C.faint }}>已筛出 {rows.length} / {MY_ASSETS.length}</span>
          <Btn size="sm" icon={<RotateCcw size={13} />} onClick={reset}>重置</Btn>
        </div>

        <Panel title="我的数据资产清单" desc="由零数科技登记的数据资源，点击行查看资产画像六类信息" style={{ marginTop: 12 }} bodyStyle={{ padding: 0 }}>
          {rows.length === 0 ? (
            <Empty action={<Btn size="sm" onClick={reset}>清空筛选</Btn>} />
          ) : (
            <Table
              head={["资产名称 / 编号", "类型", "分类 · 领域", "共享类型", "是否挂接", "状态", "数据规模", "调用量", "资产收益", "操作"]}
              widths={["24%", "6%", "12%", "9%", "7%", "7%", "11%", "8%", "9%", "5%"]}
              rowKey={(i) => rows[i].id}
              onRowClick={(i) => setDetail(rows[i])}
              rows={rows.map((a) => [
                <div key="n">
                  <div style={{ fontWeight: 500, fontSize: 13 }}>{a.name}</div>
                  <div style={{ fontSize: 11, color: C.faint, marginTop: 2 }}>{a.id} · {a.catalogName}</div>
                </div>,
                <Tag key="t" tone={TYPE_TONE[a.type]}>{a.type}</Tag>,
                <div key="d">
                  <div style={{ fontSize: 12 }}>{a.category}</div>
                  <div style={{ fontSize: 11, color: C.faint }}>{a.domain}</div>
                </div>,
                <Tag key="s" tone={SHARE_TONE[a.share]}>{a.share}</Tag>,
                <Tag key="m" tone={MOUNT_TONE[a.mount]}>{a.mount}</Tag>,
                <Tag key="st" tone={STATUS_TONE[a.status]}>{a.status}</Tag>,
                <span key="sc" style={{ fontSize: 12, color: C.sub }}>{a.records.toLocaleString()} 条<br />{a.size}</span>,
                <span key="c" style={{ fontSize: 12, color: C.sub }}>{a.calls.toLocaleString()}</span>,
                <span key="r" style={{ fontSize: 12.5, fontWeight: 600, color: a.revenue > 0 ? C.text : C.faint }}>
                  {a.revenue > 0 ? `¥${money(a.revenue)}万` : "—"}
                </span>,
                <span key="a" onClick={(e) => e.stopPropagation()}>
                  <IconBtn size="sm" tone="primary" icon={<Eye size={13} />} label="查看详情" onClick={() => setDetail(a)} />
                </span>,
              ])}
            />
          )}
        </Panel>
      </div>
    </div>
  );
}
