"use client";

import { useMemo, useState } from "react";
import {
  FolderTree, Layers, Link2, Database, Eye, BarChart3,
} from "lucide-react";
import { C, Panel, Metric, Table, Tag, Segmented, Columns, Btn } from "@/components/production/ui";
import { PageHead, Empty } from "@/components/asset-center/common";
import {
  ASSETS, TYPE_TONE, SHARE_TONE, MOUNT_TONE, STATUS_TONE, type AssetItem,
} from "@/components/asset-center/assetData";

interface TenantStat {
  name: string;
  catalogs: { name: string; category: string; published: number; mounted: number; total: number; updatedAt: string }[];
  mounted: AssetItem[];
  all: AssetItem[];
  latest: string;
}

function buildTenants(): TenantStat[] {
  const map = new Map<string, AssetItem[]>();
  ASSETS.forEach((a) => {
    const arr = map.get(a.tenant) || [];
    arr.push(a);
    map.set(a.tenant, arr);
  });
  return Array.from(map.entries()).map(([name, all]) => {
    const publishedAssets = all.filter((a) => a.status === "已发布");
    const catMap = new Map<string, AssetItem[]>();
    publishedAssets.forEach((a) => {
      const arr = catMap.get(a.catalogName) || [];
      arr.push(a);
      catMap.set(a.catalogName, arr);
    });
    const catalogs = Array.from(catMap.entries()).map(([cname, list]) => ({
      name: cname,
      category: list[0].category,
      published: list.length,
      mounted: list.filter((x) => x.mount === "已挂接").length,
      total: all.filter((x) => x.catalogName === cname).length,
      updatedAt: list.map((x) => x.updatedAt).sort().slice(-1)[0],
    }));
    return {
      name,
      catalogs,
      mounted: all.filter((a) => a.mount === "已挂接"),
      all,
      latest: all.map((a) => a.updatedAt).sort().slice(-1)[0],
    };
  }).sort((a, b) => b.mounted.length - a.mounted.length);
}

