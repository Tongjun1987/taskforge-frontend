"use client";

import { useMemo, useState } from "react";
import {
  Database, Link2, CircleCheck, Clock, Settings, RotateCcw, Eye, Pencil,
  Tags, Trash2, CircleX, Check, Save,
} from "lucide-react";
import toast from "react-hot-toast";
import { C, Panel, Metric, Table, Tag, Btn, IconBtn } from "@/components/production/ui";
import {
  PageHead, Sel, SearchBox, Modal, Field, Check as CheckBox, Empty, inputStyle,
} from "@/components/asset-center/common";
import AssetMgmtDetail from "@/components/asset-center/AssetMgmtDetail";
import {
  ASSETS, ASSET_TYPES, CATEGORIES, SHARE_TYPES, TAG_TREE, TYPE_TONE, SHARE_TONE,
  STATUS_TONE, MOUNT_TONE, type AssetItem, type ShareType, type AssetStatus, type MountState,
} from "@/components/asset-center/assetData";

const today = () => new Date().toISOString().slice(0, 10);
const ALL_TAG_LEAVES = Object.values(TAG_TREE).flat();

export default function AssetsManagePage() {
  const [assets, setAssets] = useState<AssetItem[]>(ASSETS);
  const [selected, setSelected] = useState<string[]>([]);
  const [kw, setKw] = useState("");
  const [type, setType] = useState("");
  const [category, setCategory] = useState("");
  const [mount, setMount] = useState("");
  const [status, setStatus] = useState("");

  const [detailId, setDetailId] = useState<string | null>(null);

  // 修改资产
  const [editTarget, setEditTarget] = useState<AssetItem | null>(null);
  const [eBucket, setEBucket] = useState("");
  const [ePath, setEPath] = useState("");
  const [ePathId, setEPathId] = useState("");

  // 修改标签
  const [tagTarget, setTagTarget] = useState<AssetItem | null>(null);
  const [tagForm, setTagForm] = useState<string[]>([]);

  // 删除
  const [deleteIds, setDeleteIds] = useState<string[]>([]);

  // 批量修改
  const [batchOpen, setBatchOpen] = useState(false);
  const [bShare, setBShare] = useState("");
  const [bStatus, setBStatus] = useState("");
  const [bMount, setBMount] = useState("");
  const [bTag, setBTag] = useState("");

  // 资产设置
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [settings, setSettings] = useState({
    hideUnmounted: false,
    autoTag: true,
    confirmDelete: true,
    defaultView: "全部",
  });
  const [draftSettings, setDraftSettings] = useState(settings);

  const detail = detailId ? assets.find((a) => a.id === detailId) : null;

  const rows = useMemo(() => {
    const k = kw.trim().toLowerCase();
    return assets.filter((a) => {
      if (type && a.type !== type) return false;
      if (category && a.category !== category) return false;
      if (mount && a.mount !== mount) return false;
      if (status && a.status !== status) return false;
      if (!mount && settings.hideUnmounted && a.mount === "未挂接") return false;
      if (k && !a.name.toLowerCase().includes(k) && !a.id.toLowerCase().includes(k) && !a.bucketName.toLowerCase().includes(k) && !a.tags.some((t) => t.toLowerCase().includes(k))) return false;
      return true;
    });
  }, [assets, kw, type, category, mount, status, settings.hideUnmounted]);

  const reset = () => { setKw(""); setType(""); setCategory(""); setMount(""); setStatus(""); };

  const openEdit = (a: AssetItem) => {
    setEditTarget(a);
    setEBucket(a.bucketName);
    setEPath(a.path);
    setEPathId(a.pathId);
  };

  const saveEdit = () => {
    if (!editTarget) return;
    if (!eBucket.trim()) return toast.error("请填写数据资产名（桶名）");
    if (!ePath.trim()) return toast.error("请填写存储路径");
    if (!ePathId.trim()) return toast.error("请填写数据路径 ID");
    setAssets((prev) =>
      prev.map((x) =>
        x.id === editTarget.id
          ? { ...x, bucketName: eBucket.trim(), path: ePath.trim(), pathId: ePathId.trim(), updatedAt: today() }
          : x
      )
    );
    toast.success(`资产「${editTarget.name}」信息已修改`);
    setEditTarget(null);
  };

  const openTag = (a: AssetItem) => {
    setTagTarget(a);
    setTagForm([...a.tags]);
  };

  const saveTags = () => {
    if (!tagTarget) return;
    if (!tagForm.length) return toast.error("请至少选择一个标签");
    const finalTags = settings.autoTag && !tagForm.includes(tagTarget.domain)
      ? [...tagForm, tagTarget.domain]
      : tagForm;
    setAssets((prev) =>
      prev.map((x) => (x.id === tagTarget.id ? { ...x, tags: finalTags, updatedAt: today() } : x))
    );
    toast.success(`资产「${tagTarget.name}」标签已更新（${finalTags.length} 个标签）`);
    setTagTarget(null);
  };

  const doDelete = (ids: string[]) => {
    setAssets((prev) => prev.filter((x) => !ids.includes(x.id)));
    setSelected((prev) => prev.filter((id) => !ids.includes(id)));
    if (detailId && ids.includes(detailId)) setDetailId(null);
    setDeleteIds([]);
    toast.success(`已删除 ${ids.length} 项数据资产，删除后不可恢复`);
  };

  const askDelete = (ids: string[]) => {
    if (!ids.length) return toast.error("请先选择需要删除的资产");
    if (settings.confirmDelete) setDeleteIds(ids);
    else doDelete(ids);
  };

  const applyBatch = () => {
    if (!selected.length) return toast.error("请先选择资产");
    if (!bShare && !bStatus && !bMount && !bTag) return toast.error("请至少设置一项批量修改内容");
    setAssets((prev) =>
      prev.map((x) => {
        if (!selected.includes(x.id)) return x;
        const next = { ...x };
        if (bShare) next.share = bShare as ShareType;
        if (bStatus) next.status = bStatus as AssetStatus;
        if (bMount) next.mount = bMount as MountState;
        if (bTag && !next.tags.includes(bTag)) next.tags = [...next.tags, bTag];
        next.updatedAt = today();
        return next;
      })
    );
    toast.success(`已批量修改 ${selected.length} 项资产`);
    setBatchOpen(false);
    setBShare(""); setBStatus(""); setBMount(""); setBTag("");
  };

  const openSettings = () => {
    setDraftSettings(settings);
    setSettingsOpen(true);
  };

  const saveSettings = () => {
    setSettings(draftSettings);
    if (draftSettings.defaultView === "已挂接") setMount("已挂接");
    else if (draftSettings.defaultView === "未挂接") setMount("未挂接");
    else setMount("");
    setSettingsOpen(false);
    toast.success("资产设置已保存");
  };

  const modals = (
    <>
      {/* 修改资产 */}
      <Modal
        open={!!editTarget}
        onClose={() => setEditTarget(null)}
        title="修改数据资产"
        desc={editTarget ? `${editTarget.id} · ${editTarget.name}` : ""}
        footer={
          <>
            <Btn size="sm" onClick={() => setEditTarget(null)}>取消</Btn>
            <Btn size="sm" tone="primary" icon={<Save size={13} />} onClick={saveEdit}>保存修改</Btn>
          </>
        }
      >
        <div style={{ display: "grid", gap: 12 }}>
          <Field label="数据资产名（桶名）" required hint="对象存储桶名，需全局唯一且符合命名规范（小写字母、数字、中划线）">
            <input style={inputStyle} value={eBucket} onChange={(e) => setEBucket(e.target.value)} />
          </Field>
          <Field label="存储路径" required hint="支持 s3:// / hdfs:// / mysql:// 等路径前缀">
            <input style={inputStyle} value={ePath} onChange={(e) => setEPath(e.target.value)} />
          </Field>
          <Field label="数据路径 ID" required hint="资产在数据目录中的唯一路径标识">
            <input style={inputStyle} value={ePathId} onChange={(e) => setEPathId(e.target.value)} />
          </Field>
          <div style={{ padding: "9px 12px", background: C.warnSoft, borderRadius: 7, fontSize: 11.5, color: "#92400e", lineHeight: 1.7 }}>
            修改存储路径 / 数据路径 ID 将影响已挂接的取数链路，建议同步发起「资产更新」审批。
          </div>
        </div>
      </Modal>

      {/* 修改标签 */}
      <Modal
        open={!!tagTarget}
        onClose={() => setTagTarget(null)}
        title="修改标签"
        desc={tagTarget ? `${tagTarget.name} · 按标签层级勾选（一级 → 二级）` : ""}
        width={640}
        footer={
          <>
            <span style={{ fontSize: 11.5, color: C.faint, marginRight: "auto" }}>已选 {tagForm.length} 个标签</span>
            <Btn size="sm" onClick={() => setTagTarget(null)}>取消</Btn>
            <Btn size="sm" tone="primary" icon={<Tags size={13} />} onClick={saveTags}>保存标签</Btn>
          </>
        }
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {Object.entries(TAG_TREE).map(([group, leaves]) => (
            <div key={group} style={{ border: `1px solid ${C.border}`, borderRadius: 8, padding: "10px 12px" }}>
              <div style={{ fontSize: 12, fontWeight: 600, color: C.text, marginBottom: 8 }}>
                {group}
                <span style={{ fontSize: 11, color: C.faint, fontWeight: 400, marginLeft: 6 }}>一级标签层级</span>
              </div>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                {leaves.map((leaf) => {
                  const on = tagForm.includes(leaf);
                  return (
                    <button
                      key={leaf}
                      onClick={() => setTagForm((p) => (p.includes(leaf) ? p.filter((x) => x !== leaf) : [...p, leaf]))}
                      style={{
                        padding: "4px 10px", borderRadius: 14, fontSize: 12, cursor: "pointer",
                        border: `1px solid ${on ? C.primary : C.border}`,
                        background: on ? `${C.primary}12` : "#fff",
                        color: on ? C.primary : C.sub, fontWeight: on ? 600 : 400,
                        display: "inline-flex", alignItems: "center", gap: 4,
                      }}
                    >
                      {on && <Check size={11} />}{leaf}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </Modal>

      {/* 删除确认 */}
      <Modal
        open={deleteIds.length > 0}
        onClose={() => setDeleteIds([])}
        title="确认删除数据资产？"
        desc="删除后不可恢复，关联的目录挂接关系与访问凭证将同时失效"
        width={480}
        footer={
          <>
            <Btn size="sm" onClick={() => setDeleteIds([])}>取消</Btn>
            <Btn size="sm" tone="danger" icon={<Trash2 size={13} />} onClick={() => doDelete(deleteIds)}>确认删除</Btn>
          </>
        }
      >
        <div style={{ fontSize: 12.5, color: C.sub, lineHeight: 1.9 }}>
          本次将删除 <strong style={{ color: C.danger }}>{deleteIds.length}</strong> 项数据资产：
          <div style={{ marginTop: 8, display: "flex", flexDirection: "column", gap: 5 }}>
            {deleteIds.map((id) => {
              const a = assets.find((x) => x.id === id);
              return (
                <div key={id} style={{ display: "flex", alignItems: "center", gap: 7, fontSize: 12 }}>
                  <Trash2 size={12} style={{ color: C.faint }} />
                  <span style={{ color: C.text }}>{a?.name}</span>
                  <span style={{ color: C.faint }}>{id}</span>
                </div>
              );
            })}
          </div>
        </div>
      </Modal>

      {/* 批量修改 */}
      <Modal
        open={batchOpen}
        onClose={() => setBatchOpen(false)}
        title={`批量修改资产（已选 ${selected.length} 项）`}
        desc="仅修改所选项，未选择「不修改」的字段保持不变"
        footer={
          <>
            <Btn size="sm" onClick={() => setBatchOpen(false)}>取消</Btn>
            <Btn size="sm" tone="primary" icon={<Pencil size={13} />} onClick={applyBatch}>应用到所选项</Btn>
          </>
        }
      >
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <Field label="共享类型">
            <select style={inputStyle} value={bShare} onChange={(e) => setBShare(e.target.value)}>
              <option value="">不修改</option>
              {SHARE_TYPES.map((x) => <option key={x}>{x}</option>)}
            </select>
          </Field>
          <Field label="发布状态">
            <select style={inputStyle} value={bStatus} onChange={(e) => setBStatus(e.target.value)}>
              <option value="">不修改</option>
              {["已发布", "审核中", "已下线"].map((x) => <option key={x}>{x}</option>)}
            </select>
          </Field>
          <Field label="是否挂接">
            <select style={inputStyle} value={bMount} onChange={(e) => setBMount(e.target.value)}>
              <option value="">不修改</option>
              {["已挂接", "未挂接"].map((x) => <option key={x}>{x}</option>)}
            </select>
          </Field>
          <Field label="追加标签">
            <select style={inputStyle} value={bTag} onChange={(e) => setBTag(e.target.value)}>
              <option value="">不修改</option>
              {ALL_TAG_LEAVES.map((x) => <option key={x}>{x}</option>)}
            </select>
          </Field>
        </div>
      </Modal>

      {/* 资产设置 */}
      <Modal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        title="资产设置"
        desc="管理列表展示、标签继承与删除保护等偏好"
        width={520}
        footer={
          <>
            <Btn size="sm" onClick={() => setSettingsOpen(false)}>取消</Btn>
            <Btn size="sm" tone="primary" icon={<Save size={13} />} onClick={saveSettings}>保存设置</Btn>
          </>
        }
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <CheckBox
              checked={draftSettings.hideUnmounted}
              onChange={(v) => setDraftSettings((p) => ({ ...p, hideUnmounted: v }))}
              label="隐藏未挂接资产（列表默认仅展示已挂接资产）"
            />
            <CheckBox
              checked={draftSettings.autoTag}
              onChange={(v) => setDraftSettings((p) => ({ ...p, autoTag: v }))}
              label="标签自动继承主题领域（修改标签时自动补齐领域标签）"
            />
            <CheckBox
              checked={draftSettings.confirmDelete}
              onChange={(v) => setDraftSettings((p) => ({ ...p, confirmDelete: v }))}
              label="删除前二次确认（关闭后删除立即生效且不可恢复）"
            />
          </div>
          <Field label="默认视图" hint="保存后按该视图筛选资产列表">
            <select style={inputStyle} value={draftSettings.defaultView} onChange={(e) => setDraftSettings((p) => ({ ...p, defaultView: e.target.value }))}>
              {["全部", "已挂接", "未挂接"].map((x) => <option key={x}>{x}</option>)}
            </select>
          </Field>
        </div>
      </Modal>
    </>
  );

  if (detail) {
    return (
      <>
        <AssetMgmtDetail
          key={detail.id}
          asset={detail}
          onBack={() => setDetailId(null)}
          onEdit={() => openEdit(detail)}
          onTags={() => openTag(detail)}
          onDelete={() => askDelete([detail.id])}
        />
        {modals}
      </>
    );
  }

  const mountedCount = assets.filter((a) => a.mount === "已挂接").length;
  const publishedCount = assets.filter((a) => a.status === "已发布").length;
  const pendingCount = assets.filter((a) => a.status === "审核中").length;
  const selectableIds = rows.map((r) => r.id);
  const allChecked = selectableIds.length > 0 && selectableIds.every((id) => selected.includes(id));

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100vh", background: C.bg }}>
      <PageHead
        icon={<Database size={17} />}
        title="数据资产管理"
        subtitle="数据资产中心 · 数据资产管理 ｜ 涵盖所有数据资产，支持查看详情、修改资产、修改标签、删除资产，具备批量删除、批量修改与资产设置"
        right={
          <>
            <Btn size="sm" icon={<Settings size={13} />} onClick={openSettings}>资产设置</Btn>
            <Btn size="sm" icon={<Pencil size={13} />} onClick={() => setBatchOpen(true)} disabled={selected.length === 0}>
              批量修改{selected.length ? ` (${selected.length})` : ""}
            </Btn>
            <Btn size="sm" tone="danger" icon={<Trash2 size={13} />} onClick={() => askDelete(selected)} disabled={selected.length === 0}>
              批量删除{selected.length ? ` (${selected.length})` : ""}
            </Btn>
          </>
        }
      />

      <div style={{ flex: 1, overflowY: "auto", padding: 16 }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12 }}>
          <Metric icon={<Database size={15} />} label="数据资产总数" value={assets.length} unit="项" hint={`库表 ${assets.filter((a) => a.type === "库表").length} · API ${assets.filter((a) => a.type === "API").length} · 文件类 ${assets.filter((a) => !["库表", "API"].includes(a.type)).length}`} tone="#0d9488" />
          <Metric icon={<Link2 size={15} />} label="已挂接资产" value={mountedCount} unit="项" tone={C.primary} hint={`未挂接 ${assets.length - mountedCount} 项`} />
          <Metric icon={<CircleCheck size={15} />} label="已发布资产" value={publishedCount} unit="项" tone={C.success} hint={`已下线 ${assets.filter((a) => a.status === "已下线").length} 项`} />
          <Metric icon={<Clock size={15} />} label="审核中资产" value={pendingCount} unit="项" tone={C.warn} hint="待发布审核" />
        </div>

        <div
          style={{
            display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap",
            padding: "10px 14px", background: "#fff", border: `1px solid ${C.border}`, borderRadius: 8, marginTop: 12,
          }}
        >
          <Sel label="资产类型" value={type} onChange={setType} options={ASSET_TYPES} w={84} />
          <Sel label="数据分类" value={category} onChange={setCategory} options={CATEGORIES} w={96} />
          <Sel label="是否挂接" value={mount} onChange={setMount} options={["已挂接", "未挂接"]} w={84} />
          <Sel label="状态" value={status} onChange={setStatus} options={["已发布", "审核中", "已下线"]} w={84} />
          <SearchBox value={kw} onChange={setKw} placeholder="资产名 / 桶名 / 编号 / 标签" w={180} />
          <div style={{ flex: 1 }} />
          <span style={{ fontSize: 11.5, color: C.faint }}>已选 {selected.length} 项 · 当前 {rows.length} / {assets.length}</span>
          <Btn size="sm" icon={<RotateCcw size={13} />} onClick={reset}>重置</Btn>
        </div>

        <Panel
          title="数据资产清单"
          desc="点击行查看资产管理详情；操作列支持修改资产（桶名 / 路径 / 数据路径 ID）、修改标签与删除资产"
          extra={selected.length > 0 ? <Tag tone={C.primary}>已选 {selected.length} 项</Tag> : undefined}
          style={{ marginTop: 12 }}
          bodyStyle={{ padding: 0 }}
        >
          {rows.length === 0 ? (
            <Empty text="暂无匹配的数据资产" action={<Btn size="sm" onClick={reset}>清空筛选</Btn>} />
          ) : (
            <div style={{ overflowX: "auto" }}>
              <Table
                head={[
                  <CheckBox
                    key="all"
                    checked={allChecked}
                    onChange={(v) => setSelected(v ? Array.from(new Set([...selected, ...selectableIds])) : selected.filter((id) => !selectableIds.includes(id)))}
                  />,
                  "资产名称 / 桶名", "类型", "共享类型", "是否挂接", "标签", "存储路径 / 数据路径 ID", "更新时间", "操作",
                ]}
                widths={["40px", "22%", "6%", "9%", "7%", "16%", "20%", "8%", "150px"]}
                rowKey={(i) => rows[i].id}
                onRowClick={(i) => setDetailId(rows[i].id)}
                rows={rows.map((a) => [
                  <span key="c" onClick={(e) => e.stopPropagation()}>
                    <CheckBox checked={selected.includes(a.id)} onChange={(v) => setSelected((p) => (v ? [...p, a.id] : p.filter((x) => x !== a.id)))} />
                  </span>,
                  <div key="n">
                    <div style={{ fontSize: 12.5, fontWeight: 500, color: C.text }}>{a.name}</div>
                    <div style={{ fontSize: 11, color: C.faint, marginTop: 2 }}>{a.id} · 桶名 {a.bucketName}</div>
                  </div>,
                  <Tag key="t" tone={TYPE_TONE[a.type]}>{a.type}</Tag>,
                  <Tag key="s" tone={SHARE_TONE[a.share]}>{a.share}</Tag>,
                  <Tag key="m" tone={MOUNT_TONE[a.mount]}>{a.mount}</Tag>,
                  <div key="tags" style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
                    {a.tags.slice(0, 3).map((t) => (
                      <span key={t} style={{ fontSize: 10.5, padding: "2px 6px", borderRadius: 4, background: C.bg, color: C.sub, border: `1px solid ${C.border}`, whiteSpace: "nowrap" }}>{t}</span>
                    ))}
                    {a.tags.length > 3 && <span style={{ fontSize: 10.5, color: C.faint }}>+{a.tags.length - 3}</span>}
                  </div>,
                  <div key="p" style={{ maxWidth: 220 }}>
                    <div style={{ fontSize: 11, fontFamily: "ui-monospace, Menlo, Consolas, monospace", color: C.text, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }} title={a.path}>{a.path}</div>
                    <div style={{ fontSize: 11, color: C.faint, marginTop: 2 }}>ID：{a.pathId}</div>
                  </div>,
                  <div key="u">
                    <div style={{ fontSize: 11.5, color: C.sub, whiteSpace: "nowrap" }}>{a.updatedAt}</div>
                    <div style={{ fontSize: 11, color: STATUS_TONE[a.status], marginTop: 2 }}>{a.status}</div>
                  </div>,
                  <div key="a" style={{ display: "flex", gap: 4 }} onClick={(e) => e.stopPropagation()}>
                    <IconBtn size="sm" tone="primary" icon={<Eye size={13} />} label="查看资产管理详情" onClick={() => setDetailId(a.id)} />
                    <IconBtn size="sm" tone="warn" icon={<Pencil size={13} />} label="修改数据资产" onClick={() => openEdit(a)} />
                    <IconBtn size="sm" tone="purple" icon={<Tags size={13} />} label="修改标签" onClick={() => openTag(a)} />
                    <IconBtn size="sm" tone="danger" icon={<Trash2 size={13} />} label="删除数据资产" onClick={() => askDelete([a.id])} />
                  </div>,
                ])}
              />
            </div>
          )}
        </Panel>

        <div style={{ marginTop: 10, display: "flex", gap: 16, flexWrap: "wrap", fontSize: 11.5, color: C.faint }}>
          <span>· 库表类资产详情含：信息概览 / 字段信息 / 示例数据 / ER图 / 数据血缘 / 质量评分</span>
          <span>· API 类：服务详情</span>
          <span>· 文件类：资源文件</span>
          <span>· 未挂接资产：基本信息 / 业务视图</span>
        </div>
      </div>
      {modals}
    </div>
  );
}
