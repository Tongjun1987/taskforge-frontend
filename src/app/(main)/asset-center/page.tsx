"use client";

import Link from "next/link";
import {
  Database, Scale, ChartBar, Wallet, Boxes, ArrowRight, Layers, Link2,
  BadgeDollarSign, FolderTree, CircleCheck, Gauge,
} from "lucide-react";
import { C, Panel, Metric, Columns, BarList, Tag } from "@/components/production/ui";
import { PageHead } from "@/components/asset-center/common";
import {
  ASSETS, PUBLIC_ASSETS, MY_ASSETS, ASSET_TYPES, TYPE_TONE, PUBLIC_ACCOUNTS,
  TOP5_PRODUCTS, SCENARIOS, ALLOC_RULES, money,
} from "@/components/asset-center/assetData";

const SECTIONS = [
  {
    title: "数据资源中心", color: "#2563eb", icon: Database,
    desc: "公共 / 我的数据资产 · 编目 · 挂接 · 审批",
    links: [
      { label: "公共数据资产", href: "/asset-center/public-assets", desc: "公共数据资源展示 · 购物车批量申请" },
      { label: "我的数据资产", href: "/asset-center/my-assets", desc: "本账号登记的资产资源" },
      { label: "资产目录管理", href: "/asset-center/catalog", desc: "手动编目 · 元数据映射 · 导出" },
      { label: "数据资源挂接", href: "/asset-center/mounting", desc: "资源与目录字段级挂接" },
      { label: "数据资产审批", href: "/asset-center/approval", desc: "发布 / 挂接 / 下线审批" },
    ],
  },
  {
    title: "计算分配规则", color: "#7c3aed", icon: Scale,
    desc: "收益分配规则 · 场景配置",
    links: [
      { label: "规则配置", href: "/asset-center/allocation-rules", desc: "分配比例 · 结算周期 · 生效 / 作废" },
      { label: "场景配置", href: "/asset-center/scenarios", desc: "运营场景与关联分配规则" },
    ],
  },
  {
    title: "数据资产运营分析", color: "#0891b2", icon: ChartBar,
    desc: "运营分析 · 排行 · 需求与审批",
    links: [
      { label: "运营分析", href: "/asset-center/operations", desc: "汇总对比 · 成交 · TOP5 · 调用 · 登记趋势" },
      { label: "数据排行运营分析", href: "/asset-center/ranking", desc: "不同主题间的数据排行" },
      { label: "我的需求", href: "/asset-center/demands", desc: "需方需求列表与审批进度" },
      { label: "需求审批", href: "/asset-center/demand-approval", desc: "供方审批 · 目录业务 / 技术视图" },
    ],
  },
  {
    title: "数据资产驾驶舱", color: "#0f766e", icon: Gauge,
    desc: "资产大屏 · 资源占比 · 行业分布 · 交易与授权趋势",
    links: [
      { label: "数据资产驾驶舱", href: "/asset-center/cockpit", desc: "暗色大屏 · 汇总指标 / 趋势图表 / 交易指标变化表" },
    ],
  },
  {
    title: "数据资产账户", color: "#16a34a", icon: Wallet,
    desc: "公共账户 · 我的账户 · 目录查询与统计",
    links: [
      { label: "公共数据账户", href: "/asset-center/public-accounts", desc: "关联资产 · 贡献度 · 收益分配链路" },
      { label: "我的资产账户", href: "/asset-center/my-account", desc: "资产构成 · 收益贡献确认" },
      { label: "资产目录查询", href: "/asset-center/catalog-search", desc: "目录名称 / 业务项模糊查询" },
      { label: "资产目录展示和统计", href: "/asset-center/catalog-stats", desc: "不同租户发布目录与挂接资产" },
    ],
  },
  {
    title: "数据资产管理", color: "#d97706", icon: Boxes,
    desc: "资产详情 · 修改 · 标签 · 批量与设置",
    links: [
      { label: "数据资产管理", href: "/asset-center/assets", desc: "全量资产维护 · 库表 / API / 文件技术视图" },
    ],
  },
];

