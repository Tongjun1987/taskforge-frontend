"use client";

import { useMemo, useState } from "react";
import {
  Scale, Plus, Eye, Pencil, CircleX, RotateCcw, CircleCheck, Clock, Send,
} from "lucide-react";
import toast from "react-hot-toast";
import { C, Panel, Metric, Table, Tag, Btn, IconBtn, Bar } from "@/components/production/ui";
import {
  PageHead, Sel, SearchBox, Modal, Field, Empty, InfoGrid, inputStyle, textareaStyle,
} from "@/components/asset-center/common";
import {
  ALLOC_RULES, ALLOC_MODELS, ALLOC_SCENES, SETTLE_CYCLES, type AllocRule,
} from "@/components/asset-center/assetData";

const STATUS_TONE: Record<string, string> = { 生效中: "#16a34a", 已作废: "#94a3b8" };
const today = () => new Date().toISOString().slice(0, 10);

export default function AllocationRulesPage() {
  const [rules, setRules] = useState<AllocRule[]>(ALLOC_RULES);
  const [scene, setScene] = useState("");
  const [model, setModel] = useState("");
  const [status, setStatus] = useState("");
  const [kw, setKw] = useState("");

  const [viewing, setViewing] = useState<AllocRule | null>(null);
  const [editing, setEditing] = useState<AllocRule | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [voiding, setVoiding] = useState<AllocRule | null>(null);

  // 表单
  const [fName, setFName] = useState("");
  const [fScene, setFScene] = useState(ALLOC_SCENES[0]);
  const [fModel, setFModel] = useState<AllocRule["model"]>("按收益比例分配");
  const [fOwner, setFOwner] = useState(60);
  const [fPlatform, setFPlatform] = useState(25);
  const [fOperator, setFOperator] = useState(15);
  const [fPoints, setFPoints] = useState(100);
  const [fSettle, setFSettle] = useState<AllocRule["settleCycle"]>("月结");
  const [fDate, setFDate] = useState(today());
  const [fDesc, setFDesc] = useState("");

  const rows = useMemo(
    () =>
      rules.filter(
        (r) =>
          (!scene || r.scene === scene) &&
          (!model || r.model === model) &&
          (!status || r.status === status) &&
          (!kw.trim() || r.name.includes(kw.trim()) || r.id.includes(kw.trim()) || r.desc.includes(kw.trim()))
      ),
    [rules, scene, model, status, kw]
  );

  const reset = () => { setScene(""); setModel(""); setStatus(""); setKw(""); };

  const openAdd = () => {
    setEditing(null);
    setFName(""); setFScene(ALLOC_SCENES[0]); setFModel("按收益比例分配");
    setFOwner(60); setFPlatform(25); setFOperator(15); setFPoints(100); setFSettle("月结");
    setFDate(today()); setFDesc("");
    setFormOpen(true);
  };

  const openEdit = (r: AllocRule) => {
    setEditing(r);
    setFName(r.name); setFScene(r.scene); setFModel(r.model);
    setFOwner(r.ownerShare); setFPlatform(r.platformShare); setFOperator(r.operatorShare);
    setFPoints(r.pointsPerYuan);
    setFSettle(r.settleCycle); setFDate(r.effectiveAt); setFDesc(r.desc);
    setFormOpen(true);
  };

  const sum = Number(fOwner) + Number(fPlatform) + Number(fOperator);

  const save = () => {
    if (!fName.trim()) return toast.error("请填写规则名称");
    if (!fDate) return toast.error("请选择生效日期");
    if (sum !== 100) return toast.error(`供方 / 平台 / 运营方分成比例合计需等于 100%，当前为 ${sum}%`);
    if (!fPoints || Number(fPoints) <= 0) return toast.error("请填写大于 0 的积分转换比例（积分 / 元）");
    if (editing) {
      setRules((prev) =>
        prev.map((r) =>
          r.id === editing.id
            ? { ...r, name: fName.trim(), scene: fScene, model: fModel, ownerShare: Number(fOwner), platformShare: Number(fPlatform), operatorShare: Number(fOperator), pointsPerYuan: Number(fPoints), settleCycle: fSettle, effectiveAt: fDate, desc: fDesc.trim(), updatedAt: today(), updatedBy: "admin" }
            : r
        )
      );
      toast.success(`规则「${fName.trim()}」已更新，新比例将在后续交易生效`);
    } else {
      const no = rules.length + 1;
      const nr: AllocRule = {
        id: `RL-2026-${String(no).padStart(2, "0")}`,
        name: fName.trim(), scene: fScene, model: fModel,
        ownerShare: Number(fOwner), platformShare: Number(fPlatform), operatorShare: Number(fOperator), pointsPerYuan: Number(fPoints),
        settleCycle: fSettle, effectiveAt: fDate, status: "生效中", updatedAt: today(), updatedBy: "admin", desc: fDesc.trim() || "—",
      };
      setRules((prev) => [nr, ...prev]);
      toast.success(`规则「${nr.name}」已新增并生效`);
    }
    setFormOpen(false);
  };

  const confirmVoid = () => {
    if (!voiding) return;
    setRules((prev) => prev.map((r) => (r.id === voiding.id ? { ...r, status: "已作废", updatedAt: today(), updatedBy: "admin" } : r)));
    toast.success(`规则「${voiding.name}」已作废`);
    setVoiding(null);
  };

  const active = rules.filter((r) => r.status === "生效中");
  const avgOwner = active.length ? (active.reduce((s, r) => s + r.ownerShare, 0) / active.length).toFixed(1) : "0";

  const ratioCell = (r: AllocRule) => (
    <div style={{ minWidth: 132 }}>
      <div style={{ display: "flex", fontSize: 11.5, gap: 6, color: C.sub }}>
        <span>供 {r.ownerShare}%</span>
        <span>· 平 {r.platformShare}%</span>
        <span>· 运 {r.operatorShare}%</span>
      </div>
      <div style={{ display: "flex", height: 5, borderRadius: 4, overflow: "hidden", marginTop: 5, background: C.borderSoft }}>
        <span style={{ width: `${r.ownerShare}%`, background: C.success }} />
        <span style={{ width: `${r.platformShare}%`, background: C.primary }} />
        <span style={{ width: `${r.operatorShare}%`, background: C.warn }} />
      </div>
    </div>
  );

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100vh", background: C.bg }}>
      <PageHead
        icon={<Scale size={17} />}
        title="规则配置"
        subtitle="数据资产中心 · 计算分配规则 ｜ 展示所有收益分配规则配置信息，支持查看、新增、编辑、作废"
        right={<Btn size="sm" tone="primary" icon={<Plus size={14} />} onClick={openAdd}>新增规则</Btn>}
      />

      <div style={{ flex: 1, overflowY: "auto", padding: 16 }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12 }}>
          <Metric icon={<Scale size={15} />} label="分配规则总数" value={rules.length} unit="条" hint={`生效中 ${active.length} · 已作废 ${rules.length - active.length}`} tone="#0d9488" />
          <Metric icon={<CircleCheck size={15} />} label="生效中规则" value={active.length} unit="条" tone={C.success} hint="可用于场景配置" />
          <Metric icon={<Clock size={15} />} label="已作废规则" value={rules.length - active.length} unit="条" tone={C.faint} hint="仅保留历史查询" />
          <Metric icon={<Bar pct={0} />} label="供方平均分成" value={`${avgOwner}%`} unit="" tone={C.primary} hint="生效中规则供方比例均值" />
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 12, padding: "8px 12px", background: "#f0fdfa", border: "1px solid #99f6e4", borderRadius: 8, fontSize: 11.5, color: C.sub, lineHeight: 1.7 }}>
          <span style={{ fontWeight: 600, color: "#0f766e" }}>积分转换规则</span>
          <span>默认按 <strong style={{ color: C.text }}>1 元收益 = 100 积分</strong> 折算平台积分，可在每条规则中单独配置积分比例；规则编辑仅对后续交易生效，作废不影响历史结算数据。</span>
        </div>

        <div
          style={{
            display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap",
            padding: "10px 14px", background: "#fff", border: `1px solid ${C.border}`, borderRadius: 8, marginTop: 12,
          }}
        >
          <Sel label="适用场景" value={scene} onChange={setScene} options={ALLOC_SCENES} w={120} />
          <Sel label="分配模型" value={model} onChange={setModel} options={ALLOC_MODELS} w={124} />
          <Sel label="状态" value={status} onChange={setStatus} options={["生效中", "已作废"]} w={84} />
          <SearchBox value={kw} onChange={setKw} placeholder="规则名称 / 编号 / 说明" w={190} />
          <div style={{ flex: 1 }} />
          <span style={{ fontSize: 11.5, color: C.faint }}>已筛出 {rows.length} / {rules.length}</span>
          <Btn size="sm" icon={<RotateCcw size={13} />} onClick={reset}>重置</Btn>
        </div>

        <Panel title="收益分配规则" desc="规则定义收益在数据供方、平台与运营方之间的分配比例、积分转换比例与结算周期" style={{ marginTop: 12 }} bodyStyle={{ padding: 0 }}>
          {rows.length === 0 ? (
            <Empty action={<Btn size="sm" onClick={reset}>清空筛选</Btn>} />
          ) : (
            <Table
              head={["规则编号", "规则名称", "适用场景", "分配模型", "分成比例", "积分比例", "结算周期", "生效日期", "状态", "最近更新", "操作"]}
              widths={["8%", "17%", "10%", "12%", "14%", "8%", "6%", "8%", "6%", "7%", "4%"]}
              rowKey={(i) => rows[i].id}
              onRowClick={(i) => setViewing(rows[i])}
              rows={rows.map((r) => [
                <span key="id" style={{ fontSize: 12, color: C.sub }}>{r.id}</span>,
                <div key="n">
                  <div style={{ fontSize: 12.5, fontWeight: 500 }}>{r.name}</div>
                  <div style={{ fontSize: 11, color: C.faint, marginTop: 2 }}>{r.desc}</div>
                </div>,
                <span key="sc" style={{ fontSize: 12, color: C.sub }}>{r.scene}</span>,
                <Tag key="m" tone={r.model === "按收益比例分配" ? C.primary : r.model === "按调用量阶梯分成" ? C.purple : C.warn}>{r.model}</Tag>,
                <div key="r">{ratioCell(r)}</div>,
                <div key="pt">
                  <div style={{ fontSize: 12, fontWeight: 600, color: C.text }}>{r.pointsPerYuan}</div>
                  <div style={{ fontSize: 10.5, color: C.faint, marginTop: 1 }}>积分 / 元</div>
                </div>,
                <span key="se" style={{ fontSize: 12, color: C.sub }}>{r.settleCycle}</span>,
                <span key="d" style={{ fontSize: 12, color: C.sub, whiteSpace: "nowrap" }}>{r.effectiveAt}</span>,
                <Tag key="st" tone={STATUS_TONE[r.status]}>{r.status}</Tag>,
                <div key="u">
                  <div style={{ fontSize: 11.5, color: C.sub }}>{r.updatedAt}</div>
                  <div style={{ fontSize: 11, color: C.faint }}>{r.updatedBy}</div>
                </div>,
                <div key="a" style={{ display: "flex", gap: 4 }} onClick={(e) => e.stopPropagation()}>
                  <IconBtn size="sm" tone="primary" icon={<Eye size={13} />} label="查看规则" onClick={() => setViewing(r)} />
                  {r.status === "生效中" && (
                    <>
                      <IconBtn size="sm" tone="warn" icon={<Pencil size={13} />} label="编辑规则" onClick={() => openEdit(r)} />
                      <IconBtn size="sm" tone="danger" icon={<CircleX size={13} />} label="作废规则" onClick={() => setVoiding(r)} />
                    </>
                  )}
                </div>,
              ])}
            />
          )}
        </Panel>
      </div>

      {/* 查看 */}
      <Modal
        open={!!viewing}
        onClose={() => setViewing(null)}
        title={viewing ? `规则详情 · ${viewing.name}` : ""}
        desc={viewing ? `${viewing.id} · ${viewing.status}` : ""}
        width={600}
        footer={
          viewing && viewing.status === "生效中" ? (
            <>
              <Btn size="sm" tone="danger" icon={<CircleX size={13} />} onClick={() => { const r = viewing; setViewing(null); setVoiding(r); }}>作废</Btn>
              <div style={{ flex: 1 }} />
              <Btn size="sm" tone="primary" icon={<Pencil size={13} />} onClick={() => { const r = viewing; setViewing(null); openEdit(r); }}>编辑</Btn>
            </>
          ) : <Btn size="sm" onClick={() => setViewing(null)}>关闭</Btn>
        }
      >
        {viewing && (
          <>
            <InfoGrid
              items={[
                { label: "规则编号", value: viewing.id },
                { label: "规则名称", value: viewing.name },
                { label: "适用场景", value: viewing.scene },
                { label: "分配模型", value: viewing.model },
                { label: "积分转换比例", value: `1 元收益 = ${viewing.pointsPerYuan} 积分` },
                { label: "结算周期", value: viewing.settleCycle },
                { label: "生效日期", value: viewing.effectiveAt },
                { label: "状态", value: <Tag tone={STATUS_TONE[viewing.status]}>{viewing.status}</Tag> },
                { label: "最近更新", value: `${viewing.updatedAt} · ${viewing.updatedBy}` },
                { label: "规则说明", value: viewing.desc, span: 2 },
              ]}
            />
            <div style={{ marginTop: 16, fontSize: 12, fontWeight: 600, color: C.sub, marginBottom: 8 }}>收益分配比例</div>
            {ratioCell(viewing)}
            <div style={{ marginTop: 10, fontSize: 11.5, color: C.faint, lineHeight: 1.8 }}>
              积分转换规则：每 1 元收益折算 {viewing.pointsPerYuan} 积分，交易收益按此比例转换为平台积分后参与分配与结算。
            </div>
            {viewing.model === "按调用量阶梯分成" && (
              <div style={{ marginTop: 12, border: `1px solid ${C.border}`, borderRadius: 8, overflow: "hidden" }}>
                <Table
                  head={["月调用量区间", "供方", "平台", "运营方"]}
                  widths={["34%", "22%", "22%", "22%"]}
                  rowKey={(i) => String(i)}
                  rows={[
                    ["≤ 1 万次", "50%", "30%", "20%"],
                    ["1–10 万次", "45%", "35%", "20%"],
                    ["> 10 万次", "40%", "40%", "20%"],
                  ].map((r) => r.map((x, i) => <span key={i} style={{ fontSize: 12, color: i === 0 ? C.text : C.sub }}>{x}</span>))}
                />
              </div>
            )}
          </>
        )}
      </Modal>

      {/* 新增 / 编辑 */}
      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editing ? "编辑分配规则" : "新增分配规则"}
        desc="设置适用场景、分配模型、三方分成比例与积分转换比例；三方合计需为 100%，编辑仅对后续交易生效"
        width={620}
        footer={
          <>
            <Btn size="sm" onClick={() => setFormOpen(false)}>取消</Btn>
            <Btn size="sm" tone="primary" icon={<Send size={13} />} onClick={save}>{editing ? "保存修改" : "保存并生效"}</Btn>
          </>
        }
      >
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <Field label="规则名称" required span={2}>
            <input style={inputStyle} value={fName} onChange={(e) => setFName(e.target.value)} placeholder="例如：交通运输数据授权运营分配规则" />
          </Field>
          <Field label="适用场景" required>
            <select style={inputStyle} value={fScene} onChange={(e) => setFScene(e.target.value)}>
              {ALLOC_SCENES.map((x) => <option key={x}>{x}</option>)}
            </select>
          </Field>
          <Field label="分配模型" required>
            <select style={inputStyle} value={fModel} onChange={(e) => setFModel(e.target.value as AllocRule["model"])}>
              {ALLOC_MODELS.map((x) => <option key={x}>{x}</option>)}
            </select>
          </Field>
          <Field label="供方分成 (%)" required>
            <input type="number" min={0} max={100} style={inputStyle} value={fOwner} onChange={(e) => setFOwner(Number(e.target.value))} />
          </Field>
          <Field label="平台分成 (%)" required>
            <input type="number" min={0} max={100} style={inputStyle} value={fPlatform} onChange={(e) => setFPlatform(Number(e.target.value))} />
          </Field>
          <Field label="运营方分成 (%)" required>
            <input type="number" min={0} max={100} style={inputStyle} value={fOperator} onChange={(e) => setFOperator(Number(e.target.value))} />
          </Field>
          <Field label="积分转换比例（积分 / 元）" required hint="每 1 元收益折算的积分数量，默认 100">
            <input type="number" min={1} style={inputStyle} value={fPoints} onChange={(e) => setFPoints(Number(e.target.value))} placeholder="100" />
          </Field>
          <Field label="结算周期" required>
            <select style={inputStyle} value={fSettle} onChange={(e) => setFSettle(e.target.value as AllocRule["settleCycle"])}>
              {SETTLE_CYCLES.map((x) => <option key={x}>{x}</option>)}
            </select>
          </Field>
          <Field label="生效日期" required>
            <input type="date" style={inputStyle} value={fDate} onChange={(e) => setFDate(e.target.value)} />
          </Field>
          <div style={{ display: "flex", alignItems: "center", paddingTop: 18, gridColumn: "span 2" }}>
            <span style={{ fontSize: 12, color: sum === 100 ? C.success : C.danger, fontWeight: 600 }}>
              三方合计 {sum}% {sum === 100 ? "✓" : "（需等于 100%）"}
            </span>
            <span style={{ fontSize: 11.5, color: C.faint, marginLeft: 12 }}>
              积分换算：1 元收益 = {Number(fPoints) || 0} 积分
            </span>
          </div>
          <Field label="规则说明" span={2}>
            <textarea style={textareaStyle} value={fDesc} onChange={(e) => setFDesc(e.target.value)} placeholder="说明规则适用范围、分成依据与结算方式" />
          </Field>
        </div>
        <div style={{ marginTop: 12, display: "flex", height: 6, borderRadius: 4, overflow: "hidden", background: C.borderSoft }}>
          <span style={{ width: `${Math.min(100, Math.max(0, fOwner))}%`, background: C.success }} />
          <span style={{ width: `${Math.min(100, Math.max(0, fPlatform))}%`, background: C.primary }} />
          <span style={{ width: `${Math.min(100, Math.max(0, fOperator))}%`, background: C.warn }} />
        </div>
      </Modal>

      {/* 作废确认 */}
      <Modal
        open={!!voiding}
        onClose={() => setVoiding(null)}
        title="确认作废规则？"
        desc="作废后该规则不可用于新的场景配置，已有场景配置不受影响"
        width={460}
        footer={
          <>
            <Btn size="sm" onClick={() => setVoiding(null)}>取消</Btn>
            <Btn size="sm" tone="danger" icon={<CircleX size={13} />} onClick={confirmVoid}>确认作废</Btn>
          </>
        }
      >
        {voiding && (
          <div style={{ fontSize: 12.5, color: C.sub, lineHeight: 1.9 }}>
            规则：<strong style={{ color: C.text }}>{voiding.name}</strong>（{voiding.id}）<br />
            适用场景：{voiding.scene} · 分配模型：{voiding.model}<br />
            当前比例：供方 {voiding.ownerShare}% / 平台 {voiding.platformShare}% / 运营方 {voiding.operatorShare}%
          </div>
        )}
      </Modal>
    </div>
  );
}
