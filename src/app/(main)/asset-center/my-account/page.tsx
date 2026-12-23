"use client";

import { useMemo, useState } from "react";
import {
  Wallet, BadgeDollarSign, Banknote, Layers, CircleCheck, Clock, Info, Check,
} from "lucide-react";
import toast from "react-hot-toast";
import { C, Panel, Metric, Table, Tag, Btn, Donut, Legend } from "@/components/production/ui";
import { PageHead, InfoGrid, MiniStat, Empty } from "@/components/asset-center/common";
import {
  MY_ASSETS, ALLOC_RULES, TYPE_TONE, TYPE_LABELS, money,
} from "@/components/asset-center/assetData";

const ACCOUNT = {
  id: "MA-AC-2026-01",
  name: "零数科技数据资产账户",
  org: "零数科技",
  kind: "企业数据资产账户",
  createdAt: "2026-01-06",
  settleCycle: "月结",
  ruleId: "RL-2026-02",
  status: "正常",
};

export default function MyAccountPage() {
  const rule = ALLOC_RULES.find((r) => r.id === ACCOUNT.ruleId) || ALLOC_RULES[1];
  const totalRevenue = MY_ASSETS.reduce((s, a) => s + a.revenue, 0);
  const totalCalls = MY_ASSETS.reduce((s, a) => s + a.calls, 0);

  const [confirmed, setConfirmed] = useState<string[]>(["MA-2026-001", "MA-2026-002", "MA-2026-006"]);

  const rowsData = useMemo(
    () =>
      MY_ASSETS.map((a) => ({
        asset: a,
        rate: totalRevenue > 0 ? (a.revenue / totalRevenue) * 100 : 0,
        confirmed: confirmed.includes(a.id),
      })),
    [confirmed, totalRevenue]
  );

  const confirmOne = (id: string, name: string) => {
    if (confirmed.includes(id)) return;
    setConfirmed((p) => [...p, id]);
    toast.success(`已确认「${name}」的收益贡献与贡献率`);
  };

  const pendingRows = rowsData.filter((r) => !r.confirmed && r.asset.revenue > 0);
  const confirmAll = () => {
    if (!pendingRows.length) return toast.success("所有有收益贡献的资产均已确认");
    setConfirmed((p) => Array.from(new Set([...p, ...pendingRows.map((r) => r.asset.id)])));
    toast.success(`已确认 ${pendingRows.length} 项资产的收益贡献与贡献率`);
  };

  // 账户资产构成（按资产类型数量 + 收益）
  const comp = useMemo(() => {
    const map = new Map<string, { count: number; revenue: number }>();
    MY_ASSETS.forEach((a) => {
      const cur = map.get(a.type) || { count: 0, revenue: 0 };
      map.set(a.type, { count: cur.count + 1, revenue: cur.revenue + a.revenue });
    });
    return Array.from(map.entries()).map(([type, v]) => ({
      label: type, count: v.count, revenue: v.revenue, color: TYPE_TONE[type] || C.sub,
    }));
  }, []);
  const donutData = comp.map((c) => ({ label: c.label, value: c.count, color: c.color }));

  const confirmedRevenue = rowsData.filter((r) => r.confirmed && r.asset.revenue > 0).reduce((s, r) => s + r.asset.revenue, 0);

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100vh", background: C.bg }}>
      <PageHead
        icon={<Wallet size={17} />}
        title="我的资产账户"
        subtitle="数据资产中心 · 数据资产账户 ｜ 展示账户资产构成情况，列示所有关联资产，可确认每个资产对账户收益的贡献与贡献率"
        right={<Tag tone={C.success}>账户状态 · {ACCOUNT.status}</Tag>}
      />

      <div style={{ flex: 1, overflowY: "auto", padding: 16 }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12 }}>
          <Metric icon={<BadgeDollarSign size={15} />} label="账户累计收益" value={`¥${money(totalRevenue)}`} unit="万" tone={C.success} hint="近 12 个月累计" />
          <Metric icon={<Banknote size={15} />} label="贡献率合计" value="100%" tone={C.primary} hint={`已确认 ${confirmedRevenue.toFixed(1)} 万 · 按资产拆分`} />
          <Metric icon={<CircleCheck size={15} />} label="已确认贡献" value={`${rowsData.filter((r) => r.confirmed && r.asset.revenue > 0).length} / ${rowsData.filter((r) => r.asset.revenue > 0).length}`} unit="项" tone={C.teal} hint="有收益贡献的关联资产" />
          <Metric icon={<Layers size={15} />} label="关联资产" value={MY_ASSETS.length} unit="项" tone={C.purple} hint={`累计调用 ${totalCalls.toLocaleString()} 次`} />
        </div>

        <Panel title="账户信息" style={{ marginTop: 12 }}>
          <InfoGrid
            cols={4}
            items={[
              { label: "账户编号", value: ACCOUNT.id },
              { label: "账户名称", value: ACCOUNT.name },
              { label: "所属组织", value: ACCOUNT.org },
              { label: "账户类型", value: ACCOUNT.kind },
              { label: "开户时间", value: ACCOUNT.createdAt },
              { label: "结算周期", value: ACCOUNT.settleCycle },
              { label: "适用分配规则", value: `${rule.name}（${rule.id}）` },
              { label: "分配比例（供 / 平 / 运）", value: `${rule.ownerShare}% / ${rule.platformShare}% / ${rule.operatorShare}%` },
            ]}
          />
        </Panel>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1.25fr", gap: 12, marginTop: 12, alignItems: "start" }}>
          <Panel title="账户资产构成" desc="按资产类型统计数量与收益贡献">
            <div style={{ display: "flex", alignItems: "center", gap: 24, flexWrap: "wrap" }}>
              <Donut data={donutData} size={148} thickness={16} centerValue={`${MY_ASSETS.length} 项`} centerLabel="关联资产" />
              <div style={{ flex: 1, minWidth: 170 }}>
                <Legend data={comp.map((c) => ({ label: `${c.label}（${c.count} 项 · ¥${money(c.revenue)} 万）`, value: c.count, color: c.color }))} />
              </div>
            </div>
            <div style={{ marginTop: 14, padding: "10px 12px", background: C.bg, borderRadius: 7, fontSize: 11.5, color: C.sub, lineHeight: 1.8 }}>
              资产构成按类型分布：共 {comp.length} 类资产写入账户，其中 {comp.filter((c) => c.revenue > 0).length} 类已产生收益；收益贡献按资产成交额占账户总收益比例计算。
            </div>
          </Panel>

          <Panel
            title="收益贡献确认"
            desc="确认每个资产对账户收益的贡献与贡献率；确认后作为收益分配依据"
            extra={
              <Btn size="sm" tone="primary" icon={<Check size={13} />} onClick={confirmAll} disabled={pendingRows.length === 0}>
                {pendingRows.length === 0 ? "已全部确认" : `一键确认（${pendingRows.length}）`}
              </Btn>
            }
          >
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {rowsData.filter((r) => r.asset.revenue > 0).sort((a, b) => b.asset.revenue - a.asset.revenue).map((r) => (
                <div key={r.asset.id} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <div style={{ width: 92, flexShrink: 0 }}>
                    <div style={{ fontSize: 12, color: C.text, fontWeight: 500, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{r.asset.name}</div>
                    <div style={{ fontSize: 10.5, color: C.faint }}>{r.asset.type} · {r.asset.id}</div>
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11.5, marginBottom: 4 }}>
                      <span style={{ color: C.sub }}>贡献 ¥{money(r.asset.revenue)} 万</span>
                      <span style={{ color: C.primary, fontWeight: 600 }}>贡献率 {r.rate.toFixed(1)}%</span>
                    </div>
                    <div style={{ height: 6, background: C.borderSoft, borderRadius: 3, overflow: "hidden" }}>
                      <div style={{ width: `${r.rate}%`, height: "100%", background: TYPE_TONE[r.asset.type], borderRadius: 3 }} />
                    </div>
                  </div>
                  {r.confirmed ? (
                    <Tag tone={C.success}>已确认</Tag>
                  ) : (
                    <Btn size="sm" onClick={() => confirmOne(r.asset.id, r.asset.name)}>确认</Btn>
                  )}
                </div>
              ))}
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10, marginTop: 14 }}>
              <MiniStat label="贡献率合计" value="100%" sub="有收益资产拆分" tone={C.primary} />
              <MiniStat label="已确认收益" value={`¥${money(confirmedRevenue)} 万`} tone={C.success} sub="作为分配基数" />
              <MiniStat label="待确认收益" value={`¥${money(totalRevenue - confirmedRevenue)} 万`} tone={C.warn} sub="确认后计入" />
            </div>
          </Panel>
        </div>

        <Panel title="账户关联资产" desc="列示该账户下所有关联资产及其收益贡献、贡献率与确认状态" style={{ marginTop: 12 }} bodyStyle={{ padding: 0 }}>
          {rowsData.length === 0 ? (
            <Empty text="暂无关联资产" />
          ) : (
            <Table
              head={["资产名称 / 编号", "类型", "领域", "调用量", "收益贡献", "贡献率", "贡献状态", "操作"]}
              widths={["24%", "6%", "9%", "10%", "11%", "16%", "12%", "8%"]}
              rowKey={(i) => rowsData[i].asset.id}
              rows={rowsData.map((r) => [
                <div key="n">
                  <div style={{ fontSize: 12.5, fontWeight: 500 }}>{r.asset.name}</div>
                  <div style={{ fontSize: 11, color: C.faint, marginTop: 2 }}>{r.asset.id} · {r.asset.catalogName}</div>
                </div>,
                <Tag key="t" tone={TYPE_TONE[r.asset.type]}>{r.asset.type}</Tag>,
                <span key="d" style={{ fontSize: 12, color: C.sub }}>{r.asset.domain}</span>,
                <span key="c" style={{ fontSize: 12, color: C.sub }}>{r.asset.calls.toLocaleString()}</span>,
                <span key="rev" style={{ fontSize: 12.5, fontWeight: 600, color: r.asset.revenue > 0 ? C.text : C.faint }}>{r.asset.revenue > 0 ? `¥${money(r.asset.revenue)}万` : "—"}</span>,
                <div key="rate" style={{ display: "flex", alignItems: "center", gap: 7 }}>
                  <div style={{ width: 62 }}>
                    <div style={{ height: 5, background: C.borderSoft, borderRadius: 3, overflow: "hidden" }}>
                      <div style={{ width: `${Math.min(100, r.rate)}%`, height: "100%", background: TYPE_TONE[r.asset.type], borderRadius: 3 }} />
                    </div>
                  </div>
                  <span style={{ fontSize: 12, fontWeight: 600, color: r.rate > 0 ? C.primary : C.faint }}>{r.rate.toFixed(1)}%</span>
                </div>,
                r.asset.revenue <= 0 ? (
                  <Tag key="s" tone={C.faint}>无收益</Tag>
                ) : r.confirmed ? (
                  <Tag key="s" tone={C.success}>已确认</Tag>
                ) : (
                  <Tag key="s" tone={C.warn}>待确认</Tag>
                ),
                r.asset.revenue > 0 && !r.confirmed ? (
                  <span key="a">
                    <Btn size="sm" tone="primary" onClick={() => confirmOne(r.asset.id, r.asset.name)}>确认贡献</Btn>
                  </span>
                ) : (
                  <span key="a" style={{ fontSize: 11.5, color: C.faint }}>{r.asset.revenue <= 0 ? "—" : "已确认"}</span>
                ),
              ])}
            />
          )}
        </Panel>

        <div style={{ marginTop: 12, padding: "10px 14px", background: "#fff", border: `1px solid ${C.border}`, borderRadius: 8, display: "flex", gap: 8, alignItems: "flex-start", fontSize: 11.5, color: C.sub, lineHeight: 1.8 }}>
          <Info size={14} style={{ color: C.faint, flexShrink: 0, marginTop: 3 }} />
          <span>
            贡献率 = 单个资产收益贡献 ÷ 账户累计收益；提交确认后按「{rule.name}」进入收益分配链路（供方 {rule.ownerShare}% / 平台 {rule.platformShare}% / 运营方 {rule.operatorShare}%）。{TYPE_LABELS.note}
          </span>
        </div>
        <div style={{ height: 8 }} />
      </div>
    </div>
  );
}
