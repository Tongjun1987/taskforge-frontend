"use client";

import { useMemo, useState } from "react";
import {
  Workflow, Plus, Eye, RotateCcw, Send, Layers, CircleCheck, Scale, Store, Clock,
} from "lucide-react";
import toast from "react-hot-toast";
import { C, Panel, Metric, Tag, Btn, Segmented } from "@/components/production/ui";
import {
  PageHead, Sel, SearchBox, Modal, Field, Empty, InfoGrid, inputStyle, textareaStyle,
} from "@/components/asset-center/common";
import {
  SCENARIOS, ALLOC_RULES, ALLOC_SCENES, type ScenarioItem, money,
} from "@/components/asset-center/assetData";

const SC_TYPES: ScenarioItem["type"][] = ["公共数据授权运营", "行业数据流通", "普惠金融", "城市治理"];
const TYPE_TONE: Record<string, string> = {
  公共数据授权运营: "#2563eb", 行业数据流通: "#7c3aed", 普惠金融: "#16a34a", 城市治理: "#0891b2",
};
const DOMAINS = ["交通运输", "医疗健康", "市场监管", "应急管理", "政务服务", "城市治理", "文化旅游", "生态环境", "自然资源", "智能制造", "人工智能", "通用"];
const today = () => new Date().toISOString().slice(0, 10);

