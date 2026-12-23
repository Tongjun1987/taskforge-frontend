"use client";

import { useMemo, useState } from "react";
import {
  Database, Table2, Braces, Link2, Unlink, ArrowRight, RotateCcw,
  CircleCheck, Clock, Workflow, Layers, X, Upload, FileText,
} from "lucide-react";
import toast from "react-hot-toast";
import { C, Panel, Metric, Tag, Btn, Segmented } from "@/components/production/ui";
import { PageHead, SearchBox, Empty } from "@/components/asset-center/common";
import {
  STORAGE_RESOURCES, CATALOGS, TYPE_TONE, type StorageResource, type AssetType,
} from "@/components/asset-center/assetData";

const RES_TYPES: (AssetType | "全部")[] = ["全部", "库表", "文档", "图片", "音频", "视频", "API", "文件"];

const TARGET_FIELDS = ["主键编号", "业务编码", "名称", "行政区划", "发生时间", "状态", "金额", "备注", "扩展字段A", "扩展字段B"];

const NAME_RULES: [RegExp, string][] = [
  [/^id$/, "主键编号"],
  [/_id$/, "业务编码"],
  [/code/, "业务编码"],
  [/name/, "名称"],
  [/region|area|city|bbox|lane|body|province/, "行政区划"],
  [/time|date|^ts$|start|end/, "发生时间"],
  [/status|state|^ts$/, "状态"],
  [/amount|speed|temp|score|count|cnt|duration|kwh|rate|qps|price|num|len/, "金额"],
  [/remark|desc|process|faq|materials|transcript|type|scene|label|modality|level|cert|device|camera|station|source|flag|fps/, "备注"],
];

