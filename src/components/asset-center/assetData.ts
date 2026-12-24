// 数据资产中心 —— 演示数据（纯前端，确定性推导，刷新不变）
// 覆盖：数据资源中心 / 计算分配规则 / 运营分析 / 数据账户 / 数据资产管理

export type AssetType = "库表" | "API" | "文件" | "文档" | "图片" | "音频" | "视频";
export type ShareType = "无条件共享" | "有条件共享" | "不予共享";
export type MountState = "已挂接" | "未挂接";
export type AssetStatus = "已发布" | "审核中" | "已下线";
export type AssetCategory = "公共数据" | "企业数据" | "个人数据";

export interface AssetItem {
  id: string;
  name: string;
  bucketName: string;
  catalogId: string;
  catalogName: string;
  bizItem: string;
  type: AssetType;
  category: AssetCategory;
  domain: string;
  share: ShareType;
  mount: MountState;
  status: AssetStatus;
  owner: string;
  dept: string;
  tenant: string;
  registeredAt: string;
  updatedAt: string;
  records: number;
  size: string;
  calls: number;
  revenue: number;
  dealCount: number;
  tags: string[];
  path: string;
  pathId: string;
  desc: string;
  scope: "公共" | "我的";
}

type AssetSeed = Omit<AssetItem, "bucketName" | "path" | "pathId">;

function expand(s: AssetSeed): AssetItem {
  return {
    ...s,
    bucketName: `asset-${s.id.toLowerCase()}`,
    path: `s3://lingshu-asset/${s.id.toLowerCase()}/`,
    pathId: `PID-${s.id.replace("DA-2026-", "D").replace("MA-2026-", "M")}-${String(s.records % 1000).padStart(3, "0")}`,
  };
}

const SEEDS: AssetSeed[] = [
  {
    id: "DA-2026-001", name: "城市道路卡口过车记录", catalogId: "CAT-2026-01", catalogName: "城市交通数据目录",
    bizItem: "车辆通行记录", type: "库表", category: "公共数据", domain: "交通运输", share: "无条件共享", mount: "已挂接", status: "已发布",
    owner: "市交通运输局", dept: "数据资源科", tenant: "市交通运输局", registeredAt: "2026-03-12", updatedAt: "2026-11-18",
    records: 128400000, size: "86.4 GB", calls: 486200, revenue: 286.4, dealCount: 18,
    tags: ["公共数据", "交通运输", "库表", "高频"], desc: "汇聚全市 1,860 个道路卡口的过车记录，含号牌脱敏、过车时间、车道与车型，用于交通流量分析与拥堵治理。", scope: "公共",
  },
  {
    id: "DA-2026-002", name: "公共交通车辆实时位置", catalogId: "CAT-2026-01", catalogName: "城市交通数据目录",
    bizItem: "公交实时到站", type: "API", category: "公共数据", domain: "交通运输", share: "无条件共享", mount: "已挂接", status: "已发布",
    owner: "市交通运输局", dept: "公共交通处", tenant: "市交通运输局", registeredAt: "2026-04-02", updatedAt: "2026-11-20",
    records: 36800000, size: "12.8 GB", calls: 1284000, revenue: 412.8, dealCount: 26,
    tags: ["公共数据", "交通运输", "API", "高频"], desc: "提供全市公交、地铁、轮渡实时位置与到站预测，支持 3 秒级刷新，面向出行服务与交通调度场景。", scope: "公共",
  },
  {
    id: "DA-2026-003", name: "医学影像脱敏标注数据集", catalogId: "CAT-2026-02", catalogName: "医疗健康数据目录",
    bizItem: "影像辅助诊断", type: "文件", category: "公共数据", domain: "医疗健康", share: "有条件共享", mount: "已挂接", status: "已发布",
    owner: "市卫生健康委", dept: "健康信息中心", tenant: "市卫生健康委", registeredAt: "2026-02-26", updatedAt: "2026-11-12",
    records: 186000, size: "1.24 TB", calls: 86400, revenue: 198.6, dealCount: 9,
    tags: ["公共数据", "医疗健康", "文件", "中频"], desc: "经 DICOM 去标识化与专家标注的 CT/MRI 影像数据集，覆盖 12 类常见病灶，用于医学影像 AI 模型训练。", scope: "公共",
  },
  {
    id: "DA-2026-004", name: "企业信用评价指标库", catalogId: "CAT-2026-03", catalogName: "市场监管数据目录",
    bizItem: "企业信用画像", type: "库表", category: "公共数据", domain: "市场监管", share: "有条件共享", mount: "未挂接", status: "已发布",
    owner: "市市场监管局", dept: "信用监管处", tenant: "市市场监管局", registeredAt: "2026-05-18", updatedAt: "2026-11-16",
    records: 4260000, size: "6.8 GB", calls: 214300, revenue: 168.2, dealCount: 12,
    tags: ["公共数据", "市场监管", "库表", "中频"], desc: "覆盖全市市场主体登记、处罚、经营异常等 86 项信用评价指标，用于普惠金融风控与招投标信用审查。", scope: "公共",
  },
  {
    id: "DA-2026-005", name: "气象观测时序数据", catalogId: "CAT-2026-04", catalogName: "应急管理与气象数据目录",
    bizItem: "气象实况观测", type: "库表", category: "公共数据", domain: "气象环境", share: "无条件共享", mount: "未挂接", status: "审核中",
    owner: "市气象局", dept: "观测与网络处", tenant: "市气象局", registeredAt: "2026-11-20", updatedAt: "2026-11-21",
    records: 94800000, size: "42.6 GB", calls: 92600, revenue: 64.8, dealCount: 5,
    tags: ["公共数据", "气象环境", "库表", "低频"], desc: "全市 326 个自动气象站分钟级气温、降水、风向风速等观测数据，用于城市内涝预警与农业气象服务。", scope: "公共",
  },
  {
    id: "DA-2026-006", name: "应急事件视频监控资源", catalogId: "CAT-2026-04", catalogName: "应急管理与气象数据目录",
    bizItem: "应急现场视频", type: "视频", category: "公共数据", domain: "应急管理", share: "有条件共享", mount: "未挂接", status: "已发布",
    owner: "市应急管理局", dept: "应急指挥中心", tenant: "市应急管理局", registeredAt: "2026-06-09", updatedAt: "2026-11-08",
    records: 24800, size: "3.6 TB", calls: 34200, revenue: 128.4, dealCount: 7,
    tags: ["公共数据", "应急管理", "视频", "低频"], desc: "汇聚危化品园区、重点防汛点位与大型活动场所监控视频，支持按事件检索调阅。", scope: "公共",
  },
  {
    id: "DA-2026-007", name: "政务服务办事指南知识库", catalogId: "CAT-2026-05", catalogName: "政务服务数据目录",
    bizItem: "办事指南问答", type: "文档", category: "公共数据", domain: "政务服务", share: "无条件共享", mount: "已挂接", status: "已发布",
    owner: "市政务服务局", dept: "政务数据处", tenant: "市政务服务局", registeredAt: "2026-01-15", updatedAt: "2026-11-19",
    records: 12800, size: "486 MB", calls: 568000, revenue: 42.6, dealCount: 14,
    tags: ["公共数据", "政务服务", "文档", "高频"], desc: "覆盖 1,860 项政务服务事项的办事指南、材料清单与常见问题，支撑政务智能问答与一网通办。", scope: "公共",
  },
  {
    id: "DA-2026-008", name: "城市治理网格事件工单", catalogId: "CAT-2026-06", catalogName: "城市治理数据目录",
    bizItem: "网格事件工单", type: "库表", category: "公共数据", domain: "城市治理", share: "无条件共享", mount: "已挂接", status: "已下线",
    owner: "市城市管理局", dept: "网格化服务处", tenant: "市城市管理局", registeredAt: "2025-12-08", updatedAt: "2026-09-30",
    records: 6840000, size: "14.2 GB", calls: 318000, revenue: 96.4, dealCount: 8,
    tags: ["公共数据", "城市治理", "库表", "下线"], desc: "城市网格事件的发现、派单、处置、核查全流程工单数据，因数据口径升级已暂时下线。", scope: "公共",
  },
  {
    id: "DA-2026-009", name: "文旅景区客流分析服务", catalogId: "CAT-2026-07", catalogName: "文化旅游数据目录",
    bizItem: "景区客流分析", type: "API", category: "公共数据", domain: "文化旅游", share: "有条件共享", mount: "已挂接", status: "已发布",
    owner: "市文化和旅游局", dept: "产业发展处", tenant: "市文化和旅游局", registeredAt: "2026-04-22", updatedAt: "2026-11-15",
    records: 9260000, size: "8.4 GB", calls: 764000, revenue: 236.8, dealCount: 15,
    tags: ["公共数据", "文化旅游", "API", "高频"], desc: "基于信令与票务数据融合的景区实时客流、承载率与客源地分析接口，服务文旅监测与精准营销。", scope: "公共",
  },
  {
    id: "DA-2026-010", name: "政务热线语音质检语料库", catalogId: "CAT-2026-05", catalogName: "政务服务数据目录",
    bizItem: "热线语音质检", type: "音频", category: "公共数据", domain: "政务服务", share: "有条件共享", mount: "已挂接", status: "已发布",
    owner: "市政务服务局", dept: "热线管理处", tenant: "市政务服务局", registeredAt: "2026-07-03", updatedAt: "2026-11-11",
    records: 68000, size: "268 GB", calls: 24800, revenue: 58.2, dealCount: 4,
    tags: ["公共数据", "政务服务", "音频", "低频"], desc: "12345 热线脱敏通话录音与转写文本，用于服务质量质检与民生诉求意图识别模型训练。", scope: "公共",
  },
  {
    id: "DA-2026-011", name: "新能源汽车充电桩运行数据", catalogId: "CAT-2026-01", catalogName: "城市交通数据目录",
    bizItem: "充电设施运行", type: "库表", category: "公共数据", domain: "交通运输", share: "有条件共享", mount: "未挂接", status: "已下线",
    owner: "市发展改革委", dept: "能源交通处", tenant: "市发展改革委", registeredAt: "2026-03-28", updatedAt: "2026-10-12",
    records: 12400000, size: "22.6 GB", calls: 148000, revenue: 72.4, dealCount: 6,
    tags: ["公共数据", "交通运输", "库表", "下线"], desc: "全市公共充电桩运行状态与充电订单数据，因运营主体变更暂停发布。", scope: "公共",
  },
  {
    id: "DA-2026-012", name: "生态环境监测图像集", catalogId: "CAT-2026-08", catalogName: "生态环境与自然资源数据目录",
    bizItem: "环境遥感影像", type: "图片", category: "公共数据", domain: "生态环境", share: "无条件共享", mount: "未挂接", status: "审核中",
    owner: "市生态环境局", dept: "监测处", tenant: "市生态环境局", registeredAt: "2026-11-18", updatedAt: "2026-11-18",
    records: 842000, size: "1.86 TB", calls: 12800, revenue: 0, dealCount: 0,
    tags: ["公共数据", "生态环境", "图片", "低频"], desc: "无人机与卫星遥感巡查影像，覆盖黑臭水体、工地扬尘与秸秆焚烧识别场景。", scope: "公共",
  },
  {
    id: "DA-2026-013", name: "不动产登记信息核验服务", catalogId: "CAT-2026-08", catalogName: "生态环境与自然资源数据目录",
    bizItem: "不动产登记核验", type: "API", category: "公共数据", domain: "自然资源", share: "不予共享", mount: "已挂接", status: "已发布",
    owner: "市规划和自然资源局", dept: "确权登记处", tenant: "市规划和自然资源局", registeredAt: "2026-02-11", updatedAt: "2026-11-17",
    records: 5840000, size: "4.2 GB", calls: 246000, revenue: 156.8, dealCount: 11,
    tags: ["公共数据", "自然资源", "API", "中频"], desc: "面向金融机构的不动产登记信息核验接口，仅限抵押贷款场景授权调用，单笔留痕。", scope: "公共",
  },
  {
    id: "DA-2026-014", name: "市场监管行政处罚文书库", catalogId: "CAT-2026-03", catalogName: "市场监管数据目录",
    bizItem: "行政处罚文书", type: "文档", category: "公共数据", domain: "市场监管", share: "有条件共享", mount: "未挂接", status: "审核中",
    owner: "市市场监管局", dept: "执法监督处", tenant: "市市场监管局", registeredAt: "2026-11-16", updatedAt: "2026-11-16",
    records: 26800, size: "642 MB", calls: 42600, revenue: 36.4, dealCount: 3,
    tags: ["公共数据", "市场监管", "文档", "低频"], desc: "近五年市场监管行政处罚决定书全文，用于企业合规审查与法律知识检索。", scope: "公共",
  },
  {
    id: "MA-2026-001", name: "零数工业设备振动时序库", catalogId: "CAT-2026-09", catalogName: "智能制造数据目录",
    bizItem: "设备预测性维护", type: "库表", category: "企业数据", domain: "智能制造", share: "有条件共享", mount: "已挂接", status: "已发布",
    owner: "零数科技", dept: "数据资产部", tenant: "零数科技", registeredAt: "2026-05-06", updatedAt: "2026-11-20",
    records: 8460000, size: "18.6 GB", calls: 186000, revenue: 142.6, dealCount: 8,
    tags: ["企业数据", "智能制造", "库表", "中频"], desc: "产线关键设备高频振动与温度时序数据，用于轴承故障预测与预测性维护模型训练。", scope: "我的",
  },
  {
    id: "MA-2026-002", name: "零数智能客服问答语料集", catalogId: "CAT-2026-10", catalogName: "人工智能与知识服务数据目录",
    bizItem: "客服问答语料", type: "文件", category: "企业数据", domain: "人工智能", share: "有条件共享", mount: "已挂接", status: "已发布",
    owner: "零数科技", dept: "算法中心", tenant: "零数科技", registeredAt: "2026-03-19", updatedAt: "2026-11-19",
    records: 1280000, size: "6.4 GB", calls: 326000, revenue: 218.4, dealCount: 12,
    tags: ["企业数据", "人工智能", "文件", "高频"], desc: "多行业客服对话精标语料，含意图、槽位与满意度标注，用于垂类大模型微调。", scope: "我的",
  },
  {
    id: "MA-2026-003", name: "零数城市治理事件识别服务", catalogId: "CAT-2026-06", catalogName: "城市治理数据目录",
    bizItem: "事件智能识别", type: "API", category: "企业数据", domain: "城市治理", share: "有条件共享", mount: "已挂接", status: "已发布",
    owner: "零数科技", dept: "产品研发部", tenant: "零数科技", registeredAt: "2026-06-21", updatedAt: "2026-11-18",
    records: 2640000, size: "8.2 GB", calls: 542000, revenue: 264.8, dealCount: 14,
    tags: ["企业数据", "城市治理", "API", "高频"], desc: "面向城市治理的占道经营、垃圾堆积、违停等 18 类事件识别 API，支持图片与视频流输入。", scope: "我的",
  },
  {
    id: "MA-2026-004", name: "零数设备巡检影像库", catalogId: "CAT-2026-09", catalogName: "智能制造数据目录",
    bizItem: "巡检缺陷识别", type: "图片", category: "企业数据", domain: "智能制造", share: "有条件共享", mount: "未挂接", status: "审核中",
    owner: "零数科技", dept: "数据资产部", tenant: "零数科技", registeredAt: "2026-11-17", updatedAt: "2026-11-17",
    records: 426000, size: "1.02 TB", calls: 8600, revenue: 0, dealCount: 0,
    tags: ["企业数据", "智能制造", "图片", "低频"], desc: "变电站与工业园区设备巡检影像，含锈蚀、渗漏、破损等缺陷标注。", scope: "我的",
  },
  {
    id: "MA-2026-005", name: "零数客户回访录音集", catalogId: "CAT-2026-10", catalogName: "人工智能与知识服务数据目录",
    bizItem: "回访语音分析", type: "音频", category: "个人数据", domain: "客户服务", share: "不予共享", mount: "已挂接", status: "已下线",
    owner: "零数科技", dept: "客户成功部", tenant: "零数科技", registeredAt: "2025-11-02", updatedAt: "2026-08-15",
    records: 32600, size: "128 GB", calls: 0, revenue: 0, dealCount: 0,
    tags: ["个人数据", "客户服务", "音频", "下线"], desc: "客户回访录音（已做声纹与个人信息脱敏），因授权到期已下线。", scope: "我的",
  },
  {
    id: "MA-2026-006", name: "零数行业知识文档库", catalogId: "CAT-2026-10", catalogName: "人工智能与知识服务数据目录",
    bizItem: "行业知识检索", type: "文档", category: "企业数据", domain: "通用", share: "有条件共享", mount: "已挂接", status: "已发布",
    owner: "零数科技", dept: "产品研发部", tenant: "零数科技", registeredAt: "2026-07-28", updatedAt: "2026-11-14",
    records: 42600, size: "3.2 GB", calls: 98600, revenue: 68.4, dealCount: 6,
    tags: ["企业数据", "通用", "文档", "中频"], desc: "覆盖数据要素、可信空间、行业标准等领域的知识文档，支持 RAG 检索增强。", scope: "我的",
  },
];

