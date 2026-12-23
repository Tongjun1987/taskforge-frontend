"use client";

import { useState } from "react";
import {
  ArrowLeft, Pencil, Tags, Trash2, Braces, FileText, Image, Video,
  Music, Eye, Download, ArrowRight, Table2,
} from "lucide-react";
import toast from "react-hot-toast";
import { C, Panel, Tag, Table, Btn, Bar, LineChart } from "@/components/production/ui";
import { InfoGrid, MiniStat } from "@/components/asset-center/common";
import {
  TYPE_TONE, SHARE_TONE, STATUS_TONE, MOUNT_TONE, fieldsOf, sampleRowsOf, filesOf,
  apiSpecOf, qualityScoreOf, qualityDimsOf, lineageOf, money, type AssetItem,
} from "./assetData";

export default function AssetMgmtDetail({
  asset: a,
  onBack,
  onEdit,
  onTags,
  onDelete,
}: {
  asset: AssetItem;
  onBack: () => void;
  onEdit: () => void;
  onTags: () => void;
  onDelete: () => void;
}) {
  return <Inner asset={a} onBack={onBack} onEdit={onEdit} onTags={onTags} onDelete={onDelete} />;
}

type TabKey = string;

function tabsOf(a: AssetItem): { key: TabKey; label: string }[] {
  if (a.mount === "未挂接") {
    return [
      { key: "basic", label: "基本信息" },
      { key: "biz", label: "业务视图" },
    ];
  }
  if (a.type === "库表") {
    return [
      { key: "overview", label: "信息概览" },
      { key: "fields", label: "字段信息" },
      { key: "sample", label: "示例数据" },
      { key: "er", label: "ER图" },
      { key: "lineage", label: "数据血缘" },
      { key: "quality", label: "质量评分" },
    ];
  }
  if (a.type === "API") {
    return [{ key: "api", label: "服务详情" }];
  }
  return [{ key: "files", label: "资源文件" }];
}

const FREQ_MAP: Record<string, string> = { API: "实时 / 准实时", 库表: "按日增量", 文件: "按月批量", 文档: "按周更新", 图片: "按批次更新", 音频: "按批次更新", 视频: "按事件更新" };
const SCENE_MAP: Record<string, string> = {
  交通运输: "交通拥堵治理、出行信息服务、线网规划", 医疗健康: "医学影像辅助诊断、临床科研、公共卫生监测",
  市场监管: "企业信用评价、普惠金融风控、招投标审查", 应急管理: "城市内涝预警、应急演练复盘、灾害风险评估",
  政务服务: "一网通办、智能问答、热线服务质检", 城市治理: "网格事件识别、城市体检、精细化管理",
  文化旅游: "景区客流监测、精准营销、文旅消费分析", 生态环境: "黑臭水体识别、扬尘监管、生态遥感监测",
  自然资源: "不动产登记核验、抵押贷款风控", 智能制造: "设备预测性维护、缺陷检测、工艺优化",
  人工智能: "大模型微调、知识检索增强、智能客服", 客户服务: "回访语音分析、服务质量评估", 通用: "行业知识检索、综合分析与决策支持",
};