export default function CatalogStatsPage() {
  const tenants = useMemo(buildTenants, []);
  const [selected, setSelected] = useState<string>(tenants[0]?.name || "");
  const [tab, setTab] = useState<"catalogs" | "mounted">("catalogs");

  const current = tenants.find((t) => t.name === selected) || tenants[0];

  const totalPublishedCatalogs = useMemo(() => {
    const set = new Set<string>();
    ASSETS.filter((a) => a.status === "已发布").forEach((a) => set.add(`${a.tenant}::${a.catalogName}`));
    return set.size;
  }, []);
  const totalMounted = ASSETS.filter((a) => a.mount === "已挂接").length;

  const colData = tenants.slice(0, 8).map((t) => ({
    label: t.name.replace("市", "").slice(0, 4),
    value: t.catalogs.length,
    tone: t.name === current?.name ? C.primary : "#99f6e4",
  }));

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100vh", background: C.bg }}>
      <PageHead
        icon={<BarChart3 size={17} />}
        title="资产目录展示和统计"
        subtitle="数据资产中心 · 数据资产账户 ｜ 展示不同租户下发布过的资产目录和挂接资产"
        right={<Tag tone={C.primary}>覆盖 {tenants.length} 个租户</Tag>}
      />

      <div style={{ flex: 1, overflowY: "auto", padding: 16 }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12 }}>
          <Metric icon={<Database size={15} />} label="租户数量" value={tenants.length} unit="个" hint="数据供方与运营租户" tone="#0d9488" />
          <Metric icon={<FolderTree size={15} />} label="已发布资产目录" value={totalPublishedCatalogs} unit="个" tone={C.primary} hint="按租户 + 目录去重" />
          <Metric icon={<Layers size={15} />} label="已挂接资产" value={totalMounted} unit="项" tone={C.success} hint={`资产总数 ${ASSETS.length} 项`} />
          <Metric icon={<Link2 size={15} />} label="整体挂接率" value={`${Math.round((totalMounted / ASSETS.length) * 100)}%`} tone={C.purple} hint="挂接资产 ÷ 全部资产" />
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1.35fr 1fr", gap: 12, marginTop: 12, alignItems: "start" }}>
          <Panel title="租户资产目录统计" desc="点击行查看该租户发布过的资产目录与挂接资产" bodyStyle={{ padding: 0 }}>
            <Table
              head={["租户 / 所属组织", "发布目录", "挂接资产", "资产总数", "挂接率", "最近更新", "操作"]}
              widths={["26%", "12%", "12%", "12%", "14%", "14%", "10%"]}
              rowKey={(i) => tenants[i].name}
              onRowClick={(i) => setSelected(tenants[i].name)}
              rows={tenants.map((t) => {
                const rate = Math.round((t.mounted.length / t.all.length) * 100);
                const on = t.name === selected;
                return [
                  <div key="n" style={{ display: "flex", alignItems: "center", gap: 7 }}>
                    <span style={{ width: 6, height: 6, borderRadius: "50%", background: on ? C.primary : C.border, display: "inline-block", flexShrink: 0 }} />
                    <div>
                      <div style={{ fontSize: 12.5, fontWeight: on ? 600 : 500, color: on ? C.primary : C.text }}>{t.name}</div>
                      <div style={{ fontSize: 11, color: C.faint }}>{t.all[0]?.owner}</div>
                    </div>
                  </div>,
                  <span key="c" style={{ fontSize: 12.5, fontWeight: 600 }}>{t.catalogs.length} 个</span>,
                  <span key="m" style={{ fontSize: 12.5, color: C.success, fontWeight: 600 }}>{t.mounted.length} 项</span>,
                  <span key="a" style={{ fontSize: 12, color: C.sub }}>{t.all.length} 项</span>,
                  <div key="r" style={{ display: "flex", alignItems: "center", gap: 7 }}>
                    <div style={{ width: 52 }}>
                      <div style={{ height: 5, background: C.borderSoft, borderRadius: 3, overflow: "hidden" }}>
                        <div style={{ width: `${rate}%`, height: "100%", background: rate === 100 ? C.success : C.primary, borderRadius: 3 }} />
                      </div>
                    </div>
                    <span style={{ fontSize: 12, color: C.sub }}>{rate}%</span>
                  </div>,
                  <span key="u" style={{ fontSize: 12, color: C.sub, whiteSpace: "nowrap" }}>{t.latest}</span>,
                  <Btn key="op" size="sm" icon={<Eye size={12} />} onClick={() => setSelected(t.name)}>查看</Btn>,
                ];
              })}
            />
          </Panel>

          <Panel title="各租户发布目录数对比" desc="按发布过的资产目录数量统计（单位：个）">
            <Columns data={colData} height={180} tone={C.primary} />
            <div style={{ marginTop: 12, display: "flex", flexDirection: "column", gap: 7, fontSize: 11.5, color: C.sub, lineHeight: 1.7 }}>
              <div>· 发布目录数最多的租户：{tenants.slice().sort((a, b) => b.catalogs.length - a.catalogs.length)[0]?.name}（{tenants.slice().sort((a, b) => b.catalogs.length - a.catalogs.length)[0]?.catalogs.length} 个）</div>
              <div>· 挂接资产最多的租户：{tenants.slice().sort((a, b) => b.mounted.length - a.mounted.length)[0]?.name}（{tenants.slice().sort((a, b) => b.mounted.length - a.mounted.length)[0]?.mounted.length} 项）</div>
              <div>· 仅统计已发布状态的资产所归属目录；审核中、已下线资产不计入发布目录数</div>
            </div>
          </Panel>
        </div>

        {current && (
          <Panel
            title={`${current.name} · 已发布资产目录与挂接资产`}
            desc={`发布目录 ${current.catalogs.length} 个 · 挂接资产 ${current.mounted.length} 项 · 资产总数 ${current.all.length} 项`}
            style={{ marginTop: 12 }}
            extra={
              <Segmented
                value={tab}
                onChange={(k: string) => setTab(k === "mounted" ? "mounted" : "catalogs")}
                items={[
                  { key: "catalogs", label: `发布过的资产目录 ${current.catalogs.length}` },
                  { key: "mounted", label: `挂接资产 ${current.mounted.length}` },
                ]}
              />
            }
            bodyStyle={{ padding: 0 }}
          >
            {tab === "catalogs" ? (
              current.catalogs.length === 0 ? (
                <Empty text="该租户暂无已发布的资产目录" />
              ) : (
                <Table
                  head={["资产目录名称", "数据分类", "目录内资产", "已挂接资产", "挂接率", "最近更新"]}
                  widths={["30%", "12%", "14%", "14%", "16%", "14%"]}
                  rowKey={(i) => current.catalogs[i].name}
                  rows={current.catalogs.map((c) => [
                    <span key="n" style={{ fontSize: 12.5, fontWeight: 500 }}>{c.name}</span>,
                    <span key="cat" style={{ fontSize: 12, color: C.sub }}>{c.category}</span>,
                    <span key="a" style={{ fontSize: 12 }}>{c.total} 项（已发布 {c.published}）</span>,
                    <span key="m" style={{ fontSize: 12, color: C.success }}>{c.mounted} 项</span>,
                    <div key="r" style={{ display: "flex", alignItems: "center", gap: 7 }}>
                      <div style={{ width: 60 }}>
                        <div style={{ height: 5, background: C.borderSoft, borderRadius: 3, overflow: "hidden" }}>
                          <div style={{ width: `${c.total ? Math.round((c.mounted / c.total) * 100) : 0}%`, height: "100%", background: C.primary, borderRadius: 3 }} />
                        </div>
                      </div>
                      <span style={{ fontSize: 12, color: C.sub }}>{c.total ? Math.round((c.mounted / c.total) * 100) : 0}%</span>
                    </div>,
                    <span key="u" style={{ fontSize: 12, color: C.sub }}>{c.updatedAt}</span>,
                  ])}
                />
              )
            ) : current.mounted.length === 0 ? (
              <Empty text="该租户暂无已挂接资产" />
            ) : (
              <Table
                head={["资产名称 / 编号", "类型", "所属目录", "共享类型", "状态", "数据供方", "更新时间"]}
                widths={["24%", "7%", "20%", "10%", "8%", "14%", "10%"]}
                rowKey={(i) => current.mounted[i].id}
                rows={current.mounted.map((a) => [
                  <div key="n">
                    <div style={{ fontSize: 12.5, fontWeight: 500 }}>{a.name}</div>
                    <div style={{ fontSize: 11, color: C.faint, marginTop: 2 }}>{a.id}</div>
                  </div>,
                  <Tag key="t" tone={TYPE_TONE[a.type]}>{a.type}</Tag>,
                  <span key="c" style={{ fontSize: 12, color: C.sub }}>{a.catalogName}</span>,
                  <Tag key="s" tone={SHARE_TONE[a.share]}>{a.share}</Tag>,
                  <Tag key="st" tone={STATUS_TONE[a.status]}>{a.status}</Tag>,
                  <span key="o" style={{ fontSize: 12, color: C.sub }}>{a.owner}</span>,
                  <span key="u" style={{ fontSize: 12, color: C.sub, whiteSpace: "nowrap" }}>{a.updatedAt}</span>,
                ])}
              />
            )}
          </Panel>
        )}

        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 10, fontSize: 11.5, color: C.faint }}>
          <span>统计口径：租户 = 资产所属租户；发布目录 = 含已发布资产的目录；挂接资产 = 挂接状态为「已挂接」的资产。</span>
        </div>
      </div>
    </div>
  );
}
