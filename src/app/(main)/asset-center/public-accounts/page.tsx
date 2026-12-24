"use client";

import { useMemo, useState } from "react";
import {
  Wallet, Eye, RotateCcw, Database, BadgeDollarSign, ArrowRight,
  CircleCheck, Clock, Scale, HandCoins, Banknote, Layers,
} from "lucide-react";
import { C, Panel, Metric, Table, Tag, Btn, IconBtn, BarList } from "@/components/production/ui";
import { PageHead, Sel, SearchBox, Empty, InfoGrid, MiniStat, Modal } from "@/components/asset-center/common";
import {
  PUBLIC_ACCOUNTS, ALLOC_RULES, ACCOUNT_KIND_TONE, assetOf, accountChain,
  TYPE_TONE, money, type AccountItem,
} from "@/components/asset-center/assetData";

const STATUS_TONE: Record<string, string> = { 正常: "#16a34a", 冻结: "#dc2626" };

export default function PublicAccountsPage() {
  const [kind, setKind] = useState("");
  const [status, setStatus] = useState("");
  const [kw, setKw] = useState("");
  const [detail, setDetail] = useState<AccountItem | null>(null);

  const rows = useMemo(
    () =>
      PUBLIC_ACCOUNTS.filter(
        (a) =>
          (!kind || a.kind === kind) &&
          (!status || a.status === status) &&
          (!kw.trim() || a.name.includes(kw.trim()) || a.id.includes(kw.trim()) || a.org.includes(kw.trim()))
      ),
    [kind, status, kw]
  );

  if (detail) return <AccountDetail acc={detail} onBack={() => setDetail(null)} />;

  const totalAssets = PUBLIC_ACCOUNTS.reduce((s, a) => s + a.assetIds.length, 0);
  const totalRevenue = PUBLIC_ACCOUNTS.reduce((s, a) => s + a.revenue, 0);
  const totalSettled = PUBLIC_ACCOUNTS.reduce((s, a) => s + a.settled, 0);

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100vh", background: C.bg }}>
      <PageHead
        icon={<Wallet size={17} />}
        title="公共数据账户"
        subtitle="数据资产中心 · 数据资产账户 ｜ 展示所有公共数据账户信息，进入详情查看账户关联资产、资产贡献度、收益分配及完整分配链路"
      />

      <div style={{ flex: 1, overflowY: "auto", padding: 16 }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12 }}>
          <Metric icon={<Wallet size={15} />} label="公共数据账户" value={PUBLIC_ACCOUNTS.length} unit="个" hint={`供方 ${PUBLIC_ACCOUNTS.filter((a) => a.kind === "供方账户").length} · 运营 ${PUBLIC_ACCOUNTS.filter((a) => a.kind === "运营账户").length}`} tone="#0d9488" />
          <Metric icon={<Layers size={15} />} label="关联资产" value={totalAssets} unit="项" tone={C.primary} hint="账户名下挂接资产合计" />
          <Metric icon={<BadgeDollarSign size={15} />} label="累计收益" value={`¥${money(totalRevenue)}`} unit="万" tone={C.success} hint="近 6 个月累计" />
          <Metric icon={<Banknote size={15} />} label="待结算金额" value={`¥${money(totalRevenue - totalSettled)}`} unit="万" tone={C.warn} hint="按规则结算周期待拨付" />
        </div>

        <div
          style={{
            display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap",
            padding: "10px 14px", background: "#fff", border: `1px solid ${C.border}`, borderRadius: 8, marginTop: 12,
          }}
        >
          <Sel label="账户类型" value={kind} onChange={setKind} options={["供方账户", "需方账户", "运营账户"]} w={104} />
          <Sel label="状态" value={status} onChange={setStatus} options={["正常", "冻结"]} w={84} />
          <SearchBox value={kw} onChange={setKw} placeholder="账户名称 / 编号 / 所属组织" w={200} />
          <div style={{ flex: 1 }} />
          <span style={{ fontSize: 11.5, color: C.faint }}>已筛出 {rows.length} / {PUBLIC_ACCOUNTS.length}</span>
          <Btn size="sm" icon={<RotateCcw size={13} />} onClick={() => { setKind(""); setStatus(""); setKw(""); }}>重置</Btn>
        </div>

        <Panel title="公共数据账户列表" desc="点击行进入账户详情，查看关联资产、资产贡献度、收益分配与完整收益分配链路" style={{ marginTop: 12 }} bodyStyle={{ padding: 0 }}>
          {rows.length === 0 ? (
            <Empty text="暂无匹配的账户" />
          ) : (
            <Table
              head={["账户编号", "账户名称", "所属组织", "账户类型", "关联资产", "资产贡献度", "累计收益", "已结算", "结算周期", "状态", "操作"]}
              widths={["10%", "22%", "14%", "9%", "8%", "9%", "11%", "10%", "7%", "6%", "5%"]}
              rowKey={(i) => rows[i].id}
              onRowClick={(i) => setDetail(rows[i])}
              rows={rows.map((a) => [
                <span key="id" style={{ fontSize: 12, color: C.sub }}>{a.id}</span>,
                <div key="n">
                  <div style={{ fontSize: 12.5, fontWeight: 500 }}>{a.name}</div>
                  <div style={{ fontSize: 11, color: C.faint, marginTop: 2 }}>开户 {a.createdAt}</div>
                </div>,
                <span key="o" style={{ fontSize: 12, color: C.sub }}>{a.org}</span>,
                <Tag key="k" tone={ACCOUNT_KIND_TONE[a.kind]}>{a.kind}</Tag>,
                <span key="as" style={{ fontSize: 12.5 }}>{a.assetIds.length} 项</span>,
                <div key="c" style={{ display: "flex", alignItems: "center", gap: 7 }}>
                  <div style={{ width: 46 }}>
                    <div style={{ height: 5, background: C.borderSoft, borderRadius: 3, overflow: "hidden" }}>
                      <div style={{ width: `${Math.min(100, a.contribution * 2.5)}%`, height: "100%", background: C.primary, borderRadius: 3 }} />
                    </div>
                  </div>
                  <span style={{ fontSize: 12, fontWeight: 600, color: C.primary }}>{a.contribution}%</span>
                </div>,
                <span key="r" style={{ fontSize: 12.5, fontWeight: 600, color: C.success }}>¥{money(a.revenue)}万</span>,
                <span key="s" style={{ fontSize: 12, color: C.sub }}>¥{money(a.settled)}万</span>,
                <span key="cy" style={{ fontSize: 12, color: C.sub }}>{a.settleCycle}</span>,
                <Tag key="st" tone={STATUS_TONE[a.status]}>{a.status}</Tag>,
                <span key="a" onClick={(e) => e.stopPropagation()}>
                  <IconBtn size="sm" tone="primary" icon={<Eye size={13} />} label="查看账户详情" onClick={() => setDetail(a)} />
                </span>,
              ])}
            />
          )}
        </Panel>
      </div>
    </div>
  );
}

