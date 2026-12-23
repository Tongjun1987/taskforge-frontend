"use client";

import {
  TrendingUp, BadgeDollarSign, Database, Users, ChartBar, Layers, Sparkles, CircleCheck,
} from "lucide-react";
import { C, Panel, Metric, Table, Tag, Columns, LineChart, BarList } from "@/components/production/ui";
import { PageHead } from "@/components/asset-center/common";
import {
  ASSETS, PUBLIC_ASSETS, MY_ASSETS, OPS_TREND, OPS_MONTHS, TOP5_PRODUCTS, money,
} from "@/components/asset-center/assetData";

const pct = (n: number) => `${(n * 100).toFixed(1)}%`;
const growth = (arr: number[]) => ((arr[arr.length - 1] - arr[0]) / arr[0]) * 100;

export default function OperationsPage() {
  const pubCalls = OPS_TREND.map((m) => m.publicCalls);
  const mineCalls = OPS_TREND.map((m) => m.mineCalls);
  const pubDeal = OPS_TREND.map((m) => m.publicDeal);
  const mineDeal = OPS_TREND.map((m) => m.mineDeal);
  const totalCalls = [...pubCalls, ...mineCalls].reduce((s, v) => s + v, 0);
  const totalDeal = [...pubDeal, ...mineDeal].reduce((s, v) => s + v, 0);
  const newAssets = OPS_TREND.map((m) => m.newAssets);
  const newCatalogs = OPS_TREND.map((m) => m.newCatalogs);

  const pubMounted = PUBLIC_ASSETS.filter((a) => a.mount === "已挂接").length;
  const mineMounted = MY_ASSETS.filter((a) => a.mount === "已挂接").length;

  const summaryRows = [
    {
      name: "公共数据资产", count: PUBLIC_ASSETS.length, published: PUBLIC_ASSETS.filter((a) => a.status === "已发布").length,
      mountRate: pct(pubMounted / PUBLIC_ASSETS.length), calls: PUB_CA(pubCalls), deal: PUB_CA(pubDeal),
      growth: growth(pubCalls), dealGrowth: growth(pubDeal),
    },
    {
      name: "我的数据资产", count: MY_ASSETS.length, published: MY_ASSETS.filter((a) => a.status === "已发布").length,
      mountRate: pct(mineMounted / MY_ASSETS.length), calls: PUB_CA(mineCalls), deal: PUB_CA(mineDeal),
      growth: growth(mineCalls), dealGrowth: growth(mineDeal),
    },
    {
      name: "合计", count: ASSETS.length, published: ASSETS.filter((a) => a.status === "已发布").length,
      mountRate: pct((pubMounted + mineMounted) / ASSETS.length), calls: PUB_CA([...pubCalls, ...mineCalls]),
      deal: PUB_CA([...pubDeal, ...mineDeal]), growth: growth([...pubCalls].map((v, i) => v + mineCalls[i])),
      dealGrowth: growth([...pubDeal].map((v, i) => v + mineDeal[i])),
    },
  ];

  const dealCols = OPS_MONTHS.map((label, i) => ({ label, value: pubDeal[i] + mineDeal[i] }));
  const top5 = TOP5_PRODUCTS.map((p, i) => ({
    label: `${p.rank}. ${p.name}`,
    value: p.amount,
    sub: p.category,
    tone: [C.success, C.primary, C.purple, C.info, C.warn][i],
  }));

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100vh", background: C.bg }}>
      <PageHead
        icon={<ChartBar size={17} />}
        title="运营分析"
        subtitle="数据资产中心 · 数据资产运营分析 ｜ 汇总对比 · 成交情况类比 · 成交额 TOP5 产品 · 数据调用量分析 · 资产登记趋势"
        right={<Tag tone={C.success}>统计周期 2026-06 ~ 2026-11</Tag>}
      />

      <div style={{ flex: 1, overflowY: "auto", padding: 16 }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12 }}>
          <Metric icon={<Database size={15} />} label="资产总数" value={ASSETS.length} unit="项" hint={`公共 ${PUBLIC_ASSETS.length} · 我的 ${MY_ASSETS.length}`} tone="#0d9488" />
          <Metric icon={<TrendingUp size={15} />} label="近 6 月累计调用量" value={totalCalls.toLocaleString()} unit="万次" tone={C.primary} hint={`较期初 +${growth([...pubCalls].map((v, i) => v + mineCalls[i])).toFixed(1)}%`} />
          <Metric icon={<BadgeDollarSign size={15} />} label="近 6 月成交额" value={`¥${money(totalDeal)}`} unit="万" tone={C.success} hint={`较期初 +${growth([...pubDeal].map((v, i) => v + mineDeal[i])).toFixed(1)}%`} />
          <Metric icon={<Users size={15} />} label="活跃需方数" value={128} unit="家" tone={C.purple} hint="近 30 日有申请或调用" />
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1.1fr 1fr", gap: 12, marginTop: 12, alignItems: "start" }}>
          <Panel title="汇总数据对比" desc="公共数据资产与我的数据资产在规模、挂接、调用与成交维度的综合对比" bodyStyle={{ padding: 0 }}>
            <Table
              head={["资产类别", "资产数", "已发布", "挂接率", "累计调用量", "累计成交额", "调用环比", "成交环比"]}
              widths={["18%", "9%", "9%", "11%", "14%", "14%", "12%", "13%"]}
              rowKey={(i) => summaryRows[i].name}
              rows={summaryRows.map((r) => [
                <span key="n" style={{ fontSize: 12.5, fontWeight: 600, color: C.text }}>{r.name}</span>,
                <span key="c" style={{ fontSize: 12.5 }}>{r.count} 项</span>,
                <span key="p" style={{ fontSize: 12.5 }}>{r.published}</span>,
                <span key="m" style={{ fontSize: 12.5 }}>{r.mountRate}</span>,
                <span key="cl" style={{ fontSize: 12.5, fontWeight: 600, color: C.primary }}>{r.calls.toLocaleString()} 万次</span>,
                <span key="d" style={{ fontSize: 12.5, fontWeight: 600, color: C.success }}>¥{money(r.deal)} 万</span>,
                <span key="g1" style={{ fontSize: 12, color: r.growth >= 0 ? C.success : C.danger, fontWeight: 600 }}>{r.growth >= 0 ? "↑" : "↓"} {Math.abs(r.growth).toFixed(1)}%</span>,
                <span key="g2" style={{ fontSize: 12, color: r.dealGrowth >= 0 ? C.success : C.danger, fontWeight: 600 }}>{r.dealGrowth >= 0 ? "↑" : "↓"} {Math.abs(r.dealGrowth).toFixed(1)}%</span>,
              ])}
            />
          </Panel>

          <Panel title="成交情况类比" desc="近 6 个月资产成交额合计（公共 + 企业），单位：万元">
            <Columns data={dealCols} height={168} tone={C.success} />
            <div style={{ display: "flex", gap: 16, marginTop: 8, fontSize: 11.5, color: C.sub, flexWrap: "wrap" }}>
              <span>期初 ¥{dealCols[0].value} 万</span>
              <span>期末 ¥{dealCols[dealCols.length - 1].value} 万</span>
              <span style={{ color: C.success, fontWeight: 600 }}>累计增幅 +{growth(dealCols.map((c) => c.value)).toFixed(1)}%</span>
            </div>
          </Panel>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginTop: 12, alignItems: "start" }}>
          <Panel
            title="成交额 TOP5 产品"
            desc="按近 6 个月累计成交额排序，单位：万元"
            extra={<Tag tone={C.success}>TOP5</Tag>}
          >
            <BarList data={top5} unit=" 万" tone={C.success} />
            <div style={{ marginTop: 16, borderTop: `1px solid ${C.borderSoft}`, paddingTop: 12 }}>
              <Table
                head={["产品", "成交额", "成交笔数", "调用量"]}
                widths={["46%", "18%", "18%", "18%"]}
                rowKey={(i) => TOP5_PRODUCTS[i].name}
                rows={TOP5_PRODUCTS.map((p) => [
                  <span key="n" style={{ fontSize: 12, fontWeight: 500 }}>{p.rank}. {p.name}</span>,
                  <span key="a" style={{ fontSize: 12, color: C.success, fontWeight: 600 }}>¥{money(p.amount)}万</span>,
                  <span key="d" style={{ fontSize: 12, color: C.sub }}>{p.deals} 笔</span>,
                  <span key="c" style={{ fontSize: 12, color: C.sub }}>{p.calls} 万次</span>,
                ])}
              />
            </div>
          </Panel>

          <Panel title="数据调用量分析" desc="公共数据资产与企业数据资产月度调用量趋势（万次）">
            <LineChart
              labels={OPS_MONTHS}
              series={[
                { name: "公共数据资产", color: C.primary, data: pubCalls },
                { name: "我的数据资产", color: C.teal, data: mineCalls },
              ]}
              height={230}
              yUnit="万次"
            />
            <div style={{ display: "flex", gap: 18, justifyContent: "center", fontSize: 11.5, color: C.sub, marginTop: 4 }}>
              <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                <span style={{ width: 10, height: 3, borderRadius: 2, background: C.primary, display: "inline-block" }} />公共数据资产
              </span>
              <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                <span style={{ width: 10, height: 3, borderRadius: 2, background: C.teal, display: "inline-block" }} />我的数据资产
              </span>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginTop: 10 }}>
              <div style={{ background: C.bg, borderRadius: 7, padding: "9px 12px" }}>
                <div style={{ fontSize: 11, color: C.faint }}>公共资产 11 月调用量</div>
                <div style={{ fontSize: 15, fontWeight: 700, color: C.primary }}>{pubCalls[pubCalls.length - 1]} 万次 <span style={{ fontSize: 11, color: C.success }}>+{growth(pubCalls).toFixed(1)}%</span></div>
              </div>
              <div style={{ background: C.bg, borderRadius: 7, padding: "9px 12px" }}>
                <div style={{ fontSize: 11, color: C.faint }}>企业资产 11 月调用量</div>
                <div style={{ fontSize: 15, fontWeight: 700, color: C.teal }}>{mineCalls[mineCalls.length - 1]} 万次 <span style={{ fontSize: 11, color: C.success }}>+{growth(mineCalls).toFixed(1)}%</span></div>
              </div>
            </div>
          </Panel>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginTop: 12, alignItems: "start" }}>
          <Panel title="资产登记趋势" desc="近 6 个月新增登记资产与新增编目目录数量">
            <LineChart
              labels={OPS_MONTHS}
              series={[
                { name: "新增资产", color: C.primary, data: newAssets },
                { name: "新增目录", color: C.warn, data: newCatalogs },
              ]}
              height={200}
              yUnit="个"
            />
            <div style={{ display: "flex", gap: 18, justifyContent: "center", fontSize: 11.5, color: C.sub, marginTop: 4 }}>
              <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                <span style={{ width: 10, height: 3, borderRadius: 2, background: C.primary, display: "inline-block" }} />新增资产
              </span>
              <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                <span style={{ width: 10, height: 3, borderRadius: 2, background: C.warn, display: "inline-block" }} />新增目录
              </span>
            </div>
          </Panel>

          <Panel title="运营分析结论" desc="基于以上数据的自动化综合分析" extra={<Sparkles size={14} style={{ color: C.primary }} />}>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {[
                `近 6 个月累计调用量 ${totalCalls.toLocaleString()} 万次，其中公共数据资产 11 月同比增长 ${growth(pubCalls).toFixed(1)}%，是调用增长的主要来源。`,
                `成交额由 6 月的 ¥${dealCols[0].value} 万提升至 11 月的 ¥${dealCols[dealCols.length - 1].value} 万，累计增幅 +${growth(dealCols.map((c) => c.value)).toFixed(1)}%；TOP5 产品贡献成交额 ¥${money(TOP5_PRODUCTS.reduce((s, p) => s + p.amount, 0))} 万。`,
                `资产登记持续加速，11 月新增资产 ${newAssets[newAssets.length - 1]} 项、新增目录 ${newCatalogs[newCatalogs.length - 1]} 个；公共资产挂接率 ${pct(pubMounted / PUBLIC_ASSETS.length)}，建议优先推进未挂接资产（${PUBLIC_ASSETS.length - pubMounted} 项）完成资源挂接。`,
                `我的数据资产中企业数据与人工智能领域增速领先，建议围绕高成交产品（${TOP5_PRODUCTS[0].name}）扩充关联目录与数据产品。`,
              ].map((t, i) => (
                <div key={i} style={{ display: "flex", gap: 8, alignItems: "flex-start", fontSize: 12, color: C.sub, lineHeight: 1.8 }}>
                  <CircleCheck size={14} style={{ color: C.primary, flexShrink: 0, marginTop: 3 }} />
                  <span>{t}</span>
                </div>
              ))}
            </div>
            <div style={{ marginTop: 14, padding: "10px 12px", background: C.primarySoft, borderRadius: 7, fontSize: 11.5, color: "#3730a3", lineHeight: 1.8 }}>
              <strong>建议动作：</strong>优先补齐 4 项未挂接公共数据资产的字段映射，推动「{TOP5_PRODUCTS[1].name}」等高频库表资产提升至 12 月成交目标。
            </div>
          </Panel>
        </div>

        <div style={{ height: 8 }} />
      </div>
    </div>
  );
}

function PUB_CA(arr: number[]): number {
  return arr.reduce((s, v) => s + v, 0);
}