function Inner({ asset: a, onBack, onEdit, onTags, onDelete }: { asset: AssetItem; onBack: () => void; onEdit: () => void; onTags: () => void; onDelete: () => void }) {
  const [tab, setTab] = useState<TabKey>(tabsOf(a)[0].key);
  const tabs = tabsOf(a);
  const typeIcon =
    a.type === "库表" ? <Table2 size={15} /> :
    a.type === "API" ? <Braces size={15} /> :
    a.type === "视频" ? <Video size={15} /> :
    a.type === "音频" ? <Music size={15} /> :
    a.type === "图片" ? <Image size={15} /> : <FileText size={15} />;

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100vh", background: C.bg }}>
      <header style={{ background: "#fff", borderBottom: `1px solid ${C.border}`, padding: "12px 20px", display: "flex", alignItems: "flex-start", gap: 14, flexShrink: 0 }}>
        <Btn size="sm" icon={<ArrowLeft size={13} />} onClick={onBack}>返回列表</Btn>
        <span style={{ width: 34, height: 34, borderRadius: 9, background: `${TYPE_TONE[a.type]}14`, color: TYPE_TONE[a.type], display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
          {typeIcon}
        </span>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            <h1 style={{ fontSize: 17, fontWeight: 700, color: C.text, margin: 0 }}>{a.name}</h1>
            <Tag tone={TYPE_TONE[a.type]}>{a.type}</Tag>
            <Tag tone={SHARE_TONE[a.share]}>{a.share}</Tag>
            <Tag tone={STATUS_TONE[a.status]}>{a.status}</Tag>
            <Tag tone={MOUNT_TONE[a.mount]}>{a.mount}</Tag>
          </div>
          <div style={{ fontSize: 12, color: C.sub, marginTop: 5 }}>
            {a.id} · 桶名 {a.bucketName} · {a.catalogName} · 更新于 {a.updatedAt}
          </div>
        </div>
        <div style={{ display: "flex", gap: 6, flexShrink: 0 }}>
          <Btn size="sm" icon={<Pencil size={13} />} onClick={onEdit}>修改</Btn>
          <Btn size="sm" icon={<Tags size={13} />} onClick={onTags}>修改标签</Btn>
          <Btn size="sm" tone="danger" icon={<Trash2 size={13} />} onClick={onDelete}>删除</Btn>
        </div>
      </header>

      <div style={{ display: "flex", gap: 2, padding: "0 20px", background: "#fff", borderBottom: `1px solid ${C.border}`, flexShrink: 0, overflowX: "auto" }}>
        {tabs.map((t) => {
          const on = tab === t.key;
          return (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              style={{
                border: "none", background: "transparent", padding: "11px 14px", fontSize: 13,
                fontWeight: on ? 600 : 400, color: on ? C.primary : C.sub,
                borderBottom: `2px solid ${on ? C.primary : "transparent"}`, cursor: "pointer", whiteSpace: "nowrap",
              }}
            >
              {t.label}
            </button>
          );
        })}
      </div>

      <div style={{ flex: 1, overflowY: "auto", padding: 16 }}>
        {tab === "basic" && <BasicTab a={a} />}
        {tab === "biz" && <BizTab a={a} />}
        {tab === "overview" && <OverviewTab a={a} />}
        {tab === "fields" && <FieldsTab a={a} />}
        {tab === "sample" && <SampleTab a={a} />}
        {tab === "er" && <ErTab a={a} />}
        {tab === "lineage" && <LineageTab a={a} />}
        {tab === "quality" && <QualityTab a={a} />}
        {tab === "api" && <ApiTab a={a} />}
        {tab === "files" && <FilesTab a={a} />}
      </div>
    </div>
  );
}

function TagsLine({ a }: { a: AssetItem }) {
  return <span style={{ display: "inline-flex", gap: 5, flexWrap: "wrap" }}>{a.tags.length ? a.tags.map((t) => <Tag key={t} tone={C.teal}>{t}</Tag>) : <span style={{ color: C.faint }}>—</span>}</span>;
}

function BasicTab({ a }: { a: AssetItem }) {
  return (
    <Panel title="基本信息" desc="未挂接资产目录展示基本信息与业务视图，挂接后可查看对应类型的技术视图">
      <InfoGrid
        items={[
          { label: "资产编号", value: a.id },
          { label: "数据资产名（桶名）", value: `${a.name}（${a.bucketName}）` },
          { label: "资产目录", value: `${a.catalogName}（${a.catalogId}）` },
          { label: "业务项名称", value: a.bizItem },
          { label: "资产类型", value: a.type },
          { label: "数据分类", value: a.category },
          { label: "主题领域", value: a.domain },
          { label: "共享类型", value: a.share },
          { label: "是否挂接", value: a.mount },
          { label: "发布状态", value: a.status },
          { label: "数据供方", value: a.owner },
          { label: "责任部门", value: a.dept },
          { label: "所属租户", value: a.tenant },
          { label: "数据规模", value: `${a.records.toLocaleString()} 条 / ${a.size}` },
          { label: "存储路径", value: a.path, span: 2 },
          { label: "数据路径 ID", value: a.pathId },
          { label: "登记 / 更新时间", value: `${a.registeredAt} / ${a.updatedAt}` },
          { label: "标签", value: <TagsLine a={a} />, span: 2 },
          { label: "资产描述", value: a.desc, span: 2 },
        ]}
      />
    </Panel>
  );
}

function BizTab({ a }: { a: AssetItem }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <Panel title="业务视图" desc="从业务视角描述资产目录的业务含义、使用场景与数据范围">
        <InfoGrid
          items={[
            { label: "业务项名称", value: a.bizItem },
            { label: "所属资产目录", value: a.catalogName },
            { label: "数据使用场景", value: SCENE_MAP[a.domain] || "综合分析与决策支持" },
            { label: "更新频率", value: FREQ_MAP[a.type] || "按批次更新" },
            { label: "业务描述", value: a.desc, span: 2 },
            { label: "数据范围", value: `${a.records.toLocaleString()} 条 · ${a.size}` },
            { label: "共享与开放要求", value: `${a.share} · ${a.status}` },
            { label: "责任部门", value: `${a.owner} · ${a.dept}` },
            { label: "适用对象", value: a.category === "公共数据" ? "政府部门、授权运营方、合规需方" : "合作企业、授权需方" },
          ]}
        />
      </Panel>
      <Panel title="业务视图说明">
        <div style={{ fontSize: 12, color: C.sub, lineHeight: 1.9 }}>
          该资产尚未完成数据资源挂接，因此不提供库表 / API / 文件技术视图。请先在「数据资源挂接」中为该资产目录完成字段级映射，挂接完成后即可查看字段信息、示例数据、ER 图、数据血缘与质量评分等技术视图。
        </div>
      </Panel>
    </div>
  );
}

