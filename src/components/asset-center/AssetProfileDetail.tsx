"use client";

import { useState, type ReactNode } from "react";
import toast from "react-hot-toast";
import {
  ArrowLeft, Database, GitBranch, History, Shield, KeyRound,
  CircleCheck, Clock, ArrowRight, Table2, Tags,
  Activity, BadgeDollarSign, FileText, Download, Eye, HandCoins, Wallet, Scale, ReceiptText,
} from "lucide-react";
import { C, Panel, Tag, Table, Btn, Bar } from "@/components/production/ui";
import {
  type AssetItem, type DistributionRow,
  rightsOf, auditStepsOf, lineageOf, lifecycleOf, securityOf,
  qualityScoreOf, TYPE_TONE, SHARE_TONE, STATUS_TONE, MOUNT_TONE, money,
  basicExtOf, callStatsOf, revenueCalcOf, distributionOf, authorizationOf,
} from "./assetData";
import { InfoGrid, MiniStat, Modal, Empty, downloadCsv } from "./common";

type PKey =
  | "basic" | "rights" | "audit" | "lineage" | "lifecycle" | "security"
  | "calls" | "revenue" | "distribution";

const TABS: { key: PKey; label: string }[] = [
  { key: "basic", label: "基本信息" },
  { key: "rights", label: "三权信息" },
  { key: "audit", label: "审核信息" },
  { key: "lineage", label: "血缘图谱" },
  { key: "lifecycle", label: "生命周期" },
  { key: "security", label: "安全图谱" },
  { key: "calls", label: "调用记录" },
  { key: "revenue", label: "收益计算结果" },
  { key: "distribution", label: "收益分配结果" },
];

const AUTH_TONE: Record<string, string> = { 生效中: C.success, 待生效: C.warn, 已终止: C.faint };

const STATE_TONE: Record<string, string> = {
  通过: C.success, 审核中: C.warn, 已下线: C.faint, 未开始: C.faint, 完成: C.success, 进行中: C.primary, 待处理: C.warn, 已终止: C.danger,
  待核算: C.warn, 已核算: C.primary, 已确认: C.success, 待分配: C.warn, 已分配: C.success, 待结算: C.warn,
};

export default function AssetProfileDetail({
  asset,
  onBack,
  actions,
  initialTab = "basic",
}: {
  asset: AssetItem;
  onBack: () => void;
  actions?: ReactNode;
  initialTab?: PKey;
}) {
  const [tab, setTab] = useState<PKey>(initialTab);

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100vh", background: C.bg }}>
      {/* 页头 */}
      <header
        style={{
          background: "#fff",
          borderBottom: `1px solid ${C.border}`,
          padding: "12px 20px",
          display: "flex",
          alignItems: "flex-start",
          gap: 14,
          flexShrink: 0,
        }}
      >
        <Btn size="sm" icon={<ArrowLeft size={13} />} onClick={onBack}>
          返回列表
        </Btn>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            <h1 style={{ fontSize: 17, fontWeight: 700, color: C.text, margin: 0 }}>{asset.name}</h1>
            <Tag tone={TYPE_TONE[asset.type]}>{asset.type}</Tag>
            <Tag tone={SHARE_TONE[asset.share]}>{asset.share}</Tag>
            <Tag tone={STATUS_TONE[asset.status]}>{asset.status}</Tag>
            <Tag tone={MOUNT_TONE[asset.mount]}>{asset.mount}</Tag>
          </div>
          <div style={{ fontSize: 12, color: C.sub, marginTop: 5 }}>
            {asset.id} · {asset.catalogName} · {asset.owner} · 更新于 {asset.updatedAt}
          </div>
        </div>
        {actions && <div style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}>{actions}</div>}
      </header>

      {/* Tab 条 */}
      <div
        style={{
          display: "flex",
          gap: 2,
          padding: "0 20px",
          background: "#fff",
          borderBottom: `1px solid ${C.border}`,
          flexShrink: 0,
          overflowX: "auto",
        }}
      >
        {TABS.map((t) => {
          const on = tab === t.key;
          return (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              style={{
                border: "none",
                background: "transparent",
                padding: "11px 14px",
                fontSize: 13,
                fontWeight: on ? 600 : 400,
                color: on ? C.primary : C.sub,
                borderBottom: `2px solid ${on ? C.primary : "transparent"}`,
                cursor: "pointer",
                whiteSpace: "nowrap",
              }}
            >
              {t.label}
            </button>
          );
        })}
      </div>

      <div style={{ flex: 1, overflowY: "auto", padding: 16 }}>
        {tab === "basic" && <BasicTab a={asset} />}
        {tab === "rights" && <RightsTab a={asset} />}
        {tab === "audit" && <AuditTab a={asset} />}
        {tab === "lineage" && <LineageTab a={asset} />}
        {tab === "lifecycle" && <LifecycleTab a={asset} />}
        {tab === "security" && <SecurityTab a={asset} />}
        {tab === "calls" && <CallsTab a={asset} />}
        {tab === "revenue" && <RevenueTab a={asset} />}
        {tab === "distribution" && <DistributionTab a={asset} />}
      </div>
    </div>
  );
}

