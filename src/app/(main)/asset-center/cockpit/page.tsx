"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import {
  Database, Layers, ShieldCheck, Activity, BadgeDollarSign, TrendingUp,
  ArrowUpRight, ArrowDownRight, ChartBar, Boxes, LayoutGrid, Clock,
  ArrowLeft, Store, Gauge, Target,
} from "lucide-react";
import {
  ASSETS, PUBLIC_ASSETS, MY_ASSETS, STORAGE_RESOURCES, ALLOC_RULES, money,
} from "@/components/asset-center/assetData";

// ---------------------------------------------------------------- 驾驶舱主题
const D = {
  bg: "#070d18",
  panel: "rgba(15,27,46,.82)",
  panel2: "rgba(18,33,58,.62)",
  border: "rgba(103,232,249,.16)",
  border2: "rgba(148,163,184,.14)",
  text: "#e6f1ff",
  sub: "#9fb3cc",
  faint: "#617692",
  cyan: "#22d3ee",
  blue: "#38bdf8",
  teal: "#2dd4bf",
  green: "#34d399",
  purple: "#a78bfa",
  amber: "#fbbf24",
  rose: "#fb7185",
};

const MONTHS = ["25-12", "26-01", "26-02", "26-03", "26-04", "26-05", "26-06", "26-07", "26-08", "26-09", "26-10", "26-11"];
const GROWTH_W = [0.55, 0.6, 0.66, 0.72, 0.78, 0.84, 0.9, 0.96, 1.02, 1.09, 1.16, 1.24];

function round(n: number, digits: number) {
  const f = Math.pow(10, digits);
  return Math.round(n * f) / f;
}

function allocate(total: number, weights: number[], digits = 1) {
  const sumW = weights.reduce((s, w) => s + w, 0);
  const arr = weights.map((w) => round((total * w) / sumW, digits));
  const diff = round(total - arr.reduce((s, v) => s + v, 0), digits);
  arr[arr.length - 1] = round(arr[arr.length - 1] + diff, digits);
  return arr;
}

function niceMax(v: number) {
  if (v <= 0) return 1;
  const base = Math.pow(10, Math.floor(Math.log10(v)));
  const f = v / base;
  const step = f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10;
  return step * base;
}