function OverviewTab({ a }: { a: AssetItem }) {
  const fs = fieldsOf(a);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12 }}>
        <MiniStat label="数据规模" value={`${a.records.toLocaleString()} 条`} sub={a.size} />
        <MiniStat label="累计调用量" value={a.calls.toLocaleString()} tone={C.primary} sub="近 12 个月" />
        <MiniStat label="累计成交额" value={`¥${money(a.revenue)} 万`} tone={C.success} sub={`${a.dealCount} 笔成交`} />
        <MiniStat label="质量评分" value={`${qualityScoreOf(a)} 分`} tone={C.warn} sub="六大维度加权" />
      </div>
      <Panel title="信息概览" desc="库表类资产挂接后的技术信息">
        <InfoGrid
          items={[
            { label: "表名 / 桶名", value: a.bucketName },
            { label: "资产类型", value: a.type },
            { label: "存储路径", value: a.path, span: 2 },
            { label: "数据路径 ID", value: a.pathId },
            { label: "字段数量", value: `${fs.length} 个（示例字段）` },
            { label: "数据供方", value: a.owner },
            { label: "所属租户", value: a.tenant },
            { label: "共享类型", value: a.share },
            { label: "发布状态", value: a.status },
            { label: "是否挂接", value: a.mount },
            { label: "最近更新", value: a.updatedAt },
            { label: "标签", value: <TagsLine a={a} />, span: 2 },
          ]}
        />
      </Panel>
    </div>
  );
}

function FieldsTab({ a }: { a: AssetItem }) {
  const fs = fieldsOf(a);
  return (
    <Panel title="字段信息" desc={`${a.bucketName} 字段清单（示例 ${fs.length} 个字段，含敏感级别标注）`} bodyStyle={{ padding: 0 }}>
      <Table
        head={["字段名", "中文名", "数据类型", "长度", "主键", "敏感级别", "字段描述"]}
        widths={["16%", "16%", "10%", "10%", "7%", "10%", "31%"]}
        rowKey={(i) => fs[i].name}
        rows={fs.map((f) => [
          <span key="n" style={{ fontSize: 12, fontFamily: "ui-monospace, Menlo, Consolas, monospace" }}>{f.name}</span>,
          <span key="l" style={{ fontSize: 12 }}>{f.label}</span>,
          <span key="t" style={{ fontSize: 12, color: C.sub }}>{f.type}</span>,
          <span key="len" style={{ fontSize: 12, color: C.sub }}>{f.len}</span>,
          <span key="pk" style={{ fontSize: 12, color: f.pk === "是" ? C.success : C.faint, fontWeight: f.pk === "是" ? 600 : 400 }}>{f.pk}</span>,
          <Tag key="s" tone={f.sens === "L4" ? C.danger : f.sens === "L3" ? C.warn : C.sub}>{f.sens}</Tag>,
          <span key="d" style={{ fontSize: 12, color: C.sub }}>{f.desc}</span>,
        ])}
      />
    </Panel>
  );
}