export const ASSETS: AssetItem[] = SEEDS.map(expand);
export const PUBLIC_ASSETS = ASSETS.filter((a) => a.scope === "公共");
export const MY_ASSETS = ASSETS.filter((a) => a.scope === "我的");

export const ASSET_TYPES: AssetType[] = ["库表", "API", "文件", "文档", "图片", "音频", "视频"];
export const SHARE_TYPES: ShareType[] = ["无条件共享", "有条件共享", "不予共享"];
export const ASSET_STATUSES: AssetStatus[] = ["已发布", "审核中", "已下线"];
export const CATEGORIES: AssetCategory[] = ["公共数据", "企业数据", "个人数据"];

export const TYPE_TONE: Record<string, string> = {
  库表: "#2563eb", API: "#7c3aed", 文件: "#0891b2", 文档: "#0d9488", 图片: "#db2777", 音频: "#d97706", 视频: "#4f46e5",
};
export const STATUS_TONE: Record<string, string> = {
  已发布: "#16a34a", 审核中: "#d97706", 已下线: "#94a3b8",
};
export const SHARE_TONE: Record<string, string> = {
  无条件共享: "#16a34a", 有条件共享: "#2563eb", 不予共享: "#dc2626",
};
export const MOUNT_TONE: Record<string, string> = {
  已挂接: "#16a34a", 未挂接: "#94a3b8",
};

// ---------------------------------------------------------------- 资产目录
export interface CatalogItem {
  id: string;
  name: string;
  category: AssetCategory;
  domain: string;
  type: "库表" | "API" | "文件" | "综合";
  method: "手动编目" | "批量元数据映射";
  status: "已发布" | "审核中" | "草稿" | "已驳回";
  fields: number;
  assets: number;
  owner: string;
  tenant: string;
  updatedAt: string;
  remark: string;
}

