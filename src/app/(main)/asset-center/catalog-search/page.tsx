"use client";

import { useMemo, useState } from "react";
import { Search, RotateCcw, Eye, FolderTree, Layers, Link2, Database } from "lucide-react";
import { C, Panel, Metric, Table, Tag, Btn, IconBtn } from "@/components/production/ui";
import { PageHead, Sel, SearchBox, Empty } from "@/components/asset-center/common";
import AssetProfileDetail from "@/components/asset-center/AssetProfileDetail";
import {
  ASSETS, CATEGORIES, ASSET_TYPES, SHARE_TYPES, TYPE_TONE, SHARE_TONE,
  MOUNT_TONE, STATUS_TONE, type AssetItem,
} from "@/components/asset-center/assetData";

export default function CatalogSearchPage() {
  const [kw, setKw] = useState("");
  const [category, setCategory] = useState("");
  const [type, setType] = useState("");
  const [share, setShare] = useState("");
  const [mount, setMount] = useState("");
  const [detail, setDetail] = useState<AssetItem | null>(null);

  const rows = useMemo(() => {
    const k = kw.trim().toLowerCase();
    return ASSETS.filter((a) => {
      if (category && a.category !== category) return false;
      if (type && a.type !== type) return false;
      if (share && a.share !== share) return false;
      if (mount && a.mount !== mount) return false;
      if (k && !a.catalogName.toLowerCase().includes(k) && !a.bizItem.toLowerCase().includes(k) && !a.name.toLowerCase().includes(k) && !a.id.toLowerCase().includes(k)) return false;
      return true;
    });
  }, [kw, category, type, share, mount]);

  const reset = () => { setKw(""); setCategory(""); setType(""); setShare(""); setMount(""); };

  if (detail) return <AssetProfileDetail asset={detail} onBack={() => setDetail(null)} />;

  const catalogCount = new Set(rows.map((a) => a.catalogName)).size;
  const mounted = rows.filter((a) => a.mount === "已挂接").length;

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100vh", background: C.bg }}>
      <PageHead
        icon={<FolderTree size={17} />}
        title="资产目录查询"
        subtitle="数据资产中心 · 数据资产账户 ｜ 通过目录名称、业务项名称模糊匹配查询资产目录，支持按数据分类、目录类型、共享类型、是否挂接筛选"
      />

      <div style={{ flex: 1, overflowY: "auto", padding: 16 }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12 }}>
          <Metric icon={<FolderTree size={15} />} label="匹配资产记录" value={rows.length} unit="条" hint={`全部 ${ASSETS.length} 条资产目录记录`} tone="#0d9488" />
          <Metric icon={<Database size={15} />} label="覆盖资产目录" value={catalogCount} unit="个" hint="按目录名称去重" tone={C.primary} />
          <Metric icon={<Link2 size={15} />} label="已挂接记录" value={mounted} unit="条" hint={`挂接率 ${rows.length ? Math.round((mounted / rows.length) * 100) : 0}%`} tone={C.success} />
          <Metric icon={<Layers size={15} />} label="资产类型" value={new Set(rows.map((a) => a.type)).size} unit="类" hint="库表 / API / 文件 / 文档 / 图片 / 音频 / 视频" tone={C.purple} />
        </div>

        <div
          style={{
            display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap",
            padding: "10px 14px", background: "#fff", border: `1px solid ${C.border}`, borderRadius: 8, marginTop: 12,
          }}
        >
          <SearchBox value={kw} onChange={setKw} placeholder="目录名称 / 业务项名称 / 资产名称" w={240} />
          <Sel label="数据分类" value={category} onChange={setCategory} options={CATEGORIES} w={96} />
          <Sel label="资产目录类型" value={type} onChange={setType} options={ASSET_TYPES} w={84} />
          <Sel label="共享类型" value={share} onChange={setShare} options={SHARE_TYPES} w={104} />
          <Sel label="是否挂接" value={mount} onChange={setMount} options={["已挂接", "未挂接"]} w={84} />
          <div style={{ flex: 1 }} />
          <Btn size="sm" tone="primary" icon={<Search size={13} />} onClick={() => toastOk(rows.length)}>查询</Btn>
          <Btn size="sm" icon={<RotateCcw size={13} />} onClick={reset}>重置</Btn>
        </div>

        <Panel
          title="资产目录列表"
          desc="模糊匹配目录名称与业务项名称，支持组合条件筛选；点击行查看资产详情"
          extra={<Tag tone={C.primary}>共 {rows.length} 条</Tag>}
          style={{ marginTop: 12 }}
          bodyStyle={{ padding: 0 }}
        >
          {rows.length === 0 ? (
            <Empty text="没有匹配的资产目录，请调整查询条件" action={<Btn size="sm" onClick={reset}>清空条件</Btn>} />
          ) : (
            <Table
              head={["资产目录名称", "业务项名称", "资产名称", "数据分类", "目录类型", "共享类型", "是否挂接", "数据供方", "更新时间", "操作"]}
              widths={["17%", "12%", "17%", "8%", "7%", "9%", "7%", "11%", "8%", "4%"]}
              rowKey={(i) => rows[i].id}
              onRowClick={(i) => setDetail(rows[i])}
              rows={rows.map((a) => [
                <div key="c">
                  <div style={{ fontSize: 12.5, fontWeight: 500 }}>{a.catalogName}</div>
                  <div style={{ fontSize: 11, color: C.faint, marginTop: 2 }}>{a.catalogId}</div>
                </div>,
                <span key="b" style={{ fontSize: 12, color: C.text }}>{a.bizItem}</span>,
                <div key="n">
                  <div style={{ fontSize: 12, color: C.text }}>{a.name}</div>
                  <div style={{ fontSize: 11, color: C.faint, marginTop: 2 }}>{a.id}</div>
                </div>,
                <span key="cat" style={{ fontSize: 12, color: C.sub }}>{a.category}</span>,
                <Tag key="t" tone={TYPE_TONE[a.type]}>{a.type}</Tag>,
                <Tag key="sh" tone={SHARE_TONE[a.share]}>{a.share}</Tag>,
                <Tag key="m" tone={MOUNT_TONE[a.mount]}>{a.mount}</Tag>,
                <span key="o" style={{ fontSize: 12, color: C.sub }}>{a.owner}</span>,
                <span key="u" style={{ fontSize: 12, color: C.sub, whiteSpace: "nowrap" }}>{a.updatedAt}</span>,
                <span key="a" onClick={(e) => e.stopPropagation()}>
                  <IconBtn size="sm" tone="primary" icon={<Eye size={13} />} label="查看详情" onClick={() => setDetail(a)} />
                </span>,
              ])}
            />
          )}
        </Panel>
        <div style={{ marginTop: 10, fontSize: 11.5, color: C.faint, lineHeight: 1.7 }}>
          说明：资产目录查询面向数据需方开放，仅展示已登记目录信息；点击可查看目录对应的资产画像（含共享类型与状态）。
        </div>
      </div>
    </div>
  );
}

function toastOk(n: number) {
  // 查询按钮仅做反馈，筛选为实时联动
  import("react-hot-toast").then((m) => m.default.success(`已按当前条件查询到 ${n} 条资产目录记录`));
}
