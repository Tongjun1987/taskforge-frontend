"use client";

import { useMemo, useRef, useState } from "react";
import {
  FolderTree, Plus, Upload, Download, FileSpreadsheet, Eye, RotateCcw,
  Layers, CircleCheck, Clock, Send, FileDown, History,
} from "lucide-react";
import toast from "react-hot-toast";
import { C, Panel, Metric, Table, Tag, Btn, IconBtn } from "@/components/production/ui";
import {
  PageHead, Sel, SearchBox, Modal, Drawer, Field, Check, Empty, InfoGrid,
  downloadCsv, inputStyle, textareaStyle,
} from "@/components/asset-center/common";
import {
  CATALOGS, CATALOG_STATUS_TONE, EXPORT_LOGS, ASSET_TYPES, type CatalogItem, type ExportLog,
} from "@/components/asset-center/assetData";

const CAT_CATEGORIES = ["公共数据", "企业数据", "个人数据"];
const CAT_DOMAINS = ["交通运输", "医疗健康", "市场监管", "应急管理", "政务服务", "城市治理", "文化旅游", "生态环境", "自然资源", "智能制造", "人工智能"];
const CAT_TYPES = ["综合", "库表", "API", "文件"];

const stamp = () => {
  const d = new Date();
  return `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
};

export default function CatalogManagePage() {
  const [catalogs, setCatalogs] = useState<CatalogItem[]>(CATALOGS);
  const [logs, setLogs] = useState<ExportLog[]>(EXPORT_LOGS);
  const [selected, setSelected] = useState<string[]>([]);
  const [kw, setKw] = useState("");
  const [method, setMethod] = useState("");
  const [status, setStatus] = useState("");

  // 手动编目 / 批量映射 / 导入 / 查看 / 导出记录
  const [manualOpen, setManualOpen] = useState(false);
  const [mapOpen, setMapOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [viewing, setViewing] = useState<CatalogItem | null>(null);
  const [logsOpen, setLogsOpen] = useState(false);

  // 手动编目表单
  const [mName, setMName] = useState("");
  const [mCategory, setMCategory] = useState("公共数据");
  const [mDomain, setMDomain] = useState("交通运输");
  const [mType, setMType] = useState("综合");
  const [mDesc, setMDesc] = useState("");

  // 批量映射表单
  const [mapSource, setMapSource] = useState("dwd_asset_metadata");
  const [mapName, setMapName] = useState("");

  // 导入
  const [importFile, setImportFile] = useState("");
  const fileRef = useRef<HTMLInputElement | null>(null);

  const rows = useMemo(
    () =>
      catalogs.filter(
        (c) =>
          (!method || c.method === method) &&
          (!status || c.status === status) &&
          (!kw.trim() || c.name.includes(kw.trim()) || c.id.includes(kw.trim()) || c.domain.includes(kw.trim()))
      ),
    [catalogs, method, status, kw]
  );

  const toggleSel = (id: string) => setSelected((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));
  const allChecked = rows.length > 0 && rows.every((r) => selected.includes(r.id));

  const pushCatalog = (c: CatalogItem) => setCatalogs((prev) => [c, ...prev]);

  const submitManual = () => {
    if (!mName.trim()) return toast.error("请填写目录名称");
    if (!mDesc.trim()) return toast.error("请填写编目说明");
    const id = `CAT-2026-${String(11 + catalogs.filter((c) => c.id.startsWith("CAT-2026-1")).length).padStart(2, "0")}`;
    pushCatalog({
      id, name: mName.trim(), category: mCategory as CatalogItem["category"], domain: mDomain,
      type: mType as CatalogItem["type"], method: "手动编目", status: "审核中", fields: 0, assets: 0,
      owner: "零数科技", tenant: "零数科技", updatedAt: stamp().replace(/(\d{4})(\d{2})(\d{2})/, "$1-$2-$3"),
      remark: mDesc.trim(),
    });
    setManualOpen(false);
    setMName(""); setMDesc("");
    toast.success("目录已创建并提交编目审核");
  };

  const submitMap = () => {
    if (!mapName.trim()) return toast.error("请填写目录名称");
    const id = `CAT-2026-${String(11 + catalogs.filter((c) => c.id.startsWith("CAT-2026-1")).length).padStart(2, "0")}`;
    pushCatalog({
      id, name: mapName.trim(), category: "公共数据", domain: "交通运输", type: "综合",
      method: "批量元数据映射", status: "审核中", fields: 48, assets: 0,
      owner: "零数科技", tenant: "零数科技", updatedAt: stamp().replace(/(\d{4})(\d{2})(\d{2})/, "$1-$2-$3"),
      remark: `由元数据源 ${mapSource} 批量映射生成，共映射 48 个字段`,
    });
    setMapOpen(false);
    setMapName("");
    toast.success("已按元数据映射生成目录，48 个字段进入审核");
  };

  const submitImport = () => {
    if (!importFile) return toast.error("请先选择导入文件");
    const base = catalogs.filter((c) => c.id.startsWith("CAT-2026-1")).length;
    const today = stamp().replace(/(\d{4})(\d{2})(\d{2})/, "$1-$2-$3");
    const add: CatalogItem[] = [
      { id: `CAT-2026-${11 + base}`, name: "批量导入·公共数据目录（一）", category: "公共数据", domain: "交通运输", type: "库表", method: "手动编目", status: "审核中", fields: 16, assets: 0, owner: "零数科技", tenant: "零数科技", updatedAt: today, remark: `批量导入文件：${importFile}` },
      { id: `CAT-2026-${12 + base}`, name: "批量导入·公共数据目录（二）", category: "公共数据", domain: "政务服务", type: "API", method: "手动编目", status: "审核中", fields: 12, assets: 0, owner: "零数科技", tenant: "零数科技", updatedAt: today, remark: `批量导入文件：${importFile}` },
    ];
    setCatalogs((prev) => [...add, ...prev]);
    setImportOpen(false);
    setImportFile("");
    toast.success("已导入 2 条目录记录，全部进入编目审核");
  };

  const templateDownload = () => {
    downloadCsv(
      "资产目录编目模板.csv",
      ["目录名称", "数据分类", "主题领域", "目录类型", "业务项名称", "字段名称", "字段类型", "共享类型", "编目说明"],
      [
        ["城市交通数据目录", "公共数据", "交通运输", "综合", "车辆通行记录", "cross_time", "datetime", "无条件共享", "覆盖卡口过车业务项"],
        ["城市交通数据目录", "公共数据", "交通运输", "综合", "公交实时到站", "arrive_time", "datetime", "有条件共享", "公交到站预测业务项"],
      ]
    );
    toast.success("编目模板已下载");
  };

  const exportCatalogs = (list: CatalogItem[], scope: string) => {
    if (!list.length) return toast.error("请先选择要导出的目录");
    const name = `资产目录${scope}导出_${stamp()}.csv`;
    downloadCsv(
      name,
      ["目录编号", "目录名称", "数据分类", "主题领域", "目录类型", "编目方式", "字段数", "挂接资产数", "状态", "负责人", "租户", "更新时间", "编目说明"],
      list.map((c) => [c.id, c.name, c.category, c.domain, c.type, c.method, c.fields, c.assets, c.status, c.owner, c.tenant, c.updatedAt, c.remark])
    );
    const log: ExportLog = {
      id: `EX-2026-${1183 + logs.length}`,
      name,
      scope: scope === "全量" ? "全量导出" : `多选导出 · ${list.length} 条`,
      count: list.length,
      format: "CSV",
      operator: "admin",
      time: new Date().toLocaleString("zh-CN", { hour12: false }).replace(/\//g, "-").slice(0, 16),
    };
    setLogs((p) => [log, ...p]);
    toast.success(`已导出 ${list.length} 条目录，导出记录已生成`);
  };

  const submitReview = (c: CatalogItem) => {
    setCatalogs((p) => p.map((x) => (x.id === c.id ? { ...x, status: "审核中" } : x)));
    setViewing((v) => (v && v.id === c.id ? { ...v, status: "审核中" } : v));
    toast.success(`目录「${c.name}」已提交审核`);
  };

  const pendingCount = catalogs.filter((c) => c.status === "审核中").length;
  const totalFields = catalogs.reduce((s, c) => s + c.fields, 0);

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100vh", background: C.bg }}>
      <PageHead
        icon={<FolderTree size={17} />}
        title="资产目录管理"
        subtitle="数据资产中心 · 数据资源中心 ｜ 手动编目与批量元数据映射 · 编目审核 · 模板下载 / 批量导入 · 多选与全量导出"
        right={
          <>
            <Btn size="sm" icon={<Download size={13} />} onClick={templateDownload}>模板下载</Btn>
            <Btn size="sm" icon={<Upload size={13} />} onClick={() => setImportOpen(true)}>批量导入</Btn>
            <Btn size="sm" icon={<Plus size={13} />} onClick={() => setManualOpen(true)}>手动编目</Btn>
            <Btn size="sm" tone="primary" icon={<FileSpreadsheet size={13} />} onClick={() => setMapOpen(true)}>批量元数据映射</Btn>
          </>
        }
      />

      <div style={{ flex: 1, overflowY: "auto", padding: 16 }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12 }}>
          <Metric icon={<FolderTree size={15} />} label="资产目录总数" value={catalogs.length} unit="个" hint={`已发布 ${catalogs.filter((c) => c.status === "已发布").length} · 草稿 ${catalogs.filter((c) => c.status === "草稿").length}`} tone="#0d9488" />
          <Metric icon={<Clock size={15} />} label="待审核目录" value={pendingCount} unit="个" tone={C.warn} hint="编目内容需审核后发布" />
          <Metric icon={<Layers size={15} />} label="已编目字段" value={totalFields} unit="个" tone={C.primary} hint="模板字段 + 业务项字段" />
          <Metric icon={<History size={15} />} label="导出记录" value={logs.length} unit="条" tone={C.purple} hint="支持随时回看下载" />
        </div>

        <div
          style={{
            display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap",
            padding: "10px 14px", background: "#fff", border: `1px solid ${C.border}`, borderRadius: 8, marginTop: 12,
          }}
        >
          <Sel label="编目方式" value={method} onChange={setMethod} options={["手动编目", "批量元数据映射"]} w={118} />
          <Sel label="状态" value={status} onChange={setStatus} options={["已发布", "审核中", "草稿", "已驳回"]} w={84} />
          <SearchBox value={kw} onChange={setKw} placeholder="目录名称 / 编号 / 领域" w={180} />
          <div style={{ flex: 1 }} />
          <span style={{ fontSize: 11.5, color: C.faint }}>已选 {selected.length} 项</span>
          <Btn size="sm" icon={<Download size={13} />} disabled={selected.length === 0} onClick={() => exportCatalogs(catalogs.filter((c) => selected.includes(c.id)), "多选")}>
            多选导出
          </Btn>
          <Btn size="sm" icon={<FileDown size={13} />} onClick={() => exportCatalogs(catalogs, "全量")}>一键全量导出</Btn>
          <Btn size="sm" icon={<History size={13} />} onClick={() => setLogsOpen(true)}>导出记录</Btn>
          <Btn size="sm" icon={<RotateCcw size={13} />} onClick={() => { setMethod(""); setStatus(""); setKw(""); }}>重置</Btn>
        </div>

        <Panel title="资产目录列表" desc="支持多选导出与全量导出；编目内容提交后进入审核流程" style={{ marginTop: 12 }} bodyStyle={{ padding: 0 }}>
          {rows.length === 0 ? (
            <Empty />
          ) : (
            <Table
              head={[
                <Check key="all" checked={allChecked} onChange={(v) => setSelected(v ? Array.from(new Set([...selected, ...rows.map((r) => r.id)])) : selected.filter((id) => !rows.some((r) => r.id === id)))} />,
                "目录编号 / 名称", "数据分类", "主题领域", "目录类型", "编目方式", "字段数", "挂接资产", "状态", "负责人 / 租户", "更新时间", "操作",
              ]}
              widths={["42px", "22%", "9%", "8%", "7%", "12%", "6%", "7%", "7%", "11%", "8%", "6%"]}
              rowKey={(i) => rows[i].id}
              onRowClick={(i) => setViewing(rows[i])}
              rows={rows.map((c) => [
                <span key="c" onClick={(e) => e.stopPropagation()}>
                  <Check checked={selected.includes(c.id)} onChange={() => toggleSel(c.id)} />
                </span>,
                <div key="n">
                  <div style={{ fontWeight: 500, fontSize: 13 }}>{c.name}</div>
                  <div style={{ fontSize: 11, color: C.faint, marginTop: 2 }}>{c.id}</div>
                </div>,
                <span key="cat" style={{ fontSize: 12 }}>{c.category}</span>,
                <span key="dom" style={{ fontSize: 12, color: C.sub }}>{c.domain}</span>,
                <span key="t" style={{ fontSize: 12, color: C.sub }}>{c.type}</span>,
                <Tag key="m" tone={c.method === "手动编目" ? C.primary : C.purple}>{c.method}</Tag>,
                <span key="f" style={{ fontSize: 12, fontWeight: 600 }}>{c.fields}</span>,
                <span key="a" style={{ fontSize: 12, color: C.sub }}>{c.assets} 项</span>,
                <Tag key="s" tone={CATALOG_STATUS_TONE[c.status]}>{c.status}</Tag>,
                <div key="o">
                  <div style={{ fontSize: 12 }}>{c.owner}</div>
                  <div style={{ fontSize: 11, color: C.faint }}>{c.tenant}</div>
                </div>,
                <span key="u" style={{ fontSize: 12, color: C.sub, whiteSpace: "nowrap" }}>{c.updatedAt}</span>,
                <div key="a2" style={{ display: "flex", gap: 4 }} onClick={(e) => e.stopPropagation()}>
                  <IconBtn size="sm" tone="primary" icon={<Eye size={13} />} label="查看目录" onClick={() => setViewing(c)} />
                  {(c.status === "草稿" || c.status === "已驳回") && (
                    <IconBtn size="sm" tone="success" icon={<Send size={13} />} label="提交审核" onClick={() => submitReview(c)} />
                  )}
                </div>,
              ])}
            />
          )}
        </Panel>
      </div>

      {/* 手动编目 */}
      <Modal
        open={manualOpen}
        onClose={() => setManualOpen(false)}
        title="手动编目"
        desc="逐项填写资产目录信息与业务项，提交后进入编目审核流程"
        footer={<><Btn size="sm" onClick={() => setManualOpen(false)}>取消</Btn><Btn size="sm" tone="primary" icon={<Send size={13} />} onClick={submitManual}>提交审核</Btn></>}
      >
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <Field label="目录名称" required span={2}>
            <input style={inputStyle} value={mName} onChange={(e) => setMName(e.target.value)} placeholder="例如：城市水务数据目录" />
          </Field>
          <Field label="数据分类" required>
            <select style={inputStyle} value={mCategory} onChange={(e) => setMCategory(e.target.value)}>
              {CAT_CATEGORIES.map((x) => <option key={x}>{x}</option>)}
            </select>
          </Field>
          <Field label="主题领域" required>
            <select style={inputStyle} value={mDomain} onChange={(e) => setMDomain(e.target.value)}>
              {CAT_DOMAINS.map((x) => <option key={x}>{x}</option>)}
            </select>
          </Field>
          <Field label="目录类型" required>
            <select style={inputStyle} value={mType} onChange={(e) => setMType(e.target.value)}>
              {CAT_TYPES.map((x) => <option key={x}>{x}</option>)}
            </select>
          </Field>
          <Field label="负责人">
            <input style={{ ...inputStyle, background: C.bg, color: C.sub }} value="零数科技 · admin" readOnly />
          </Field>
          <Field label="编目说明" required span={2}>
            <textarea style={textareaStyle} value={mDesc} onChange={(e) => setMDesc(e.target.value)} placeholder="说明目录覆盖的业务项、数据范围与使用场景" />
          </Field>
        </div>
      </Modal>

      {/* 批量元数据映射 */}
      <Modal
        open={mapOpen}
        onClose={() => setMapOpen(false)}
        title="批量元数据映射"
        desc="选择元数据源表，批量将库表字段映射为资产目录字段，确认后生成目录并提交审核"
        width={680}
        footer={<><Btn size="sm" onClick={() => setMapOpen(false)}>取消</Btn><Btn size="sm" tone="primary" icon={<Send size={13} />} onClick={submitMap}>生成目录并提交审核</Btn></>}
      >
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <Field label="元数据源表" required>
            <select style={inputStyle} value={mapSource} onChange={(e) => setMapSource(e.target.value)}>
              <option value="dwd_asset_metadata">dwd_asset_metadata（元数据仓库 · 48 字段）</option>
              <option value="ods_business_catalog">ods_business_catalog（业务系统 · 36 字段）</option>
              <option value="ads_data_directory">ads_data_directory（指标目录 · 24 字段）</option>
            </select>
          </Field>
          <Field label="目录名称" required>
            <input style={inputStyle} value={mapName} onChange={(e) => setMapName(e.target.value)} placeholder="例如：城市交通元数据映射目录" />
          </Field>
        </div>
        <div style={{ marginTop: 14, fontSize: 12, color: C.sub, fontWeight: 600, marginBottom: 6 }}>字段映射预览（前 6 个）</div>
        <Table
          head={["元数据字段", "字段类型", "映射目录字段", "映射方式"]}
          widths={["28%", "16%", "28%", "20%"]}
          rowKey={(i) => String(i)}
          rows={[
            ["asset_id", "varchar(64)", "资产编号", "名称映射"],
            ["asset_name", "varchar(128)", "资产名称", "名称映射"],
            ["catalog_code", "varchar(32)", "目录编码", "名称映射"],
            ["column_name", "varchar(64)", "字段名称", "顺序映射"],
            ["column_type", "varchar(32)", "字段类型", "顺序映射"],
            ["share_type", "varchar(16)", "共享类型", "名称映射"],
          ].map((r) => r.map((x, i) => <span key={i} style={{ fontSize: 12, color: i === 3 ? C.primary : C.text }}>{x}</span>))}
        />
        <div style={{ marginTop: 10, fontSize: 11.5, color: C.faint, lineHeight: 1.7 }}>
          共识别 48 个可映射字段，其中名称匹配 42 个、顺序匹配 4 个、需人工确认 2 个；生成后可在编目审核中调整。
        </div>
      </Modal>

      {/* 批量导入 */}
      <Modal
        open={importOpen}
        onClose={() => setImportOpen(false)}
        title="批量导入目录"
        desc="按模板批量导入资产目录，导入后统一进入编目审核"
        footer={<><Btn size="sm" onClick={() => setImportOpen(false)}>取消</Btn><Btn size="sm" tone="primary" icon={<Upload size={13} />} onClick={submitImport}>确认导入</Btn></>}
      >
        <div
          onClick={() => fileRef.current?.click()}
          style={{
            border: `1px dashed ${C.border}`, borderRadius: 8, padding: "26px 16px", textAlign: "center",
            background: C.bg, cursor: "pointer",
          }}
        >
          <Upload size={22} style={{ color: C.faint }} />
          <div style={{ fontSize: 12.5, color: C.text, marginTop: 8 }}>
            {importFile ? `已选择文件：${importFile}` : "点击选择编目模板文件（.xlsx / .csv）"}
          </div>
          <div style={{ fontSize: 11, color: C.faint, marginTop: 5 }}>请先下载编目模板，按列填写后再导入</div>
          <input
            ref={fileRef}
            type="file"
            accept=".xlsx,.xls,.csv"
            style={{ display: "none" }}
            onChange={(e) => setImportFile(e.target.files?.[0]?.name || "")}
          />
        </div>
        <div style={{ marginTop: 12, fontSize: 11.5, color: C.faint, lineHeight: 1.7 }}>
          导入规则：同目录名称自动合并业务项；已存在的目录编码将跳过；导入成功的目录状态为「审核中」。
        </div>
      </Modal>

      {/* 目录详情 */}
      <Modal
        open={!!viewing}
        onClose={() => setViewing(null)}
        title={viewing ? `目录详情 · ${viewing.name}` : ""}
        desc={viewing ? `${viewing.id} · ${viewing.method}` : ""}
        width={640}
        footer={
          viewing ? (
            <>
              {(viewing.status === "草稿" || viewing.status === "已驳回") && (
                <Btn size="sm" tone="primary" icon={<Send size={13} />} onClick={() => submitReview(viewing)}>提交审核</Btn>
              )}
              <Btn size="sm" onClick={() => setViewing(null)}>关闭</Btn>
            </>
          ) : null
        }
      >
        {viewing && (
          <>
            <InfoGrid
              items={[
                { label: "目录编号", value: viewing.id },
                { label: "目录名称", value: viewing.name },
                { label: "数据分类", value: viewing.category },
                { label: "主题领域", value: viewing.domain },
                { label: "目录类型", value: viewing.type },
                { label: "编目方式", value: viewing.method },
                { label: "编目字段数", value: `${viewing.fields} 个` },
                { label: "挂接资产数", value: `${viewing.assets} 项` },
                { label: "负责人", value: viewing.owner },
                { label: "所属租户", value: viewing.tenant },
                { label: "最近更新", value: viewing.updatedAt },
                { label: "审核状态", value: <Tag tone={CATALOG_STATUS_TONE[viewing.status]}>{viewing.status}</Tag> },
                { label: "编目说明", value: viewing.remark, span: 2 },
              ]}
            />
            <div style={{ marginTop: 16, fontSize: 12, fontWeight: 600, color: C.sub, marginBottom: 8 }}>编目审核流程</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {[
                { name: "提交编目", state: "完成", time: viewing.updatedAt },
                { name: "元数据校验", state: "完成", time: viewing.updatedAt },
                { name: "编目审核", state: viewing.status === "已发布" ? "通过" : viewing.status === "审核中" ? "审核中" : viewing.status === "已驳回" ? "已驳回" : "待提交", time: viewing.status === "已发布" ? viewing.updatedAt : "—" },
                { name: "目录发布", state: viewing.status === "已发布" ? "已发布" : "未发布", time: viewing.status === "已发布" ? viewing.updatedAt : "—" },
              ].map((s) => (
                <div key={s.name} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12 }}>
                  {s.state === "完成" || s.state === "通过" || s.state === "已发布" ? (
                    <CircleCheck size={14} style={{ color: C.success }} />
                  ) : (
                    <Clock size={13} style={{ color: s.state === "审核中" ? C.warn : C.faint }} />
                  )}
                  <span style={{ color: C.text, width: 96 }}>{s.name}</span>
                  <Tag tone={s.state === "审核中" ? C.warn : s.state === "已驳回" ? C.danger : s.state === "待提交" || s.state === "未发布" ? C.faint : C.success}>{s.state}</Tag>
                  <span style={{ color: C.faint, fontSize: 11 }}>{s.time}</span>
                </div>
              ))}
            </div>
          </>
        )}
      </Modal>

      {/* 导出记录 */}
      <Drawer open={logsOpen} onClose={() => setLogsOpen(false)} title="导出记录" desc="每次多选导出 / 全量导出都会生成记录，可随时重新下载" width={560}>
        {logs.length === 0 ? (
          <Empty text="暂无导出记录" />
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {logs.map((l) => (
              <div key={l.id} style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 12px", border: `1px solid ${C.border}`, borderRadius: 8 }}>
                <FileSpreadsheet size={18} style={{ color: C.success, flexShrink: 0 }} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 12.5, fontWeight: 500, color: C.text, wordBreak: "break-all" }}>{l.name}</div>
                  <div style={{ fontSize: 11, color: C.faint, marginTop: 3 }}>{l.id} · {l.scope} · {l.count} 条 · {l.operator} · {l.time}</div>
                </div>
                <Btn size="sm" icon={<Download size={12} />} onClick={() => toast.success(`已重新生成 ${l.name}`)}>下载</Btn>
              </div>
            ))}
          </div>
        )}
      </Drawer>
    </div>
  );
}