export const CATALOGS: CatalogItem[] = [
  { id: "CAT-2026-01", name: "城市交通数据目录", category: "公共数据", domain: "交通运输", type: "综合", method: "手动编目", status: "已发布", fields: 46, assets: 3, owner: "市交通运输局", tenant: "市交通运输局", updatedAt: "2026-11-18", remark: "覆盖过车、公交、充电设施等交通业务项" },
  { id: "CAT-2026-02", name: "医疗健康数据目录", category: "公共数据", domain: "医疗健康", type: "文件", method: "批量元数据映射", status: "已发布", fields: 32, assets: 1, owner: "市卫生健康委", tenant: "市卫生健康委", updatedAt: "2026-11-12", remark: "医学影像与公共卫生业务项" },
  { id: "CAT-2026-03", name: "市场监管数据目录", category: "公共数据", domain: "市场监管", type: "综合", method: "批量元数据映射", status: "审核中", fields: 38, assets: 2, owner: "市市场监管局", tenant: "市市场监管局", updatedAt: "2026-11-16", remark: "信用评价与执法文书，增量目录待审核" },
  { id: "CAT-2026-04", name: "应急管理与气象数据目录", category: "公共数据", domain: "应急管理", type: "综合", method: "手动编目", status: "已发布", fields: 28, assets: 2, owner: "市应急管理局", tenant: "市应急管理局", updatedAt: "2026-11-08", remark: "气象观测、应急视频资源" },
  { id: "CAT-2026-05", name: "政务服务数据目录", category: "公共数据", domain: "政务服务", type: "综合", method: "手动编目", status: "已发布", fields: 34, assets: 2, owner: "市政务服务局", tenant: "市政务服务局", updatedAt: "2026-11-19", remark: "办事指南与热线语料" },
  { id: "CAT-2026-06", name: "城市治理数据目录", category: "公共数据", domain: "城市治理", type: "综合", method: "批量元数据映射", status: "已发布", fields: 30, assets: 2, owner: "市城市管理局", tenant: "市城市管理局", updatedAt: "2026-11-18", remark: "网格工单与事件识别服务" },
  { id: "CAT-2026-07", name: "文化旅游数据目录", category: "公共数据", domain: "文化旅游", type: "API", method: "手动编目", status: "已发布", fields: 18, assets: 1, owner: "市文化和旅游局", tenant: "市文化和旅游局", updatedAt: "2026-11-15", remark: "景区客流分析接口" },
  { id: "CAT-2026-08", name: "生态环境与自然资源数据目录", category: "公共数据", domain: "生态环境", type: "综合", method: "批量元数据映射", status: "审核中", fields: 26, assets: 2, owner: "市生态环境局", tenant: "市生态环境局", updatedAt: "2026-11-18", remark: "环境影像与不动产核验" },
  { id: "CAT-2026-09", name: "智能制造数据目录", category: "企业数据", domain: "智能制造", type: "综合", method: "手动编目", status: "已发布", fields: 24, assets: 2, owner: "零数科技", tenant: "零数科技", updatedAt: "2026-11-20", remark: "设备振动与巡检影像" },
  { id: "CAT-2026-10", name: "人工智能与知识服务数据目录", category: "企业数据", domain: "人工智能", type: "综合", method: "批量元数据映射", status: "草稿", fields: 22, assets: 3, owner: "零数科技", tenant: "零数科技", updatedAt: "2026-11-19", remark: "客服语料、回访录音与行业文档" },
];

export const CATALOG_STATUS_TONE: Record<string, string> = {
  已发布: "#16a34a", 审核中: "#d97706", 草稿: "#64748b", 已驳回: "#dc2626",
};

export interface ExportLog { id: string; name: string; scope: string; count: number; format: string; operator: string; time: string; }
export const EXPORT_LOGS: ExportLog[] = [
  { id: "EX-2026-1182", name: "资产目录全量导出_20261120.xlsx", scope: "全量导出", count: 10, format: "XLSX", operator: "admin", time: "2026-11-20 16:42" },
  { id: "EX-2026-1177", name: "公共数据目录导出_20261118.xlsx", scope: "多选导出 · 6 条", count: 6, format: "XLSX", operator: "陈立", time: "2026-11-18 10:15" },
  { id: "EX-2026-1169", name: "交通主题目录导出_20261115.csv", scope: "多选导出 · 3 条", count: 3, format: "CSV", operator: "admin", time: "2026-11-15 14:08" },
];

// ---------------------------------------------------------------- 资源挂接
export interface StorageResource {
  id: string;
  name: string;
  type: AssetType;
  source: string;
  path: string;
  fields: string[];
  mappedCatalog: string;
  mapped: boolean;
  category: string;
  updatedAt: string;
}

export const STORAGE_RESOURCES: StorageResource[] = [
  { id: "RES-001", name: "ods_traffic_crossing", type: "库表", source: "市级数据湖 · ods", path: "mysql://10.20.3.11:3306/ods/ods_traffic_crossing", fields: ["crossing_id", "plate_no", "cross_time", "lane_no", "vehicle_type", "region_code", "speed", "device_id"], mappedCatalog: "城市交通数据目录", mapped: true, category: "交通运输", updatedAt: "2026-11-18" },
  { id: "RES-002", name: "dwd_medical_image_annot", type: "库表", source: "市级数据湖 · dwd", path: "hive://10.20.3.20:10000/dwd/dwd_medical_image_annot", fields: ["study_id", "patient_hash", "modality", "body_part", "lesion_type", "annot_doctor", "annot_time", "quality"], mappedCatalog: "医疗健康数据目录", mapped: true, category: "医疗健康", updatedAt: "2026-11-12" },
  { id: "RES-003", name: "企业信用评价指标库", type: "库表", source: "市场监管业务库", path: "postgresql://10.20.5.8:5432/credit/eval_index", fields: ["ent_id", "ent_name", "credit_score", "penalty_cnt", "abnormal_flag", "tax_level", "eval_date", "industry_code"], mappedCatalog: "", mapped: false, category: "市场监管", updatedAt: "2026-11-16" },
  { id: "RES-004", name: "bus_realtime_api", type: "API", source: "交通 API 网关", path: "https://api.traffic.gov.cn/open/v1/bus/realtime", fields: ["line_id", "vehicle_no", "lat", "lng", "speed", "next_stop", "eta", "timestamp"], mappedCatalog: "城市交通数据目录", mapped: true, category: "交通运输", updatedAt: "2026-11-20" },
  { id: "RES-005", name: "政务办事指南文档集", type: "文档", source: "对象存储 · MinIO", path: "s3://gov-docs/guide/2026/", fields: ["doc_id", "item_name", "dept", "materials", "process", "faq", "update_time"], mappedCatalog: "政务服务数据目录", mapped: true, category: "政务服务", updatedAt: "2026-11-19" },
  { id: "RES-006", name: "生态环境遥感影像", type: "图片", source: "对象存储 · MinIO", path: "s3://eco-remote/2026/q3/", fields: ["image_id", "capture_time", "bbox", "resolution", "scene_type", "device", "region_code"], mappedCatalog: "", mapped: false, category: "生态环境", updatedAt: "2026-11-18" },
  { id: "RES-007", name: "12345热线录音", type: "音频", source: "对象存储 · MinIO", path: "s3://hotline-audio/2026/", fields: ["call_id", "start_time", "duration", "agent_id", "intent", "satisfaction", "transcript_id"], mappedCatalog: "政务服务数据目录", mapped: true, category: "政务服务", updatedAt: "2026-11-11" },
  { id: "RES-008", name: "应急监控视频流", type: "视频", source: "视频汇聚平台", path: "rtsp://video-hub/emergency/cam-001", fields: ["stream_id", "camera_id", "scene", "start_time", "duration", "resolution", "fps"], mappedCatalog: "", mapped: false, category: "应急管理", updatedAt: "2026-11-08" },
  { id: "RES-009", name: "充电桩运行明细", type: "库表", source: "发改业务库", path: "mysql://10.20.7.6:3306/energy/charge_order", fields: ["order_id", "pile_id", "start_time", "end_time", "energy_kwh", "amount", "status", "station_id"], mappedCatalog: "", mapped: false, category: "交通运输", updatedAt: "2026-10-12" },
  { id: "RES-010", name: "文旅客流指标 API", type: "API", source: "文旅 API 网关", path: "https://api.culture.gov.cn/open/v1/scenic/flow", fields: ["scenic_id", "scenic_name", "current_flow", "capacity_rate", "source_city", "date", "hour"], mappedCatalog: "文化旅游数据目录", mapped: true, category: "文化旅游", updatedAt: "2026-11-15" },
  { id: "RES-011", name: "不动产登记核验文件", type: "文件", source: "对象存储 · MinIO", path: "s3://realestate/verify/2026/", fields: ["cert_no", "parcel_id", "area", "owner_hash", "use_type", "mortgage_flag", "verify_time"], mappedCatalog: "", mapped: false, category: "自然资源", updatedAt: "2026-11-17" },
  { id: "RES-012", name: "设备振动时序数据集", type: "文件", source: "对象存储 · MinIO", path: "s3://lingshu-industrial/vibration/2026/", fields: ["device_id", "ts", "vibration_x", "vibration_y", "vibration_z", "temp", "rpm", "health_label"], mappedCatalog: "智能制造数据目录", mapped: true, category: "智能制造", updatedAt: "2026-11-20" },
];

// ---------------------------------------------------------------- 审批
export type ApprovalType = "资产发布" | "资产更新" | "资产下线" | "资产挂接" | "更新挂接" | "取消挂接";
export interface ApprovalItem {
  id: string;
  type: ApprovalType;
  assetId: string;
  assetName: string;
  catalogName: string;
  applicant: string;
  dept: string;
  applyTime: string;
  status: "待审批" | "已通过" | "已驳回";
  syncTag?: string;
  approver?: string;
  approveTime?: string;
  remark?: string;
}