export default function MountingPage() {
  const [resources, setResources] = useState<StorageResource[]>(STORAGE_RESOURCES);
  const [typeFilter, setTypeFilter] = useState<AssetType | "全部">("全部");
  const [kw, setKw] = useState("");
  const [selectedId, setSelectedId] = useState<string>(STORAGE_RESOURCES[0].id);

  const [targetCatalog, setTargetCatalog] = useState(STORAGE_RESOURCES[0].mappedCatalog || CATALOGS[0].name);
  const [mode, setMode] = useState<"order" | "name" | "manual">("order");
  const [manualPairs, setManualPairs] = useState<{ from: string; to: string }[]>([]);
  const [activeFrom, setActiveFrom] = useState<string | null>(null);

  const filtered = useMemo(
    () =>
      resources.filter((r) => {
        const okType = typeFilter === "全部" || r.type === typeFilter;
        const k = kw.trim();
        const okKw = !k || r.name.includes(k) || r.category.includes(k) || r.source.includes(k) || r.fields.some((f) => f.includes(k));
        return okType && okKw;
      }),
    [resources, typeFilter, kw]
  );

  const selected = resources.find((r) => r.id === selectedId) || null;

  const selectResource = (r: StorageResource) => {
    setSelectedId(r.id);
    setTargetCatalog(r.mappedCatalog || CATALOGS[0].name);
    setMode("order");
    setManualPairs([]);
    setActiveFrom(null);
  };

  const orderPairs = useMemo(() => {
    if (!selected) return [];
    return selected.fields.map((f, i) => ({ from: f, to: TARGET_FIELDS[i] || "—" }));
  }, [selected]);

  const namePairs = useMemo(() => {
    if (!selected) return [];
    const used = new Set<string>();
    return selected.fields.map((f) => {
      const hit = NAME_RULES.find(([re]) => re.test(f));
      let to = hit ? hit[1] : "";
      if (!to || used.has(to)) to = TARGET_FIELDS.find((t) => !used.has(t)) || "";
      if (to) used.add(to);
      return { from: f, to };
    });
  }, [selected]);

  const pairs = mode === "order" ? orderPairs : mode === "name" ? namePairs : manualPairs;

  const addManualPair = (to: string) => {
    if (!selected) return;
    if (!activeFrom) return toast.error("请先选择左侧源字段，再点击右侧目录字段");
    if (manualPairs.some((p) => p.from === activeFrom)) return toast.error("该源字段已建立映射，请先移除");
    if (manualPairs.some((p) => p.to === to)) return toast.error("该目录字段已被映射，请先移除");
    setManualPairs((p) => [...p, { from: activeFrom, to }]);
    setActiveFrom(null);
  };

  const removePair = (from: string) => setManualPairs((p) => p.filter((x) => x.from !== from));

  const seedOrder = () => {
    if (!selected) return;
    setManualPairs(orderPairs.map((p) => ({ ...p })));
    setActiveFrom(null);
    toast.success("已按顺序映射填充，可继续手动调整");
  };

  const confirmMount = () => {
    if (!selected) return;
    const valid = pairs.filter((p) => p.to && p.to !== "—");
    if (!valid.length) return toast.error("请至少完成 1 个字段映射");
    const wasMapped = selected.mapped;
    setResources((prev) =>
      prev.map((r) => (r.id === selected.id ? { ...r, mapped: true, mappedCatalog: targetCatalog } : r))
    );
    toast.success(`${wasMapped ? "更新挂接" : "挂接"}成功：「${selected.name}」→「${targetCatalog}」，映射 ${valid.length} 个字段`);
  };

  const cancelMount = () => {
    if (!selected || !selected.mapped) return toast.error("该资源当前未挂接");
    setResources((prev) =>
      prev.map((r) => (r.id === selected.id ? { ...r, mapped: false, mappedCatalog: "" } : r))
    );
    setTargetCatalog(CATALOGS[0].name);
    toast.success(`已取消「${selected.name}」的目录挂接`);
  };

  const mappedCount = resources.filter((r) => r.mapped).length;
  const typeCount = (t: AssetType | "全部") => (t === "全部" ? resources.length : resources.filter((r) => r.type === t).length);

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100vh", background: C.bg }}>
      <PageHead
        icon={<Link2 size={17} />}
        title="数据资源挂接"
        subtitle="数据资产中心 · 数据资源中心 ｜ 选择库表、文档、图片、音频、视频、API 资源与资产目录建立字段级挂接关系"
      />

      <div style={{ flex: 1, overflowY: "auto", padding: 16 }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12 }}>
          <Metric icon={<Database size={15} />} label="可挂接数据资源" value={resources.length} unit="项" hint="覆盖 7 类资源" tone="#0d9488" />
          <Metric icon={<CircleCheck size={15} />} label="已挂接资源" value={mappedCount} unit="项" tone={C.success} hint={`挂接率 ${Math.round((mappedCount / resources.length) * 100)}%`} />
          <Metric icon={<Clock size={15} />} label="待挂接资源" value={resources.length - mappedCount} unit="项" tone={C.warn} hint="需完成字段映射后挂接" />
          <Metric icon={<Layers size={15} />} label="可用资产目录" value={CATALOGS.length} unit="个" tone={C.primary} hint="按目录字段建立映射" />
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "300px 1fr", gap: 12, marginTop: 12, alignItems: "start" }}>
          {/* 左侧资源列表 */}
          <Panel title="数据资源" desc="按分类检索与筛选" bodyStyle={{ padding: 12 }}>
            <SearchBox value={kw} onChange={setKw} placeholder="资源名 / 字段 / 分类" w={210} />
            <div style={{ display: "flex", gap: 5, flexWrap: "wrap", marginTop: 10 }}>
              {RES_TYPES.map((t) => {
                const on = typeFilter === t;
                return (
                  <button
                    key={t}
                    onClick={() => setTypeFilter(t)}
                    style={{
                      padding: "4px 9px", borderRadius: 14, fontSize: 11.5, cursor: "pointer",
                      border: `1px solid ${on ? C.primary : C.border}`,
                      background: on ? `${C.primary}12` : "#fff",
                      color: on ? C.primary : C.sub, fontWeight: on ? 600 : 400,
                    }}
                  >
                    {t} {typeCount(t)}
                  </button>
                );
              })}
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 6, marginTop: 12, maxHeight: 540, overflowY: "auto" }}>
              {filtered.length === 0 && <Empty text="没有匹配的数据资源" />}
              {filtered.map((r) => {
                const on = r.id === selectedId;
                return (
                  <button
                    key={r.id}
                    onClick={() => selectResource(r)}
                    style={{
                      textAlign: "left", padding: "9px 10px", borderRadius: 7, cursor: "pointer",
                      border: `1px solid ${on ? C.primary : C.border}`,
                      background: on ? `${C.primary}08` : "#fff",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                      <Tag tone={TYPE_TONE[r.type]}>{r.type}</Tag>
                      <span style={{ fontSize: 12.5, fontWeight: 500, color: C.text, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{r.name}</span>
                    </div>
                    <div style={{ fontSize: 11, color: C.faint, marginTop: 5, display: "flex", alignItems: "center", gap: 5 }}>
                      <span>{r.category}</span>
                      <span>·</span>
                      <span style={{ color: r.mapped ? C.success : C.warn }}>{r.mapped ? `已挂接 · ${r.mappedCatalog}` : "未挂接"}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </Panel>

          {/* 右侧挂接配置 */}
          {!selected ? (
            <Panel title="挂接配置" bodyStyle={{ padding: 40 }}>
              <Empty text="请从左侧选择一条数据资源" />
            </Panel>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <Panel
                title={
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                    <Table2 size={15} style={{ color: C.primary }} />{selected.name}
                  </span>
                }
                desc={`${selected.source} · ${selected.path}`}
                extra={<Tag tone={TYPE_TONE[selected.type]}>{selected.type}</Tag>}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
                  <label style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: C.sub }}>
                    目标资产目录
                    <select
                      value={targetCatalog}
                      onChange={(e) => setTargetCatalog(e.target.value)}
                      style={{ width: 230, padding: "6px 8px", fontSize: 12, color: C.text, background: "#fff", border: `1px solid ${C.border}`, borderRadius: 6, outline: "none" }}
                    >
                      {CATALOGS.map((c) => <option key={c.id} value={c.name}>{c.name}</option>)}
                    </select>
                  </label>
                  <span style={{ fontSize: 11.5, color: C.faint }}>
                    当前状态：<span style={{ color: selected.mapped ? C.success : C.warn, fontWeight: 600 }}>{selected.mapped ? `已挂接至「${selected.mappedCatalog}」` : "未挂接"}</span>
                  </span>
                  <div style={{ flex: 1 }} />
                  <Segmented
                    value={mode}
                    onChange={(v) => { setMode(v); setActiveFrom(null); }}
                    items={[
                      { key: "order", label: "顺序映射" },
                      { key: "name", label: "名称映射" },
                      { key: "manual", label: "手动连线" },
                    ]}
                  />
                </div>
                <div style={{ marginTop: 8, fontSize: 11.5, color: C.faint, lineHeight: 1.7 }}>
                  {mode === "order" && "按源字段与目录字段的顺序逐一配对，适合字段结构一致的库表 / API。"}
                  {mode === "name" && "按字段名称语义自动匹配目录字段（如 id → 主键编号、*_time → 发生时间），匹配不上的可切到手动连线调整。"}
                  {mode === "manual" && "先点击左侧源字段，再点击右侧目录字段建立连线；可逐条移除。"}
                </div>
              </Panel>

              <Panel
                title="字段级映射"
                desc={`源字段 ${selected.fields.length} 个 · 已映射 ${pairs.filter((p) => p.to && p.to !== "—").length} 个`}
                extra={
                  mode === "manual" ? (
                    <Btn size="sm" icon={<Workflow size={13} />} onClick={seedOrder}>按顺序自动填充</Btn>
                  ) : (
                    <Tag tone={C.primary}>{mode === "order" ? "顺序映射" : "名称映射"} · 自动匹配</Tag>
                  )
                }
              >
                {mode === "manual" ? (
                  <>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 120px 1fr", gap: 10, alignItems: "start" }}>
                      <div>
                        <div style={{ fontSize: 11.5, color: C.sub, fontWeight: 600, marginBottom: 7 }}>源字段（{selected.name}）</div>
                        <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
                          {selected.fields.map((f) => {
                            const linked = manualPairs.find((p) => p.from === f);
                            const active = activeFrom === f;
                            return (
                              <button
                                key={f}
                                onClick={() => !linked && setActiveFrom(active ? null : f)}
                                disabled={!!linked}
                                style={{
                                  textAlign: "left", padding: "7px 10px", borderRadius: 6, fontSize: 12,
                                  border: `1px solid ${active ? C.primary : linked ? "#bbf7d0" : C.border}`,
                                  background: active ? `${C.primary}10` : linked ? C.successSoft : "#fff",
                                  color: linked ? C.success : C.text, cursor: linked ? "default" : "pointer",
                                  display: "flex", alignItems: "center", gap: 6, justifyContent: "space-between",
                                }}
                              >
                                <span style={{ fontFamily: "ui-monospace, Menlo, Consolas, monospace" }}>{f}</span>
                                {linked && <Link2 size={12} />}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", paddingTop: 32, gap: 6, color: C.faint, fontSize: 11 }}>
                        <Link2 size={16} />
                        <span>点击连线</span>
                      </div>
                      <div>
                        <div style={{ fontSize: 11.5, color: C.sub, fontWeight: 600, marginBottom: 7 }}>目录字段（{targetCatalog}）</div>
                        <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
                          {TARGET_FIELDS.map((t) => {
                            const linked = manualPairs.find((p) => p.to === t);
                            return (
                              <button
                                key={t}
                                onClick={() => !linked && addManualPair(t)}
                                disabled={!!linked}
                                style={{
                                  textAlign: "left", padding: "7px 10px", borderRadius: 6, fontSize: 12,
                                  border: `1px solid ${linked ? "#bbf7d0" : C.border}`,
                                  background: linked ? C.successSoft : "#fff",
                                  color: linked ? C.success : C.text, cursor: linked ? "default" : "pointer",
                                  display: "flex", alignItems: "center", gap: 6, justifyContent: "space-between",
                                }}
                              >
                                <span>{t}</span>
                                {linked && <span style={{ fontSize: 10.5 }}>← {linked.from}</span>}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>

                    {manualPairs.length > 0 && (
                      <div style={{ marginTop: 14 }}>
                        <div style={{ fontSize: 12, color: C.sub, fontWeight: 600, marginBottom: 6 }}>已建立映射（{manualPairs.length}）</div>
                        <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
                          {manualPairs.map((p) => (
                            <div key={p.from} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12, padding: "6px 10px", background: C.bg, borderRadius: 6 }}>
                              <span style={{ fontFamily: "ui-monospace, Menlo, Consolas, monospace", color: C.text }}>{p.from}</span>
                              <ArrowRight size={12} style={{ color: C.faint }} />
                              <span style={{ color: C.text }}>{p.to}</span>
                              <span style={{ flex: 1 }} />
                              <button onClick={() => removePair(p.from)} aria-label="移除映射" style={{ border: "none", background: "transparent", cursor: "pointer", color: C.faint, display: "flex" }}>
                                <X size={13} />
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </>
                ) : (
                  <div style={{ border: `1px solid ${C.border}`, borderRadius: 8, overflow: "hidden" }}>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 50px 1fr", background: C.bg, padding: "8px 12px", fontSize: 11.5, color: C.sub, fontWeight: 600 }}>
                      <span>源字段</span><span /><span>目录字段</span>
                    </div>
                    {pairs.map((p, i) => (
                      <div key={p.from + i} style={{ display: "grid", gridTemplateColumns: "1fr 50px 1fr", padding: "8px 12px", borderTop: `1px solid ${C.borderSoft}`, alignItems: "center", fontSize: 12 }}>
                        <span style={{ fontFamily: "ui-monospace, Menlo, Consolas, monospace", color: C.text }}>{p.from}</span>
                        <span style={{ display: "flex", justifyContent: "center", color: p.to && p.to !== "—" ? C.success : C.faint }}>
                          <ArrowRight size={13} />
                        </span>
                        <span style={{ color: p.to && p.to !== "—" ? C.text : C.faint }}>{p.to || "未匹配"}</span>
                      </div>
                    ))}
                  </div>
                )}

                <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 14 }}>
                  <Btn tone="primary" icon={<Upload size={14} />} onClick={confirmMount}>
                    {selected.mapped ? "更新挂接" : "确认挂接"}
                  </Btn>
                  {selected.mapped && (
                    <Btn tone="danger" icon={<Unlink size={14} />} onClick={cancelMount}>取消挂接</Btn>
                  )}
                  <div style={{ flex: 1 }} />
                  <span style={{ fontSize: 11.5, color: C.faint }}>挂接变更将生成「资产挂接 / 更新挂接」审批记录</span>
                </div>
              </Panel>

              <Panel title="资源字段说明" desc="源资源字段清单（用于映射核对）" bodyStyle={{ padding: 12 }}>
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                  {selected.fields.map((f) => (
                    <span key={f} style={{ fontSize: 11.5, padding: "3px 8px", borderRadius: 5, background: C.bg, border: `1px solid ${C.border}`, color: C.sub, fontFamily: "ui-monospace, Menlo, Consolas, monospace" }}>
                      {f}
                    </span>
                  ))}
                </div>
                <div style={{ marginTop: 10, fontSize: 11.5, color: C.faint, lineHeight: 1.7 }}>
                  数据来源：{selected.source} ｜ 存储位置：{selected.path} ｜ 分类：{selected.category} ｜ 最近更新：{selected.updatedAt}
                </div>
              </Panel>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