const fmtInt = (n: number) => Math.round(n).toLocaleString("zh-CN");
const fmt1 = (n: number) => n.toLocaleString("zh-CN", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

export default function AssetCockpitPage() {
  const totalAssets = ASSETS.length;
  const totalResources = ASSETS.length + STORAGE_RESOURCES.length;
  const totalRevenue = round(ASSETS.reduce((s, a) => s + a.revenue, 0), 1);
  const totalDeals = ASSETS.reduce((s, a) => s + a.dealCount, 0);
  const totalCalls = ASSETS.reduce((s, a) => s + a.calls, 0);
  const activeRule = ALLOC_RULES.find((r) => r.status === "生效中") || ALLOC_RULES[0];
  const pointsPerYuan = activeRule.pointsPerYuan;
  const totalPointsYi = (totalRevenue * pointsPerYuan) / 10000;
  const publishedCount = ASSETS.filter((a) => a.status === "已发布").length;
  const unlistedCount = totalAssets - publishedCount;

  // 近 12 个月趋势（与累计口径闭合）
  const monthlyAmounts = allocate(totalRevenue, GROWTH_W, 1);
  const monthlyDeals = allocate(totalDeals, GROWTH_W, 0);
  const monthlyCalls = allocate(totalCalls, GROWTH_W, 0);
  const authCum = [186, 205, 228, 252, 278, 306, 336, 368, 402, 438, 476, 516];
  const authIncr = authCum.map((v, i) => (i === 0 ? 24 : v - authCum[i - 1]));

  // 数据资源类型占比
  const pubCount = PUBLIC_ASSETS.length;
  const socialCount = MY_ASSETS.length;
  const pubPct = (pubCount / totalAssets) * 100;
  const socialPct = 100 - pubPct;

  // 数据资源行业分类（按主题领域聚合，取 TOP7 + 其他）
  const sectorMap = new Map<string, { pub: number; social: number }>();
  ASSETS.forEach((a) => {
    const cur = sectorMap.get(a.domain) || { pub: 0, social: 0 };
    if (a.scope === "公共") cur.pub += 1;
    else cur.social += 1;
    sectorMap.set(a.domain, cur);
  });
  const sectorsAll = Array.from(sectorMap.entries())
    .map(([name, v]) => ({ name, pub: v.pub, social: v.social, count: v.pub + v.social }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, "zh-CN"));
  const topSectors = sectorsAll.slice(0, 7);
  const restSectors = sectorsAll.slice(7);
  const sectors = restSectors.length
    ? [...topSectors, {
        name: `其他（${restSectors.length} 个行业）`,
        pub: restSectors.reduce((s, x) => s + x.pub, 0),
        social: restSectors.reduce((s, x) => s + x.social, 0),
        count: restSectors.reduce((s, x) => s + x.count, 0),
      }]
    : topSectors;

  // 产品上架分析
  const listedPct = (publishedCount / totalAssets) * 100;
  const unlistedPct = 100 - listedPct;
  const listedDeg = listedPct * 3.6;

  // 交易指标变化表
  const curIdx = 11;
  const prevIdx = 10;
  const kpiRows = [
    { name: "交易笔数", unit: "笔", cur: monthlyDeals[curIdx], prev: monthlyDeals[prevIdx], digits: 0 },
    { name: "交易金额", unit: "万元", cur: monthlyAmounts[curIdx], prev: monthlyAmounts[prevIdx], digits: 1 },
    { name: "数据调用量", unit: "万次", cur: monthlyCalls[curIdx] / 10000, prev: monthlyCalls[prevIdx] / 10000, digits: 1 },
    { name: "累计授权数量", unit: "项", cur: authCum[curIdx], prev: authCum[prevIdx], digits: 0 },
    { name: "在架数据产品", unit: "个", cur: publishedCount, prev: Math.max(0, publishedCount - 2), digits: 0 },
    {
      name: "累计积分分配", unit: "万积分",
      cur: round(totalRevenue * pointsPerYuan, 0),
      prev: round((totalRevenue - monthlyAmounts[curIdx]) * pointsPerYuan, 0),
      digits: 0,
    },
  ].map((r) => {
    const diff = round(r.cur - r.prev, r.digits);
    const pct = r.prev !== 0 ? (diff / r.prev) * 100 : 0;
    return { ...r, diff, pct };
  });

  const monthAmountGrowth = monthlyAmounts[curIdx - 1] ? ((monthlyAmounts[curIdx] - monthlyAmounts[prevIdx]) / monthlyAmounts[prevIdx]) * 100 : 0;
  const authGrowthPct = ((authCum[curIdx] - authCum[prevIdx]) / authCum[prevIdx]) * 100;

  return (
    <div
      style={{
        minHeight: "100vh",
        height: "100vh",
        overflowY: "auto",
        background: `radial-gradient(1200px 520px at 12% -10%, rgba(34,211,238,.14), transparent 60%),
          radial-gradient(900px 460px at 92% 0%, rgba(167,139,250,.13), transparent 58%),
          radial-gradient(800px 460px at 50% 110%, rgba(45,212,191,.08), transparent 60%), ${D.bg}`,
        color: D.text,
        padding: "18px 20px 24px",
        boxSizing: "border-box",
      }}
    >
      {/* 顶部大屏标题 */}
      <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 16 }}>
        <Link
          href="/asset-center"
          style={{
            display: "inline-flex", alignItems: "center", gap: 5, padding: "6px 10px", borderRadius: 7,
            border: `1px solid ${D.border}`, background: "rgba(8,20,36,.7)", color: D.sub,
            fontSize: 11.5, textDecoration: "none", flexShrink: 0,
          }}
        >
          <ArrowLeft size={13} /> 返回资产中心
        </Link>
        <div style={{ display: "flex", alignItems: "center", gap: 11 }}>
          <span
            style={{
              width: 38, height: 38, borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center",
              background: "linear-gradient(135deg, rgba(34,211,238,.24), rgba(59,130,246,.15))",
              border: "1px solid rgba(34,211,238,.35)", color: D.cyan, boxShadow: "0 0 26px rgba(34,211,238,.16)",
            }}
          >
            <Gauge size={20} />
          </span>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <h1 style={{ margin: 0, fontSize: 21, fontWeight: 700, letterSpacing: 1.5, color: "#f0f9ff" }}>数据资产驾驶舱</h1>
              <span style={{ fontSize: 10, letterSpacing: 1.6, color: D.cyan, border: "1px solid rgba(34,211,238,.32)", background: "rgba(34,211,238,.08)", padding: "2px 8px", borderRadius: 99 }}>
                DATA ASSET COCKPIT
              </span>
            </div>
            <div style={{ fontSize: 11.5, color: D.faint, marginTop: 3, letterSpacing: 0.4 }}>
              资产盘点 · 交易流转 · 授权调用 · 积分分配 —— 全域数据资产运营全景监控
            </div>
          </div>
        </div>
        <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 14, fontSize: 11.5, color: D.sub }}>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
            <span style={{ width: 7, height: 7, borderRadius: "50%", background: D.green, boxShadow: `0 0 10px ${D.green}` }} />
            实时数据 · 已连接
          </span>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 5, color: D.faint }}>
            <Clock size={13} /> 统计截至 2026-11-23 09:00
          </span>
        </div>
      </div>

      {/* 汇总数据 6 卡 */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(6, minmax(0,1fr))", gap: 12 }}>
        {[
          { icon: <Database size={16} />, label: "资源数量", value: fmtInt(totalResources), unit: "项", sub: `公共 ${pubCount} · 社会 ${socialCount} · 目录 ${STORAGE_RESOURCES.length}`, color: D.cyan },
          { icon: <Layers size={16} />, label: "已登记资源数量", value: fmtInt(totalAssets), unit: "项", sub: `登记入库率 ${((totalAssets / totalResources) * 100).toFixed(1)}%`, color: D.blue },
          { icon: <ShieldCheck size={16} />, label: "累计授权数量", value: fmtInt(authCum[curIdx]), unit: "项", sub: `近 12 月新增 ${fmtInt(authCum[curIdx] - authCum[0])} 项`, color: D.teal },
          { icon: <BadgeDollarSign size={16} />, label: "累计交易量", value: fmtInt(totalDeals), unit: "笔", sub: `累计成交额 ¥${money(totalRevenue)} 万`, color: D.green },
          { icon: <Activity size={16} />, label: "累计数据调用量", value: fmt1(totalCalls / 10000), unit: "万次", sub: `API 调用占 ${(ASSETS.filter((a) => a.type === "API").length / totalAssets * 100).toFixed(0)}%`, color: D.purple },
          { icon: <Target size={16} />, label: "累计积分分配", value: fmt1(totalPointsYi), unit: "亿积分", sub: `按 ${pointsPerYuan} 积分 / 元折算`, color: D.amber },
        ].map((m) => (
          <div
            key={m.label}
            style={{
              background: "linear-gradient(160deg, rgba(18,34,58,.94), rgba(9,19,35,.9))",
              border: `1px solid ${D.border}`, borderRadius: 10, padding: "13px 14px 12px",
              position: "relative", overflow: "hidden",
            }}
          >
            <div style={{ position: "absolute", right: -22, top: -26, width: 84, height: 84, borderRadius: "50%", background: `${m.color}14`, filter: "blur(2px)" }} />
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <span style={{ width: 27, height: 27, borderRadius: 8, background: `${m.color}17`, color: m.color, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                {m.icon}
              </span>
              <span style={{ fontSize: 12, color: D.sub }}>{m.label}</span>
            </div>
            <div style={{ display: "flex", alignItems: "baseline", gap: 5, marginTop: 12 }}>
              <span style={{ fontSize: 25, fontWeight: 700, color: "#f8fbff", letterSpacing: -0.5, fontVariantNumeric: "tabular-nums" }}>{m.value}</span>
              <span style={{ fontSize: 11.5, color: D.faint }}>{m.unit}</span>
            </div>
            <div style={{ fontSize: 10.5, color: D.faint, marginTop: 5, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{m.sub}</div>
          </div>
        ))}
      </div>

      {/* 资源结构：类型占比 / 行业分类 / 产品上架 */}
      <div style={{ display: "grid", gridTemplateColumns: "0.95fr 1.35fr 0.9fr", gap: 12, marginTop: 12 }}>
        <DarkPanel title="数据资源类型占比" desc="公共资源 / 社会资源数量与占比" icon={<Database size={14} />}>
          <div style={{ display: "flex", alignItems: "center", gap: 20, padding: "4px 2px" }}>
            <Donut
              size={138}
              thickness={16}
              segments={[
                { value: pubPct, color: D.cyan },
                { value: socialPct, color: D.purple },
              ]}
              centerValue={fmtInt(totalAssets)}
              centerLabel="资源总数（项）"
            />
            <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 12 }}>
              <LegendRow color={D.cyan} label="公共资源" count={pubCount} pct={pubPct} />
              <LegendRow color={D.purple} label="社会资源" count={socialCount} pct={socialPct} />
              <div style={{ fontSize: 10.5, color: D.faint, lineHeight: 1.75, borderTop: `1px dashed ${D.border2}`, paddingTop: 8 }}>
                公共资源占比 {pubPct.toFixed(1)}%，覆盖政务与公共服务领域；社会资源占比 {socialPct.toFixed(1)}%，以企业数据产品为主。
              </div>
            </div>
          </div>
        </DarkPanel>

        <DarkPanel title="数据资源行业分类" desc="各行业类别资源数量与占比（按主题领域统计）" icon={<LayoutGrid size={14} />} extra={
          <div style={{ display: "flex", alignItems: "center", gap: 12, fontSize: 10.5, color: D.faint }}>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}><i style={{ width: 7, height: 7, borderRadius: 2, background: D.cyan, display: "inline-block" }} />公共资源</span>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}><i style={{ width: 7, height: 7, borderRadius: 2, background: D.purple, display: "inline-block" }} />社会资源</span>
          </div>
        }>
          <div style={{ display: "flex", flexDirection: "column", gap: 8, paddingTop: 2 }}>
            {sectors.map((s) => {
              const pct = (s.count / totalAssets) * 100;
              const pubW = s.count ? (s.pub / s.count) * pct : 0;
              const socW = s.count ? (s.social / s.count) * pct : 0;
              return (
                <div key={s.name} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <span style={{ width: 122, flexShrink: 0, fontSize: 11.5, color: D.sub, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{s.name}</span>
                  <div style={{ flex: 1, height: 7, background: "rgba(148,163,184,.11)", borderRadius: 4, overflow: "hidden", display: "flex" }}>
                    <span style={{ width: `${pubW}%`, background: `linear-gradient(90deg, ${D.cyan}, ${D.blue})`, display: "block" }} />
                    <span style={{ width: `${socW}%`, background: `linear-gradient(90deg, ${D.purple}, #818cf8)`, display: "block" }} />
                  </div>
                  <span style={{ width: 34, textAlign: "right", fontSize: 12, fontWeight: 600, color: D.text, flexShrink: 0, fontVariantNumeric: "tabular-nums" }}>{s.count} 项</span>
                  <span style={{ width: 42, textAlign: "right", fontSize: 11, color: D.faint, flexShrink: 0, fontVariantNumeric: "tabular-nums" }}>{pct.toFixed(1)}%</span>
                </div>
              );
            })}
          </div>
        </DarkPanel>

        <DarkPanel title="产品上架分析" desc="数据产品已上架 / 未上架数量与占比" icon={<Store size={14} />}>
          <div style={{ display: "flex", alignItems: "center", gap: 20, padding: "4px 2px" }}>
            <div
              style={{
                width: 138, height: 138, borderRadius: "50%", flexShrink: 0, position: "relative",
                background: `conic-gradient(${D.green} 0deg ${listedDeg}deg, rgba(251,191,36,.72) ${listedDeg}deg 360deg)`,
                boxShadow: "0 0 26px rgba(52,211,153,.12)",
              }}
            >
              <div
                style={{
                  position: "absolute", inset: 16, borderRadius: "50%", background: "#0b1628",
                  display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
                  border: `1px solid ${D.border2}`,
                }}
              >
                <span style={{ fontSize: 24, fontWeight: 700, color: "#f8fbff", lineHeight: 1 }}>{publishedCount}</span>
                <span style={{ fontSize: 10.5, color: D.faint, marginTop: 5 }}>已上架产品</span>
              </div>
            </div>
            <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 12 }}>
              <LegendRow color={D.green} label="已上架" count={publishedCount} pct={listedPct} />
              <LegendRow color={D.amber} label="未上架" count={unlistedCount} pct={unlistedPct} />
              <div style={{ fontSize: 10.5, color: D.faint, lineHeight: 1.75, borderTop: `1px dashed ${D.border2}`, paddingTop: 8 }}>
                产品上架率 {listedPct.toFixed(1)}%；未上架产品含审核中 {ASSETS.filter((a) => a.status === "审核中").length} 项、下线 {ASSETS.filter((a) => a.status === "已下线").length} 项。
              </div>
            </div>
          </div>
        </DarkPanel>
      </div>

      {/* 趋势：交易 + 授权 */}
      <div style={{ display: "grid", gridTemplateColumns: "1.42fr 1fr", gap: 12, marginTop: 12 }}>
        <DarkPanel
          title="近十二个月交易变化趋势"
          desc="数据产品交易记录数量与交易金额总额（按月）"
          icon={<TrendingUp size={14} />}
          extra={
            <span style={{ fontSize: 11, color: D.green, display: "inline-flex", alignItems: "center", gap: 4 }}>
              <ArrowUpRight size={13} /> 本月成交额环比 +{monthAmountGrowth.toFixed(1)}%
            </span>
          }
        >
          <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 10.5, color: D.faint, marginBottom: 2 }}>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
              <i style={{ width: 10, height: 8, borderRadius: 2, background: "linear-gradient(180deg,#22d3ee,#0ea5e9)", display: "inline-block" }} /> 交易金额（万元）
            </span>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
              <i style={{ width: 12, height: 2, borderRadius: 2, background: D.amber, display: "inline-block" }} /> 交易笔数（笔）
            </span>
          </div>
          <TradingComboChart labels={MONTHS} bars={monthlyAmounts} line={monthlyDeals} />
        </DarkPanel>

        <DarkPanel
          title="近十二个月授权总览变化趋势"
          desc="资源对应授权数量的月度累计变化（面积趋势）"
          icon={<ShieldCheck size={14} />}
          extra={
            <span style={{ fontSize: 11, color: D.teal, display: "inline-flex", alignItems: "center", gap: 4 }}>
              <ArrowUpRight size={13} /> 环比 +{authGrowthPct.toFixed(1)}%
            </span>
          }
        >
          <AuthAreaChart labels={MONTHS} data={authCum} />
        </DarkPanel>
      </div>

      {/* 交易指标变化表 */}
      <div style={{ marginTop: 12 }}>
        <DarkPanel
          title="交易指标变化表"
          desc="系统定义的核心交易指标本月（2026-11）与上月（2026-10）对比及变化量"
          icon={<ChartBar size={14} />}
          extra={<span style={{ fontSize: 11, color: D.faint }}>本月新上架 2 个 · 新增授权 {authIncr[curIdx]} 项</span>}
        >
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 760 }}>
              <thead>
                <tr>
                  {["交易指标", "单位", "本月（2026-11）", "上月（2026-10）", "变化量", "环比", "趋势"].map((h, i) => (
                    <th
                      key={h}
                      style={{
                        textAlign: i === 0 ? "left" : "right", padding: "8px 10px", fontSize: 10.5,
                        fontWeight: 500, color: D.faint, borderBottom: `1px solid ${D.border2}`, whiteSpace: "nowrap",
                      }}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {kpiRows.map((r) => {
                  const up = r.diff >= 0;
                  const tint = up ? D.green : D.rose;
                  return (
                    <tr key={r.name}>
                      <td style={{ padding: "10px 10px", borderBottom: `1px solid rgba(148,163,184,.08)`, fontSize: 12.5, color: D.text, fontWeight: 500 }}>
                        <span style={{ display: "inline-flex", alignItems: "center", gap: 7 }}>
                          <span style={{ width: 6, height: 6, borderRadius: "50%", background: D.cyan, opacity: 0.8 }} />
                          {r.name}
                        </span>
                      </td>
                      <td style={{ padding: "10px 10px", textAlign: "right", fontSize: 11.5, color: D.faint, borderBottom: `1px solid rgba(148,163,184,.08)` }}>{r.unit}</td>
                      <td style={{ padding: "10px 10px", textAlign: "right", fontSize: 13, fontWeight: 700, color: "#f1f7ff", fontVariantNumeric: "tabular-nums", borderBottom: `1px solid rgba(148,163,184,.08)` }}>
                        {r.cur.toLocaleString("zh-CN", { minimumFractionDigits: r.digits, maximumFractionDigits: r.digits })}
                      </td>
                      <td style={{ padding: "10px 10px", textAlign: "right", fontSize: 12.5, color: D.sub, fontVariantNumeric: "tabular-nums", borderBottom: `1px solid rgba(148,163,184,.08)` }}>
                        {r.prev.toLocaleString("zh-CN", { minimumFractionDigits: r.digits, maximumFractionDigits: r.digits })}
                      </td>
                      <td style={{ padding: "10px 10px", textAlign: "right", fontSize: 12.5, fontWeight: 600, color: tint, fontVariantNumeric: "tabular-nums", borderBottom: `1px solid rgba(148,163,184,.08)` }}>
                        {up ? "+" : ""}{r.diff.toLocaleString("zh-CN", { minimumFractionDigits: r.digits, maximumFractionDigits: r.digits })}
                      </td>
                      <td style={{ padding: "10px 10px", textAlign: "right", fontSize: 12.5, fontWeight: 600, color: tint, fontVariantNumeric: "tabular-nums", borderBottom: `1px solid rgba(148,163,184,.08)` }}>
                        {up ? "+" : ""}{r.pct.toFixed(1)}%
                      </td>
                      <td style={{ padding: "10px 10px", textAlign: "right", borderBottom: `1px solid rgba(148,163,184,.08)` }}>
                        <span
                          style={{
                            display: "inline-flex", alignItems: "center", gap: 3, padding: "2px 7px", borderRadius: 99,
                            background: `${tint}16`, color: tint, fontSize: 11, fontWeight: 600,
                          }}
                        >
                          {up ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
                          {up ? "增长" : "下降"}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </DarkPanel>
      </div>

      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 14, fontSize: 10.5, color: D.faint }}>
        <span>数据资产驾驶舱 · 数据资产中心 ｜ 统计口径：已登记数据资源及关联数据产品，金额单位万元，积分按 {pointsPerYuan} 积分/元折算</span>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
          <Boxes size={12} /> TaskForge Data Asset Platform
        </span>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- 暗色面板
function DarkPanel({
  title, desc, icon, extra, children,
}: {
  title: string;
  desc: string;
  icon?: ReactNode;
  extra?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section
      style={{
        background: `linear-gradient(165deg, ${D.panel}, ${D.panel2})`,
        border: `1px solid ${D.border}`, borderRadius: 10, padding: "13px 15px 15px",
        position: "relative", overflow: "hidden", minWidth: 0,
      }}
    >
      <div style={{ position: "absolute", top: 0, left: 16, right: 16, height: 1, background: "linear-gradient(90deg, transparent, rgba(34,211,238,.55), transparent)" }} />
      <div style={{ display: "flex", alignItems: "flex-start", gap: 9, marginBottom: 11 }}>
        {icon && (
          <span style={{ width: 26, height: 26, borderRadius: 7, background: "rgba(34,211,238,.12)", color: D.cyan, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
            {icon}
          </span>
        )}
        <div style={{ minWidth: 0 }}>
          <div style={{ fontSize: 13.5, fontWeight: 600, color: "#eef7ff", display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            {title}
            {extra && <span style={{ marginLeft: 2 }}>{extra}</span>}
          </div>
          <div style={{ fontSize: 10.5, color: D.faint, marginTop: 3 }}>{desc}</div>
        </div>
      </div>
      {children}
    </section>
  );
}

function LegendRow({ color, label, count, pct }: { color: string; label: string; count: number; pct: number }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
      <span style={{ width: 8, height: 8, borderRadius: 2, background: color, boxShadow: `0 0 8px ${color}66`, flexShrink: 0 }} />
      <span style={{ fontSize: 12, color: D.sub, width: 58 }}>{label}</span>
      <span style={{ fontSize: 15, fontWeight: 700, color: D.text, fontVariantNumeric: "tabular-nums" }}>{count}</span>
      <span style={{ fontSize: 10.5, color: D.faint }}>项</span>
      <span style={{ marginLeft: "auto", fontSize: 12.5, fontWeight: 600, color, fontVariantNumeric: "tabular-nums" }}>{pct.toFixed(1)}%</span>
    </div>
  );
}

function Donut({
  size, thickness, segments, centerValue, centerLabel,
}: {
  size: number;
  thickness: number;
  segments: { value: number; color: string }[];
  centerValue: string;
  centerLabel: string;
}) {
  const r = (size - thickness) / 2;
  const c = 2 * Math.PI * r;
  let offset = 0;
  return (
    <div style={{ width: size, height: size, position: "relative", flexShrink: 0 }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ transform: "rotate(-90deg)", display: "block" }}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(148,163,184,.12)" strokeWidth={thickness} />
        {segments.map((s, i) => {
          const len = (s.value / 100) * c;
          const dash = `${len} ${c - len}`;
          const el = (
            <circle
              key={i}
              cx={size / 2}
              cy={size / 2}
              r={r}
              fill="none"
              stroke={s.color}
              strokeWidth={thickness}
              strokeDasharray={dash}
              strokeDashoffset={-offset}
              strokeLinecap="butt"
            />
          );
          offset += len;
          return el;
        })}
      </svg>
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
        <span style={{ fontSize: 25, fontWeight: 700, color: "#f8fbff", lineHeight: 1 }}>{centerValue}</span>
        <span style={{ fontSize: 10.5, color: D.faint, marginTop: 5 }}>{centerLabel}</span>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- 双轴组合图（柱：金额，线：笔数）
function TradingComboChart({ labels, bars, line }: { labels: string[]; bars: number[]; line: number[] }) {
  const W = 720, H = 238, padL = 44, padR = 40, padT = 16, padB = 26;
  const iw = W - padL - padR, ih = H - padT - padB;
  const maxBar = niceMax(Math.max(...bars, 1));
  const maxLine = niceMax(Math.max(...line, 1));
  const step = iw / labels.length;
  const barW = Math.min(24, step * 0.42);
  const yBar = (v: number) => padT + ih - (v / maxBar) * ih;
  const yLine = (v: number) => padT + ih - (v / maxLine) * ih;
  const xCenter = (i: number) => padL + step * i + step / 2;
  const linePts = line.map((v, i) => `${xCenter(i)},${yLine(v)}`).join(" ");
  const ticks = [0, 1, 2, 3, 4];
  const last = labels.length - 1;
  return (
    <div style={{ width: "100%" }}>
      <svg viewBox={`0 0 ${W} ${H}`} style={{ width: "100%", height: "auto", display: "block" }}>
        <defs>
          <linearGradient id="cockpitBar" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#0ea5e9" stopOpacity="0.28" />
          </linearGradient>
          <linearGradient id="cockpitLineFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fbbf24" stopOpacity="0.2" />
            <stop offset="100%" stopColor="#fbbf24" stopOpacity="0" />
          </linearGradient>
        </defs>
        {ticks.map((t) => {
          const y = padT + (ih * t) / 4;
          return (
            <g key={t}>
              <line x1={padL} y1={y} x2={W - padR} y2={y} stroke="rgba(148,163,184,.13)" strokeDasharray="3 4" />
              <text x={padL - 7} y={y + 3.5} textAnchor="end" fontSize="9.5" fill={D.faint}>
                {Math.round(maxBar * (1 - t / 4))}
              </text>
              <text x={W - padR + 7} y={y + 3.5} textAnchor="start" fontSize="9.5" fill="rgba(251,191,36,.7)">
                {Math.round(maxLine * (1 - t / 4))}
              </text>
            </g>
          );
        })}
        <polygon
          points={`${padL},${padT + ih} ${linePts} ${W - padR},${padT + ih}`}
          fill="url(#cockpitLineFill)"
        />
        {bars.map((v, i) => {
          const h = Math.max(1, padT + ih - yBar(v));
          return (
            <rect
              key={i}
              x={padL + step * i + (step - barW) / 2}
              y={yBar(v)}
              width={barW}
              height={h}
              rx={3}
              fill="url(#cockpitBar)"
              opacity={i === last ? 1 : 0.82}
            />
          );
        })}
        <polyline points={linePts} fill="none" stroke="#fbbf24" strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round" />
        {line.map((v, i) => (
          <circle
            key={i}
            cx={xCenter(i)}
            cy={yLine(v)}
            r={i === last ? 4.2 : 2.5}
            fill={i === last ? "#fff7d6" : "#0b1628"}
            stroke="#fbbf24"
            strokeWidth={i === last ? 2.2 : 1.5}
          />
        ))}
        {labels.map((l, i) => (
          <text key={l} x={xCenter(i)} y={H - 8} textAnchor="middle" fontSize="9.5" fill={i === last ? D.sub : D.faint}>
            {l}
          </text>
        ))}
        <text x={xCenter(last)} y={yBar(bars[last]) - 8} textAnchor="middle" fontSize="10" fontWeight="600" fill={D.cyan}>
          ¥{bars[last]}
        </text>
        <text x={xCenter(last) - 2} y={yLine(line[last]) - 10} textAnchor="end" fontSize="10" fontWeight="600" fill={D.amber}>
          {line[last]} 笔
        </text>
      </svg>
    </div>
  );
}

// ---------------------------------------------------------------- 单序列面积图（授权累计）
function AuthAreaChart({ labels, data }: { labels: string[]; data: number[] }) {
  const W = 500, H = 238, padL = 38, padR = 16, padT = 16, padB = 26;
  const iw = W - padL - padR, ih = H - padT - padB;
  const max = niceMax(Math.max(...data, 1) * 1.06);
  const min = Math.floor((Math.min(...data) * 0.82) / 50) * 50;
  const span = Math.max(1, max - min);
  const xAt = (i: number) => padL + (labels.length > 1 ? (i / (labels.length - 1)) * iw : iw / 2);
  const yAt = (v: number) => padT + ih - ((v - min) / span) * ih;
  const pts = data.map((v, i) => `${xAt(i)},${yAt(v)}`).join(" ");
  const ticks = [0, 1, 2, 3];
  const last = data.length - 1;
  const labelStep = 2;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{ width: "100%", height: "auto", display: "block" }}>
      <defs>
        <linearGradient id="authArea" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#2dd4bf" stopOpacity="0.42" />
          <stop offset="60%" stopColor="#2dd4bf" stopOpacity="0.12" />
          <stop offset="100%" stopColor="#2dd4bf" stopOpacity="0.01" />
        </linearGradient>
      </defs>
      {ticks.map((t) => {
        const y = padT + (ih * t) / 3;
        const val = max - (span * t) / 3;
        return (
          <g key={t}>
            <line x1={padL} y1={y} x2={W - padR} y2={y} stroke="rgba(148,163,184,.13)" strokeDasharray="3 4" />
            <text x={padL - 7} y={y + 3.5} textAnchor="end" fontSize="9.5" fill={D.faint}>{Math.round(val)}</text>
          </g>
        );
      })}
      <polygon points={`${xAt(0)},${padT + ih} ${pts} ${xAt(last)},${padT + ih}`} fill="url(#authArea)" />
      <polyline points={pts} fill="none" stroke="#2dd4bf" strokeWidth="2.3" strokeLinejoin="round" strokeLinecap="round" />
      {data.map((v, i) => (
        <circle
          key={i}
          cx={xAt(i)}
          cy={yAt(v)}
          r={i === last ? 4.5 : 2.4}
          fill={i === last ? "#eafff9" : "#0b1628"}
          stroke="#2dd4bf"
          strokeWidth={i === last ? 2.2 : 1.5}
        />
      ))}
      {labels.map((l, i) => (
        i % labelStep === 0 || i === last ? (
          <text key={l} x={xAt(i)} y={H - 8} textAnchor="middle" fontSize="9.5" fill={i === last ? D.sub : D.faint}>{l}</text>
        ) : null
      ))}
      <text x={xAt(last)} y={yAt(data[last]) - 10} textAnchor="end" fontSize="11" fontWeight="700" fill={D.teal}>
        {data[last]} 项
      </text>
    </svg>
  );
}