export const APPROVALS: ApprovalItem[] = [
  { id: "AP-2026-012", type: "资产发布", assetId: "DA-2026-005", assetName: "气象观测时序数据", catalogName: "应急管理与气象数据目录", applicant: "张伟", dept: "市气象局", applyTime: "2026-11-21 09:12", status: "待审批", syncTag: "发布 + 挂接 同步审批" },
  { id: "AP-2026-011", type: "资产挂接", assetId: "DA-2026-004", assetName: "企业信用评价指标库", catalogName: "市场监管数据目录", applicant: "李娜", dept: "市市场监管局", applyTime: "2026-11-20 16:40", status: "待审批", syncTag: "发布 + 挂接 同步审批" },
  { id: "AP-2026-010", type: "更新挂接", assetId: "DA-2026-002", assetName: "公共交通车辆实时位置", catalogName: "城市交通数据目录", applicant: "王强", dept: "市交通运输局", applyTime: "2026-11-20 11:05", status: "待审批", syncTag: "更新 + 更新挂接 同步审批" },
  { id: "AP-2026-009", type: "资产下线", assetId: "DA-2026-011", assetName: "新能源汽车充电桩运行数据", catalogName: "城市交通数据目录", applicant: "赵敏", dept: "市发展改革委", applyTime: "2026-11-19 15:22", status: "待审批" },
  { id: "AP-2026-008", type: "取消挂接", assetId: "DA-2026-008", assetName: "城市治理网格事件工单", catalogName: "城市治理数据目录", applicant: "孙磊", dept: "市城市管理局", applyTime: "2026-11-19 10:18", status: "待审批" },
  { id: "AP-2026-007", type: "资产发布", assetId: "DA-2026-012", assetName: "生态环境监测图像集", catalogName: "生态环境与自然资源数据目录", applicant: "周涛", dept: "市生态环境局", applyTime: "2026-11-18 14:30", status: "待审批", syncTag: "发布 + 挂接 同步审批" },
  { id: "AP-2026-006", type: "资产发布", assetId: "DA-2026-010", assetName: "政务热线语音质检语料库", catalogName: "政务服务数据目录", applicant: "刘洋", dept: "市政务服务局", applyTime: "2026-11-15 09:40", status: "已通过", approver: "平台管理员", approveTime: "2026-11-15 14:20", remark: "材料齐全，准予发布" },
  { id: "AP-2026-005", type: "资产更新", assetId: "DA-2026-001", assetName: "城市道路卡口过车记录", catalogName: "城市交通数据目录", applicant: "王强", dept: "市交通运输局", applyTime: "2026-11-14 16:05", status: "已通过", approver: "平台管理员", approveTime: "2026-11-14 17:30", remark: "字段更新已核对" },
  { id: "AP-2026-004", type: "资产挂接", assetId: "DA-2026-007", assetName: "政务服务办事指南知识库", catalogName: "政务服务数据目录", applicant: "刘洋", dept: "市政务服务局", applyTime: "2026-11-13 10:22", status: "已驳回", approver: "平台管理员", approveTime: "2026-11-13 16:08", remark: "字段映射缺少 update_time，请补充后重新提交" },
  { id: "AP-2026-003", type: "资产发布", assetId: "DA-2026-009", assetName: "文旅景区客流分析服务", catalogName: "文化旅游数据目录", applicant: "吴倩", dept: "市文化和旅游局", applyTime: "2026-11-12 09:15", status: "已通过", approver: "平台管理员", approveTime: "2026-11-12 11:42", remark: "同意发布" },
];

export const APPROVAL_TYPE_TONE: Record<string, string> = {
  资产发布: "#16a34a", 资产更新: "#2563eb", 资产下线: "#64748b", 资产挂接: "#7c3aed", 更新挂接: "#0891b2", 取消挂接: "#dc2626",
};

// ---------------------------------------------------------------- 计算分配规则
export interface AllocRule {
  id: string;
  name: string;
  scene: string;
  model: "按收益比例分配" | "按调用量阶梯分成" | "固定服务费分配";
  ownerShare: number;
  platformShare: number;
  operatorShare: number;
  /** 积分转换比例：每 1 元收益折算的积分数量 */
  pointsPerYuan: number;
  settleCycle: "月结" | "季结" | "实时结算";
  effectiveAt: string;
  status: "生效中" | "已作废";
  updatedAt: string;
  updatedBy: string;
  desc: string;
}

export const ALLOC_RULES: AllocRule[] = [
  { id: "RL-2026-01", name: "公共数据授权运营收益分配规则", scene: "公共数据授权运营", model: "按收益比例分配", ownerShare: 60, platformShare: 25, operatorShare: 15, pointsPerYuan: 100, settleCycle: "月结", effectiveAt: "2026-01-01", status: "生效中", updatedAt: "2026-11-10", updatedBy: "admin", desc: "适用于公共数据授权运营场景，供方 60% / 平台 25% / 运营方 15%。" },
  { id: "RL-2026-02", name: "交通行业数据流通分配规则", scene: "行业数据流通", model: "按收益比例分配", ownerShare: 55, platformShare: 25, operatorShare: 20, pointsPerYuan: 100, settleCycle: "月结", effectiveAt: "2026-02-01", status: "生效中", updatedAt: "2026-10-28", updatedBy: "陈立", desc: "交通行业数据产品流通，向运营方倾斜 5%。" },
  { id: "RL-2026-03", name: "普惠金融数据产品分配规则", scene: "普惠金融", model: "按收益比例分配", ownerShare: 50, platformShare: 30, operatorShare: 20, pointsPerYuan: 120, settleCycle: "季结", effectiveAt: "2026-03-01", status: "生效中", updatedAt: "2026-09-16", updatedBy: "李娜", desc: "面向金融机构风控产品，平台承担合规审核与安全审计成本。" },
  { id: "RL-2026-04", name: "城市治理联合运营分配规则", scene: "城市治理", model: "按收益比例分配", ownerShare: 65, platformShare: 20, operatorShare: 15, pointsPerYuan: 100, settleCycle: "月结", effectiveAt: "2026-04-01", status: "生效中", updatedAt: "2026-11-02", updatedBy: "admin", desc: "城市治理联合运营场景，供方分成比例提高至 65%。" },
  { id: "RL-2026-05", name: "按调用量阶梯分成规则", scene: "行业数据流通", model: "按调用量阶梯分成", ownerShare: 45, platformShare: 35, operatorShare: 20, pointsPerYuan: 100, settleCycle: "实时结算", effectiveAt: "2026-06-01", status: "生效中", updatedAt: "2026-10-20", updatedBy: "王强", desc: "月调用量 ≤1 万次按 50/30/20，1–10 万次按 45/35/20，>10 万次按 40/40/20。" },
  { id: "RL-2026-06", name: "固定服务费分配规则", scene: "通用", model: "固定服务费分配", ownerShare: 20, platformShare: 60, operatorShare: 20, pointsPerYuan: 80, settleCycle: "月结", effectiveAt: "2025-12-01", status: "已作废", updatedAt: "2026-05-30", updatedBy: "admin", desc: "固定收取平台服务费，已于 2026-06-01 作废。" },
];

export const ALLOC_MODELS: AllocRule["model"][] = ["按收益比例分配", "按调用量阶梯分成", "固定服务费分配"];
export const SETTLE_CYCLES: AllocRule["settleCycle"][] = ["月结", "季结", "实时结算"];
export const ALLOC_SCENES = ["公共数据授权运营", "行业数据流通", "普惠金融", "城市治理", "通用"];

export interface ScenarioItem {
  id: string;
  name: string;
  type: "公共数据授权运营" | "行业数据流通" | "普惠金融" | "城市治理";
  domain: string;
  ruleId: string;
  ruleName: string;
  positions: string[];
  assetCount: number;
  status: "启用" | "停用";
  owner: string;
  createdAt: string;
  desc: string;
}

export const SCENARIOS: ScenarioItem[] = [
  { id: "SC-2026-01", name: "城市交通出行数据授权运营", type: "公共数据授权运营", domain: "交通运输", ruleId: "RL-2026-01", ruleName: "公共数据授权运营收益分配规则", positions: ["交通拥堵治理", "出行信息服务", "城市规划"], assetCount: 12, status: "启用", owner: "市交通运输局", createdAt: "2026-03-18", desc: "面向交通出行服务商授权运营公交、卡口、路况等公共数据，按调用与收益分配结算。" },
  { id: "SC-2026-02", name: "医疗健康数据科研流通", type: "行业数据流通", domain: "医疗健康", ruleId: "RL-2026-02", ruleName: "交通行业数据流通分配规则", positions: ["医学影像 AI", "临床科研", "公共卫生监测"], assetCount: 8, status: "启用", owner: "市卫生健康委", createdAt: "2026-04-09", desc: "面向高校、科研院所与医疗器械企业的脱敏医疗数据流通场景。" },
  { id: "SC-2026-03", name: "普惠金融企业信用服务", type: "普惠金融", domain: "市场监管", ruleId: "RL-2026-03", ruleName: "普惠金融数据产品分配规则", positions: ["小微企业信贷", "贷前风控", "供应链金融"], assetCount: 6, status: "启用", owner: "市市场监管局", createdAt: "2026-05-21", desc: "以企业信用指标库为核心，为持牌金融机构提供风控核验数据服务。" },
  { id: "SC-2026-04", name: "城市治理联合运营", type: "城市治理", domain: "城市治理", ruleId: "RL-2026-04", ruleName: "城市治理联合运营分配规则", positions: ["网格事件智能识别", "城市体检", "精细化管理"], assetCount: 9, status: "启用", owner: "市城市管理局", createdAt: "2026-06-12", desc: "联合运营商与算法服务商，围绕城市治理事件数据开展联合运营。" },
  { id: "SC-2026-05", name: "文旅消费数据融合应用", type: "公共数据授权运营", domain: "文化旅游", ruleId: "RL-2026-01", ruleName: "公共数据授权运营收益分配规则", positions: ["精准营销", "客流预警", "文旅消费分析"], assetCount: 5, status: "启用", owner: "市文化和旅游局", createdAt: "2026-07-30", desc: "融合景区客流、票务与文旅消费数据，支撑文旅运营决策。" },
  { id: "SC-2026-06", name: "智能制造设备数据共享", type: "行业数据流通", domain: "智能制造", ruleId: "RL-2026-05", ruleName: "按调用量阶梯分成规则", positions: ["预测性维护", "设备体检", "工艺优化"], assetCount: 7, status: "停用", owner: "零数科技", createdAt: "2026-08-14", desc: "面向制造企业的设备振动与巡检数据共享，因试点结束暂停。" },
];

