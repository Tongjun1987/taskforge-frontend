"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Eye, RotateCcw, ShoppingCart, Send, Trash2, Database, Layers,
  BadgeDollarSign, TrendingUp, CircleCheck, X,
} from "lucide-react";
import toast from "react-hot-toast";
import { C, Panel, Metric, Table, Tag, Btn, IconBtn } from "@/components/production/ui";
import {
  PageHead, Sel, SearchBox, Drawer, Modal, Field, Check, Empty, inputStyle, textareaStyle,
} from "@/components/asset-center/common";
import AssetProfileDetail from "@/components/asset-center/AssetProfileDetail";
import {
  PUBLIC_ASSETS, ASSET_TYPES, SHARE_TYPES, TYPE_TONE, SHARE_TONE, STATUS_TONE,
  MOUNT_TONE, money, loadDemands, saveDemands, type AssetItem,
} from "@/components/asset-center/assetData";

const DOMAINS = Array.from(new Set(PUBLIC_ASSETS.map((a) => a.domain)));
const nowText = () => new Date().toLocaleString("zh-CN", { hour12: false }).replace(/\//g, "-").slice(0, 16);

export default function PublicAssetsPage() {
  const router = useRouter();
  const [detail, setDetail] = useState<AssetItem | null>(null);
  const [domain, setDomain] = useState("");
  const [type, setType] = useState("");
  const [share, setShare] = useState("");
  const [mount, setMount] = useState("");
  const [status, setStatus] = useState("");
  const [kw, setKw] = useState("");

  // 购物车
  const [cart, setCart] = useState<string[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [applyOpen, setApplyOpen] = useState(false);
  const [reqName, setReqName] = useState("");
  const [reqDept, setReqDept] = useState("");
  const [reqPurpose, setReqPurpose] = useState("");
  const [reqTerm, setReqTerm] = useState("6 个月");

  const rows = useMemo(
    () =>
      PUBLIC_ASSETS.filter(
        (a) =>
          (!domain || a.domain === domain) &&
          (!type || a.type === type) &&
          (!share || a.share === share) &&
          (!mount || a.mount === mount) &&
          (!status || a.status === status) &&
          (!kw.trim() ||
            a.name.includes(kw.trim()) ||
            a.id.toLowerCase().includes(kw.trim().toLowerCase()) ||
            a.catalogName.includes(kw.trim()) ||
            a.tags.some((t) => t.includes(kw.trim())))
      ),
    [domain, type, share, mount, status, kw]
  );

  const reset = () => {
    setDomain(""); setType(""); setShare(""); setMount(""); setStatus(""); setKw("");
  };

  const cartAssets = useMemo(
    () => cart.map((id) => PUBLIC_ASSETS.find((a) => a.id === id)).filter(Boolean) as AssetItem[],
    [cart]
  );
  const cartTypeCount = useMemo(() => {
    const m: Record<string, number> = {};
    cartAssets.forEach((a) => { m[a.type] = (m[a.type] || 0) + 1; });
    return m;
  }, [cartAssets]);

  const addToCart = (a: AssetItem) => {
    if (a.status === "已下线") return toast.error("已下线的资产不可选择、不可申请");
    if (cart.includes(a.id)) return;
    setCart((prev) => [...prev, a.id]);
  };
  const removeFromCart = (id: string) => setCart((prev) => prev.filter((x) => x !== id));
  const toggleCart = (a: AssetItem) => {
    if (cart.includes(a.id)) removeFromCart(a.id);
    else addToCart(a);
  };
  const clearCart = () => { setCart([]); toast.success("购物车已清空"); };

  const openApply = () => {
    if (!cartAssets.length) return toast.error("请先选择需要申请的资产");
    if (cartAssets.some((a) => a.status === "已下线")) return toast.error("购物车中存在已下线资产，请先移出");
    setApplyOpen(true);
  };

  const submitApply = () => {
    if (!reqName.trim()) return toast.error("请填写需求名称");
    if (!reqDept.trim()) return toast.error("请填写申请部门");
    if (!reqPurpose.trim()) return toast.error("请填写用途说明");
    const list = loadDemands();
    const maxNo = list.reduce((m, d) => {
      const n = Number(String(d.id).split("-").pop());
      return Math.max(m, isNaN(n) ? 0 : n);
    }, 6);
    const demand = {
      id: `DM-2026-${String(maxNo + 1).padStart(3, "0")}`,
      name: reqName.trim(),
      catalogName: Array.from(new Set(cartAssets.map((a) => a.catalogName))).join(" / "),
      assetIds: cartAssets.map((a) => a.id),
      assetNames: cartAssets.map((a) => a.name),
      applicant: "陈立",
      dept: reqDept.trim(),
      applyTime: nowText(),
      purpose: reqPurpose.trim(),
      useTerm: reqTerm,
      status: "待审批" as const,
      source: "购物车申请" as const,
    };
    saveDemands([demand, ...list]);
    setCart([]);
    setApplyOpen(false);
    setCartOpen(false);
    setReqName(""); setReqDept(""); setReqPurpose(""); setReqTerm("6 个月");
    toast.success(`需求「${demand.name}」已提交，可在「我的需求」查看审批进度`);
  };

  if (detail) {
    return (
      <AssetProfileDetail
        asset={detail}
        onBack={() => setDetail(null)}
        actions={
          detail.status === "已下线" ? (
            <Tag tone={C.faint}>已下线 · 不可申请</Tag>
          ) : (
            <>
              <Btn size="sm" icon={<ShoppingCart size={13} />} onClick={() => toggleCart(detail)}>
                {cart.includes(detail.id) ? "移出购物车" : "加入购物车"}
              </Btn>
              <Btn
                size="sm"
                tone="primary"
                icon={<Send size={13} />}
                onClick={() => {
                  addToCart(detail);
                  setDetail(null);
                  setCartOpen(true);
                }}
              >
                发起使用申请
              </Btn>
            </>
          )
        }
      />
    );
  }

  const totalCalls = PUBLIC_ASSETS.reduce((s, a) => s + a.calls, 0);
  const totalRevenue = PUBLIC_ASSETS.reduce((s, a) => s + a.revenue, 0);

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100vh", background: C.bg }}>
      <PageHead
        icon={<Database size={17} />}
        title="公共数据资产"
        subtitle="数据资产中心 · 数据资源中心 ｜ 展示所有已登记的公共数据资源，可查看基本信息、三权信息、审核信息、血缘图谱、生命周期、安全图谱"
        right={
          <>
            <Btn size="sm" icon={<Send size={13} />} onClick={() => router.push("/asset-center/demands")}>
              我的需求
            </Btn>
            <Btn size="sm" tone="primary" icon={<ShoppingCart size={13} />} onClick={() => setCartOpen(true)}>
              购物车申请{cart.length > 0 ? ` (${cart.length})` : ""}
            </Btn>
          </>
        }
      />

      <div style={{ flex: 1, overflowY: "auto", padding: 16 }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12 }}>
          <Metric icon={<Database size={15} />} label="公共数据资产" value={PUBLIC_ASSETS.length} unit="项" hint={`已发布 ${PUBLIC_ASSETS.filter((a) => a.status === "已发布").length} · 审核中 ${PUBLIC_ASSETS.filter((a) => a.status === "审核中").length} · 已下线 ${PUBLIC_ASSETS.filter((a) => a.status === "已下线").length}`} tone="#0d9488" />
          <Metric icon={<Layers size={15} />} label="已挂接资产" value={PUBLIC_ASSETS.filter((a) => a.mount === "已挂接").length} unit="项" tone={C.primary} hint={`覆盖率 ${Math.round((PUBLIC_ASSETS.filter((a) => a.mount === "已挂接").length / PUBLIC_ASSETS.length) * 100)}%`} />
          <Metric icon={<TrendingUp size={15} />} label="累计调用量" value={totalCalls.toLocaleString()} unit="次" tone={C.purple} hint="近 12 个月" />
          <Metric icon={<BadgeDollarSign size={15} />} label="累计成交额" value={`¥${money(totalRevenue)}`} unit="万" tone={C.success} hint="按收益规则结算" />
        </div>

        {/* 筛选条 */}
        <div
          style={{
            display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap",
            padding: "10px 14px", background: "#fff", border: `1px solid ${C.border}`, borderRadius: 8, marginTop: 12,
          }}
        >
          <Sel label="主题领域" value={domain} onChange={setDomain} options={DOMAINS} w={108} />
          <Sel label="资产类型" value={type} onChange={setType} options={ASSET_TYPES} w={84} />
          <Sel label="共享类型" value={share} onChange={setShare} options={SHARE_TYPES} w={104} />
          <Sel label="是否挂接" value={mount} onChange={setMount} options={["已挂接", "未挂接"]} w={84} />
          <Sel label="状态" value={status} onChange={setStatus} options={["已发布", "审核中", "已下线"]} w={84} />
          <SearchBox value={kw} onChange={setKw} placeholder="资产名称 / 编号 / 目录 / 标签" w={170} />
          <div style={{ flex: 1 }} />
          <span style={{ fontSize: 11.5, color: C.faint }}>已筛出 {rows.length} / {PUBLIC_ASSETS.length}</span>
          <Btn size="sm" icon={<RotateCcw size={13} />} onClick={reset}>重置</Btn>
        </div>

        <Panel
          title="公共数据资产清单"
          desc="点击行查看资产详情；勾选资产加入购物车后可批量发起使用申请，已下线资产置灰不可选择"
          extra={<Tag tone={C.primary}>已选 {cart.length} 项</Tag>}
          style={{ marginTop: 12 }}
          bodyStyle={{ padding: 0 }}
        >
          {rows.length === 0 ? (
            <Empty action={<Btn size="sm" onClick={reset}>清空筛选</Btn>} />
          ) : (
            <Table
              head={[
                <Check
                  key="all"
                  checked={rows.filter((a) => a.status !== "已下线").length > 0 && rows.filter((a) => a.status !== "已下线").every((a) => cart.includes(a.id))}
                  onChange={(v) => {
                    const selectable = rows.filter((a) => a.status !== "已下线").map((a) => a.id);
                    setCart((prev) => (v ? Array.from(new Set([...prev, ...selectable])) : prev.filter((id) => !selectable.includes(id))));
                  }}
                />,
                "资产名称 / 编号", "类型", "分类 · 领域", "共享类型", "是否挂接", "状态", "数据规模", "调用量", "成交额", "操作",
              ]}
              widths={["42px", "22%", "6%", "12%", "9%", "7%", "7%", "11%", "8%", "8%", "6%"]}
              rowKey={(i) => rows[i].id}
              onRowClick={(i) => setDetail(rows[i])}
              rows={rows.map((a) => {
                const off = a.status === "已下线";
                const dim: React.CSSProperties = off ? { opacity: 0.52 } : {};
                return [
                  <span key="c" onClick={(e) => e.stopPropagation()}>
                    <Check
                      checked={cart.includes(a.id)}
                      disabled={off}
                      onChange={(v) => (v ? addToCart(a) : removeFromCart(a.id))}
                    />
                  </span>,
                  <div key="n" style={dim}>
                    <div style={{ fontWeight: 500, fontSize: 13 }}>{a.name}</div>
                    <div style={{ fontSize: 11, color: C.faint, marginTop: 2 }}>{a.id} · {a.catalogName}</div>
                  </div>,
                  <span key="t" style={dim}><Tag tone={TYPE_TONE[a.type]}>{a.type}</Tag></span>,
                  <div key="d" style={dim}>
                    <div style={{ fontSize: 12 }}>{a.category}</div>
                    <div style={{ fontSize: 11, color: C.faint }}>{a.domain}</div>
                  </div>,
                  <span key="s" style={dim}><Tag tone={SHARE_TONE[a.share]}>{a.share}</Tag></span>,
                  <span key="m" style={dim}><Tag tone={MOUNT_TONE[a.mount]}>{a.mount}</Tag></span>,
                  <span key="st" style={dim}><Tag tone={STATUS_TONE[a.status]}>{a.status}</Tag></span>,
                  <span key="sc" style={{ fontSize: 12, color: C.sub, ...dim }}>{a.records.toLocaleString()} 条<br />{a.size}</span>,
                  <span key="call" style={{ fontSize: 12, color: C.sub, ...dim }}>{a.calls.toLocaleString()}</span>,
                  <span key="amt" style={{ fontSize: 12.5, fontWeight: 600, color: a.revenue > 0 ? C.text : C.faint, ...dim }}>
                    {a.revenue > 0 ? `¥${money(a.revenue)}万` : "—"}
                  </span>,
                  <div key="a" style={{ display: "flex", gap: 5 }} onClick={(e) => e.stopPropagation()}>
                    <IconBtn size="sm" tone="primary" icon={<Eye size={13} />} label="查看详情" onClick={() => setDetail(a)} />
                    <IconBtn
                      size="sm"
                      tone={off ? "ghost" : cart.includes(a.id) ? "success" : "warn"}
                      icon={cart.includes(a.id) ? <CircleCheck size={13} /> : <ShoppingCart size={13} />}
                      label={off ? "已下线不可申请" : cart.includes(a.id) ? "移出购物车" : "加入购物车"}
                      onClick={() => (off ? toast.error("已下线的资产不可选择、不可申请") : toggleCart(a))}
                    />
                  </div>,
                ];
              })}
            />
          )}
        </Panel>
      </div>

      {/* 购物车抽屉 */}
      <Drawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        title={`购物车申请${cartAssets.length ? `（${cartAssets.length} 项）` : ""}`}
        desc="支持库表、API、文件类资产目录批量申请；已加入的资产可移出或一键清空"
        width={520}
        footer={
          <>
            <Btn size="sm" tone="danger" icon={<Trash2 size={13} />} onClick={clearCart} disabled={cartAssets.length === 0}>
              一键清空
            </Btn>
            <div style={{ flex: 1 }} />
            <Btn size="sm" onClick={() => setCartOpen(false)}>继续选择</Btn>
            <Btn size="sm" tone="primary" icon={<Send size={13} />} onClick={openApply} disabled={cartAssets.length === 0}>
              填写需求信息并申请
            </Btn>
          </>
        }
      >
        {cartAssets.length === 0 ? (
          <Empty text="购物车为空，请在资产列表中勾选需要申请的资产" />
        ) : (
          <>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 12 }}>
              {Object.entries(cartTypeCount).map(([t, n]) => (
                <Tag key={t} tone={TYPE_TONE[t]}>{t} × {n}</Tag>
              ))}
              <Tag tone={C.primary}>共 {cartAssets.length} 项</Tag>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {cartAssets.map((a) => (
                <div
                  key={a.id}
                  style={{
                    display: "flex", alignItems: "center", gap: 10, padding: "10px 12px",
                    border: `1px solid ${C.border}`, borderRadius: 8, background: "#fff",
                  }}
                >
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                      <span style={{ fontSize: 13, fontWeight: 500, color: C.text }}>{a.name}</span>
                      <Tag tone={TYPE_TONE[a.type]}>{a.type}</Tag>
                      <Tag tone={SHARE_TONE[a.share]}>{a.share}</Tag>
                    </div>
                    <div style={{ fontSize: 11, color: C.faint, marginTop: 3 }}>
                      {a.id} · {a.catalogName} · {a.owner}
                    </div>
                  </div>
                  <IconBtn size="sm" tone="danger" icon={<X size={13} />} label="移出购物车" onClick={() => removeFromCart(a.id)} />
                </div>
              ))}
            </div>
            <div style={{ marginTop: 14, padding: "10px 12px", background: C.infoSoft, borderRadius: 7, fontSize: 11.5, color: "#0369a1", lineHeight: 1.8 }}>
              提交后生成资产使用需求并进入「需求审批」，数据供方审批通过后自动开通对应资产的使用权限（库表 / API / 文件按资产类型分别授权）。
            </div>
          </>
        )}
      </Drawer>

      {/* 需求信息弹窗 */}
      <Modal
        open={applyOpen}
        onClose={() => setApplyOpen(false)}
        title="填写需求信息"
        desc={`本次申请包含 ${cartAssets.length} 项资产，提交后进入需求审批流程`}
        width={600}
        footer={
          <>
            <Btn size="sm" onClick={() => setApplyOpen(false)}>取消</Btn>
            <Btn size="sm" tone="primary" icon={<Send size={13} />} onClick={submitApply}>提交申请</Btn>
          </>
        }
      >
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <Field label="需求名称" required>
            <input style={inputStyle} value={reqName} onChange={(e) => setReqName(e.target.value)} placeholder="例如：城市交通拥堵分析模型训练需求" />
          </Field>
          <Field label="申请部门" required>
            <input style={inputStyle} value={reqDept} onChange={(e) => setReqDept(e.target.value)} placeholder="例如：市交通信息中心" />
          </Field>
          <Field label="使用期限">
            <select style={inputStyle} value={reqTerm} onChange={(e) => setReqTerm(e.target.value)}>
              {["3 个月", "6 个月", "12 个月", "24 个月"].map((t) => <option key={t}>{t}</option>)}
            </select>
          </Field>
          <Field label="申请人">
            <input style={{ ...inputStyle, background: C.bg, color: C.sub }} value="陈立（当前账号）" readOnly />
          </Field>
          <Field label="用途说明" required span={2}>
            <textarea style={textareaStyle} value={reqPurpose} onChange={(e) => setReqPurpose(e.target.value)} placeholder="说明数据用途、使用场景与预期成果" />
          </Field>
          <Field label="申请资产清单" span={2}>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap", padding: "8px 10px", background: C.bg, borderRadius: 6 }}>
              {cartAssets.map((a) => (
                <Tag key={a.id} tone={TYPE_TONE[a.type]}>{a.name}</Tag>
              ))}
            </div>
          </Field>
        </div>
      </Modal>
    </div>
  );
}