export default function ScenariosPage() {
  const [scenarios, setScenarios] = useState<ScenarioItem[]>(SCENARIOS);
  const [typeFilter, setTypeFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [kw, setKw] = useState("");
  const [viewing, setViewing] = useState<ScenarioItem | null>(null);
  const [addOpen, setAddOpen] = useState(false);

  const [fName, setFName] = useState("");
  const [fType, setFType] = useState<ScenarioItem["type"]>("公共数据授权运营");
  const [fDomain, setFDomain] = useState("交通运输");
  const [fRule, setFRule] = useState(ALLOC_RULES.find((r) => r.status === "生效中")!.id);
  const [fPositions, setFPositions] = useState("");
  const [fDesc, setFDesc] = useState("");

  const rows = useMemo(
    () =>
      scenarios.filter(
        (s) =>
          (!typeFilter || s.type === typeFilter) &&
          (!statusFilter || s.status === statusFilter) &&
          (!kw.trim() || s.name.includes(kw.trim()) || s.domain.includes(kw.trim()) || s.desc.includes(kw.trim()) || s.ruleName.includes(kw.trim()))
      ),
    [scenarios, typeFilter, statusFilter, kw]
  );

  const ruleOf = (id: string) => ALLOC_RULES.find((r) => r.id === id);

  const openAdd = () => {
    setFName(""); setFType("公共数据授权运营"); setFDomain("交通运输");
    setFRule(ALLOC_RULES.find((r) => r.status === "生效中")!.id);
    setFPositions(""); setFDesc("");
    setAddOpen(true);
  };

  const submit = () => {
    if (!fName.trim()) return toast.error("请填写场景名称");
    if (!fDesc.trim()) return toast.error("请填写场景说明");
    const rule = ruleOf(fRule)!;
    const positions = fPositions.split(/[，,、\s]+/).map((x) => x.trim()).filter(Boolean);
    const item: ScenarioItem = {
      id: `SC-2026-${String(scenarios.length + 1).padStart(2, "0")}`,
      name: fName.trim(), type: fType, domain: fDomain, ruleId: rule.id, ruleName: rule.name,
      positions: positions.length ? positions : ["待补充"], assetCount: 0, status: "启用",
      owner: "零数科技", createdAt: today(), desc: fDesc.trim(),
    };
    setScenarios((p) => [item, ...p]);
    setAddOpen(false);
    toast.success(`场景「${item.name}」已新增并启用`);
  };

  const activeCount = scenarios.filter((s) => s.status === "启用").length;
  const totalAssets = scenarios.reduce((s, x) => s + x.assetCount, 0);

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100vh", background: C.bg }}>
      <PageHead
        icon={<Workflow size={17} />}
        title="场景配置"
        subtitle="数据资产中心 · 计算分配规则 ｜ 展示所有场景配置信息，支持查看和新增场景配置"
        right={<Btn size="sm" tone="primary" icon={<Plus size={14} />} onClick={openAdd}>新增场景配置</Btn>}
      />

      <div style={{ flex: 1, overflowY: "auto", padding: 16 }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12 }}>
          <Metric icon={<Workflow size={15} />} label="场景配置" value={scenarios.length} unit="个" hint={`启用 ${activeCount} · 停用 ${scenarios.length - activeCount}`} tone="#0d9488" />
          <Metric icon={<CircleCheck size={15} />} label="启用场景" value={activeCount} unit="个" tone={C.success} hint="按关联规则自动分配收益" />
          <Metric icon={<Scale size={15} />} label="关联分配规则" value={new Set(scenarios.map((s) => s.ruleId)).size} unit="条" tone={C.primary} hint="均来自生效中规则" />
          <Metric icon={<Store size={15} />} label="场景接入资产" value={totalAssets} unit="项" tone={C.purple} hint="可运营资产规模" />
        </div>

        <div
          style={{
            display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap",
            padding: "10px 14px", background: "#fff", border: `1px solid ${C.border}`, borderRadius: 8, marginTop: 12,
          }}
        >
          <Sel label="场景类型" value={typeFilter} onChange={setTypeFilter} options={SC_TYPES} w={130} />
          <Sel label="状态" value={statusFilter} onChange={setStatusFilter} options={["启用", "停用"]} w={84} />
          <SearchBox value={kw} onChange={setKw} placeholder="场景名称 / 领域 / 关联规则" w={200} />
          <div style={{ flex: 1 }} />
          <span style={{ fontSize: 11.5, color: C.faint }}>共 {rows.length} 个场景</span>
          <Btn size="sm" icon={<RotateCcw size={13} />} onClick={() => { setTypeFilter(""); setStatusFilter(""); setKw(""); }}>重置</Btn>
        </div>

        {rows.length === 0 ? (
          <Panel style={{ marginTop: 12 }}><Empty text="暂无匹配的场景配置" /></Panel>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 12, marginTop: 12 }}>
            {rows.map((s) => {
              const r = ruleOf(s.ruleId);
              return (
                <div key={s.id} style={{ background: "#fff", border: `1px solid ${C.border}`, borderRadius: 8, overflow: "hidden" }}>
                  <div style={{ padding: "13px 16px", borderBottom: `1px solid ${C.borderSoft}`, display: "flex", alignItems: "flex-start", gap: 10 }}>
                    <span
                      style={{
                        width: 34, height: 34, borderRadius: 8, background: `${TYPE_TONE[s.type]}14`, color: TYPE_TONE[s.type],
                        display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
                      }}
                    >
                      <Workflow size={16} />
                    </span>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 7, flexWrap: "wrap" }}>
                        <span style={{ fontSize: 13.5, fontWeight: 600, color: C.text }}>{s.name}</span>
                        <Tag tone={s.status === "启用" ? C.success : C.faint}>{s.status}</Tag>
                      </div>
                      <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 5 }}>
                        <Tag tone={TYPE_TONE[s.type]}>{s.type}</Tag>
                        <span style={{ fontSize: 11.5, color: C.faint }}>{s.id} · {s.domain}</span>
                      </div>
                    </div>
                    <Btn size="sm" icon={<Eye size={12} />} onClick={() => setViewing(s)}>查看</Btn>
                  </div>
                  <div style={{ padding: "12px 16px" }}>
                    <p style={{ margin: 0, fontSize: 12, color: C.sub, lineHeight: 1.75 }}>{s.desc}</p>
                    <div style={{ display: "flex", gap: 5, flexWrap: "wrap", marginTop: 9 }}>
                      {s.positions.map((p) => (
                        <span key={p} style={{ fontSize: 11, padding: "2px 7px", borderRadius: 4, background: C.bg, color: C.sub, border: `1px solid ${C.border}` }}>{p}</span>
                      ))}
                    </div>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px 16px", marginTop: 12 }}>
                      <div>
                        <div style={{ fontSize: 10.5, color: C.faint, marginBottom: 3 }}>关联分配规则</div>
                        <div style={{ fontSize: 12, color: C.text }}>{s.ruleName}</div>
                      </div>
                      <div>
                        <div style={{ fontSize: 10.5, color: C.faint, marginBottom: 3 }}>分配比例（供 / 平 / 运）</div>
                        <div style={{ fontSize: 12, color: C.text }}>
                          {r ? `${r.ownerShare}% / ${r.platformShare}% / ${r.operatorShare}%` : "—"}
                        </div>
                      </div>
                      <div>
                        <div style={{ fontSize: 10.5, color: C.faint, marginBottom: 3 }}>接入资产</div>
                        <div style={{ fontSize: 12, color: C.text }}>{s.assetCount} 项</div>
                      </div>
                      <div>
                        <div style={{ fontSize: 10.5, color: C.faint, marginBottom: 3 }}>负责单位 / 创建时间</div>
                        <div style={{ fontSize: 12, color: C.text }}>{s.owner} · {s.createdAt}</div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 查看场景 */}
      <Modal
        open={!!viewing}
        onClose={() => setViewing(null)}
        title={viewing ? `场景详情 · ${viewing.name}` : ""}
        desc={viewing ? `${viewing.id} · ${viewing.type}` : ""}
        width={620}
        footer={<Btn size="sm" onClick={() => setViewing(null)}>关闭</Btn>}
      >
        {viewing && (() => {
          const r = ruleOf(viewing.ruleId);
          return (
            <>
              <InfoGrid
                items={[
                  { label: "场景编号", value: viewing.id },
                  { label: "场景名称", value: viewing.name },
                  { label: "场景类型", value: <Tag tone={TYPE_TONE[viewing.type]}>{viewing.type}</Tag> },
                  { label: "主题领域", value: viewing.domain },
                  { label: "状态", value: <Tag tone={viewing.status === "启用" ? C.success : C.faint}>{viewing.status}</Tag> },
                  { label: "接入资产数", value: `${viewing.assetCount} 项` },
                  { label: "负责单位", value: viewing.owner },
                  { label: "创建时间", value: viewing.createdAt },
                  { label: "关联分配规则", value: r ? `${r.name}（${r.id}）` : viewing.ruleName, span: 2 },
                  { label: "场景说明", value: viewing.desc, span: 2 },
                  { label: "应用方向", value: viewing.positions.join(" / "), span: 2 },
                ]}
              />
              {r && (
                <div style={{ marginTop: 14, padding: "12px 14px", background: C.bg, borderRadius: 8 }}>
                  <div style={{ fontSize: 12, fontWeight: 600, color: C.text, marginBottom: 8, display: "flex", alignItems: "center", gap: 6 }}>
                    <Scale size={13} style={{ color: C.sub }} />收益分配预览（供方 / 平台 / 运营方）
                  </div>
                  <div style={{ display: "flex", height: 8, borderRadius: 5, overflow: "hidden", background: C.borderSoft }}>
                    <span style={{ width: `${r.ownerShare}%`, background: C.success }} />
                    <span style={{ width: `${r.platformShare}%`, background: C.primary }} />
                    <span style={{ width: `${r.operatorShare}%`, background: C.warn }} />
                  </div>
                  <div style={{ display: "flex", gap: 16, marginTop: 8, fontSize: 11.5, color: C.sub, flexWrap: "wrap" }}>
                    <span>供方 {r.ownerShare}%</span>
                    <span>平台 {r.platformShare}%</span>
                    <span>运营方 {r.operatorShare}%</span>
                    <span>结算周期：{r.settleCycle}</span>
                    <span>示例：当月收益 ¥{money(100)} 万 → 供方 ¥{money(r.ownerShare)} 万</span>
                  </div>
                </div>
              )}
            </>
          );
        })()}
      </Modal>

      {/* 新增场景 */}
      <Modal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="新增场景配置"
        desc="配置场景类型、主题领域与关联的收益分配规则"
        width={600}
        footer={
          <>
            <Btn size="sm" onClick={() => setAddOpen(false)}>取消</Btn>
            <Btn size="sm" tone="primary" icon={<Send size={13} />} onClick={submit}>保存并启用</Btn>
          </>
        }
      >
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <Field label="场景名称" required span={2}>
            <input style={inputStyle} value={fName} onChange={(e) => setFName(e.target.value)} placeholder="例如：城市水务数据授权运营场景" />
          </Field>
          <Field label="场景类型" required>
            <select style={inputStyle} value={fType} onChange={(e) => setFType(e.target.value as ScenarioItem["type"])}>
              {SC_TYPES.map((x) => <option key={x}>{x}</option>)}
            </select>
          </Field>
          <Field label="主题领域" required>
            <select style={inputStyle} value={fDomain} onChange={(e) => setFDomain(e.target.value)}>
              {DOMAINS.map((x) => <option key={x}>{x}</option>)}
            </select>
          </Field>
          <Field label="关联分配规则" required span={2} hint="仅展示生效中的规则，场景内资产收益按该规则自动分配">
            <select style={inputStyle} value={fRule} onChange={(e) => setFRule(e.target.value)}>
              {ALLOC_RULES.filter((r) => r.status === "生效中").map((r) => (
                <option key={r.id} value={r.id}>{r.name}（供 {r.ownerShare}% / 平 {r.platformShare}% / 运 {r.operatorShare}%）</option>
              ))}
            </select>
          </Field>
          <Field label="应用方向" span={2} hint="多个方向用逗号分隔">
            <input style={inputStyle} value={fPositions} onChange={(e) => setFPositions(e.target.value)} placeholder="例如：供水调度，管网巡检，漏损分析" />
          </Field>
          <Field label="场景说明" required span={2}>
            <textarea style={textareaStyle} value={fDesc} onChange={(e) => setFDesc(e.target.value)} placeholder="说明场景业务背景、参与方与运营模式" />
          </Field>
        </div>
        <div style={{ marginTop: 12, display: "flex", gap: 8, alignItems: "center", fontSize: 11.5, color: C.faint }}>
          <Clock size={12} />新增场景默认状态为「启用」，可关联生效中的分配规则
        </div>
      </Modal>
    </div>
  );
}