// ---------------------------------------------------------------- 需求 / 购物车
export type DemandStatus = "待审批" | "已通过" | "已驳回" | "已撤回";

export interface DemandItem {
  id: string;
  name: string;
  catalogName: string;
  assetIds: string[];
  assetNames: string[];
  applicant: string;
  dept: string;
  applyTime: string;
  purpose: string;
  useTerm: string;
  status: DemandStatus;
  source: "需求提交" | "购物车申请";
  approver?: string;
  approveTime?: string;
  remark?: string;
}

export const SEED_DEMANDS: DemandItem[] = [
  { id: "DM-2026-006", name: "政务服务热线质检分析需求", catalogName: "政务服务数据目录", assetIds: ["DA-2026-010", "DA-2026-007"], assetNames: ["政务热线语音质检语料库", "政务服务办事指南知识库"], applicant: "刘洋", dept: "市政务服务局", applyTime: "2026-11-20 09:35", purpose: "用于 12345 热线服务质检与民生诉求意图识别模型训练", useTerm: "6 个月", status: "待审批", source: "需求提交" },
  { id: "DM-2026-005", name: "城市交通拥堵分析模型训练需求", catalogName: "城市交通数据目录", assetIds: ["DA-2026-001", "DA-2026-002"], assetNames: ["城市道路卡口过车记录", "公共交通车辆实时位置"], applicant: "陈立", dept: "市交通信息中心", applyTime: "2026-11-18 10:24", purpose: "用于城市拥堵指数模型训练与公交线网优化评估", useTerm: "12 个月", status: "待审批", source: "购物车申请" },
  { id: "DM-2026-004", name: "城市内涝应急演练数据需求", catalogName: "应急管理与气象数据目录", assetIds: ["DA-2026-005", "DA-2026-006"], assetNames: ["气象观测时序数据", "应急事件视频监控资源"], applicant: "周涛", dept: "市应急管理局", applyTime: "2026-11-14 15:10", purpose: "用于城市内涝预警模型验证与应急演练复盘", useTerm: "3 个月", status: "已通过", approver: "平台管理员", approveTime: "2026-11-15 09:20", source: "需求提交", remark: "同意，需按脱敏要求使用" },
  { id: "DM-2026-003", name: "企业信用评价场景数据需求", catalogName: "市场监管数据目录", assetIds: ["DA-2026-004"], assetNames: ["企业信用评价指标库"], applicant: "李娜", dept: "市市场监管局", applyTime: "2026-11-10 11:40", purpose: "用于小微企业信贷风控模型的特征验证", useTerm: "6 个月", status: "已通过", approver: "平台管理员", approveTime: "2026-11-11 10:05", source: "购物车申请", remark: "仅限贷前风控场景" },
  { id: "DM-2026-002", name: "医保基金监管风控数据需求", catalogName: "医疗健康数据目录", assetIds: ["DA-2026-003"], assetNames: ["医学影像脱敏标注数据集"], applicant: "孙磊", dept: "市医疗保障局", applyTime: "2026-11-06 14:28", purpose: "用于医保影像重复报销识别模型训练", useTerm: "12 个月", status: "已驳回", approver: "平台管理员", approveTime: "2026-11-07 16:40", source: "需求提交", remark: "申请材料缺少伦理审查意见，请补充后重新提交" },
  { id: "DM-2026-001", name: "文旅精准营销分析需求", catalogName: "文化旅游数据目录", assetIds: ["DA-2026-009"], assetNames: ["文旅景区客流分析服务"], applicant: "吴倩", dept: "市文化和旅游局", applyTime: "2026-11-02 09:12", purpose: "用于景区客源地分析与精准营销投放", useTerm: "6 个月", status: "已通过", approver: "平台管理员", approveTime: "2026-11-03 10:30", source: "购物车申请", remark: "同意按接口调用方式使用" },
];

export const DEMAND_STORE_KEY = "asset_center_demands_v1";

export function loadDemands(): DemandItem[] {
  if (typeof window === "undefined") return SEED_DEMANDS;
  try {
    const raw = window.localStorage.getItem(DEMAND_STORE_KEY);
    if (raw) {
      const arr = JSON.parse(raw) as DemandItem[];
      if (Array.isArray(arr) && arr.length) return arr;
    }
  } catch { /* ignore */ }
  return SEED_DEMANDS;
}

export function saveDemands(list: DemandItem[]) {
  if (typeof window === "undefined") return;
  try { window.localStorage.setItem(DEMAND_STORE_KEY, JSON.stringify(list)); } catch { /* ignore */ }
}

// ---------------------------------------------------------------- 账户
export interface AccountItem {
  id: string;
  name: string;
  org: string;
  kind: "供方账户" | "需方账户" | "运营账户";
  assetIds: string[];
  contribution: number;
  revenue: number;
  settled: number;
  status: "正常" | "冻结";
  settleCycle: "月结" | "季结";
  createdAt: string;
  ruleId: string;
}

export const PUBLIC_ACCOUNTS: AccountItem[] = [
  { id: "AC-2026-01", name: "市交通运输局公共数据账户", org: "市交通运输局", kind: "供方账户", assetIds: ["DA-2026-001", "DA-2026-002", "DA-2026-011"], contribution: 32.6, revenue: 684.2, settled: 612.4, status: "正常", settleCycle: "月结", createdAt: "2025-06-12", ruleId: "RL-2026-01" },
  { id: "AC-2026-02", name: "市卫生健康委公共数据账户", org: "市卫生健康委", kind: "供方账户", assetIds: ["DA-2026-003"], contribution: 14.8, revenue: 198.6, settled: 168.2, status: "正常", settleCycle: "月结", createdAt: "2025-08-03", ruleId: "RL-2026-02" },
  { id: "AC-2026-03", name: "市市场监管局公共数据账户", org: "市市场监管局", kind: "供方账户", assetIds: ["DA-2026-004", "DA-2026-014"], contribution: 16.2, revenue: 204.6, settled: 182.0, status: "正常", settleCycle: "季结", createdAt: "2025-09-18", ruleId: "RL-2026-03" },
  { id: "AC-2026-04", name: "市应急管理局公共数据账户", org: "市应急管理局", kind: "供方账户", assetIds: ["DA-2026-006"], contribution: 9.4, revenue: 128.4, settled: 112.6, status: "正常", settleCycle: "月结", createdAt: "2025-11-26", ruleId: "RL-2026-04" },
  { id: "AC-2026-05", name: "市政务服务局公共数据账户", org: "市政务服务局", kind: "供方账户", assetIds: ["DA-2026-007", "DA-2026-010"], contribution: 8.6, revenue: 100.8, settled: 92.4, status: "正常", settleCycle: "月结", createdAt: "2025-05-20", ruleId: "RL-2026-01" },
  { id: "AC-2026-06", name: "市文化和旅游局公共数据账户", org: "市文化和旅游局", kind: "供方账户", assetIds: ["DA-2026-009"], contribution: 12.2, revenue: 236.8, settled: 216.0, status: "正常", settleCycle: "月结", createdAt: "2026-01-09", ruleId: "RL-2026-01" },
  { id: "AC-2026-07", name: "市生态环境局公共数据账户", org: "市生态环境局", kind: "供方账户", assetIds: ["DA-2026-012"], contribution: 2.4, revenue: 0, settled: 0, status: "正常", settleCycle: "月结", createdAt: "2026-02-14", ruleId: "RL-2026-01" },
  { id: "AC-2026-08", name: "市级公共数据运营账户", org: "市大数据中心", kind: "运营账户", assetIds: [], contribution: 18.4, revenue: 426.8, settled: 392.6, status: "正常", settleCycle: "月结", createdAt: "2025-04-01", ruleId: "RL-2026-01" },
  { id: "AC-2026-09", name: "市城市管理局公共数据账户", org: "市城市管理局", kind: "供方账户", assetIds: ["DA-2026-008"], contribution: 6.2, revenue: 96.4, settled: 96.4, status: "冻结", settleCycle: "月结", createdAt: "2025-12-15", ruleId: "RL-2026-04" },
];

export const ACCOUNT_KIND_TONE: Record<string, string> = {
  供方账户: "#2563eb", 需方账户: "#7c3aed", 运营账户: "#16a34a",
};

export function assetOf(id: string): AssetItem | undefined {
  return ASSETS.find((a) => a.id === id);
}

/** 公共数据账户详情：完整收益分配链路（按关联规则比例拆分） */
export function accountChain(acc: AccountItem, rule?: AllocRule) {
  const r = rule || ALLOC_RULES.find((x) => x.id === acc.ruleId) || ALLOC_RULES[0];
  const gross = acc.revenue > 0 ? Math.round((acc.revenue / (r.ownerShare / 100)) * 100) / 100 : 0;
  return {
    rule: r,
    gross,
    owner: Math.round(gross * r.ownerShare) / 100,
    platform: Math.round(gross * r.platformShare) / 100,
    operator: Math.round(gross * r.operatorShare) / 100,
    steps: [
      { label: "调用方付费归集", amount: gross, desc: "按调用量与产品定价汇总当期付费" },
      { label: "计量对账", amount: gross, desc: "平台计费引擎按调用日志核对，生成结算单" },
      { label: `按规则 ${r.name} 分配`, amount: gross, desc: `供方 ${r.ownerShare}% · 平台 ${r.platformShare}% · 运营方 ${r.operatorShare}%` },
      { label: "供方账户入账", amount: Math.round(gross * r.ownerShare) / 100, desc: `${acc.name} · ${r.settleCycle}` },
    ],
  };
}

// ---------------------------------------------------------------- 标签树
export const TAG_TREE: Record<string, string[]> = {
  数据分类: ["公共数据", "企业数据", "个人数据"],
  主题领域: ["交通运输", "医疗健康", "政务服务", "城市治理", "应急管理", "市场监管", "文化旅游", "生态环境", "自然资源", "智能制造", "人工智能", "通用"],
  资产类型: ["库表", "API", "文件", "文档", "图片", "音频", "视频"],
  共享属性: ["无条件共享", "有条件共享", "不予共享"],
  调用热度: ["高频", "中频", "低频"],
};