// ================================================================ 基本信息
function BasicTab({ a }: { a: AssetItem }) {
  const ext = basicExtOf(a);
  const [preview, setPreview] = useState(false);
  const quality = qualityScoreOf(a);
  const reportRows: (string | number)[][] = [
    ["资产编号", a.id],
    ["资产名称", a.name],
    ["报告编号", ext.reportNo],
    ["资产目录", `${a.catalogName}（${a.catalogId}）`],
    ["业务项名称", a.bizItem],
    ["登记日期", a.registeredAt],
    ["数据来源", ext.source],
    ["数据更新周期", ext.updateCycle],
    ["权利获得方式", ext.rightMode],
    ["权利类型", ext.rightType],
    ["数据类型", ext.dataType],
    ["数据结构", ext.structure],
    ["数据库种类", ext.dbKind],
    ["数据规模", `${a.records.toLocaleString()} 条 / ${a.size}`],
    ["共享类型", a.share],
    ["是否挂接", a.mount],
    ["发布状态", a.status],
    ["数据供方", a.owner],
    ["所属租户", a.tenant],
    ["存储路径", a.path],
    ["数据路径 ID", a.pathId],
    ["质量评分", `${quality} 分`],
    ["累计调用量", `${a.calls.toLocaleString()} 次`],
    ["累计成交额", `¥${money(a.revenue)} 万`],
    ["成交笔数", `${a.dealCount} 笔`],
    ["资产描述", a.desc],
  ];
  const downloadReport = () => {
    downloadCsv(`${a.name}-资产登记报告.csv`, ["项目", "内容"], reportRows);
    toast.success("资产登记报告已下载");
  };
  return (
    <>
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12 }}>
          <MiniStat label="数据规模" value={`${a.records.toLocaleString()} 条`} sub={a.size} />
          <MiniStat label="累计调用量" value={a.calls.toLocaleString()} tone={C.primary} sub="近 12 个月" />
          <MiniStat label="累计成交额" value={`¥${money(a.revenue)} 万`} tone={C.success} sub={`${a.dealCount} 笔成交`} />
          <MiniStat label="质量评分" value={`${quality} 分`} tone={C.warn} sub="六大质量维度加权" />
        </div>

        <Panel
          title="基本信息"
          desc="资产登记与编目信息，由数据资源中心统一维护；可预览或下载资产登记报告"
          extra={
            <div style={{ display: "flex", gap: 8 }}>
              <Btn size="sm" icon={<Eye size={13} />} onClick={() => setPreview(true)}>预览报告</Btn>
              <Btn size="sm" tone="primary" icon={<Download size={13} />} onClick={downloadReport}>下载报告</Btn>
            </div>
          }
        >
          <InfoGrid
            cols={3}
            items={[
              { label: "资产编号", value: a.id },
              { label: "资产名称", value: a.name },
              { label: "报告编号", value: ext.reportNo },
              { label: "资产目录", value: `${a.catalogName}（${a.catalogId}）` },
              { label: "业务项名称", value: a.bizItem },
              { label: "登记日期", value: a.registeredAt },
              { label: "数据来源", value: ext.source },
              { label: "数据更新周期", value: ext.updateCycle },
              { label: "权利获得方式", value: ext.rightMode },
              { label: "权利类型", value: ext.rightType },
              { label: "数据类型", value: ext.dataType },
              { label: "数据结构", value: ext.structure },
              { label: "数据库种类", value: ext.dbKind },
              { label: "数据规模", value: `${a.records.toLocaleString()} 条 / ${a.size}` },
              { label: "共享类型", value: a.share },
              { label: "是否挂接", value: a.mount },
              { label: "发布状态", value: a.status },
              { label: "数据供方", value: a.owner },
              { label: "责任部门", value: a.dept },
              { label: "所属租户", value: a.tenant },
              { label: "最近更新", value: a.updatedAt },
              { label: "数据路径 ID", value: a.pathId },
              { label: "存储路径", value: a.path, span: 2 },
              { label: "资产描述", value: a.desc, span: 3 },
              { label: "标签", value: <span style={{ display: "inline-flex", gap: 5, flexWrap: "wrap" }}>{a.tags.map((t) => <Tag key={t} tone={C.teal}>{t}</Tag>)}</span> },
            ]}
          />
        </Panel>
      </div>

      <Modal
        open={preview}
        onClose={() => setPreview(false)}
        title={`资产登记报告 · ${a.name}`}
        desc={`报告编号 ${ext.reportNo} · 生成日期 ${a.updatedAt}`}
        width={720}
        footer={
          <>
            <Btn size="sm" icon={<Download size={13} />} onClick={downloadReport}>下载报告</Btn>
            <Btn size="sm" tone="primary" onClick={() => setPreview(false)}>关闭预览</Btn>
          </>
        }
      >
        <div style={{ border: `1px solid ${C.border}`, borderRadius: 10, overflow: "hidden" }}>
          <div style={{ padding: "16px 18px", background: "linear-gradient(135deg,#0f766e,#0891b2)", color: "#fff" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
              <FileText size={18} />
              <span style={{ fontSize: 15, fontWeight: 700 }}>数据资源登记报告</span>
              <span style={{ marginLeft: "auto", fontSize: 11, opacity: 0.85 }}>{ext.reportNo}</span>
            </div>
            <div style={{ fontSize: 12, opacity: 0.9, marginTop: 7 }}>{a.name}（{a.id}） · {a.catalogName} · {a.owner}</div>
          </div>
          <div style={{ padding: 16, background: "#fff" }}>
            <InfoGrid
              cols={2}
              items={[
                { label: "登记日期", value: a.registeredAt },
                { label: "数据更新周期", value: ext.updateCycle },
                { label: "数据来源", value: ext.source },
                { label: "权利获得方式", value: ext.rightMode },
                { label: "权利类型", value: ext.rightType },
                { label: "数据类型 / 结构", value: `${ext.dataType} · ${ext.structure}` },
                { label: "数据库种类", value: ext.dbKind },
                { label: "数据规模", value: `${a.records.toLocaleString()} 条 / ${a.size}` },
                { label: "共享类型 / 挂接", value: `${a.share} · ${a.mount}` },
                { label: "发布状态", value: a.status },
              ]}
            />
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 10, marginTop: 14 }}>
              <MiniStat label="质量评分" value={`${quality} 分`} tone={C.warn} />
              <MiniStat label="累计调用" value={a.calls.toLocaleString()} tone={C.primary} />
              <MiniStat label="成交额" value={`¥${money(a.revenue)} 万`} tone={C.success} />
              <MiniStat label="成交笔数" value={`${a.dealCount} 笔`} tone={C.purple} />
            </div>
            <div style={{ marginTop: 14, padding: "10px 12px", background: C.bg, borderRadius: 7, fontSize: 11.5, color: C.sub, lineHeight: 1.85 }}>
              报告范围：基本信息、三权信息、审核信息、血缘图谱、生命周期、安全图谱、调用记录、收益计算结果与收益分配结果。
              完整审核记录、授权链路及明细清单可在对应 Tab 中逐项查阅；本报告由数据资产中心自动生成，导出文件与页面数据一致。
            </div>
          </div>
        </div>
      </Modal>
    </>
  );
}