export default function AssetCenterPage() {
  const totalRevenue = ASSETS.reduce((s, a) => s + a.revenue, 0);
  const mounted = ASSETS.filter((a) => a.mount === "已挂接").length;
  const typeData = ASSET_TYPES.map((t) => ({
    label: t,
    value: ASSETS.filter((a) => a.type === t).length,
    tone: TYPE_TONE[t],
  })).filter((d) => d.value > 0);
  const top5 = TOP5_PRODUCTS.map((p, i) => ({
    label: `${p.rank}. ${p.name}`,
    value: p.amount,
    sub: p.category,
    tone: [C.success, C.primary, C.purple, C.info, C.warn][i],
  }));

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100vh", background: C.bg }}>
      <PageHead
        icon={<Wallet size={17} />}
        title="数据资产中心"
        subtitle="数据资源中心 · 计算分配规则 · 资产运营分析 · 数据资产账户 · 数据资产管理"
        right={<Tag tone={C.success}>已发布资产 {ASSETS.filter((a) => a.status === "已发布").length} 项</Tag>}
      />

      <div style={{ flex: 1, overflowY: "auto", padding: 16 }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12 }}>
          <Metric icon={<Database size={15} />} label="数据资产总数" value={ASSETS.length} unit="项" hint={`公共 ${PUBLIC_ASSETS.length} · 我的 ${MY_ASSETS.length}`} tone="#0d9488" />
          <Metric icon={<Link2 size={15} />} label="已挂接资产" value={mounted} unit="项" tone={C.primary} hint={`挂接率 ${Math.round((mounted / ASSETS.length) * 100)}%`} />
          <Metric icon={<BadgeDollarSign size={15} />} label="累计成交额" value={`¥${money(totalRevenue)}`} unit="万" tone={C.success} hint={`${ALLOC_RULES.filter((r) => r.status === "生效中").length} 条分配规则生效`} />
          <Metric icon={<Wallet size={15} />} label="公共数据账户" value={PUBLIC_ACCOUNTS.length} unit="个" tone={C.purple} hint={`${SCENARIOS.filter((s) => s.status === "启用").length} 个运营场景启用`} />
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12, marginTop: 12, alignItems: "start" }}>
          {SECTIONS.map((sec) => {
            const Icon = sec.icon;
            return (
              <div key={sec.title} style={{ background: "#fff", border: `1px solid ${C.border}`, borderRadius: 8, overflow: "hidden" }}>
                <div style={{ padding: "12px 14px", borderBottom: `1px solid ${C.borderSoft}`, display: "flex", alignItems: "center", gap: 9 }}>
                  <span style={{ width: 30, height: 30, borderRadius: 8, background: `${sec.color}14`, color: sec.color, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                    <Icon size={15} />
                  </span>
                  <div>
                    <div style={{ fontSize: 13.5, fontWeight: 600, color: C.text }}>{sec.title}</div>
                    <div style={{ fontSize: 11, color: C.faint, marginTop: 1 }}>{sec.desc}</div>
                  </div>
                </div>
                <div style={{ padding: "6px 8px" }}>
                  {sec.links.map((l) => (
                    <Link
                      key={l.href}
                      href={l.href}
                      style={{
                        display: "flex", alignItems: "center", gap: 10, padding: "9px 8px", borderRadius: 6, textDecoration: "none",
                      }}
                    >
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontSize: 12.5, fontWeight: 500, color: C.text }}>{l.label}</div>
                        <div style={{ fontSize: 11, color: C.faint, marginTop: 2 }}>{l.desc}</div>
                      </div>
                      <ArrowRight size={13} style={{ color: C.faint, flexShrink: 0 }} />
                    </Link>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginTop: 12, alignItems: "start" }}>
          <Panel title="资产类型分布" desc="全部数据资产按类型的数量分布（项）" extra={<span style={{ fontSize: 11.5, color: C.faint }}>共 {ASSETS.length} 项</span>}>
            <Columns data={typeData} height={168} tone={C.primary} />
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 10 }}>
              {typeData.map((t) => (
                <span key={t.label} style={{ display: "inline-flex", alignItems: "center", gap: 5, fontSize: 11.5, color: C.sub }}>
                  <span style={{ width: 7, height: 7, borderRadius: 2, background: t.tone, display: "inline-block" }} />
                  {t.label} {t.value}
                </span>
              ))}
            </div>
          </Panel>

          <Panel title="成交额 TOP5 资产产品" desc="近 6 个月累计成交额（万元）" extra={<Link href="/asset-center/operations" style={{ fontSize: 11.5, color: C.primary, textDecoration: "none" }}>查看运营分析 →</Link>}>
            <BarList data={top5} unit=" 万" tone={C.success} />
          </Panel>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12, marginTop: 12 }}>
          {[
            { icon: <FolderTree size={14} />, label: "资产目录", value: "10 个", href: "/asset-center/catalog", desc: "手动编目 + 元数据映射" },
            { icon: <CircleCheck size={14} />, label: "待审批事项", value: "6 条", href: "/asset-center/approval", desc: "含 3 条发布 / 挂接同步审批" },
            { icon: <Layers size={14} />, label: "待处理需求", value: "2 条", href: "/asset-center/demand-approval", desc: "供方待审批需求申请" },
          ].map((q) => (
            <Link key={q.label} href={q.href} style={{ textDecoration: "none", background: "#fff", border: `1px solid ${C.border}`, borderRadius: 8, padding: "12px 14px", display: "flex", alignItems: "center", gap: 10 }}>
              <span style={{ width: 30, height: 30, borderRadius: 8, background: C.bg, color: C.primary, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>{q.icon}</span>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 12, color: C.sub }}>{q.label}</div>
                <div style={{ fontSize: 15, fontWeight: 700, color: C.text }}>{q.value}</div>
              </div>
              <div style={{ fontSize: 11, color: C.faint, textAlign: "right", lineHeight: 1.5 }}>{q.desc}<br /><span style={{ color: C.primary }}>进入 →</span></div>
            </Link>
          ))}
        </div>

        <div style={{ height: 8 }} />
      </div>
    </div>
  );
}
