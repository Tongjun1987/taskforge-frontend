"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ClipboardCheck, Eye, RotateCcw, CircleCheck, CircleX, Clock, Layers, Send, Search,
} from "lucide-react";
import toast from "react-hot-toast";
import { C, Panel, Metric, Table, Tag, Btn, IconBtn } from "@/components/production/ui";
import {
  PageHead, Sel, SearchBox, Drawer, Empty, InfoGrid, Field, textareaStyle,
} from "@/components/asset-center/common";
import {
  SEED_DEMANDS, loadDemands, saveDemands, assetOf, apiSpecOf, filesOf, fieldsOf,
  TYPE_TONE, SHARE_TONE, MOUNT_TONE, type DemandItem, type AssetItem, type DemandStatus,
} from "@/components/asset-center/assetData";

const STATUS_TONE: Record<string, string> = { 待审批: "#d97706", 已通过: "#16a34a", 已驳回: "#dc2626", 已撤回: "#94a3b8" };
const nowText = () => new Date().toLocaleString("zh-CN", { hour12: false }).replace(/\//g, "-").slice(0, 16);

const SCENE_MAP: Record<string, string> = {
  交通运输: "交通拥堵治理、出行信息服务、线网规划",
  医疗健康: "医学影像辅助诊断、临床科研、公共卫生监测",
  市场监管: "企业信用评价、普惠金融风控、招投标审查",
  应急管理: "城市内涝预警、应急演练复盘、灾害风险评估",
  政务服务: "一网通办、智能问答、热线服务质检",
  城市治理: "网格事件识别、城市体检、精细化管理",
  文化旅游: "景区客流监测、精准营销、文旅消费分析",
  生态环境: "黑臭水体识别、扬尘监管、生态遥感监测",
  自然资源: "不动产登记核验、抵押贷款风控",
  智能制造: "设备预测性维护、缺陷检测、工艺优化",
  人工智能: "大模型微调、知识检索增强、智能客服",
  客户服务: "回访语音分析、服务质量评估",
  通用: "行业知识检索、综合分析与决策支持",
};

const FREQ_MAP: Record<string, string> = { API: "实时 / 准实时", 库表: "按日增量", 文件: "按月批量", 文档: "按周更新", 图片: "按批次更新", 音频: "按批次更新", 视频: "按事件更新" };

export default function DemandApprovalPage() {
  const [demands, setDemands] = useState<DemandItem[]>(SEED_DEMANDS);
  const [nameKw, setNameKw] = useState("");
  const [catalog, setCatalog] = useState("");
  const [dept, setDept] = useState("");
  const [status, setStatus] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  const [viewing, setViewing] = useState<DemandItem | null>(null);
  const [remark, setRemark] = useState("");

  useEffect(() => { setDemands(loadDemands()); }, []);

  const catalogs = useMemo(() => Array.from(new Set(demands.map((d) => d.catalogName))), [demands]);
  const depts = useMemo(() => Array.from(new Set(demands.map((d) => d.dept))), [demands]);

  const rows = useMemo(() => {
    return demands.filter((d) => {
      if (nameKw.trim() && !d.name.includes(nameKw.trim())) return false;
      if (catalog && d.catalogName !== catalog) return false;
      if (dept && d.dept !== dept) return false;
      if (status && d.status !== status) return false;
      const dt = d.applyTime.slice(0, 10);
      if (dateFrom && dt < dateFrom) return false;
      if (dateTo && dt > dateTo) return false;
      return true;
    });
  }, [demands, nameKw, catalog, dept, status, dateFrom, dateTo]);

  const reset = () => {
    setNameKw(""); setCatalog(""); setDept(""); setStatus(""); setDateFrom(""); setDateTo("");
  };

  const openDetail = (d: DemandItem) => {
    setViewing(d);
    setRemark("");
  };

  const decide = (d: DemandItem, next: DemandStatus) => {
    if (d.status !== "待审批") return;
    if (next === "已驳回" && !remark.trim()) return toast.error("驳回时请填写审批意见");
    const updated: DemandItem = {
      ...d,
      status: next,
      approver: "平台管理员",
      approveTime: nowText(),
      remark: remark.trim() || (next === "已通过" ? "同意，按共享类型开通使用权限" : ""),
    };
    const list = demands.map((x) => (x.id === d.id ? updated : x));
    setDemands(list);
    saveDemands(list);
    setViewing(updated);
    setRemark("");
    toast.success(next === "已通过" ? `需求「${d.name}」已通过，已通知申请人开通权限` : `需求「${d.name}」已驳回`);
  };

  const pending = demands.filter((d) => d.status === "待审批").length;
  const approved = demands.filter((d) => d.status === "已通过").length;
  const rejected = demands.filter((d) => d.status === "已驳回").length;

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100vh", background: C.bg }}>
      <PageHead
        icon={<ClipboardCheck size={17} />}
        title="需求审批"
        subtitle="数据资产中心 · 数据资产运营分析 ｜ 数据供方对需求申请的数据资源进行审批，可按资产类型查看目录基本信息、业务视图与技术视图"
        right={<Tag tone={C.warn}>待审批 {pending} 条</Tag>}
      />

      <div style={{ flex: 1, overflowY: "auto", padding: 16 }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12 }}>
          <Metric icon={<Clock size={15} />} label="待审批需求" value={pending} unit="条" tone={C.warn} hint="需在 2 个工作日内处理" />
          <Metric icon={<CircleCheck size={15} />} label="已通过" value={approved} unit="条" tone={C.success} hint="已开通使用权限" />
          <Metric icon={<CircleX size={15} />} label="已驳回" value={rejected} unit="条" tone={C.danger} hint="已反馈驳回意见" />
          <Metric icon={<Layers size={15} />} label="累计需求申请" value={demands.length} unit="条" tone="#0d9488" hint={`覆盖 ${catalogs.length} 个资产目录`} />
        </div>

        <div
          style={{
            display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap",
            padding: "10px 14px", background: "#fff", border: `1px solid ${C.border}`, borderRadius: 8, marginTop: 12,
          }}
        >
          <SearchBox value={nameKw} onChange={setNameKw} placeholder="需求名称" w={140} />
          <Sel label="资产目录名称" value={catalog} onChange={setCatalog} options={catalogs} w={190} />
          <Sel label="申请部门" value={dept} onChange={setDept} options={depts} w={130} />
          <Sel label="状态" value={status} onChange={setStatus} options={["待审批", "已通过", "已驳回", "已撤回"]} w={84} />
          <label style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: C.sub }}>
            申请时间
            <input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} style={{ padding: "5px 7px", fontSize: 12, border: `1px solid ${C.border}`, borderRadius: 6, outline: "none", color: C.text }} />
            至
            <input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} style={{ padding: "5px 7px", fontSize: 12, border: `1px solid ${C.border}`, borderRadius: 6, outline: "none", color: C.text }} />
          </label>
          <div style={{ flex: 1 }} />
          <span style={{ fontSize: 11.5, color: C.faint }}>已筛出 {rows.length} / {demands.length}</span>
          <Btn size="sm" icon={<RotateCcw size={13} />} onClick={reset}>重置</Btn>
        </div>

        <Panel title="需求申请列表" desc="点击行查看需求详情与按资产类型分类的目录基本信息、业务视图、技术视图" style={{ marginTop: 12 }} bodyStyle={{ padding: 0 }}>
          {rows.length === 0 ? (
            <Empty text="暂无匹配的需求申请" action={<Btn size="sm" onClick={reset}>清空筛选</Btn>} />
          ) : (
            <Table
              head={["需求编号", "需求名称", "申请部门 / 需方", "资产目录", "资产类型", "申请时间", "使用期限", "状态", "操作"]}
              widths={["10%", "20%", "13%", "17%", "12%", "11%", "8%", "7%", "5%"]}
              rowKey={(i) => rows[i].id}
              onRowClick={(i) => openDetail(rows[i])}
              rows={rows.map((d) => {
                const types = Array.from(new Set(d.assetIds.map((id) => assetOf(id)?.type).filter(Boolean)));
                return [
                  <span key="id" style={{ fontSize: 12, color: C.sub }}>{d.id}</span>,
                  <div key="n">
                    <div style={{ fontSize: 12.5, fontWeight: 500 }}>{d.name}</div>
                    <div style={{ fontSize: 11, color: C.faint, marginTop: 2 }}>{d.assetNames.length} 项资产 · {d.source}</div>
                  </div>,
                  <div key="de">
                    <div style={{ fontSize: 12 }}>{d.dept}</div>
                    <div style={{ fontSize: 11, color: C.faint }}>申请人：{d.applicant}</div>
                  </div>,
                  <span key="c" style={{ fontSize: 12, color: C.sub }}>{d.catalogName}</span>,
                  <div key="ty" style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
                    {types.map((t) => <Tag key={t} tone={TYPE_TONE[t as string]}>{(t as string)}</Tag>)}
                  </div>,
                  <span key="t" style={{ fontSize: 11.5, color: C.sub, whiteSpace: "nowrap" }}>{d.applyTime}</span>,
                  <span key="u" style={{ fontSize: 12, color: C.sub }}>{d.useTerm}</span>,
                  <Tag key="st" tone={STATUS_TONE[d.status]}>{d.status}</Tag>,
                  <span key="a" onClick={(e) => e.stopPropagation()}>
                    <IconBtn size="sm" tone="primary" icon={<Eye size={13} />} label={d.status === "待审批" ? "查看并审批" : "查看详情"} onClick={() => openDetail(d)} />
                  </span>,
                ];
              })}
            />
          )}
        </Panel>
      </div>

      {/* 审批抽屉 */}
      <Drawer
        open={!!viewing}
        onClose={() => setViewing(null)}
        title={viewing ? `需求审批 · ${viewing.name}` : ""}
        desc={viewing ? `${viewing.id} · ${viewing.dept} · ${viewing.applicant} · ${viewing.applyTime}` : ""}
        width={760}
        footer={
          viewing ? (
            viewing.status === "待审批" ? (
              <>
                <div style={{ fontSize: 11.5, color: C.faint, marginRight: "auto" }}>审批结果将同步给申请人</div>
                <Btn size="sm" tone="danger" icon={<CircleX size={13} />} onClick={() => decide(viewing, "已驳回")}>驳回</Btn>
                <Btn size="sm" tone="success" icon={<CircleCheck size={13} />} onClick={() => decide(viewing, "已通过")}>通过并开通权限</Btn>
              </>
            ) : (
              <>
                <Tag tone={STATUS_TONE[viewing.status]}>{viewing.status}</Tag>
                <div style={{ flex: 1 }} />
                <Btn size="sm" onClick={() => setViewing(null)}>关闭</Btn>
              </>
            )
          ) : null
        }
      >
        {viewing && (
          <>
            <InfoGrid
              items={[
                { label: "需求编号", value: viewing.id },
                { label: "需求名称", value: viewing.name },
                { label: "申请部门 / 需方", value: `${viewing.dept} · ${viewing.applicant}` },
                { label: "申请时间", value: viewing.applyTime },
                { label: "使用期限", value: viewing.useTerm },
                { label: "当前状态", value: <Tag tone={STATUS_TONE[viewing.status]}>{viewing.status}</Tag> },
                { label: "需求来源", value: viewing.source },
                { label: "资产目录", value: viewing.catalogName },
                { label: "用途说明", value: viewing.purpose, span: 2 },
              ]}
            />

            {viewing.status === "待审批" && (
              <div style={{ marginTop: 14 }}>
                <Field label="审批意见" hint="通过时选填，驳回时必填">
                  <textarea style={{ ...textareaStyle, minHeight: 56 }} value={remark} onChange={(e) => setRemark(e.target.value)} placeholder="填写审批意见或驳回原因" />
                </Field>
              </div>
            )}

            {viewing.status !== "待审批" && viewing.approver && (
              <div style={{ marginTop: 12, padding: "10px 12px", background: viewing.status === "已通过" ? C.successSoft : C.bg, borderRadius: 7, fontSize: 12, color: C.text, lineHeight: 1.8 }}>
                <strong>{viewing.status === "已通过" ? "审批通过" : viewing.status === "已驳回" ? "已驳回" : viewing.status}</strong> · {viewing.approver} · {viewing.approveTime}
                {viewing.remark ? ` · 意见：${viewing.remark}` : ""}
              </div>
            )}

            <div style={{ marginTop: 18, display: "flex", alignItems: "center", gap: 8 }}>
              <span style={{ fontSize: 13, fontWeight: 600, color: C.text }}>申请数据资源</span>
              <span style={{ fontSize: 11.5, color: C.faint }}>按资产类型分类展示资产目录基本信息、业务视图与技术视图</span>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 12, marginTop: 10 }}>
              {viewing.assetIds.map((id) => {
                const a = assetOf(id);
                return a ? <AssetApprovalCard key={id} asset={a} /> : (
                  <div key={id} style={{ padding: 12, border: `1px solid ${C.border}`, borderRadius: 8, fontSize: 12, color: C.faint }}>
                    资产 {id} 已删除或不存在
                  </div>
                );
              })}
            </div>
          </>
        )}
      </Drawer>
    </div>
  );
}