// ================================================================ 三权信息
function RightsTab({ a }: { a: AssetItem }) {
  const rights = rightsOf(a);
  const colors = ["#2563eb", "#7c3aed", "#0d9488"];
  const logs = [
    { time: a.registeredAt, action: "初始确权登记", subject: a.owner, note: `完成「${a.name}」三权初始登记，数据资源持有权归 ${a.owner}` },
    { time: a.registeredAt, action: "加工使用权确权", subject: a.share === "不予共享" ? "—" : "数据需方（授权范围内）", note: a.share === "不予共享" ? "共享属性为不予共享，未开放加工使用权" : `按「${a.share}」方式配置加工使用权，限定用途与期限` },
    { time: a.updatedAt, action: "使用权授权更新", subject: a.share === "不予共享" ? "—" : "授权需方", note: a.share === "不予共享" ? "不予共享，未开放使用权" : `按「${a.share}」方式开放，单次授权最长 3 年，支持一事一授权` },
    { time: a.status === "已发布" ? a.updatedAt : "—", action: "经营权授予", subject: a.scope === "公共" ? "授权运营方" : "零数科技", note: a.status === "已发布" ? "纳入授权运营目录，可开展数据产品化经营" : "未发布，经营权未生效" },
    { time: a.updatedAt, action: "三权合规巡检", subject: "平台审计引擎", note: a.status === "已下线" ? "资产已下线，经营权暂停，历史授权记录留存" : "三权状态核验通过，权属证书与授权范围持续有效" },
  ];
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12 }}>
        {rights.map((r, i) => (
          <div key={r.key} style={{ background: "#fff", border: `1px solid ${C.border}`, borderRadius: 8, overflow: "hidden" }}>
            <div style={{ height: 3, background: colors[i] }} />
            <div style={{ padding: "14px 16px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
                <span
                  style={{
                    width: 30, height: 30, borderRadius: 8, background: `${colors[i]}14`, color: colors[i],
                    display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
                  }}
                >
                  {i === 0 ? <Database size={15} /> : i === 1 ? <KeyRound size={15} /> : <Shield size={15} />}
                </span>
                <div>
                  <div style={{ fontSize: 13.5, fontWeight: 600, color: C.text }}>{r.title}</div>
                  <div style={{ fontSize: 11, color: C.faint }}>{r.key}</div>
                </div>
                <span style={{ marginLeft: "auto" }}>
                  <Tag tone={r.state === "有效" ? C.success : C.faint}>{r.state}</Tag>
                </span>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 9, fontSize: 12 }}>
                <Row k="权利主体" v={r.holder} />
                <Row k="权利内容" v={["依法持有、使用、收益与处分数据资源", "在授权范围、用途与期限内加工使用数据", "以数据产品 / 服务形式对外经营并取得收益"][i]} />
                <Row k="权属证书" v={r.cert} />
                <Row k="取得方式" v={r.mode} />
                <Row k="有效期" v={r.term} />
              </div>
            </div>
          </div>
        ))}
      </div>

      <Panel title="操作记录（权属变更 / 授权使用）" desc="覆盖数据资源或数据产品的确权、授权、经营与合规巡检操作" bodyStyle={{ padding: 0 }}>
        <Table
          head={["时间", "变更事项", "权利主体", "说明"]}
          widths={["130px", "160px", "180px", "auto"]}
          rowKey={(i) => String(i)}
          rows={logs.map((l) => [
            <span key="t" style={{ fontSize: 12, color: C.sub }}>{l.time}</span>,
            <span key="a" style={{ fontSize: 12.5, fontWeight: 500 }}>{l.action}</span>,
            <span key="s" style={{ fontSize: 12.5 }}>{l.subject}</span>,
            <span key="n" style={{ fontSize: 12, color: C.sub }}>{l.note}</span>,
          ])}
        />
      </Panel>
      <div style={{ fontSize: 11.5, color: C.faint, lineHeight: 1.8, padding: "0 2px" }}>
        三权分置口径：数据资源持有权归登记主体，数据加工使用权按共享类型授权，数据产品经营权归授权运营主体；权利变更全程留痕，可按证书编号追溯。
      </div>
    </div>
  );
}

function Row({ k, v }: { k: string; v: ReactNode }) {
  return (
    <div style={{ display: "flex", gap: 8 }}>
      <span style={{ color: C.faint, width: 64, flexShrink: 0 }}>{k}</span>
      <span style={{ color: C.text, wordBreak: "break-all" }}>{v}</span>
    </div>
  );
}