// ================================================================ 账户详情
function AccountDetail({ acc, onBack }: { acc: AccountItem; onBack: () => void }) {
  const chain = accountChain(acc, ALLOC_RULES.find((r) => r.id === acc.ruleId));
  const assets = acc.assetIds.map(assetOf).filter(Boolean) as NonNullable<ReturnType<typeof assetOf>>[];
  const totalAssetRevenue = assets.reduce((s, a) => s + a.revenue, 0);
  const contrib = assets.map((a) => ({
    asset: a,
    rate: totalAssetRevenue > 0 ? (a.revenue / totalAssetRevenue) * 100 : 0,
  }));
  const contribBars = contrib.map((c) => ({
    label: c.asset.name,
    value: Math.round(c.rate * 10) / 10,
    sub: `¥${money(c.asset.revenue)}万`,
    tone: TYPE_TONE[c.asset.type],
  }));

  // 收益分配（近 3 个结算周期，确定性拆分）
  const payout = [0, 1, 2].map((i) => {
    const factor = [0.3, 0.33, 0.37][i];
    const deal = Math.round(acc.revenue * factor * 10) / 10;
    const owner = Math.round(deal * (chain.rule.ownerShare / 100) * 10) / 10;
    const platform = Math.round(deal * (chain.rule.platformShare / 100) * 10) / 10;
    const operator = Math.round((deal - owner - platform) * 10) / 10;
    return { period: ["2026-09", "2026-10", "2026-11"][i], deal, owner, platform, operator, status: i === 2 ? "待结算" : "已结算" };
  });

  const kindColor = ACCOUNT_KIND_TONE[acc.kind];
  const topStep = chain.gross || 0;
  const [chainPeriod, setChainPeriod] = useState<(typeof payout)[number] | null>(null);

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100vh", background: C.bg }}>
      <header style={{ background: "#fff", borderBottom: `1px solid ${C.border}`, padding: "12px 20px", display: "flex", alignItems: "center", gap: 14, flexShrink: 0 }}>
        <Btn size="sm" onClick={onBack} icon={<ArrowRight size={13} style={{ transform: "rotate(180deg)" }} />}>返回列表</Btn>
        <span style={{ width: 34, height: 34, borderRadius: 9, background: `${kindColor}14`, color: kindColor, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Wallet size={17} />
        </span>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            <h1 style={{ margin: 0, fontSize: 17, fontWeight: 700, color: C.text }}>{acc.name}</h1>
            <Tag tone={kindColor}>{acc.kind}</Tag>
            <Tag tone={STATUS_TONE[acc.status]}>{acc.status}</Tag>
          </div>
          <div style={{ fontSize: 12, color: C.sub, marginTop: 4 }}>{acc.id} · {acc.org} · 开户 {acc.createdAt} · 结算周期 {acc.settleCycle}</div>
        </div>
      </header>

      <div style={{ flex: 1, overflowY: "auto", padding: 16 }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12 }}>
          <Metric icon={<Layers size={15} />} label="关联资产" value={assets.length} unit="项" tone="#0d9488" hint={`账户贡献度 ${acc.contribution}%`} />
          <Metric icon={<BadgeDollarSign size={15} />} label="累计收益" value={`¥${money(acc.revenue)}`} unit="万" tone={C.success} hint="近 6 个月累计" />
          <Metric icon={<Banknote size={15} />} label="已结算" value={`¥${money(acc.settled)}`} unit="万" tone={C.primary} hint="按结算周期已拨付" />
          <Metric icon={<Clock size={15} />} label="待结算" value={`¥${money(acc.revenue - acc.settled)}`} unit="万" tone={C.warn} hint="下期结算日拨付" />
        </div>

        <Panel title="账户信息" style={{ marginTop: 12 }}>
          <InfoGrid
            items={[
              { label: "账户编号", value: acc.id },
              { label: "账户名称", value: acc.name },
              { label: "所属组织", value: acc.org },
              { label: "账户类型", value: <Tag tone={kindColor}>{acc.kind}</Tag> },
              { label: "结算周期", value: acc.settleCycle },
              { label: "状态", value: <Tag tone={STATUS_TONE[acc.status]}>{acc.status}</Tag> },
              { label: "适用分配规则", value: `${chain.rule.name}（${chain.rule.id}）` },
              { label: "规则比例（供 / 平 / 运）", value: `${chain.rule.ownerShare}% / ${chain.rule.platformShare}% / ${chain.rule.operatorShare}%` },
              { label: "积分转换比例", value: `1 元 = ${chain.rule.pointsPerYuan} 积分` },
              { label: "开户时间", value: acc.createdAt },
              { label: "资产贡献度", value: `${acc.contribution}%` },
            ]}
          />
        </Panel>

        <div style={{ display: "grid", gridTemplateColumns: "1.3fr 1fr", gap: 12, marginTop: 12, alignItems: "start" }}>
          <Panel title="关联资产" desc="账户名下关联的数据资产及其调用、成交情况" bodyStyle={{ padding: 0 }}>
            {assets.length === 0 ? (
              <Empty text="该账户为运营账户，不直接关联具体资产，按分配规则参与收益分成" />
            ) : (
              <Table
                head={["资产名称 / 编号", "类型", "共享类型", "调用量", "成交额", "贡献率"]}
                widths={["34%", "9%", "14%", "11%", "15%", "17%"]}
                rowKey={(i) => assets[i].id}
                rows={contrib.map(({ asset: a, rate }) => [
                  <div key="n">
                    <div style={{ fontSize: 12.5, fontWeight: 500 }}>{a.name}</div>
                    <div style={{ fontSize: 11, color: C.faint, marginTop: 2 }}>{a.id} · {a.catalogName}</div>
                  </div>,
                  <Tag key="t" tone={TYPE_TONE[a.type]}>{a.type}</Tag>,
                  <span key="s" style={{ fontSize: 12, color: C.sub }}>{a.share}</span>,
                  <span key="c" style={{ fontSize: 12, color: C.sub }}>{a.calls.toLocaleString()}</span>,
                  <span key="r" style={{ fontSize: 12.5, fontWeight: 600, color: C.success }}>¥{money(a.revenue)}万</span>,
                  <div key="p" style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <div style={{ width: 48 }}>
                      <div style={{ height: 5, background: C.borderSoft, borderRadius: 3, overflow: "hidden" }}>
                        <div style={{ width: `${rate}%`, height: "100%", background: C.primary, borderRadius: 3 }} />
                      </div>
                    </div>
                    <span style={{ fontSize: 12, fontWeight: 600, color: C.primary }}>{rate.toFixed(1)}%</span>
                  </div>,
                ])}
              />
            )}
          </Panel>

          <Panel title="资产贡献度" desc="各关联资产对账户收益的贡献占比">
            {contribBars.length === 0 ? (
              <div style={{ fontSize: 12, color: C.faint, lineHeight: 1.8 }}>
                运营账户按分配规则获取运营方分成，不按单资产贡献度拆分。当前适用规则「{chain.rule.name}」，运营方分成比例 {chain.rule.operatorShare}%。
              </div>
            ) : (
              <>
                <BarList data={contribBars} unit="%" tone={C.primary} />
                <div style={{ marginTop: 14, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                  <MiniStat label="最高贡献资产" value={contrib.slice().sort((a, b) => b.rate - a.rate)[0]?.asset.name.slice(0, 12) + "…"} sub={`${Math.max(...contrib.map((c) => c.rate)).toFixed(1)}%`} tone={C.primary} />
                  <MiniStat label="账户贡献度" value={`${acc.contribution}%`} sub="占平台总收益比重" tone={C.success} />
                </div>
              </>
            )}
          </Panel>
        </div>

        <Panel title="收益分配记录" desc={`按「${chain.rule.name}」比例拆分，单位：万元；点击「链路详情」查看该笔收益的完整分配链路`} style={{ marginTop: 12 }} bodyStyle={{ padding: 0 }}>
          <Table
            head={["结算周期", "成交额", `供方 ${chain.rule.ownerShare}%`, `平台 ${chain.rule.platformShare}%`, `运营方 ${chain.rule.operatorShare}%`, "结算状态", "操作"]}
            widths={["13%", "14%", "15%", "14%", "14%", "13%", "17%"]}
            rowKey={(i) => payout[i].period}
            rows={payout.map((p) => [
              <span key="p" style={{ fontSize: 12.5, fontWeight: 600 }}>{p.period}</span>,
              <span key="d" style={{ fontSize: 12.5, color: C.text }}>¥{money(p.deal)}</span>,
              <span key="o" style={{ fontSize: 12.5, color: C.success }}>¥{money(p.owner)}</span>,
              <span key="pl" style={{ fontSize: 12.5, color: C.primary }}>¥{money(p.platform)}</span>,
              <span key="op" style={{ fontSize: 12.5, color: C.warn }}>¥{money(p.operator)}</span>,
              <Tag key="s" tone={p.status === "已结算" ? C.success : C.warn}>{p.status}</Tag>,
              <Btn key="a" size="sm" icon={<ArrowRight size={13} />} onClick={() => setChainPeriod(p)}>链路详情</Btn>,
            ])}
          />
        </Panel>

        <Panel
          title="完整收益分配链路"
          desc={`${chain.rule.name} · ${chain.rule.settleCycle} · 供方 ${chain.rule.ownerShare}% / 平台 ${chain.rule.platformShare}% / 运营方 ${chain.rule.operatorShare}%`}
          style={{ marginTop: 12 }}
        >
          <div style={{ display: "flex", alignItems: "stretch", gap: 0, overflowX: "auto" }}>
            {[
              { icon: <HandCoins size={15} />, title: "调用方付费归集", amount: `¥${money(chain.gross)} 万`, desc: "按调用量与产品定价汇总当期付费" },
              { icon: <Scale size={15} />, title: "计量对账", amount: "调用日志核对", desc: "平台计费引擎生成结算单" },
              { icon: <Wallet size={15} />, title: "按规则分配", amount: `${chain.rule.ownerShare}/${chain.rule.platformShare}/${chain.rule.operatorShare}`, desc: chain.rule.name },
              { icon: <CircleCheck size={15} />, title: "账户入账", amount: `¥${money(acc.revenue)} 万`, desc: `${acc.name} · ${acc.settleCycle}` },
            ].map((s, i) => (
              <div key={s.title} style={{ display: "flex", alignItems: "center", flex: 1, minWidth: 180 }}>
                <div style={{ flex: 1, border: `1px solid ${i === 3 ? "#99f6e4" : C.border}`, background: i === 3 ? "#f0fdfa" : "#fff", borderRadius: 8, padding: "12px 12px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
                    <span style={{ width: 26, height: 26, borderRadius: 7, background: `${C.primary}12`, color: C.primary, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>{s.icon}</span>
                    <span style={{ fontSize: 12, fontWeight: 600, color: C.text }}>{s.title}</span>
                  </div>
                  <div style={{ fontSize: 15, fontWeight: 700, color: i === 3 ? C.success : C.text, marginTop: 9 }}>{s.amount}</div>
                  <div style={{ fontSize: 11, color: C.faint, marginTop: 4, lineHeight: 1.6 }}>{s.desc}</div>
                </div>
                {i < 3 && <span style={{ width: 22, display: "flex", alignItems: "center", justifyContent: "center", color: C.faint, flexShrink: 0 }}><ArrowRight size={14} /></span>}
              </div>
            ))}
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10, marginTop: 14 }}>
            <MiniStat label={`供方分成（${chain.rule.ownerShare}%）`} value={`¥${money(chain.owner)} 万`} tone={C.success} sub="拨付至数据供方账户" />
            <MiniStat label={`平台服务费（${chain.rule.platformShare}%）`} value={`¥${money(chain.platform)} 万`} tone={C.primary} sub="平台运营与合规审计成本" />
            <MiniStat label={`运营方分成（${chain.rule.operatorShare}%）`} value={`¥${money(chain.operator)} 万`} tone={C.warn} sub="授权运营主体收益" />
          </div>

          <div style={{ marginTop: 12 }}>
            <div style={{ display: "flex", height: 8, borderRadius: 5, overflow: "hidden", background: C.borderSoft }}>
              <span style={{ width: `${chain.rule.ownerShare}%`, background: C.success }} />
              <span style={{ width: `${chain.rule.platformShare}%`, background: C.primary }} />
              <span style={{ width: `${chain.rule.operatorShare}%`, background: C.warn }} />
            </div>
            <div style={{ marginTop: 8, fontSize: 11.5, color: C.faint, lineHeight: 1.7 }}>
              分配链路数据说明：当期归集总额 ¥{money(chain.gross)} 万（= 账户累计收益 ¥{money(acc.revenue)} 万 ÷ 供方分成比例 {chain.rule.ownerShare}%）；共 {topStep > 0 ? 4 : 0} 个节点全程留痕，可追溯至每笔调用与结算单。
            </div>
          </div>
        </Panel>

        <div style={{ height: 8 }} />
      </div>

      <Modal
        open={!!chainPeriod}
        onClose={() => setChainPeriod(null)}
        title={chainPeriod ? `收益分配链路详情 · ${chainPeriod.period}` : "收益分配链路详情"}
        desc={chainPeriod ? `${acc.name}（${acc.id}） · ${chain.rule.name} · ${chainPeriod.status}` : ""}
        width={720}
        footer={<Btn size="sm" tone="primary" onClick={() => setChainPeriod(null)}>关闭</Btn>}
      >
        {chainPeriod && (
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div style={{ display: "flex", alignItems: "stretch", gap: 0, overflowX: "auto" }}>
              {[
                { title: "调用方付费归集", amount: `¥${money(chainPeriod.deal)} 万`, desc: "按调用量与产品定价汇总当期付费" },
                { title: "计量对账", amount: "调用日志核对", desc: "平台计费引擎生成结算单" },
                { title: "按规则分配", amount: `${chain.rule.ownerShare}/${chain.rule.platformShare}/${chain.rule.operatorShare}`, desc: chain.rule.name },
                { title: "账户入账", amount: `¥${money(chainPeriod.owner)} 万`, desc: `${acc.name} · ${chainPeriod.status}` },
              ].map((st, i) => (
                <div key={st.title} style={{ display: "flex", alignItems: "center", flex: 1, minWidth: 140 }}>
                  <div style={{ flex: 1, border: `1px solid ${i === 3 ? "#99f6e4" : C.border}`, background: i === 3 ? "#f0fdfa" : "#fff", borderRadius: 8, padding: "10px 10px" }}>
                    <div style={{ fontSize: 11, color: C.faint }}>STEP {i + 1}</div>
                    <div style={{ fontSize: 12, fontWeight: 600, color: C.text, marginTop: 3 }}>{st.title}</div>
                    <div style={{ fontSize: 13, fontWeight: 700, color: i === 3 ? C.success : C.text, marginTop: 6 }}>{st.amount}</div>
                    <div style={{ fontSize: 10.5, color: C.faint, marginTop: 4, lineHeight: 1.5 }}>{st.desc}</div>
                  </div>
                  {i < 3 && <span style={{ width: 18, display: "flex", alignItems: "center", justifyContent: "center", color: C.faint, flexShrink: 0 }}><ArrowRight size={13} /></span>}
                </div>
              ))}
            </div>
            <div style={{ border: `1px solid ${C.border}`, borderRadius: 8, overflow: "hidden" }}>
              <Table
                head={["分配对象", "分配比例", "分配金额（万元）", "入账状态"]}
                widths={["30%", "20%", "28%", "22%"]}
                rowKey={(i) => String(i)}
                rows={[
                  { party: `${acc.org}（数据供方）`, share: `${chain.rule.ownerShare}%`, amount: chainPeriod.owner },
                  { party: "平台运营方", share: `${chain.rule.platformShare}%`, amount: chainPeriod.platform },
                  { party: "授权运营方", share: `${chain.rule.operatorShare}%`, amount: chainPeriod.operator },
                ].map((r) => [
                  <span key="p" style={{ fontSize: 12, color: C.text }}>{r.party}</span>,
                  <span key="s" style={{ fontSize: 12, fontWeight: 600, color: C.primary }}>{r.share}</span>,
                  <span key="a" style={{ fontSize: 12.5, fontWeight: 600 }}>¥{money(r.amount)}</span>,
                  <Tag key="st" tone={chainPeriod.status === "已结算" ? C.success : C.warn}>{chainPeriod.status === "已结算" ? "已入账" : chainPeriod.status}</Tag>,
                ])}
              />
            </div>
            <div style={{ fontSize: 11.5, color: C.sub, lineHeight: 1.85, padding: "8px 12px", background: C.bg, borderRadius: 7 }}>
              追溯说明：该笔分配自调用方付费 ¥{money(chainPeriod.deal)} 万起，经计量对账后按「{chain.rule.name}」拆分（供方 {chain.rule.ownerShare}% / 平台 {chain.rule.platformShare}% / 运营方 {chain.rule.operatorShare}%），
              供方分成 ¥{money(chainPeriod.owner)} 万入账至「{acc.name}」，资产贡献度与积分折算（1 元 = {chain.rule.pointsPerYuan} 积分）同步记录。
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