// ================================================================ 单个申请资产：基本信息 / 业务视图 / 技术视图
function AssetApprovalCard({ asset: a }: { asset: AssetItem }) {
  const spec = apiSpecOf(a);
  const files = filesOf(a);
  const isTable = a.type === "库表";
  const isApi = a.type === "API";
  return (
    <div style={{ border: `1px solid ${C.border}`, borderRadius: 8, overflow: "hidden", background: "#fff" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "10px 14px", background: C.bg, borderBottom: `1px solid ${C.border}`, flexWrap: "wrap" }}>
        <Tag tone={TYPE_TONE[a.type]}>{a.type}</Tag>
        <span style={{ fontSize: 13, fontWeight: 600, color: C.text }}>{a.name}</span>
        <span style={{ fontSize: 11.5, color: C.faint }}>{a.id}</span>
        <div style={{ flex: 1 }} />
        <Tag tone={SHARE_TONE[a.share]}>{a.share}</Tag>
        <Tag tone={STATUS_TONE[a.status]}>{a.status}</Tag>
        <Tag tone={MOUNT_TONE[a.mount]}>{a.mount}</Tag>
      </div>

      <div style={{ padding: "12px 14px" }}>
        {/* 资产目录基本信息 */}
        <SectionTitle index="1" title="资产目录基本信息" />
        <InfoGrid
          cols={3}
          items={[
            { label: "资产目录名称", value: a.catalogName },
            { label: "目录编号", value: a.catalogId },
            { label: "业务项名称", value: a.bizItem },
            { label: "资产类型", value: a.type },
            { label: "数据分类", value: a.category },
            { label: "主题领域", value: a.domain },
            { label: "共享类型", value: a.share },
            { label: "数据供方", value: a.owner },
            { label: "是否挂接", value: a.mount },
          ]}
        />

        {/* 业务视图 */}
        <SectionTitle index="2" title="业务视图" />
        <InfoGrid
          cols={2}
          items={[
            { label: "业务项名称", value: a.bizItem },
            { label: "数据使用场景", value: SCENE_MAP[a.domain] || "综合分析、决策支持" },
            { label: "业务描述", value: a.desc, span: 2 },
            { label: "数据范围", value: `${a.records.toLocaleString()} 条 · ${a.size}` },
            { label: "更新频率", value: FREQ_MAP[a.type] || "按批次更新" },
            { label: "状态", value: `${a.status} · ${a.mount}` },
            { label: "责任部门", value: `${a.owner} · ${a.dept}` },
          ]}
        />

        {/* 技术视图 */}
        <SectionTitle index="3" title="技术视图" />
        {isApi ? (
          <>
            <InfoGrid
              cols={3}
              items={[
                { label: "接口地址", value: spec.endpoint, span: 2 },
                { label: "请求方式", value: spec.method },
                { label: "协议", value: spec.protocol },
                { label: "鉴权方式", value: spec.auth },
                { label: "QPS 限制", value: `${spec.qps} 次/秒` },
                { label: "超时 / SLA", value: `${spec.timeout} · ${spec.sla}` },
                { label: "数据路径 ID", value: a.pathId },
              ]}
            />
            <div style={{ marginTop: 10, border: `1px solid ${C.border}`, borderRadius: 7, overflow: "hidden" }}>
              <Table
                head={["请求参数", "类型", "必填", "说明"]}
                widths={["24%", "16%", "10%", "50%"]}
                rowKey={(i) => spec.params[i].name}
                rows={spec.params.map((p) => [
                  <span key="n" style={{ fontSize: 11.5, fontFamily: "ui-monospace, Menlo, Consolas, monospace" }}>{p.name}</span>,
                  <span key="t" style={{ fontSize: 11.5, color: C.sub }}>{p.type}</span>,
                  <span key="r" style={{ fontSize: 11.5, color: p.required === "是" ? C.danger : C.faint }}>{p.required}</span>,
                  <span key="d" style={{ fontSize: 11.5, color: C.sub }}>{p.desc}</span>,
                ])}
              />
            </div>
          </>
        ) : isTable ? (
          <>
            <InfoGrid
              cols={2}
              items={[
                { label: "存储路径", value: a.path, span: 2 },
                { label: "表名 / 桶名", value: a.bucketName },
                { label: "数据路径 ID", value: a.pathId },
                { label: "字段数量", value: `${fieldsOf(a).length} 个（预览前 6 个）` },
                { label: "存储引擎", value: "对象存储 MinIO · Parquet / Hive 外表" },
              ]}
            />
            <div style={{ marginTop: 10, border: `1px solid ${C.border}`, borderRadius: 7, overflow: "hidden" }}>
              <Table
                head={["字段名", "中文名", "类型", "长度", "敏感级"]}
                widths={["24%", "24%", "14%", "14%", "12%"]}
                rowKey={(i) => fieldsOf(a)[i].name}
                rows={fieldsOf(a).slice(0, 6).map((f) => [
                  <span key="n" style={{ fontSize: 11.5, fontFamily: "ui-monospace, Menlo, Consolas, monospace" }}>{f.name}</span>,
                  <span key="l" style={{ fontSize: 11.5 }}>{f.label}</span>,
                  <span key="t" style={{ fontSize: 11.5, color: C.sub }}>{f.type}</span>,
                  <span key="ln" style={{ fontSize: 11.5, color: C.sub }}>{f.len}</span>,
                  <Tag key="s" tone={f.sens === "L4" ? C.danger : f.sens === "L3" ? C.warn : C.sub}>{f.sens}</Tag>,
                ])}
              />
            </div>
          </>
        ) : (
          <>
            <InfoGrid
              cols={2}
              items={[
                { label: "存储路径", value: a.path, span: 2 },
                { label: "存储桶", value: a.bucketName },
                { label: "数据路径 ID", value: a.pathId },
                { label: "文件格式", value: files[0].format },
                { label: "文件数量 / 大小", value: `6 个（预览）· 共 ${a.size}` },
              ]}
            />
            <div style={{ marginTop: 10, border: `1px solid ${C.border}`, borderRadius: 7, overflow: "hidden" }}>
              <Table
                head={["资源文件", "格式", "大小", "更新时间"]}
                widths={["54%", "12%", "16%", "18%"]}
                rowKey={(i) => files[i].name}
                rows={files.slice(0, 4).map((f) => [
                  <span key="n" style={{ fontSize: 11.5, fontFamily: "ui-monospace, Menlo, Consolas, monospace", wordBreak: "break-all" }}>{f.name}</span>,
                  <span key="f" style={{ fontSize: 11.5, color: C.sub }}>{f.format}</span>,
                  <span key="s" style={{ fontSize: 11.5, color: C.sub }}>{f.size}</span>,
                  <span key="u" style={{ fontSize: 11.5, color: C.faint }}>{f.updatedAt}</span>,
                ])}
              />
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function SectionTitle({ index, title }: { index: string; title: string }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 8, marginTop: 14 }}>
      <span style={{ width: 16, height: 16, borderRadius: 4, background: `${C.primary}14`, color: C.primary, fontSize: 10, fontWeight: 700, display: "inline-flex", alignItems: "center", justifyContent: "center" }}>
        {index}
      </span>
      <span style={{ fontSize: 12, fontWeight: 600, color: C.text }}>{title}</span>
    </div>
  );
}