// ================================================================ 审核信息
function AuditTab({ a }: { a: AssetItem }) {
  const steps = auditStepsOf(a);
  return (
    <Panel title="审核信息" desc="资产登记、编目、挂接、发布的审核链路与意见">
      <div style={{ display: "flex", flexDirection: "column" }}>
        {steps.map((s, i) => {
          const tone = STATE_TONE[s.state] || C.faint;
          return (
            <div key={s.name} style={{ display: "flex", gap: 12 }}>
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", width: 20, flexShrink: 0 }}>
                <div
                  style={{
                    width: 18, height: 18, borderRadius: "50%", background: s.state === "通过" ? C.successSoft : `${tone}18`,
                    color: tone, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
                  }}
                >
                  {s.state === "通过" ? <CircleCheck size={13} /> : <Clock size={12} />}
                </div>
                {i < steps.length - 1 && <div style={{ width: 1, flex: 1, minHeight: 34, background: C.border, margin: "3px 0" }} />}
              </div>
              <div style={{ flex: 1, paddingBottom: i < steps.length - 1 ? 16 : 0, minWidth: 0 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                  <span style={{ fontSize: 13, fontWeight: 600, color: C.text }}>{s.name}</span>
                  <Tag tone={tone}>{s.state}</Tag>
                  <span style={{ fontSize: 11.5, color: C.faint }}>{s.time}</span>
                </div>
                <div style={{ fontSize: 12, color: C.text, marginTop: 5, lineHeight: 1.7 }}>{s.opinion}</div>
                <div style={{ fontSize: 11.5, color: C.faint, marginTop: 3 }}>审核人：{s.person}</div>
              </div>
            </div>
          );
        })}
      </div>
    </Panel>
  );
}

// ================================================================ 血缘图谱
function LineageTab({ a }: { a: AssetItem }) {
  const nodes = lineageOf(a);
  const auth = authorizationOf(a);
  const typeTone: Record<string, string> = { 源: "#0891b2", 加工: "#7c3aed", 规则: "#d97706", 质检: "#16a34a", 发布: "#2563eb" };
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <Panel title="血缘图谱" desc="从源系统到数据资产的全链路加工血缘，支持影响分析与问题回溯">
        <div style={{ overflowX: "auto", padding: "6px 0 2px" }}>
          <div style={{ display: "flex", alignItems: "stretch", gap: 0, minWidth: 960 }}>
            {nodes.map((n, i) => (
              <div key={n.name + i} style={{ display: "flex", alignItems: "center", flex: 1, minWidth: 0 }}>
                <div
                  style={{
                    flex: 1, minWidth: 96, border: `1px solid ${C.border}`, borderRadius: 8, padding: "10px 10px",
                    background: i === nodes.length - 1 ? "#f0fdfa" : "#fff",
                    borderColor: i === nodes.length - 1 ? "#99f6e4" : C.border,
                  }}
                >
                  <div
                    style={{
                      display: "inline-block", fontSize: 10, fontWeight: 700, padding: "1px 6px", borderRadius: 4,
                      color: typeTone[n.type] || C.sub, background: `${typeTone[n.type] || C.sub}14`, marginBottom: 6,
                    }}
                  >
                    {n.type}
                  </div>
                  <div style={{ fontSize: 12, fontWeight: 600, color: C.text, lineHeight: 1.4 }}>{n.name}</div>
                  <div style={{ fontSize: 10.5, color: C.faint, marginTop: 4, lineHeight: 1.5, wordBreak: "break-word" }}>{n.detail}</div>
                </div>
                {i < nodes.length - 1 && (
                  <span style={{ width: 22, display: "flex", alignItems: "center", justifyContent: "center", color: C.faint, flexShrink: 0 }}>
                    <ArrowRight size={14} />
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      </Panel>

      <Panel title="授权链路" desc="以数据资源为起始，依次展开独家授权 → 二级授权 → 三级授权的完整授权链路">
        <div style={{ display: "flex", alignItems: "stretch", gap: 0, overflowX: "auto" }}>
          {auth.nodes.map((n, i) => (
            <div key={n.level} style={{ display: "flex", alignItems: "center", flex: 1, minWidth: 210 }}>
              <div
                style={{
                  flex: 1, border: `1px solid ${n.status === "生效中" ? "#99f6e4" : C.border}`, borderRadius: 8,
                  background: n.status === "生效中" ? "#f0fdfa" : "#fff", padding: "12px 12px", minHeight: 132,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
                  <span
                    style={{
                      width: 22, height: 22, borderRadius: "50%", fontSize: 11, fontWeight: 700, color: "#fff",
                      background: i === 0 ? "#0891b2" : i === 1 ? "#7c3aed" : "#2563eb",
                      display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
                    }}
                  >
                    {i + 1}
                  </span>
                  <span style={{ fontSize: 12.5, fontWeight: 600, color: C.text }}>{n.level}</span>
                  <span style={{ marginLeft: "auto" }}>
                    <Tag tone={AUTH_TONE[n.status] || C.faint}>{n.status}</Tag>
                  </span>
                </div>
                <div style={{ fontSize: 12.5, fontWeight: 600, color: C.text, marginTop: 9, lineHeight: 1.5 }}>{n.holder}</div>
                <div style={{ fontSize: 11.5, color: C.sub, marginTop: 5, lineHeight: 1.65 }}>{n.scope}</div>
                <div style={{ fontSize: 11, color: C.faint, marginTop: 8, lineHeight: 1.7 }}>
                  授权证书：{n.cert}<br />授权期限：{n.term}
                </div>
              </div>
              {i < auth.nodes.length - 1 && (
                <span style={{ width: 24, display: "flex", alignItems: "center", justifyContent: "center", color: C.faint, flexShrink: 0 }}>
                  <ArrowRight size={15} />
                </span>
              )}
            </div>
          ))}
        </div>
      </Panel>

      <Panel title="授权日志清单" desc="完整授权链路与校验留痕，可按证书编号追溯授权来源" bodyStyle={{ padding: 0 }}>
        <Table
          head={["授权时间", "授权层级", "授权动作", "授权方", "被授权方", "授权证书", "状态"]}
          widths={["12%", "10%", "24%", "18%", "18%", "11%", "7%"]}
          rowKey={(i) => String(i)}
          rows={auth.logs.map((l) => [
            <span key="t" style={{ fontSize: 12, color: C.sub, whiteSpace: "nowrap" }}>{l.time}</span>,
            <Tag key="lv" tone={l.level === "独家授权" ? "#0891b2" : l.level === "二级授权" ? "#7c3aed" : l.level === "三级授权" ? "#2563eb" : C.sub}>{l.level}</Tag>,
            <span key="a" style={{ fontSize: 12, color: C.text }}>{l.action}</span>,
            <span key="f" style={{ fontSize: 12, color: C.sub }}>{l.from}</span>,
            <span key="to" style={{ fontSize: 12, color: C.sub }}>{l.to}</span>,
            <span key="c" style={{ fontSize: 11.5, color: C.faint }}>{l.cert}</span>,
            <Tag key="s" tone={AUTH_TONE[l.status] || C.faint}>{l.status}</Tag>,
          ])}
        />
      </Panel>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <Panel title="上游溯源" desc="定位数据来源与加工依赖">
          <div style={{ display: "flex", flexDirection: "column", gap: 9, fontSize: 12, color: C.sub, lineHeight: 1.7 }}>
            <div>· 源系统：{a.owner}（{a.type === "API" ? "API 网关" : a.type === "库表" ? "业务库 / 数据湖" : "对象存储 MinIO"}）</div>
            <div>· 加工链路：{nodes.length - 2} 个中间节点，最近一次血缘采集 {a.updatedAt}</div>
            <div>· 依赖作业：{a.id.endsWith("1") ? "3 个离线调度作业" : "2 个离线 / 实时作业"}</div>
          </div>
        </Panel>
        <Panel title="下游影响" desc="资产变更影响范围评估">
          <div style={{ display: "flex", flexDirection: "column", gap: 9, fontSize: 12, color: C.sub, lineHeight: 1.7 }}>
            <div>· 挂接目录：{a.catalogName}（{a.mount}）</div>
            <div>· 开放接口 / 产品：{a.type === "API" ? "2 个数据产品" : "1 个数据产品"}，累计调用 {a.calls.toLocaleString()} 次</div>
            <div>· 变更影响：修改字段或下线将影响 {Math.max(1, Math.round(a.calls / 60000))} 个下游调用方，需走审批</div>
          </div>
        </Panel>
      </div>
    </div>
  );
}

// ================================================================ 生命周期
function LifecycleTab({ a }: { a: AssetItem }) {
  const stages = lifecycleOf(a);
  const actions = [
    "提交资源登记申请，完成权属核验与资产登记",
    "按业务项与数据分类编目至资产目录，配置共享属性",
    a.mount === "已挂接" ? "完成资源挂接与字段级映射校验" : "等待选择元数据资源并完成挂接",
    a.status === "审核中" ? "提交发布审核，等待平台管理员核验" : a.status === "已发布" ? "发布审核通过，开放共享与调用" : "下线审批通过，停止对外服务",
    a.status === "已下线" ? "资产归档下线，保留历史调用与收益记录" : "持续运营、授权调用与收益分配结算",
  ];
  const operators = [a.dept, "数据资产管理员", "平台管理员", "平台管理员", a.status === "已下线" ? "平台管理员" : a.owner];
  const ops = stages.map((st, i) => ({
    time: st.time === "持续" || st.time === "—" || st.time === "进行中" ? a.updatedAt : st.time,
    stage: st.name,
    action: actions[i] || "—",
    operator: operators[i] || a.owner,
    result: st.state,
  }));
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <Panel title="生命周期" desc="资产从登记、编目、挂接、审核、发布到运营 / 下线的全周期状态">
        <div style={{ display: "flex", alignItems: "stretch", gap: 0, overflowX: "auto", paddingBottom: 4 }}>
          {stages.map((s, i) => {
            const tone = STATE_TONE[s.state] || C.faint;
            const done = s.state === "完成" || s.state === "进行中";
            return (
              <div key={s.name} style={{ display: "flex", alignItems: "center", flex: 1, minWidth: 140 }}>
                <div
                  style={{
                    flex: 1, border: `1px solid ${done ? `${tone}55` : C.border}`, borderRadius: 8, padding: "12px 12px",
                    background: s.state === "进行中" ? `${tone}08` : "#fff",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
                    <span
                      style={{
                        width: 20, height: 20, borderRadius: "50%", fontSize: 11, fontWeight: 700,
                        background: done ? tone : C.borderSoft, color: done ? "#fff" : C.faint,
                        display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
                      }}
                    >
                      {i + 1}
                    </span>
                    <span style={{ fontSize: 12.5, fontWeight: 600, color: C.text }}>{s.name}</span>
                  </div>
                  <div style={{ marginTop: 8 }}>
                    <Tag tone={tone}>{s.state}</Tag>
                  </div>
                  <div style={{ fontSize: 11, color: C.faint, marginTop: 7 }}>{s.time}</div>
                </div>
                {i < stages.length - 1 && (
                  <span style={{ width: 18, display: "flex", alignItems: "center", justifyContent: "center", color: C.faint, flexShrink: 0 }}>
                    <ArrowRight size={13} />
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </Panel>

      <Panel title="当前状态说明" extra={<Tag tone={STATUS_TONE[a.status]}>{a.status}</Tag>}>
        <div style={{ fontSize: 12.5, color: C.sub, lineHeight: 1.9 }}>
          {a.status === "已发布" && `资产已于 ${a.updatedAt} 发布，当前处于运营中，按「${a.share}」共享类型对外开放；${a.mount === "已挂接" ? "资源已完成挂接，支持字段级取数。" : "资源尚未挂接，需先完成数据资源挂接后方可对外提供。"}`}
          {a.status === "审核中" && `资产于 ${a.registeredAt} 提交登记，当前处于发布审核中，审核通过后自动进入运营状态；挂接状态为「${a.mount}」。`}
          {a.status === "已下线" && `资产已于 ${a.updatedAt} 下线，不再对外开放调用与申请；历史调用记录与收益结算保持可查，如需重新发布需走资产发布更新审批。`}
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10, marginTop: 12 }}>
          <MiniStat label="登记时长" value={`${Math.max(1, Math.round((new Date("2026-11-23").getTime() - new Date(a.registeredAt).getTime()) / 86400000 / 30))} 个月`} />
          <MiniStat label="最近更新" value={a.updatedAt} />
          <MiniStat label="生命周期阶段" value={stages.filter((s) => s.state === "完成").length + " / " + stages.length} sub="已完成阶段" tone={C.primary} />
        </div>
      </Panel>

      <Panel title="操作清单" desc="生命周期各阶段的操作记录，可逐项确认操作人、操作内容与结果" bodyStyle={{ padding: 0 }}>
        <Table
          head={["操作时间", "生命周期阶段", "操作内容", "操作人", "操作结果"]}
          widths={["13%", "13%", "38%", "20%", "10%"]}
          rowKey={(i) => `${ops[i].stage}-${i}`}
          rows={ops.map((o) => [
            <span key="t" style={{ fontSize: 12, color: C.sub, whiteSpace: "nowrap" }}>{o.time}</span>,
            <span key="s" style={{ fontSize: 12.5, fontWeight: 500 }}>{o.stage}</span>,
            <span key="a" style={{ fontSize: 12, color: C.sub }}>{o.action}</span>,
            <span key="p" style={{ fontSize: 12, color: C.text }}>{o.operator}</span>,
            <Tag key="r" tone={STATE_TONE[o.result] || C.faint}>{o.result}</Tag>,
          ])}
        />
      </Panel>
    </div>
  );
}

// ================================================================ 安全图谱
function SecurityTab({ a }: { a: AssetItem }) {
  const sec = securityOf(a);
  const enabled = sec.items.filter((i) => i.state === "已启用").length;
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12 }}>
        <MiniStat label="数据安全等级" value={sec.level} tone={sec.level.startsWith("L4") ? C.danger : sec.level.startsWith("L3") ? C.warn : C.success} />
        <MiniStat label="敏感字段" value={`${sec.sensitive.length} 类`} sub="按字段级策略识别" />
        <MiniStat label="已启用安全措施" value={`${enabled} / ${sec.items.length}`} tone={C.primary} />
        <MiniStat label="共享类型" value={a.share} tone={SHARE_TONE[a.share]} />
      </div>

      <Panel title="安全管控图谱" desc="资产 → 敏感字段 → 访问角色 → 管控策略 的映射关系">
        <div style={{ display: "flex", alignItems: "stretch", gap: 0, overflowX: "auto" }}>
          <SecBox title="数据资产" tone="#2563eb">
            <div style={{ fontSize: 12, fontWeight: 600, color: C.text, lineHeight: 1.5 }}>{a.name}</div>
            <div style={{ fontSize: 11, color: C.faint, marginTop: 4 }}>{a.id} · {a.type}</div>
            <div style={{ fontSize: 11, color: C.faint, marginTop: 4 }}>{a.owner}</div>
          </SecBox>
          <SecArrow />
          <SecBox title="敏感字段" tone="#d97706">
            {sec.sensitive.map((s) => (
              <div key={s} style={{ fontSize: 11.5, color: C.sub, lineHeight: 1.8 }}>· {s}</div>
            ))}
          </SecBox>
          <SecArrow />
          <SecBox title="访问角色" tone="#7c3aed">
            {sec.roles.map((r) => (
              <div key={r.role} style={{ fontSize: 11.5, color: C.sub, lineHeight: 1.8 }}>
                <span style={{ color: C.text, fontWeight: 500 }}>{r.role}</span>：{r.scope}
              </div>
            ))}
          </SecBox>
          <SecArrow />
          <SecBox title="管控策略" tone="#16a34a">
            {sec.policies.map((p) => (
              <div key={p.name} style={{ fontSize: 11.5, color: C.sub, lineHeight: 1.8 }}>
                <span style={{ color: C.text, fontWeight: 500 }}>{p.name}</span>：{p.value}
              </div>
            ))}
          </SecBox>
        </div>
      </Panel>

      <Panel title="安全措施清单" bodyStyle={{ padding: 0 }}>
        <Table
          head={["安全措施", "策略说明", "状态"]}
          widths={["160px", "auto", "100px"]}
          rowKey={(i) => sec.items[i].name}
          rows={sec.items.map((it) => [
            <span key="n" style={{ fontSize: 12.5, fontWeight: 500, display: "inline-flex", alignItems: "center", gap: 6 }}>
              <Shield size={13} style={{ color: C.sub }} />{it.name}
            </span>,
            <span key="d" style={{ fontSize: 12, color: C.sub }}>{it.desc}</span>,
            <Tag key="s" tone={it.state === "已启用" ? C.success : C.faint}>{it.state}</Tag>,
          ])}
        />
      </Panel>
    </div>
  );
}

// ================================================================ 调用记录
function CallsTab({ a }: { a: AssetItem }) {
  const st = callStatsOf(a);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12 }}>
        <MiniStat label="累计调用次数" value={`${st.total.toLocaleString()} 次`} sub="近 12 个月累计" tone={C.primary} />
        <MiniStat label="调用成功次数" value={st.success.toLocaleString()} sub="成功返回数据" tone={C.success} />
        <MiniStat label="调用失败次数" value={st.fail.toLocaleString()} sub="超时 / 限流 / 服务异常" tone={C.danger} />
        <MiniStat label="调用成功率" value={`${st.rate.toFixed(2)}%`} sub={`成功 ${st.success.toLocaleString()} ÷ 累计 ${st.total.toLocaleString()}`} tone={C.teal} />
      </div>

      <Panel title="调用记录" desc="最新数据调用明细，包含成功与失败记录；成功次数、失败次数与调用成功率由调用明细汇总计算" bodyStyle={{ padding: 0 }}>
        {st.records.length === 0 ? (
          <Empty text="暂无调用记录（资产尚未对外开放或已下线）" />
        ) : (
          <Table
            head={["调用时间", "调用方", "调用方式", "调用状态", "耗时", "返回记录数", "状态码"]}
            widths={["18%", "20%", "26%", "9%", "9%", "11%", "7%"]}
            rowKey={(i) => st.records[i].id}
            rows={st.records.map((r) => [
              <span key="t" style={{ fontSize: 12, color: C.sub, whiteSpace: "nowrap" }}>{r.time}</span>,
              <span key="c" style={{ fontSize: 12, color: C.text }}>{r.caller}</span>,
              <span key="m" style={{ fontSize: 12, color: C.sub }}>{r.method}</span>,
              <Tag key="s" tone={r.status === "成功" ? C.success : C.danger}>{r.status}</Tag>,
              <span key="l" style={{ fontSize: 12, color: r.latency > 100 ? C.warn : C.sub }}>{r.latency} ms</span>,
              <span key="r" style={{ fontSize: 12, color: C.sub }}>{r.rows.toLocaleString()}</span>,
              <span key="code" style={{ fontSize: 12, color: r.code === 200 ? C.success : C.danger, fontWeight: 600 }}>{r.code}</span>,
            ])}
          />
        )}
      </Panel>
      <div style={{ fontSize: 11.5, color: C.faint, lineHeight: 1.8 }}>
        口径说明：调用成功率 = 调用成功次数 ÷ 累计调用次数 × 100%；失败记录包含限流（429）、服务异常（5xx）与调用超时（504），可结合安全图谱中的审计留痕进一步追溯。
      </div>
    </div>
  );
}

// ================================================================ 收益计算结果
function RevenueTab({ a }: { a: AssetItem }) {
  const calc = revenueCalcOf(a);
  const s = calc.summary;
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12 }}>
        <MiniStat label="计算收益合计" value={`¥${money(s.total)} 万`} sub={`覆盖 ${s.deals} 笔交易`} tone={C.success} />
        <MiniStat label="成交笔数" value={`${s.deals} 笔`} sub="已纳入收益计算" tone={C.primary} />
        <MiniStat label="平均单笔收益" value={`¥${money(s.avg)} 万`} sub="计算收益合计 ÷ 成交笔数" tone={C.teal} />
        <MiniStat label="最高单笔收益" value={`¥${money(s.max)} 万`} sub={`已确认金额 ¥${money(s.confirmed)} 万`} tone={C.purple} />
      </div>

      <Panel title="收益计算结果" desc="根据资产关联产品，通过收益计算配置规则自动计算每笔交易的收益价值；单位：万元" bodyStyle={{ padding: 0 }}>
        {calc.rows.length === 0 ? (
          <Empty text="暂无收益计算记录（资产尚未产生成交或处于审核中）" />
        ) : (
          <Table
            head={["计算编号", "成交时间", "关联产品", "成交方", "计算依据", "计算收益", "核算状态"]}
            widths={["11%", "15%", "19%", "13%", "20%", "10%", "12%"]}
            rowKey={(i) => calc.rows[i].id}
            rows={calc.rows.map((r) => [
              <span key="id" style={{ fontSize: 11.5, color: C.faint }}>{r.id}</span>,
              <span key="t" style={{ fontSize: 12, color: C.sub, whiteSpace: "nowrap" }}>{r.time}</span>,
              <span key="p" style={{ fontSize: 12, color: C.text }}>{r.product}</span>,
              <span key="b" style={{ fontSize: 12, color: C.sub }}>{r.buyer}</span>,
              <span key="bs" style={{ fontSize: 11.5, color: C.faint }}>{r.basis}</span>,
              <span key="rev" style={{ fontSize: 12.5, fontWeight: 600, color: C.success }}>¥{money(r.revenue)}</span>,
              <Tag key="st" tone={STATE_TONE[r.status]}>{r.status}</Tag>,
            ])}
          />
        )}
      </Panel>
      <div style={{ padding: "10px 14px", background: "#fff", border: `1px solid ${C.border}`, borderRadius: 8, fontSize: 11.5, color: C.sub, lineHeight: 1.85 }}>
        汇总统计：计算收益合计 <strong style={{ color: C.text }}>¥{money(s.total)} 万</strong>；已确认 ¥{money(s.confirmed)} 万，待核算 ¥{money(s.pending)} 万。
        每笔交易按关联产品的收益计算规则核算收益价值，已确认结果进入收益分配环节；待核算记录将在计费对账完成后自动更新。
      </div>
    </div>
  );
}

// ================================================================ 收益分配结果
function DistributionTab({ a }: { a: AssetItem }) {
  const dist = distributionOf(a);
  const [selId, setSelId] = useState("");
  const selected: DistributionRow | null = dist.rows.find((r) => r.id === selId) || dist.rows[0] || null;
  const rule = dist.rule;
  const t = dist.totals;
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12 }}>
        <MiniStat label="分配收益总额" value={`¥${money(t.total)} 万`} sub={`按「${rule.name}」分配`} tone={C.success} />
        <MiniStat label={`供方分成（${rule.ownerShare}%）`} value={`¥${money(t.owner)} 万`} sub="拨付至数据供方账户" tone={C.primary} />
        <MiniStat label={`平台服务费（${rule.platformShare}%）`} value={`¥${money(t.platform)} 万`} sub="平台运营与合规审计" tone={C.teal} />
        <MiniStat label={`运营方分成（${rule.operatorShare}%）`} value={`¥${money(t.operator)} 万`} sub="授权运营主体收益" tone={C.warn} />
      </div>

      <Panel
        title="收益分配结果"
        desc={`以每笔交易为单位分类汇总分配结果；适用规则 ${rule.name}（${rule.id}） · ${rule.settleCycle} · 点击任意交易行查看该笔分配清单`}
        extra={<span style={{ fontSize: 11.5, color: C.faint }}>已分配 ¥{money(t.settled)} 万 · 待结算 / 待分配 ¥{money(t.pending)} 万</span>}
        bodyStyle={{ padding: 0 }}
      >
        {dist.rows.length === 0 ? (
          <Empty text="暂无收益分配结果" />
        ) : (
          <Table
            head={["交易编号", "成交时间", "关联产品", "计算收益", "供方分成", "平台服务费", "运营方分成", "分配状态"]}
            widths={["11%", "15%", "22%", "10%", "10%", "10%", "10%", "12%"]}
            rowKey={(i) => dist.rows[i].id}
            onRowClick={(i) => setSelId(dist.rows[i].id)}
            rows={dist.rows.map((r) => [
              <span key="id" style={{ fontSize: 11.5, color: C.faint }}>{r.id}</span>,
              <span key="t" style={{ fontSize: 12, color: C.sub, whiteSpace: "nowrap" }}>{r.time}</span>,
              <span key="p" style={{ fontSize: 12, color: C.text }}>{r.product}</span>,
              <span key="rev" style={{ fontSize: 12, fontWeight: 600, color: C.text }}>¥{money(r.revenue)}</span>,
              <span key="o" style={{ fontSize: 12, color: C.success }}>¥{money(r.owner)}</span>,
              <span key="pl" style={{ fontSize: 12, color: C.primary }}>¥{money(r.platform)}</span>,
              <span key="op" style={{ fontSize: 12, color: C.warn }}>¥{money(r.operator)}</span>,
              <Tag key="s" tone={STATE_TONE[r.distStatus]}>{r.distStatus}</Tag>,
            ])}
          />
        )}
      </Panel>

      {selected && (
        <Panel
          title={`分配清单 · ${selected.id}`}
          desc={`${selected.product} · 成交时间 ${selected.time} · 成交方 ${selected.buyer}`}
          extra={<Tag tone={STATE_TONE[selected.distStatus]}>{selected.distStatus}</Tag>}
          bodyStyle={{ padding: 0 }}
        >
          <Table
            head={["分配对象", "参与角色", "分配比例", "分配金额（万元）", "入账账户", "入账状态"]}
            widths={["20%", "16%", "12%", "16%", "24%", "12%"]}
            rowKey={(i) => String(i)}
            rows={[
              {
                party: a.owner, role: "数据供方", share: rule.ownerShare, amount: selected.owner,
                account: `${a.owner}公共数据账户`, status: selected.distStatus === "已分配" ? "已入账" : selected.distStatus,
              },
              {
                party: "平台运营方", role: "平台服务与合规", share: rule.platformShare, amount: selected.platform,
                account: "平台服务费专户", status: selected.distStatus === "已分配" ? "已入账" : selected.distStatus,
              },
              {
                party: a.scope === "公共" ? "授权运营方" : "零数科技", role: "授权运营主体", share: rule.operatorShare, amount: selected.operator,
                account: a.scope === "公共" ? "授权运营方运营账户" : "零数科技运营账户", status: selected.distStatus === "已分配" ? "已入账" : selected.distStatus,
              },
            ].map((r) => [
              <span key="p" style={{ fontSize: 12, color: C.text }}>{r.party}</span>,
              <span key="r" style={{ fontSize: 12, color: C.sub }}>{r.role}</span>,
              <span key="s" style={{ fontSize: 12, fontWeight: 600, color: C.primary }}>{r.share}%</span>,
              <span key="a" style={{ fontSize: 12.5, fontWeight: 600 }}>¥{money(r.amount)}</span>,
              <span key="ac" style={{ fontSize: 12, color: C.sub }}>{r.account}</span>,
              <Tag key="st" tone={r.status === "已入账" ? C.success : C.warn}>{r.status}</Tag>,
            ])}
          />
          <div style={{ padding: "12px 16px", borderTop: `1px solid ${C.borderSoft}`, fontSize: 11.5, color: C.sub, lineHeight: 1.85 }}>
            核对公式：计算收益 ¥{money(selected.revenue)} 万 = 供方 ¥{money(selected.owner)} 万（{rule.ownerShare}%）+ 平台 ¥{money(selected.platform)} 万（{rule.platformShare}%）+ 运营方 ¥{money(selected.operator)} 万（{rule.operatorShare}%）。
            本笔分配依据规则「{rule.name}」（{rule.id}，{rule.settleCycle}），分配清单可按交易编号逐笔核对。
          </div>
        </Panel>
      )}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <Panel title="分配规则说明" desc="收益分配结果按配置规则自动计算">
          <InfoGrid
            cols={2}
            items={[
              { label: "规则名称", value: rule.name },
              { label: "规则编号", value: rule.id },
              { label: "适用场景", value: rule.scene },
              { label: "分配模型", value: rule.model },
              { label: "供方分成", value: `${rule.ownerShare}%` },
              { label: "平台服务费", value: `${rule.platformShare}%` },
              { label: "运营方分成", value: `${rule.operatorShare}%` },
              { label: "结算周期", value: rule.settleCycle },
            ]}
          />
        </Panel>
        <Panel title="分配与结算汇总" desc="按当前交易的分配与结算状态统计">
          <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 10 }}>
            <MiniStat label="交易笔数" value={`${t.deals} 笔`} />
            <MiniStat label="已分配金额" value={`¥${money(t.settled)} 万`} tone={C.success} />
            <MiniStat label="待结算 / 待分配" value={`¥${money(t.pending)} 万`} tone={C.warn} />
            <MiniStat label="三方分成合计" value={`¥${money(round1Sum(t.owner, t.platform, t.operator))} 万`} tone={C.primary} />
          </div>
        </Panel>
      </div>
    </div>
  );
}

function round1Sum(...ns: number[]) {
  return Math.round(ns.reduce((s, n) => s + n, 0) * 10) / 10;
}

function SecBox({ title, tone, children }: { title: string; tone: string; children: ReactNode }) {
  return (
    <div style={{ flex: 1, minWidth: 150, border: `1px solid ${C.border}`, borderRadius: 8, overflow: "hidden" }}>
      <div style={{ padding: "7px 10px", background: `${tone}0f`, borderBottom: `1px solid ${C.border}`, fontSize: 12, fontWeight: 600, color: tone }}>
        {title}
      </div>
      <div style={{ padding: "9px 10px" }}>{children}</div>
    </div>
  );
}

function SecArrow() {
  return (
    <span style={{ width: 20, display: "flex", alignItems: "center", justifyContent: "center", color: C.faint, flexShrink: 0 }}>
      <ArrowRight size={13} />
    </span>
  );
}

// 供其他页面复用的小图标导出
export const PROFILE_ICONS = { Table2, Tags, GitBranch, History };