function SampleTab({ a }: { a: AssetItem }) {
  const fs = fieldsOf(a);
  const rows = sampleRowsOf(a);
  return (
    <Panel title="示例数据" desc={`${a.bucketName} 脱敏后的示例记录（5 条），敏感字段已按策略掩码`} bodyStyle={{ padding: 0 }}>
      <div style={{ overflowX: "auto" }}>
        <table style={{ borderCollapse: "collapse", fontSize: 11.5, minWidth: 960, width: "100%" }}>
          <thead>
            <tr>
              {fs.map((f) => (
                <th key={f.name} style={{ textAlign: "left", padding: "9px 10px", background: C.bg, borderBottom: `1px solid ${C.border}`, color: C.sub, fontWeight: 500, whiteSpace: "nowrap", fontFamily: "ui-monospace, Menlo, Consolas, monospace" }}>
                  {f.name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i}>
                {r.map((v, j) => (
                  <td key={j} style={{ padding: "9px 10px", borderBottom: `1px solid ${C.borderSoft}`, color: C.text, whiteSpace: "nowrap", fontFamily: j > 0 && fs[j].sens === "L1" ? "ui-monospace, Menlo, Consolas, monospace" : "inherit" }}>
                    {v}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Panel>
  );
}

function ErTab({ a }: { a: AssetItem }) {
  const fs = fieldsOf(a).slice(0, 6);
  const ext = [
    { name: "ext_attr", label: "扩展属性" },
    { name: "update_time", label: "更新时间" },
    { name: "source_batch", label: "来源批次" },
  ];
  const region = [
    { name: "region_code", label: "行政区划代码" },
    { name: "region_name", label: "区划名称" },
    { name: "parent_code", label: "上级区划" },
  ];
  return (
    <Panel title="ER 图" desc="示例实体关系：主表与扩展表、区划维表的关联关系">
      <div style={{ display: "grid", gridTemplateColumns: "1fr 150px 1fr", gap: 10, alignItems: "center", minWidth: 760 }}>
        <div style={{ border: `1.5px solid ${C.primary}`, borderRadius: 8, overflow: "hidden" }}>
          <div style={{ padding: "8px 12px", background: `${C.primary}0e`, fontSize: 12.5, fontWeight: 600, color: C.primary, display: "flex", alignItems: "center", gap: 6 }}>
            <Table2 size={13} />{a.bucketName}
          </div>
          {fs.map((f) => (
            <div key={f.name} style={{ display: "flex", justifyContent: "space-between", padding: "6px 12px", borderTop: `1px solid ${C.borderSoft}`, fontSize: 11.5 }}>
              <span style={{ fontFamily: "ui-monospace, Menlo, Consolas, monospace", color: C.text }}>
                {f.pk === "是" && <span style={{ color: "#d97706", marginRight: 4 }}>PK</span>}{f.name}
              </span>
              <span style={{ color: C.faint }}>{f.type}</span>
            </div>
          ))}
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 18, alignItems: "center" }}>
          <div style={{ textAlign: "center", fontSize: 11, color: C.primary, lineHeight: 1.6 }}>
            <div style={{ fontWeight: 600 }}>1 : N</div>
            <div>id → event_id</div>
            <ArrowRight size={14} />
          </div>
          <div style={{ textAlign: "center", fontSize: 11, color: C.purple, lineHeight: 1.6 }}>
            <div style={{ fontWeight: 600 }}>N : 1</div>
            <div>region_code</div>
            <ArrowRight size={14} />
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <div style={{ border: `1px solid ${C.border}`, borderRadius: 8, overflow: "hidden" }}>
            <div style={{ padding: "7px 12px", background: C.bg, fontSize: 12, fontWeight: 600, color: C.text }}>{a.bucketName}_ext</div>
            {ext.map((f) => (
              <div key={f.name} style={{ display: "flex", justifyContent: "space-between", padding: "5px 12px", borderTop: `1px solid ${C.borderSoft}`, fontSize: 11.5 }}>
                <span style={{ fontFamily: "ui-monospace, Menlo, Consolas, monospace" }}>{f.name}</span>
                <span style={{ color: C.faint }}>{f.label}</span>
              </div>
            ))}
          </div>
          <div style={{ border: `1px solid ${C.border}`, borderRadius: 8, overflow: "hidden" }}>
            <div style={{ padding: "7px 12px", background: C.bg, fontSize: 12, fontWeight: 600, color: C.text }}>dim_region</div>
            {region.map((f) => (
              <div key={f.name} style={{ display: "flex", justifyContent: "space-between", padding: "5px 12px", borderTop: `1px solid ${C.borderSoft}`, fontSize: 11.5 }}>
                <span style={{ fontFamily: "ui-monospace, Menlo, Consolas, monospace" }}>{f.name}</span>
                <span style={{ color: C.faint }}>{f.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div style={{ marginTop: 12, fontSize: 11.5, color: C.faint, lineHeight: 1.7 }}>
        关系说明：主表与扩展表通过事件主键 1:N 关联；主表 region_code 关联区划维表（N:1）。ER 关系由挂接时的字段映射自动推导。
      </div>
    </Panel>
  );
}

function LineageTab({ a }: { a: AssetItem }) {
  const nodes = lineageOf(a);
  const tones: Record<string, string> = { 源: "#0891b2", 加工: "#7c3aed", 规则: "#d97706", 质检: "#16a34a", 发布: "#2563eb" };
  return (
    <Panel title="数据血缘" desc="资产加工链路血缘，支持上游溯源与下游影响分析">
      <div style={{ overflowX: "auto", padding: "4px 0" }}>
        <div style={{ display: "flex", alignItems: "stretch", minWidth: 940 }}>
          {nodes.map((n, i) => (
            <div key={n.name + i} style={{ display: "flex", alignItems: "center", flex: 1 }}>
              <div style={{ flex: 1, border: `1px solid ${i === nodes.length - 1 ? "#99f6e4" : C.border}`, background: i === nodes.length - 1 ? "#f0fdfa" : "#fff", borderRadius: 8, padding: "10px" }}>
                <span style={{ display: "inline-block", fontSize: 10, fontWeight: 700, padding: "1px 6px", borderRadius: 4, color: tones[n.type] || C.sub, background: `${tones[n.type] || C.sub}14`, marginBottom: 5 }}>{n.type}</span>
                <div style={{ fontSize: 12, fontWeight: 600, color: C.text }}>{n.name}</div>
                <div style={{ fontSize: 10.5, color: C.faint, marginTop: 4, lineHeight: 1.5, wordBreak: "break-word" }}>{n.detail}</div>
              </div>
              {i < nodes.length - 1 && <span style={{ width: 20, display: "flex", justifyContent: "center", color: C.faint, flexShrink: 0 }}><ArrowRight size={13} /></span>}
            </div>
          ))}
        </div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginTop: 14 }}>
        <div style={{ background: C.bg, borderRadius: 7, padding: "10px 12px", fontSize: 11.5, color: C.sub, lineHeight: 1.8 }}>
          <div style={{ fontWeight: 600, color: C.text, marginBottom: 4 }}>上游溯源</div>
          源系统：{a.owner}；加工节点 {nodes.length - 2} 个；最近血缘采集 {a.updatedAt}；依赖作业 {a.type === "API" ? "1 个实时同步任务" : "3 个离线调度作业"}。
        </div>
        <div style={{ background: C.bg, borderRadius: 7, padding: "10px 12px", fontSize: 11.5, color: C.sub, lineHeight: 1.8 }}>
          <div style={{ fontWeight: 600, color: C.text, marginBottom: 4 }}>下游影响</div>
          挂接目录：{a.catalogName}；影响调用方约 {Math.max(1, Math.round(a.calls / 60000))} 个；修改字段或下线需走资产更新 / 下线审批。
        </div>
      </div>
    </Panel>
  );
}

function QualityTab({ a }: { a: AssetItem }) {
  const score = qualityScoreOf(a);
  const dims = qualityDimsOf(a);
  const tone = score >= 93 ? C.success : score >= 88 ? C.info : score >= 84 ? C.warn : C.danger;
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <div style={{ display: "grid", gridTemplateColumns: "220px 1fr", gap: 12, alignItems: "stretch" }}>
        <Panel style={{ textAlign: "center", display: "flex", flexDirection: "column", justifyContent: "center" }}>
          <div style={{ fontSize: 11.5, color: C.faint }}>综合质量评分</div>
          <div style={{ fontSize: 46, fontWeight: 800, color: tone, lineHeight: 1.2, marginTop: 4 }}>{score}</div>
          <div style={{ fontSize: 11.5, color: C.sub }}>满分 100 · 六维加权</div>
          <div style={{ marginTop: 10, display: "flex", justifyContent: "center" }}>
            <Tag tone={tone}>{score >= 93 ? "优秀" : score >= 88 ? "良好" : score >= 84 ? "合格" : "待改进"}</Tag>
          </div>
        </Panel>
        <Panel title="质量维度评分" desc="完整性 / 准确性 / 一致性 / 及时性 / 唯一性 / 规范性">
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px 24px" }}>
            {dims.map((d) => (
              <div key={d.label}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, marginBottom: 5 }}>
                  <span style={{ color: C.text }}>{d.label}</span>
                  <span style={{ fontWeight: 600, color: d.score >= 90 ? C.success : d.score >= 85 ? C.primary : C.warn }}>{d.score}</span>
                </div>
                <Bar pct={d.score} tone={d.score >= 90 ? C.success : d.score >= 85 ? C.primary : C.warn} h={6} />
              </div>
            ))}
          </div>
        </Panel>
      </div>
      <Panel title="质量检测建议" bodyStyle={{ padding: "12px 16px" }}>
        <div style={{ fontSize: 12, color: C.sub, lineHeight: 1.9 }}>
          · {dims.slice().sort((x, y) => x.score - y.score)[0].label}评分最低（{dims.slice().sort((x, y) => x.score - y.score)[0].score}），建议加强入库校验规则与异常值过滤。
          <br />· 该资产最近一次质量检测时间 {a.updatedAt}，检测结论：{score >= 88 ? "满足发布要求" : "满足基本发布要求，建议复检"}。
          <br />· 敏感字段已按 L3 / L4 策略脱敏，数据共享前请再次核对共享类型（当前：{a.share}）。
        </div>
      </Panel>
    </div>
  );
}

function ApiTab({ a }: { a: AssetItem }) {
  const spec = apiSpecOf(a);
  const base = Math.max(1, Math.round(a.calls / 6 / 1000));
  const trend = [0.78, 0.85, 0.92, 1.0, 1.06, 1.12].map((f) => Math.round(base * f));
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12 }}>
        <MiniStat label="请求方式" value={spec.method} tone={C.primary} sub={spec.protocol} />
        <MiniStat label="QPS 限制" value={`${spec.qps} 次/秒`} sub="超出触发限流" />
        <MiniStat label="超时时间" value={spec.timeout} sub={`SLA ${spec.sla}`} />
        <MiniStat label="累计调用量" value={a.calls.toLocaleString()} tone={C.success} sub="近 12 个月" />
      </div>
      <Panel title="服务详情" desc="API 类资产挂接后的服务信息">
        <InfoGrid
          items={[
            { label: "接口地址", value: spec.endpoint, span: 2 },
            { label: "请求方式", value: spec.method },
            { label: "协议 / 格式", value: spec.protocol },
            { label: "鉴权方式", value: spec.auth },
            { label: "数据路径 ID", value: a.pathId },
            { label: "服务状态", value: `${a.status} · ${a.mount}` },
            { label: "共享类型", value: a.share },
            { label: "数据供方", value: a.owner },
            { label: "接口描述", value: a.desc, span: 2 },
          ]}
        />
      </Panel>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, alignItems: "start" }}>
        <Panel title="请求参数" bodyStyle={{ padding: 0 }}>
          <Table
            head={["参数名", "类型", "必填", "说明"]}
            widths={["26%", "16%", "10%", "48%"]}
            rowKey={(i) => spec.params[i].name}
            rows={spec.params.map((p) => [
              <span key="n" style={{ fontSize: 11.5, fontFamily: "ui-monospace, Menlo, Consolas, monospace" }}>{p.name}</span>,
              <span key="t" style={{ fontSize: 11.5, color: C.sub }}>{p.type}</span>,
              <span key="r" style={{ fontSize: 11.5, color: p.required === "是" ? C.danger : C.faint }}>{p.required}</span>,
              <span key="d" style={{ fontSize: 11.5, color: C.sub }}>{p.desc}</span>,
            ])}
          />
        </Panel>
        <Panel title="返回字段" bodyStyle={{ padding: 0 }}>
          <Table
            head={["字段", "类型", "说明"]}
            widths={["30%", "16%", "54%"]}
            rowKey={(i) => spec.response[i].name}
            rows={spec.response.map((r) => [
              <span key="n" style={{ fontSize: 11.5, fontFamily: "ui-monospace, Menlo, Consolas, monospace" }}>{r.name}</span>,
              <span key="t" style={{ fontSize: 11.5, color: C.sub }}>{r.type}</span>,
              <span key="d" style={{ fontSize: 11.5, color: C.sub }}>{r.desc}</span>,
            ])}
          />
        </Panel>
      </div>
      <Panel title="调用量统计" desc="近 6 个月接口调用趋势（千次）">
        <LineChart
          labels={["06月", "07月", "08月", "09月", "10月", "11月"]}
          series={[{ name: "调用量", color: C.primary, data: trend }]}
          height={180}
          yUnit="千次"
        />
      </Panel>
    </div>
  );
}