// ---------------------------------------------------------------- 运营数据
export const OPS_MONTHS = ["06月", "07月", "08月", "09月", "10月", "11月"];
export const OPS_TREND = [
  { month: "06月", publicCalls: 286, mineCalls: 96, publicDeal: 128, mineDeal: 42, newAssets: 12, newCatalogs: 6 },
  { month: "07月", publicCalls: 318, mineCalls: 118, publicDeal: 146, mineDeal: 54, newAssets: 16, newCatalogs: 8 },
  { month: "08月", publicCalls: 342, mineCalls: 136, publicDeal: 168, mineDeal: 66, newAssets: 14, newCatalogs: 7 },
  { month: "09月", publicCalls: 396, mineCalls: 162, publicDeal: 192, mineDeal: 78, newAssets: 18, newCatalogs: 9 },
  { month: "10月", publicCalls: 428, mineCalls: 186, publicDeal: 214, mineDeal: 92, newAssets: 22, newCatalogs: 10 },
  { month: "11月", publicCalls: 462, mineCalls: 214, publicDeal: 238, mineDeal: 108, newAssets: 26, newCatalogs: 11 },
];

export const TOP5_PRODUCTS = [
  { rank: 1, name: "公共交通车辆实时位置", category: "公共数据 · API", amount: 412.8, deals: 26, calls: 128.4 },
  { rank: 2, name: "城市道路卡口过车记录", category: "公共数据 · 库表", amount: 286.4, deals: 18, calls: 48.6 },
  { rank: 3, name: "零数城市治理事件识别服务", category: "企业数据 · API", amount: 264.8, deals: 14, calls: 54.2 },
  { rank: 4, name: "文旅景区客流分析服务", category: "公共数据 · API", amount: 236.8, deals: 15, calls: 76.4 },
  { rank: 5, name: "零数智能客服问答语料集", category: "企业数据 · 文件", amount: 218.4, deals: 12, calls: 32.6 },
];

export const THEME_RANKING = [
  { theme: "交通运输", assets: 4, calls: 182.4, amount: 771.6, demanders: 46, growth: 18.6 },
  { theme: "政务服务", assets: 2, calls: 59.3, amount: 100.8, demanders: 38, growth: 12.4 },
  { theme: "城市治理", assets: 2, calls: 86.0, amount: 361.2, demanders: 27, growth: 22.8 },
  { theme: "文化旅游", assets: 1, calls: 76.4, amount: 236.8, demanders: 21, growth: 15.2 },
  { theme: "医疗健康", assets: 1, calls: 8.6, amount: 198.6, demanders: 17, growth: 9.6 },
  { theme: "市场监管", assets: 2, calls: 25.0, amount: 204.6, demanders: 19, growth: 8.2 },
  { theme: "智能制造", assets: 2, calls: 19.5, amount: 142.6, demanders: 12, growth: 26.4 },
  { theme: "应急管理", assets: 1, calls: 3.4, amount: 128.4, demanders: 8, growth: 6.8 },
  { theme: "生态环境", assets: 1, calls: 1.3, amount: 0, demanders: 5, growth: 4.2 },
  { theme: "人工智能", assets: 1, calls: 42.5, amount: 286.8, demanders: 16, growth: 31.6 },
];

// ---------------------------------------------------------------- 手写确定性工具
export function seedOf(s: string): number {
  return s.split("").reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 100003, 7);
}

