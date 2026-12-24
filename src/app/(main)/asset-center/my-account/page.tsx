"use client";

import { useMemo, useState } from "react";
import {
  Wallet, BadgeDollarSign, Banknote, Layers, CircleCheck, Clock, Info, Check,
  ArrowRight, HandCoins, Scale,
} from "lucide-react";
import toast from "react-hot-toast";
import { C, Panel, Metric, Table, Tag, Btn, Donut, Legend } from "@/components/production/ui";
import { PageHead, InfoGrid, MiniStat, Empty, Modal } from "@/components/asset-center/common";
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

type PayoutRow = {
  period: string;
  source: string;
  deal: number;
  owner: number;
  platform: number;
  operator: number;
  status: "已结算" | "待结算";
};

export default function MyAccountPage() {
  const rule = ALLOC_RULES.find((r) => r.id === ACCOUNT.ruleId) || ALLOC_RULES[1];
  const totalRevenue = MY_ASSETS.reduce((s, a) => s + a.revenue, 0);
  const totalCalls = MY_ASSETS.reduce((s, a) => s + a.calls, 0);

  const [confirmed, setConfirmed] = useState<string[]>(["MA-2026-001", "MA-2026-002", "MA-2026-006"]);
  const [chainRow, setChainRow] = useState<PayoutRow | null>(null);

  const revenueSources = MY_ASSETS.filter((a) => a.revenue > 0).sort((a, b) => b.revenue - a.revenue);
  const payouts: PayoutRow[] = [0.3, 0.33, 0.37].map((factor, i) => {
    const deal = Math.round(totalRevenue * factor * 10) / 10;
    const owner = Math.round(deal * (rule.ownerShare / 100) * 10) / 10;
    const platform = Math.round(deal * (rule.platformShare / 100) * 10) / 10;
    const operator = Math.round((deal - owner - platform) * 10) / 10;
    return {
      period: ["2026-09", "2026-10", "2026-11"][i],
      source: revenueSources.slice(0, 2).map((a) => a.name).join("、") || "—",
      deal, owner, platform, operator,
      status: i === 2 ? "待结算" : "已结算",
    };
  });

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

        <Panel
          title="收益分配记录"
          desc="该账户下所有收益来源及其分配结果；点击「链路详情」查看单笔收益从付费归集到账户入账的完整分配链路"
          style={{ marginTop: 12 }}
          bodyStyle={{ padding: 0 }}
        >
          <Table
            head={["结算周期", "收益来源", "当期成交额", `供方 ${rule.ownerShare}%`, `平台 ${rule.platformShare}%`, `运营方 ${rule.operatorShare}%`, "结算状态", "操作"]}
            widths={["9%", "21%", "11%", "11%", "11%", "11%", "10%", "16%"]}
            rowKey={(i) => payouts[i].period}
            rows={payouts.map((r) => [
              <span key="p" style={{ fontSize: 12.5, fontWeight: 600 }}>{r.period}</span>,
              <span key="src" style={{ fontSize: 11.5, color: C.sub, lineHeight: 1.6 }}>{r.source}</span>,
              <span key="d" style={{ fontSize: 12.5, color: C.text }}>¥{money(r.deal)}万</span>,
              <span key="o" style={{ fontSize: 12.5, color: C.success }}>¥{money(r.owner)}万</span>,
              <span key="pl" style={{ fontSize: 12.5, color: C.primary }}>¥{money(r.platform)}万</span>,
              <span key="op" style={{ fontSize: 12.5, color: C.warn }}>¥{money(r.operator)}万</span>,
              <Tag key="s" tone={r.status === "已结算" ? C.success : C.warn}>{r.status}</Tag>,
              <Btn key="a" size="sm" icon={<ArrowRight size={13} />} onClick={() => setChainRow(r)}>链路详情</Btn>,
            ])}
          />
        </Panel>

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

      <Modal
        open={!!chainRow}
        onClose={() => setChainRow(null)}
        title={chainRow ? `收益分配链路详情 · ${chainRow.period}` : "收益分配链路详情"}
        desc={chainRow ? `${ACCOUNT.name}（${ACCOUNT.id}） · ${rule.name} · ${chainRow.status}` : ""}
        width={740}
        footer={<Btn size="sm" tone="primary" onClick={() => setChainRow(null)}>关闭</Btn>}
      >
        {chainRow && (
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10 }}>
              <MiniStat label="结算周期" value={chainRow.period} sub={chainRow.status} tone={C.primary} />
              <MiniStat label="当期成交额" value={`¥${money(chainRow.deal)} 万`} sub={`收益来源：${chainRow.source}`} />
              <MiniStat label="账户入账" value={`¥${money(chainRow.owner)} 万`} sub={`供方分成 ${rule.ownerShare}%`} tone={C.success} />
            </div>
            <div style={{ display: "flex", alignItems: "stretch", gap: 0, overflowX: "auto" }}>
              {[
                { icon: <HandCoins size={14} />, title: "调用方付费归集", amount: `¥${money(chainRow.deal)} 万`, desc: "按调用量与产品定价汇总当期付费" },
                { icon: <Scale size={14} />, title: "计量对账", amount: "调用日志核对", desc: "平台计费引擎生成结算单" },
                { icon: <Wallet size={14} />, title: "按规则分配", amount: `${rule.ownerShare}/${rule.platformShare}/${rule.operatorShare}`, desc: rule.name },
                { icon: <CircleCheck size={14} />, title: "账户入账", amount: `¥${money(chainRow.owner)} 万`, desc: `${ACCOUNT.name} · ${chainRow.status}` },
              ].map((st, i) => (
                <div key={st.title} style={{ display: "flex", alignItems: "center", flex: 1, minWidth: 148 }}>
                  <div style={{ flex: 1, border: `1px solid ${i === 3 ? "#99f6e4" : C.border}`, background: i === 3 ? "#f0fdfa" : "#fff", borderRadius: 8, padding: "10px 10px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                      <span style={{ width: 24, height: 24, borderRadius: 7, background: `${C.primary}12`, color: C.primary, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>{st.icon}</span>
                      <span style={{ fontSize: 11.5, fontWeight: 600, color: C.text }}>{st.title}</span>
                    </div>
                    <div style={{ fontSize: 13.5, fontWeight: 700, color: i === 3 ? C.success : C.text, marginTop: 8 }}>{st.amount}</div>
                    <div style={{ fontSize: 10.5, color: C.faint, marginTop: 4, lineHeight: 1.5 }}>{st.desc}</div>
                  </div>
                  {i < 3 && <span style={{ width: 18, display: "flex", alignItems: "center", justifyContent: "center", color: C.faint, flexShrink: 0 }}><ArrowRight size={13} /></span>}
                </div>
              ))}
            </div>
            <div style={{ border: `1px solid ${C.border}`, borderRadius: 8, overflow: "hidden" }}>
              <Table
                head={["分配对象", "分配比例", "分配金额（万元）", "对应积分", "入账状态"]}
                widths={["28%", "17%", "20%", "18%", "17%"]}
                rowKey={(i) => String(i)}
                rows={[
                  { party: `${ACCOUNT.name}（数据供方）`, share: rule.ownerShare, amount: chainRow.owner },
                  { party: "平台运营方（服务费）", share: rule.platformShare, amount: chainRow.platform },
                  { party: `${ACCOUNT.org}（授权运营方）`, share: rule.operatorShare, amount: chainRow.operator },
                ].map((r) => [
                  <span key="p" style={{ fontSize: 12, color: C.text }}>{r.party}</span>,
                  <span key="s" style={{ fontSize: 12, fontWeight: 600, color: C.primary }}>{r.share}%</span>,
                  <span key="a" style={{ fontSize: 12.5, fontWeight: 600 }}>¥{money(r.amount)}</span>,
                  <span key="pt" style={{ fontSize: 12, color: C.sub }}>{Math.round(r.amount * rule.pointsPerYuan).toLocaleString()} 积分</span>,
                  <Tag key="st" tone={chainRow.status === "已结算" ? C.success : C.warn}>{chainRow.status === "已结算" ? "已入账" : "待结算"}</Tag>,
                ])}
              />
            </div>
            <div style={{ fontSize: 11.5, color: C.sub, lineHeight: 1.85, padding: "8px 12px", background: C.bg, borderRadius: 7 }}>
              追溯说明：该笔收益来源于 {chainRow.source}，自调用方付费 ¥{money(chainRow.deal)} 万起，经计量对账后按「{rule.name}」自动核算并分配；
              供方分成 ¥{money(chainRow.owner)} 万计入本账户（按 {rule.pointsPerYuan} 积分/元折算 {Math.round(chainRow.owner * rule.pointsPerYuan).toLocaleString()} 积分），
              各节点均留存结算单号与时间戳，可逐级追溯。
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