function FilesTab({ a }: { a: AssetItem }) {
  const files = filesOf(a);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <Panel title="资源文件" desc="文件类资产挂接后的文件存储信息">
        <InfoGrid
          items={[
            { label: "存储路径", value: a.path, span: 2 },
            { label: "存储桶", value: a.bucketName },
            { label: "数据路径 ID", value: a.pathId },
            { label: "文件格式", value: files[0].format },
            { label: "文件数量 / 大小", value: `${files.length} 个（示例）· 共 ${a.size}` },
            { label: "数据供方", value: a.owner },
            { label: "共享类型", value: a.share },
            { label: "资产描述", value: a.desc, span: 2 },
          ]}
        />
      </Panel>
      <Panel title="文件清单" desc="示例资源文件列表" bodyStyle={{ padding: 0 }}>
        <Table
          head={["资源文件", "格式", "大小", "更新时间", "状态", "操作"]}
          widths={["48%", "10%", "14%", "14%", "8%", "120px"]}
          rowKey={(i) => files[i].name}
          rows={files.map((f) => [
            <span key="n" style={{ fontSize: 11.5, fontFamily: "ui-monospace, Menlo, Consolas, monospace", wordBreak: "break-all" }}>{f.name}</span>,
            <span key="f" style={{ fontSize: 11.5, color: C.sub }}>{f.format}</span>,
            <span key="s" style={{ fontSize: 11.5, color: C.sub }}>{f.size}</span>,
            <span key="u" style={{ fontSize: 11.5, color: C.sub, whiteSpace: "nowrap" }}>{f.updatedAt}</span>,
            <Tag key="st" tone={C.success}>{f.state}</Tag>,
            <div key="op" style={{ display: "flex", gap: 5 }}>
              <Btn size="sm" icon={<Eye size={12} />} onClick={() => toast(`预览：${f.name}`)}>预览</Btn>
              <Btn size="sm" icon={<Download size={12} />} onClick={() => toast.success(`已开始下载 ${f.name}`)}>下载</Btn>
            </div>,
          ])}
        />
      </Panel>
    </div>
  );
}