export function money(n: number): string {
  return n.toLocaleString("zh-CN", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
}

/** 按资产推导三权信息 */
export function rightsOf(a: AssetItem) {
  const seed = seedOf(a.id);
  const cert = `QZ-${a.id.replace("-2026-", "")}-${String(seed % 9000 + 1000)}`;
  const term = a.category === "个人数据" ? "1 年（授权期限内）" : "3 年";
  return [
    { key: "持有权", title: "数据资源持有权", holder: a.owner, cert, mode: a.category === "公共数据" ? "政务数据登记确权" : "平台资产登记确权", term, state: "有效" },
    { key: "使用权", title: "数据加工使用权", holder: "数据需方（授权范围内）", cert: `SY-${String(seed % 9000 + 1000)}`, mode: a.share === "无条件共享" ? "无条件共享授权" : "一事一授权", term, state: a.status === "已下线" ? "已冻结" : "有效" },
    { key: "经营权", title: "数据产品经营权", holder: a.scope === "公共" ? "授权运营方（市大数据中心）" : "零数科技", cert: `JY-${String(seed % 9000 + 1000)}`, mode: "授权运营 / 产品化经营", term, state: a.status === "已发布" ? "有效" : "未生效" },
  ];
}

/** 审核流程 */
export function auditStepsOf(a: AssetItem) {
  const s = a.status;
  return [
    { name: "资产登记", time: a.registeredAt, state: "通过" as const, person: a.dept, opinion: "权属清晰，登记材料齐全" },
    { name: "目录编目", time: a.registeredAt, state: "通过" as const, person: "数据资产管理员", opinion: `编目至「${a.catalogName}」` },
    { name: "资源挂接", time: a.mount === "已挂接" ? a.updatedAt : "—", state: a.mount === "已挂接" ? ("通过" as const) : ("未开始" as const), person: a.mount === "已挂接" ? "平台管理员" : "—", opinion: a.mount === "已挂接" ? "字段映射校验通过" : "尚未挂接资源" },
    { name: "发布审核", time: s === "审核中" ? "审核中" : a.updatedAt, state: s === "已发布" ? ("通过" as const) : s === "审核中" ? ("审核中" as const) : ("已下线" as const), person: s === "审核中" ? "平台管理员" : "平台管理员", opinion: s === "已发布" ? "同意发布，按共享类型开放" : s === "审核中" ? "材料核验中，预计 1 个工作日内完成" : "因业务调整已下线" },
  ];
}

/** 血缘链路 */
export function lineageOf(a: AssetItem) {
  const sys = a.type === "API" ? "业务 API 网关" : a.type === "库表" ? "业务库 / 数据湖" : "对象存储 MinIO";
  return [
    { name: "源系统", type: "源", detail: `${a.owner} · ${sys}` },
    { name: "数据采集", type: "加工", detail: a.type === "API" ? "实时接口采集" : "批量 ETL 抽取" },
    { name: "数据预处理", type: "加工", detail: "格式标准化 / 编码统一" },
    { name: "数据清洗与脱敏", type: "规则", detail: "去重 / 校验 / 敏感字段脱敏" },
    { name: "质量检测", type: "质检", detail: `质量评分 ${qualityScoreOf(a)} 分` },
    { name: "资源挂接", type: "发布", detail: a.mount === "已挂接" ? `已挂接「${a.catalogName}」` : "未挂接" },
    { name: "数据资产", type: "发布", detail: `${a.name} · ${a.id}` },
  ];
}

export function qualityScoreOf(a: AssetItem): number {
  return 84 + (seedOf(a.id) % 13);
}

export function qualityDimsOf(a: AssetItem) {
  const seed = seedOf(a.id);
  const dims = ["完整性", "准确性", "一致性", "及时性", "唯一性", "规范性"];
  return dims.map((d, i) => ({ label: d, score: 82 + ((seed + i * 7 + a.name.length * 3) % 16) }));
}

/** 生命周期 */
export function lifecycleOf(a: AssetItem) {
  const stages = [
    { name: "资产登记", time: a.registeredAt, state: "完成" },
    { name: "目录编目", time: a.registeredAt, state: "完成" },
    { name: "资源挂接", time: a.mount === "已挂接" ? a.updatedAt : "—", state: a.mount === "已挂接" ? "完成" : "待处理" },
    { name: "审核发布", time: a.status === "审核中" ? "进行中" : a.updatedAt, state: a.status === "已发布" ? "完成" : a.status === "审核中" ? "进行中" : "已终止" },
    { name: a.status === "已下线" ? "归档下线" : "运营中", time: a.status === "已下线" ? a.updatedAt : "持续", state: a.status === "已下线" ? "已下线" : a.status === "已发布" ? "进行中" : "未开始" },
  ];
  return stages;
}

/** 安全图谱 */
export function securityOf(a: AssetItem) {
  const level = a.share === "不予共享" || a.category === "个人数据" ? "L4 敏感" : a.share === "有条件共享" ? "L3 受限" : "L2 内部";
  return {
    level,
    items: [
      { name: "传输加密", desc: "TLS 1.3 全链路加密", state: "已启用" },
      { name: "存储加密", desc: "AES-256 服务端加密", state: "已启用" },
      { name: "脱敏策略", desc: "身份证号 / 手机号 / 地址掩码", state: "已启用" },
      { name: "访问控制", desc: "RBAC + 最小权限原则", state: "已启用" },
      { name: "审计留痕", desc: "调用与下载行为全程审计", state: "已启用" },
      { name: "水印溯源", desc: "导出文件嵌入隐式水印", state: a.share === "无条件共享" ? "未启用" : "已启用" },
    ],
    sensitive: ["身份证号", "联系电话", "住址信息", "银行账号"],
    roles: [
      { role: "平台管理员", scope: "全部字段 · 审计" },
      { role: "数据供方", scope: "原始字段 · 维护" },
      { role: "授权需方", scope: "脱敏字段 · 只读" },
      { role: "访客", scope: "无权限" },
    ],
    policies: [
      { name: "字段级脱敏策略", value: "L3/L4 字段默认掩码输出" },
      { name: "访问有效期策略", value: "授权到期自动回收权限" },
      { name: "异常访问告警", value: "单日调用超过配额 2 倍触发告警" },
    ],
  };
}

// ---------------------------------------------------------------- 技术视图辅助
const FIELD_POOL = [
  { name: "id", label: "主键编号", type: "bigint", len: "20", pk: "是", sens: "L1", desc: "记录唯一标识" },
  { name: "biz_code", label: "业务编码", type: "varchar", len: "64", pk: "否", sens: "L1", desc: "业务系统编码" },
  { name: "name", label: "名称", type: "varchar", len: "128", pk: "否", sens: "L2", desc: "对象名称" },
  { name: "region_code", label: "行政区划代码", type: "char", len: "6", pk: "否", sens: "L2", desc: "GB/T 2260 区划码" },
  { name: "event_time", label: "发生时间", type: "datetime", len: "—", pk: "否", sens: "L1", desc: "事件发生时间" },
  { name: "status", label: "状态", type: "varchar", len: "32", pk: "否", sens: "L1", desc: "业务状态" },
  { name: "id_card", label: "身份证号", type: "varchar", len: "18", pk: "否", sens: "L4", desc: "已脱敏展示" },
  { name: "phone", label: "联系电话", type: "varchar", len: "20", pk: "否", sens: "L3", desc: "已掩码处理" },
  { name: "amount", label: "金额", type: "decimal", len: "18,2", pk: "否", sens: "L2", desc: "交易 / 统计金额" },
  { name: "remark", label: "备注", type: "varchar", len: "512", pk: "否", sens: "L1", desc: "补充说明" },
];

export function fieldsOf(a: AssetItem) {
  const seed = seedOf(a.id);
  const list = [FIELD_POOL[0]];
  for (let i = 1; i < 8; i++) list.push(FIELD_POOL[1 + ((seed + i) % (FIELD_POOL.length - 1))]);
  return list.map((f, i) => ({ ...f, name: i === 0 ? "id" : `${f.name}_${i}` }));
}

export function sampleRowsOf(a: AssetItem) {
  const fields = fieldsOf(a);
  const seed = seedOf(a.id);
  return Array.from({ length: 5 }, (_, r) =>
    fields.map((f, c) => {
      const k = seed + r * 13 + c * 7;
      if (f.name === "id") return String(k * 3 + 100086);
      if (f.name.startsWith("event_time") || f.name.startsWith("update_time")) return `2026-11-${String(10 + ((k % 10))).padStart(2, "0")} ${String(8 + (k % 10)).padStart(2, "0")}:${String((k * 7) % 60).padStart(2, "0")}:12`;
      if (f.name.startsWith("id_card")) return `3301**********${String(1000 + (k % 9000))}`;
      if (f.name.startsWith("phone")) return `138****${String(1000 + (k % 9000))}`;
      if (f.name.startsWith("amount")) return (100 + (k % 9000) + 0.5).toFixed(2);
      if (f.name.startsWith("region_code")) return ["330100", "330102", "330106", "330108", "330110"][(k + r) % 5];
      if (f.name.startsWith("status")) return ["正常", "处理中", "已完成", "已归档"][k % 4];
      if (f.name.startsWith("remark")) return ["样本记录用于演示", "已按脱敏规则输出", "字段值随机生成", "有效期 2026-12-31", "数据来源业务库"][k % 5];
      if (f.name.startsWith("biz_code")) return `BIZ-${20260000 + (k % 9999)}`;
      if (f.name.startsWith("name")) return ["城东枢纽", "高新园区", "滨江片区", "老城中心", "西湖景区"][(k + c) % 5];
      return `${a.domain}-${String(k % 999).padStart(3, "0")}`;
    })
  );
}

export function filesOf(a: AssetItem) {
  const ext = a.type === "图片" ? "jpg" : a.type === "音频" ? "wav" : a.type === "视频" ? "mp4" : a.type === "文档" ? "pdf" : "parquet";
  const dir = a.type === "图片" ? "images" : a.type === "音频" ? "audio" : a.type === "视频" ? "videos" : a.type === "文档" ? "docs" : "data";
  const seed = seedOf(a.id);
  return Array.from({ length: 6 }, (_, i) => ({
    name: `${dir}/${a.bucketName}/part-${String(i + 1).padStart(3, "0")}.${ext}`,
    format: ext.toUpperCase(),
    size: i === 0 ? a.size : `${8 + ((seed + i * 11) % 220)}.${(seed + i) % 10} MB`,
    updatedAt: `2026-11-${String(10 + ((seed + i) % 10)).padStart(2, "0")}`,
    state: "可用",
  }));
}

export function apiSpecOf(a: AssetItem) {
  const seed = seedOf(a.id);
  const method = a.id.endsWith("2") || a.id.endsWith("9") || a.id.endsWith("3") ? "POST" : "GET";
  return {
    method,
    endpoint: `https://api.lingshu-data.cn/asset/v1/${a.id.toLowerCase()}`,
    protocol: "HTTPS / RESTful JSON",
    auth: "OAuth2 + AppKey 签名（HMAC-SHA256）",
    qps: 100 + (seed % 9) * 50,
    timeout: "3000 ms",
    sla: "99.9%",
    params: [
      { name: "biz_id", type: "string", required: "是", desc: "业务查询主键" },
      { name: "region_code", type: "string", required: "否", desc: "行政区划代码（6 位）" },
      { name: "start_time", type: "string", required: "否", desc: "开始时间 yyyy-MM-dd HH:mm:ss" },
      { name: "end_time", type: "string", required: "否", desc: "结束时间 yyyy-MM-dd HH:mm:ss" },
      { name: "page_no", type: "int", required: "否", desc: "页码，默认 1" },
      { name: "page_size", type: "int", required: "否", desc: "每页条数，最大 200" },
    ],
    response: [
      { name: "code", type: "int", desc: "返回码，0 表示成功" },
      { name: "message", type: "string", desc: "返回说明" },
      { name: "data.total", type: "int", desc: "命中记录总数" },
      { name: "data.list[].id", type: "string", desc: "记录标识" },
      { name: "data.list[].name", type: "string", desc: "名称（已脱敏字段按策略返回）" },
      { name: "data.list[].update_time", type: "string", desc: "数据更新时间" },
    ],
  };
}

export const TYPE_LABELS: Record<string, string> = {
  note: "支持按库表、API、文件（文档/图片/音频/视频）等类型管理数据资产。",
};

export const QUALITY_NOTE = "质量评分综合完整性、准确性、一致性、时效性、唯一性与规范性六个维度计算。";

// ================================================================ 资产画像扩展（2026-12-24）
const round1 = (n: number) => Math.round(n * 10) / 10;

function splitAmounts(total: number, n: number, seed: number): number[] {
  if (n <= 0 || total <= 0) return [];
  const ws = Array.from({ length: n }, (_, i) => 46 + ((seed * 7 + i * 53) % 60));
  const sumW = ws.reduce((a, b) => a + b, 0);
  const arr = ws.map((w) => round1((total * w) / sumW));
  const diff = round1(total - arr.reduce((a, b) => a + b, 0));
  arr[arr.length - 1] = round1(arr[arr.length - 1] + diff);
  return arr;
}

function shiftDate(date: string, addDays: number): string {
  const d = new Date(`${date}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return date;
  d.setUTCDate(d.getUTCDate() + addDays);
  return d.toISOString().slice(0, 10);
}

export interface AssetBasicExt {
  reportNo: string;
  source: string;
  updateCycle: string;
  rightMode: string;
  rightType: string;
  dataType: string;
  structure: string;
  dbKind: string;
}

export function basicExtOf(a: AssetItem): AssetBasicExt {
  const seed = seedOf(a.id);
  const cycles = ["每日 T+1", "每周更新", "每月更新", "实时（≤5 分钟）", "按需更新"];
  return {
    reportNo: `BG-${a.id}-${String((seed % 9000) + 1000)}`,
    source: `${a.owner} · ${a.dept}业务系统`,
    updateCycle: a.type === "API" ? "实时（≤5 分钟）" : cycles[seed % cycles.length],
    rightMode: a.category === "公共数据" ? "政务数据登记确权" : a.category === "企业数据" ? "自主生产经营形成" : "个人授权采集",
    rightType: a.share === "不予共享" ? "持有权 + 加工使用权（不对外共享）" : "持有权 + 加工使用权 + 产品经营权",
    dataType: a.type === "库表" ? "结构化数据" : a.type === "API" ? "接口服务数据" : a.type === "文档" ? "文本数据" : a.type === "图片" ? "图像数据" : a.type === "音频" ? "音频数据" : a.type === "视频" ? "视频数据" : "非结构化文件",
    structure: a.type === "库表" ? `${fieldsOf(a).length} 个字段 · 宽表结构化存储` : a.type === "API" ? "JSON 响应体 · RESTful 接口" : a.type === "文档" ? "纯文本 / Markdown · 文档切片" : "二进制对象 · 元数据索引",
    dbKind: a.type === "库表" ? ["MySQL 8.0", "PostgreSQL 15", "达梦 DM8", "ClickHouse"][seed % 4] : a.type === "API" ? "REST API（FastAPI 网关）" : "MinIO 对象存储（S3 兼容）",
  };
}

// ---------------------------------------------------------------- 调用记录
export interface CallRecord {
  id: string;
  time: string;
  caller: string;
  method: string;
  status: "成功" | "失败";
  latency: number;
  rows: number;
  code: number;
}

export function callStatsOf(a: AssetItem) {
  const seed = seedOf(a.id);
  const total = a.calls;
  if (total <= 0) {
    return { total: 0, success: 0, fail: 0, rate: 100, records: [] as CallRecord[] };
  }
  const fail = Math.max(1, Math.round(total * 0.006 + (seed % 240)));
  const success = Math.max(0, total - fail);
  const rate = (success / total) * 100;
  const callers = ["城市交通调度平台", "公交出行服务平台", "城市治理运行中心", "普惠金融风控平台", "文旅大数据平台", "市应急指挥系统", "第三方数据服务商", "科研分析平台"];
  const failCodes = [429, 503, 500, 504];
  const methods = a.type === "API" ? ["POST /open/api/v1/query", "GET /open/api/v1/stream"] : a.type === "库表" ? ["数据服务 API 查询", "JDBC 直连取数"] : a.type === "视频" || a.type === "音频" ? ["流媒体调阅", "对象存储文件下载"] : ["对象存储预签名下载", "文件批量导出"];
  const records: CallRecord[] = Array.from({ length: 8 }, (_, i) => {
    const isFail = i === 3 || (i === 6 && seed % 3 === 0);
    return {
      id: `CALL-${a.id.slice(-3)}-${String(i + 1).padStart(2, "0")}`,
      time: `${shiftDate(a.updatedAt, -Math.floor(i / 2))} ${String(21 - i).padStart(2, "0")}:${String((seed + i * 7) % 60).padStart(2, "0")}`,
      caller: callers[(seed + i * 3) % callers.length],
      method: methods[(seed + i) % methods.length],
      status: isFail ? "失败" : "成功",
      latency: isFail ? 180 + ((seed + i * 17) % 320) : 36 + ((seed + i * 13) % 120),
      rows: isFail ? 0 : 1 + ((seed + i * 29) % (a.type === "API" ? 80 : 1200)),
      code: isFail ? failCodes[(seed + i) % failCodes.length] : 200,
    };
  });
  return { total, success, fail, rate, records };
}

// ---------------------------------------------------------------- 收益计算
export interface RevenueCalcRow {
  id: string;
  time: string;
  product: string;
  buyer: string;
  basis: string;
  revenue: number;
  status: "已确认" | "已核算" | "待核算";
}

export interface RevenueCalcResult {
  rows: RevenueCalcRow[];
  summary: { deals: number; total: number; avg: number; max: number; confirmed: number; pending: number };
}

export function revenueCalcOf(a: AssetItem): RevenueCalcResult {
  const seed = seedOf(a.id);
  const n = a.dealCount;
  if (n <= 0 || a.revenue <= 0) {
    return { rows: [], summary: { deals: 0, total: 0, avg: 0, max: 0, confirmed: 0, pending: 0 } };
  }
  const amounts = splitAmounts(a.revenue, n, seed);
  const buyers = ["市交通运输局调度中心", "城市出行科技有限公司", "普惠金融风控中心", "文旅运营服务商", "市应急指挥中心", "医疗科研协作平台", "城市治理运营中心", "第三方数据服务商"];
  const rows: RevenueCalcRow[] = amounts.map((rev, i) => {
    const units = 12 + ((seed + i * 31) % 160);
    const basis = a.type === "API"
      ? `接口调用 ${units} 万次 × 阶梯单价`
      : a.type === "库表"
        ? `数据订阅 ${1 + (i % 3)} 期 × 授权单价`
        : `授权文件 ${units} 份 × 单份计费`;
    const status: RevenueCalcRow["status"] = a.status === "审核中" ? "待核算" : i % 4 === 0 ? "已确认" : "已核算";
    return {
      id: `JS-${a.id.slice(-3)}-${String(i + 1).padStart(2, "0")}`,
      time: `${shiftDate(a.updatedAt, -(i * ((seed % 3) + 1)))} ${String(9 + ((seed + i) % 10)).padStart(2, "0")}:${String((seed + i * 11) % 60).padStart(2, "0")}`,
      product: i % 3 === 0 ? `${a.name}数据产品` : i % 3 === 1 ? `${a.name}标准数据服务` : `${a.name} API 调用服务`,
      buyer: buyers[(seed + i * 5) % buyers.length],
      basis,
      revenue: rev,
      status,
    };
  });
  const total = round1(rows.reduce((s, r) => s + r.revenue, 0));
  const confirmed = round1(rows.filter((r) => r.status === "已确认").reduce((s, r) => s + r.revenue, 0));
  const pending = round1(rows.filter((r) => r.status === "待核算").reduce((s, r) => s + r.revenue, 0));
  return {
    rows,
    summary: {
      deals: n,
      total,
      avg: round1(total / n),
      max: Math.max(...rows.map((r) => r.revenue)),
      confirmed,
      pending,
    },
  };
}

// ---------------------------------------------------------------- 收益分配结果
export interface DistributionRow extends RevenueCalcRow {
  owner: number;
  platform: number;
  operator: number;
  distStatus: "已分配" | "待结算" | "待分配";
}

export function distributionOf(a: AssetItem) {
  const calc = revenueCalcOf(a);
  const active = ALLOC_RULES.filter((r) => r.status === "生效中");
  const rule = a.scope === "公共" ? active[0] : active[1] || active[0];
  const rows: DistributionRow[] = calc.rows.map((r, i) => {
    const owner = round1((r.revenue * rule.ownerShare) / 100);
    const platform = round1((r.revenue * rule.platformShare) / 100);
    const operator = round1(r.revenue - owner - platform);
    const distStatus: DistributionRow["distStatus"] = r.status === "待核算" ? "待分配" : i % 5 === 0 ? "待结算" : "已分配";
    return { ...r, owner, platform, operator, distStatus };
  });
  const sum = (k: "revenue" | "owner" | "platform" | "operator") => round1(rows.reduce((s, r) => s + r[k], 0));
  const total = sum("revenue");
  return {
    rule,
    rows,
    totals: {
      deals: rows.length,
      total,
      owner: sum("owner"),
      platform: sum("platform"),
      operator: sum("operator"),
      settled: round1(rows.filter((r) => r.distStatus === "已分配").reduce((s, r) => s + r.revenue, 0)),
      pending: round1(rows.filter((r) => r.distStatus !== "已分配").reduce((s, r) => s + r.revenue, 0)),
    },
  };
}

// ---------------------------------------------------------------- 授权链路
export interface AuthChainNode {
  level: "独家授权" | "二级授权" | "三级授权";
  holder: string;
  scope: string;
  cert: string;
  term: string;
  status: "生效中" | "待生效" | "已终止";
}

export interface AuthChainLog {
  time: string;
  level: string;
  action: string;
  from: string;
  to: string;
  cert: string;
  status: string;
}

export function authorizationOf(a: AssetItem) {
  const seed = seedOf(a.id);
  const suffix = String(a.id.slice(-3));
  const unique = `SQ-${suffix}-${String((seed % 900) + 100)}`;
  const second = `EQ-${suffix}-${String(((seed * 3) % 900) + 100)}`;
  const third = `TQ-${suffix}-${String(((seed * 7) % 900) + 100)}`;
  const uniqueHolder = a.scope === "公共" ? "市大数据中心（授权运营主体）" : "零数科技（数据产品运营主体）";
  const secondHolder = a.share === "不予共享" ? "—（不予共享，未再授权）" : a.scope === "公共" ? "行业服务商 / 授权运营方" : "行业应用服务商";
  const thirdHolder = a.share === "不予共享" ? "—（不予共享，未再授权）" : a.status === "已发布" ? "数据需方（场景授权）" : "—（发布审核通过后开放）";
  const uniqueStatus: AuthChainNode["status"] = a.status === "已下线" ? "已终止" : "生效中";
  const secondStatus: AuthChainNode["status"] = a.share === "不予共享" || a.status === "已下线" ? "已终止" : a.status === "已发布" ? "生效中" : "待生效";
  const thirdStatus: AuthChainNode["status"] = a.share === "不予共享" || a.status !== "已发布" ? "已终止" : "生效中";

  const nodes: AuthChainNode[] = [
    { level: "独家授权", holder: uniqueHolder, scope: a.scope === "公共" ? `${a.owner} → ${uniqueHolder} 独家授权运营` : `${a.owner} → ${uniqueHolder} 独家产品化经营`, cert: unique, term: `${a.registeredAt} ~ ${shiftDate(a.registeredAt, 1095)}`, status: uniqueStatus },
    { level: "二级授权", holder: secondHolder, scope: a.share === "不予共享" ? "共享属性为不予共享，不开展二级授权" : `按「${a.share}」开展加工与数据产品开发`, cert: a.share === "不予共享" ? "—" : second, term: a.share === "不予共享" ? "—" : `${shiftDate(a.registeredAt, 20)} ~ ${shiftDate(a.registeredAt, 760)}`, status: secondStatus },
    { level: "三级授权", holder: thirdHolder, scope: a.share === "不予共享" ? "不对外开放使用" : a.status === "已发布" ? "面向具体应用场景提供产品 / API 调用" : "发布审核通过后开放场景授权", cert: a.status === "已发布" && a.share !== "不予共享" ? third : "—", term: a.status === "已发布" && a.share !== "不予共享" ? `${shiftDate(a.registeredAt, 45)} ~ ${shiftDate(a.registeredAt, 730)}` : "—", status: thirdStatus },
  ];

  const logs: AuthChainLog[] = [
    { time: a.registeredAt, level: "独家授权", action: "独家授权登记", from: a.owner, to: uniqueHolder, cert: unique, status: uniqueStatus },
    a.share === "不予共享"
      ? { time: a.updatedAt, level: "二级授权", action: "共享属性核定为不予共享，二级授权终止", from: uniqueHolder, to: "—", cert: "—", status: "已终止" }
      : { time: shiftDate(a.registeredAt, 21), level: "二级授权", action: "二级授权审批通过", from: uniqueHolder, to: secondHolder, cert: second, status: secondStatus },
    a.status === "已发布" && a.share !== "不予共享"
      ? { time: shiftDate(a.registeredAt, 46), level: "三级授权", action: "场景授权开通", from: secondHolder, to: "数据需方（场景授权）", cert: third, status: "生效中" }
      : { time: a.updatedAt, level: "三级授权", action: a.share === "不予共享" ? "共享属性限制，未开放场景授权" : "待发布审核通过后开放三级授权", from: secondHolder, to: "—", cert: "—", status: "待生效" },
    { time: a.updatedAt, level: "授权校验", action: a.status === "已下线" ? "资产下线，授权链路终止" : "授权链路合规巡检通过", from: "平台审计引擎", to: a.owner, cert: "—", status: a.status === "已下线" ? "已终止" : "生效中" },
  ];
  return { nodes, logs };
}
