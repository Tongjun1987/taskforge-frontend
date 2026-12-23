"use client";

import { useMemo, useState } from "react";
import { TrendingUp, Star, ChartBar, Layers, Database, RotateCcw } from "lucide-react";
import { C, Panel, Metric, Table, Tag, Btn, Segmented, BarList } from "@/components/production/ui";
import { PageHead, SearchBox, Empty } from "@/components/asset-center/common";
import { THEME_RANKING, money } from "@/components/asset-center/assetData";

type SortKey = "amount" | "calls" | "assets";

const SORT_LABEL: Record<SortKey, string> = { amount: "按成交额", calls: "按调用量", assets: "按资产数" };
const RANK_TONE = ["#f59e0b", "#64748b", "#b45309"];

export default function RankingPage() {
  const [sortKey, setSortKey] = useState<SortKey>("amount");
  const [kw, setKw] = useState("");

  const sorted = useMemo(() => {
    return THEME_RANKING.filter((t) => !kw.trim() || t.theme.includes(kw.trim()))
      .slice()
      .sort((a, b) => b[sortKey] - a[sortKey]);
  }, [sortKey, kw]);

  const maxVal = Math.max(...sorted.map((t) => t[sortKey]), 1);
  const totalAmount = THEME_RANKING.reduce((s, t) => s + t.amount, 0);
  const totalAssets = THEME_RANKING.reduce((s, t) => s + t.assets, 0);
  const topAmount = [...THEME_RANKING].sort((a, b) => b.amount - a.amount)[0];
  const topCalls = [...THEME_RANKING].sort((a, b) => b.calls - a.calls)[0];

  const barData = sorted.map((t, i) => ({
    label: `${i + 1}. ${t.theme}`,
    value: sortKey === "amount" ? t.amount : sortKey === "calls" ? t.calls : t.assets,
    sub: sortKey === "amount" ? `${t.assets} 项资产 · ${t.demanders} 家需方` : sortKey === "calls" ? `${t.assets} 项资产 · ${t.demanders} 家需方` : `${t.calls} 万次调用`,
    tone: i < 3 ? RANK_TONE[i] : C.primary,
  }));

  const unit = sortKey === "amount" ? " 万" : sortKey === "calls" ? " 万次" : " 项";

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100vh", background: C.bg }}>
      <PageHead
        icon={<ChartBar size={17} />}
        title="数据排行运营分析"
        subtitle="数据资产中心 · 数据资产运营分析 ｜ 统计不同主题间的数据情况并罗列排行"
        right={<Tag tone={C.primary}>共 {THEME_RANKING.length} 个主题</Tag>}
      />

      <div style={{ flex: 1, overflowY: "auto", padding: 16 }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12 }}>
          <Metric icon={<Layers size={15} />} label="覆盖主题领域" value={THEME_RANKING.length} unit="个" hint={`在榜资产 ${totalAssets} 项`} tone="#0d9488" />
          <Metric icon={<Star size={15} />} label="成交额最高主题" value={topAmount.theme} hint={`¥${money(topAmount.amount)} 万`} tone={C.success} />
          <Metric icon={<TrendingUp size={15} />} label="调用量最高主题" value={topCalls.theme} hint={`${topCalls.calls} 万次`} tone={C.primary} />
          <Metric icon={<Database size={15} />} label="主题成交额合计" value={`¥${money(totalAmount)}`} unit="万" tone={C.purple} hint="近 6 个月累计" />
        </div>

        <div
          style={{
            display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap",
            padding: "10px 14px", background: "#fff", border: `1px solid ${C.border}`, borderRadius: 8, marginTop: 12,
          }}
        >
          <Segmented
            value={sortKey}
            onChange={(v) => setSortKey(v)}
            items={[
              { key: "amount", label: "按成交额" },
              { key: "calls", label: "按调用量" },
              { key: "assets", label: "按资产数" },
            ]}
          />
          <SearchBox value={kw} onChange={setKw} placeholder="主题领域名称" w={160} />
          <div style={{ flex: 1 }} />
          <span style={{ fontSize: 11.5, color: C.faint }}>当前排序：{SORT_LABEL[sortKey]}</span>
          <Btn size="sm" icon={<RotateCcw size={13} />} onClick={() => { setSortKey("amount"); setKw(""); }}>重置</Btn>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1.35fr 1fr", gap: 12, marginTop: 12, alignItems: "start" }}>
          <Panel title="主题排行表" desc="按不同主题领域统计资产数、调用量、成交额与需方规模" bodyStyle={{ padding: 0 }}>
            {sorted.length === 0 ? (
              <Empty text="没有匹配的主题" />
            ) : (
              <Table
                head={["排名", "主题领域", "资产数", "调用量（万次）", "成交额（万元）", "需方数", "环比增幅", `占比（${sortKey === "amount" ? "成交额" : sortKey === "calls" ? "调用量" : "资产数"}）`]}
                widths={["52px", "13%", "8%", "15%", "15%", "9%", "11%", "auto"]}
                rowKey={(i) => sorted[i].theme}
                rows={sorted.map((t, i) => [
                  <span
                    key="r"
                    style={{
                      display: "inline-flex", alignItems: "center", justifyContent: "center",
                      width: 22, height: 22, borderRadius: 6, fontSize: 11.5, fontWeight: 700,
                      background: i < 3 ? `${RANK_TONE[i]}1a` : C.bg,
                      color: i < 3 ? RANK_TONE[i] : C.sub,
                    }}
                  >
                    {i + 1}
                  </span>,
                  <span key="t" style={{ fontSize: 12.5, fontWeight: 600, color: C.text }}>{t.theme}</span>,
                  <span key="a" style={{ fontSize: 12, color: C.sub }}>{t.assets} 项</span>,
                  <span key="c" style={{ fontSize: 12.5, fontWeight: 600, color: t === topCalls ? C.primary : C.text }}>{t.calls}</span>,
                  <span key="m" style={{ fontSize: 12.5, fontWeight: 600, color: t === topAmount ? C.success : C.text }}>¥{money(t.amount)}</span>,
                  <span key="d" style={{ fontSize: 12, color: C.sub }}>{t.demanders}</span>,
                  <span key="g" style={{ fontSize: 12, color: C.success, fontWeight: 600 }}>+{t.growth.toFixed(1)}%</span>,
                  <div key="p" style={{ minWidth: 90 }}>
                    <div style={{ fontSize: 11, color: C.sub, marginBottom: 4 }}>{t[sortKey].toLocaleString()}（{((t[sortKey] / maxVal) * 100).toFixed(0)}%）</div>
                    <div style={{ height: 5, borderRadius: 3, background: C.borderSoft, overflow: "hidden" }}>
                      <div style={{ width: `${(t[sortKey] / maxVal) * 100}%`, height: "100%", background: i < 3 ? RANK_TONE[i] : C.primary, borderRadius: 3 }} />
                    </div>
                  </div>,
                ])}
              />
            )}
          </Panel>

          <Panel
            title={`${SORT_LABEL[sortKey]}排行`}
            desc={`不同主题间${sortKey === "amount" ? "成交额" : sortKey === "calls" ? "调用量" : "资产数"}对比`}
            extra={<Tag tone={C.primary}>{sorted.length} 个主题</Tag>}
          >
            <BarList data={barData} unit={unit} tone={C.primary} max={maxVal} />
            <div style={{ marginTop: 16, padding: "10px 12px", background: C.bg, borderRadius: 7, fontSize: 11.5, color: C.sub, lineHeight: 1.8 }}>
              排行说明：数据按主题领域归集，调用量与成交额统计近 6 个月累计值；环比增幅为 11 月较 10 月增幅。成交额 TOP3 主题为
              {" "}
              {[...THEME_RANKING].sort((a, b) => b.amount - a.amount).slice(0, 3).map((t) => t.theme).join("、")}。
            </div>
          </Panel>
        </div>
      </div>
    </div>
  );
}
