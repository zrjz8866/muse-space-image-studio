import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { SafeAreaTopScrim, setFailureNoticeText } from "@hatch/space-sdk/client";
import { actionFields } from "@hatch/space-sdk/fields" with { type: "macro" };
import type { Actions } from "../../server/src/actions";
import { api, type ApiResponse } from "./api";

setFailureNoticeText((_e, m) => `操作失败：${m}`);
const FIELDS = actionFields<typeof Actions>();

type State = ApiResponse<typeof api, "getState">;
type Preset = State["presets"][number];
type HistoryRow = State["history"][number];
type CheckRow = State["checks"][number];

// ---------- 角色锁定段（人物部分逐字照用，其他选项不得改写） ----------
const CHARACTERS = [
{
id: "red-scarf",
name: "红围巾波波头",
tag: "黑发粉尾 · 红发夹在左侧",
dot: "#b4232e",
locked:
"脸型是小巧的鹅蛋脸，脸窄，下巴尖而圆润，面颊饱满但不宽，额头窄而低，皮肤白皙，皮肤 RGB(220-235, 175-200, 170-195)；眼睛是大而圆的杏眼，瞳孔大，浅灰蓝色虹膜，虹膜 RGB(150-175, 165-185, 180-200)，双眼皮明显，眼尾眼线微微上扬拉长，睫毛浓密卷翘，眼距适中，左眼下方脸颊有一颗很小的黑痣；眉毛是细直眉，浅棕灰色，眉形平直；鼻子是鼻梁挺直细窄，鼻尖小而翘，鼻翼窄；嘴唇是上唇薄、下唇饱满，唇形清晰，哑光雾面玫粉色唇，唇色 RGB(185-205, 135-155, 130-150)，R-G 差值约 50，不要艳红；妆容是淡妆，眼影是浅雾粉色，眼影 RGB(185-205, 140-160, 135-155)，铺满上眼皮，腮红是浅粉色大面积轻扫，腮红 RGB(200-220, 155-175, 150-170)，卧蚕明显，卧蚕 RGB(190-210, 145-165, 145-165)；头饰是左侧头发上别着一个红色长方形发夹，哑光红色，横着别在左耳上方，发夹 RGB(165-190, 35-60, 45-70)，左耳戴一枚银色小花耳钉；发型是黑色直发波波头，中分，长度到下巴，头顶贴合不炸开，发丝顺直，发尾微微向内收，头发顶部是黑色，黑色 RGB(30-55, 28-50, 30-52)，从发中下段开始渐变为玫粉色，发尾粉色 RGB(190-220, 85-125, 100-140)，R-G 差值约 95，粉色只在发尾和内层，不是整头粉色；上身是黑色长款毛呢大衣，双排扣，四颗黑色纽扣两排两列，翻领宽大尖领，大衣长度到小腿中部，膝盖以下、脚踝以上，直筒剪裁，袖长到手腕，黑色毛呢 RGB(25-40, 25-40, 27-42)，背面中间有一条开衩，大衣里面是黑色上衣；围巾是一条很厚的红色羊毛大围巾，红色 RGB(140-175, 25-50, 35-60)，带深红色斜纹暗纹，围巾在脖子上绕两三圈，堆得很高，盖住脖子，斜搭在胸前，一端垂到大腿中部，末端带流苏；下身是黑色直筒长裤，黑色 RGB(25-40, 25-40, 27-42)，裤长到脚踝，裤型修身不紧身；鞋是黑色皮质短靴，黑色 RGB(20-35, 20-35, 22-38)，圆头，粗方跟，跟高约 4-5 厘米，靴筒到脚踝以上，皮面带光泽。",
},
{
id: "grey-beret",
name: "灰贝雷帽",
tag: "木马卷长发 · 粉色妆面",
dot: "#8a7f7a",
locked:
"头戴灰色羊毛贝雷帽，帽子左侧有一只黑色天鹅绒蝴蝶结；深棕色长卷发过肩，法式慵懒大波浪木马卷，空气感八字刘海加龙须刘海，脸侧垂着细碎发丝，深棕发色 RGB(58, 45, 46) 附近；妆容为粉色系：粉色眼影，眼影 RGB(163, 114, 115) 附近、R-G 差值约 50，卧蚕明显，卧蚕 RGB(185, 117, 125) 附近、R-G 差值约 65，粉色腮红，腮红 RGB(198, 133, 135) 附近、R-G 差值约 65，棕色美瞳，亮面红色嘴唇，唇色 RGB(177, 97, 112) 附近、R-G 差值约 75-80，底妆肤色 RGB(219, 175, 171) 附近；上身是黑色羊毛大衣，带大面积黑色毛领，肩带处有银色纽扣，单排扣；下身是灰色百褶短裙，黑色连裤袜，白色粗针织堆堆袜套，黑色厚底搭扣皮鞋。",
},
{
id: "purple-gold",
name: "紫金古装",
tag: "金饰流苏 · 紫色花钿",
dot: "#7b5ea7",
locked:
"发型为古装盘发，佩戴金色花朵发饰，带垂坠流苏，额前有一枚额饰吊坠；冷白皮，妆容清透，眼下有紫色花形贴花（紫色花钿），眼妆带淡紫色；身穿紫金色古装，薄纱质地，紫色与金色交织，带金色纹样与飘带，整体为仙气古风造型，服装款式、配色与纹样全程保持一致，不得简化或替换为现代服饰。",
},
{
id: "sailor",
name: "水手服",
tag: "黑长直 · 左脸颊小痣",
dot: "#33415c",
locked:
"黑色长直发，空气感刘海，头戴白色发箍；深棕色眼睛，冷白皮，淡而自然的妆容，亮面粉色嘴唇；她自己左侧脸颊有一颗小痣（画面中在右侧，不得镜像到另一侧）；身穿黑色水手服，领口带白色双条纹，胸前有一只大号黑色蝴蝶结。",
},
] as const;

type Opt = { id: string; label: string; frag: string};
const OUTFITS: Opt[] = [
{ id: "original", label: "原装（锁定段服装）", frag: ""},
{ id: "cafe-apron", label: "换装：咖啡馆围裙装", frag: "服装变更为咖啡馆店员装：白色衬衫配深色围裙，仅替换服装与鞋，脸、发型、妆容、头饰与左右侧配饰全部保持人物段不变"},
{ id: "spring-dress", label: "换装：春日连衣裙", frag: "服装变更为浅色春日连衣裙，仅替换服装与鞋，脸、发型、妆容、头饰与左右侧配饰全部保持人物段不变"},
{ id: "sport", label: "换装：运动休闲装", frag: "服装变更为运动休闲装：连帽卫衣配长裤与运动鞋，仅替换服装与鞋，脸、发型、妆容、头饰与左右侧配饰全部保持人物段不变"},
{ id: "evening", label: "换装：晚礼服", frag: "服装变更为深色晚礼服，仅替换服装与鞋，脸、发型、妆容、头饰与左右侧配饰全部保持人物段不变"},
{ id: "custom", label: "换装：自由补充里写", frag: "服装按下方自由补充变更，仅替换服装与鞋，脸、发型、妆容、头饰与左右侧配饰全部保持人物段不变"},
];
const EXPRESSIONS: Opt[] = [
{ id: "calm", label: "平静正视（最稳）", frag: "表情平静，正视镜头，不微笑、不张嘴，眼睛睁开"},
{ id: "soft-smile", label: "浅浅微笑", frag: "浅浅微笑，嘴角轻扬，眼睛睁开看向镜头，不露齿"},
{ id: "bright-smile", label: "明亮笑容", frag: "明亮笑容，眼睛弯起，情绪饱满但面部结构不变"},
{ id: "surprised", label: "微微惊讶", frag: "微微惊讶，眉毛轻抬，嘴唇微张，眼睛睁大"},
{ id: "shy", label: "害羞低头", frag: "害羞，目光微微下垂，脸颊带红晕，头只低一点点"},
{ id: "serious", label: "认真严肃", frag: "认真严肃，目光坚定直视镜头，嘴唇自然闭合"},
];
const POSES: Opt[] = [
{ id: "still", label: "完全静止（只呼吸）", frag: "身体完全静止正对镜头，只有轻微呼吸起伏，不歪头、不转头"},
{ id: "wave", label: "小幅挥手", frag: "正对镜头，一只手在脸侧小幅挥手，头部保持不动"},
{ id: "scarf", label: "抬手整理围巾/衣领", frag: "正对镜头，缓慢抬手整理围巾或衣领，头部保持正对镜头"},
{ id: "walk", label: "缓慢走向镜头", frag: "正对镜头缓慢走来，步幅小，脸全程正对镜头不转头"},
{ id: "look-side", label: "侧目看景再转回", frag: "头小幅度转向一侧看景物，再缓慢转回正对镜头，转动角度小"},
{ id: "turn", label: "转身再转回（漂移风险高）", frag: "缓慢转身背对镜头，再转回正对镜头"},
{ id: "dance", label: "舞蹈/大动作（漂移风险高）", frag: "做舞蹈动作，动作舒展连贯，脸尽量朝向镜头"},
];
const SCENES: Opt[] = [
{ id: "snow-street", label: "雪夜街道", frag: "场景是雪夜街道，路灯暖光，雪花缓缓飘落，地面有薄雪反光"},
{ id: "cafe", label: "咖啡馆窗边", frag: "场景是咖啡馆窗边，木桌与咖啡杯虚化在前景，窗外是街道"},
{ id: "cherry", label: "春日樱花街", frag: "场景是春日樱花街道，花瓣飘落，背景樱花树虚化"},
{ id: "seaside", label: "海边栈道日落", frag: "场景是海边栈道，夕阳在海面洒下金光，海风轻拂"},
{ id: "christmas", label: "圣诞市集", frag: "场景是圣诞市集，暖色串灯与摊位虚化在背景"},
{ id: "campus", label: "校园林荫道", frag: "场景是校园林荫道，绿树与教学楼虚化在背景"},
{ id: "lantern", label: "宫灯夜市", frag: "场景是古风宫灯夜市，红灯笼与宫灯暖光，夜色浓郁"},
{ id: "peony", label: "春日牡丹园", frag: "场景是春日牡丹园，牡丹盛放，亭台虚化在背景"},
{ id: "studio", label: "纯色影棚", frag: "场景是纯色影棚背景，干净无杂物，人物与背景分离清晰"},
{ id: "custom", label: "自由补充里写", frag: "场景按下方自由补充"},
];
const STYLES: Opt[] = [
{ id: "photo", label: "真人写实摄影", frag: "真人写实摄影质感，真实皮肤纹理与发丝细节"},
{ id: "cinematic", label: "电影感", frag: "电影感画面，浅景深，胶片色彩"},
{ id: "anime", label: "日系动画", frag: "日系动画画风，线条干净，色彩明快"},
{ id: "guofeng", label: "国风工笔", frag: "国风工笔插画风，细腻勾线，雅致配色"},
{ id: "pixel", label: "像素风", frag: "像素风画面，像素颗粒清晰"},
{ id: "3d", label: "3D 渲染", frag: "精致 3D 渲染质感，柔和全局光照"},
];
const SHOTS: Opt[] = [
{ id: "closeup", label: "面部特写", frag: "面部特写，脸占画面主要位置"},
{ id: "chest", label: "胸部以上近景（推荐）", frag: "胸部以上近景，脸清晰占画面主要位置"},
{ id: "waist", label: "腰部以上中景", frag: "腰部以上中景，服装上半身完整入画"},
{ id: "full", label: "全身", frag: "全身入画，头顶与鞋底都完整保留不裁切"},
];
const CAMERAS: Opt[] = [
{ id: "fixed", label: "固定镜头（最稳）", frag: "镜头完全固定，不推、不拉、不摇、不环绕"},
{ id: "push", label: "缓慢推近", frag: "镜头缓慢推近，速度均匀，不晃动"},
{ id: "pull", label: "缓慢拉远", frag: "镜头缓慢拉远，速度均匀，不晃动"},
{ id: "orbit", label: "小角度环绕", frag: "镜头小角度缓慢环绕，角度不超过 30 度"},
{ id: "follow", label: "跟随移动", frag: "镜头平稳跟随人物移动，保持构图稳定"},
];
const LIGHTS: Opt[] = [
{ id: "soft-day", label: "柔和日光", frag: "柔和自然日光，肤色真实，无强烈阴影"},
{ id: "golden", label: "黄金时刻暖光", frag: "黄金时刻暖色阳光，轮廓带金边，肤色温暖"},
{ id: "night-warm", label: "夜景暖光", frag: "夜景暖色灯光照亮面部，背景冷色对比"},
{ id: "overcast", label: "阴天冷灰光", frag: "阴天漫射冷灰光，低饱和，氛围清冷"},
{ id: "studio-light", label: "影棚柔光", frag: "影棚柔光箱均匀布光，面部无死黑阴影"},
];
const ASPECTS: Opt[] = [
{ id: "9:16", label: "竖屏 9:16", frag: "竖屏 9:16"},
{ id: "16:9", label: "横屏 16:9", frag: "横屏 16:9"},
{ id: "3:4", label: "竖版 3:4", frag: "竖版 3:4"},
{ id: "1:1", label: "方形 1:1", frag: "方形 1:1"},
];
const DURATIONS = [5, 10, 15, 30];
const BANS = [
{ id: "banMirror", label: "左右不镜像", frag: "发夹、耳钉、痣等左右侧特征不得镜像到另一侧"},
{ id: "banBlink", label: "不闭眼", frag: "眼睛全程睁开，不要闭眼帧、不要半闭眼"},
{ id: "banFaceChange", label: "不变脸", frag: "不得改变脸型、五官比例与人物身份，不得变成另一个人"},
{ id: "banCrowd", label: "不加路人", frag: "背景不要出现清晰路人面孔，不要多余人物抢镜"},
{ id: "banText", label: "无文字水印", frag: "画面无文字、无水印、无 logo"},
{ id: "banExtra", label: "不加多余配饰", frag: "不得新增人物段之外的配饰、戒指、腰带等物件"},
] as const;

interface Config {
mode: "image" | "video";
character: string;
outfit: string;
expression: string;
pose: string;
scene: string;
style: string;
shot: string;
camera: string;
light: string;
aspect: string;
duration: number;
makeup: number;
motion: number;
custom: string;
banMirror: boolean;
banBlink: boolean;
banFaceChange: boolean;
banCrowd: boolean;
banText: boolean;
banExtra: boolean;
}
const DEFAULTS: Config = {
mode: "video", character: "red-scarf", outfit: "original", expression: "calm",
pose: "still", scene: "snow-street", style: "photo", shot: "chest", camera: "fixed",
light: "night-warm", aspect: "9:16", duration: 10, makeup: 30, motion: 15, custom: "",
banMirror: true, banBlink: true, banFaceChange: true, banCrowd: true, banText: true, banExtra: true,
};

function fragOf(list: Opt[], id: string): string {
return list.find((o) => o.id === id)?.frag?? "";
}
function labelOf(list: Opt[], id: string): string {
return list.find((o) => o.id === id)?.label?? id;
}
function makeupText(v: number): string {
if (v <= 30) return `妆容强度 ${v}/100，淡妆版：眼影只在眼尾轻扫、R-G 差值约 25，腮红只在颧骨轻扫、R-G 差值约 35，卧蚕很淡、R-G 差值约 25，唇色保持人物段不变（抵住视频放大妆面的倾向）`;
if (v <= 60) return `妆容强度 ${v}/100，按人物段原妆面执行，颜色只按 RGB 范围与 R-G 差值控制，不加深、不放大面积`;
return `妆容强度 ${v}/100，妆面偏浓：眼影与腮红面积和饱和度高于人物段（注意视频会进一步放大妆面，慎用）`;
}
function motionText(v: number): string {
if (v <= 25) return `动作幅度 ${v}/100，极小幅度：近乎静止，只有呼吸与极轻微的自然微动`;
if (v <= 55) return `动作幅度 ${v}/100，小到中幅度：动作缓慢克制，脸全程朝向镜头`;
if (v <= 80) return `动作幅度 ${v}/100，中到大幅度：动作明显但节奏放慢，尽量保持正脸`;
return `动作幅度 ${v}/100，大幅度：动作舒展激烈（一致性预期明显下降，抽帧验收放宽）`;
}

function buildPrompt(c: Config): string {
const ch = CHARACTERS.find((x) => x.id === c.character)?? CHARACTERS[0];
const head = c.mode === "video"
? `生成一段 ${c.duration} 秒、${fragOf(ASPECTS, c.aspect)}的视频。先用原三视图加下面完整提示词生成场景定格图，确认脸、发型、服装、妆容四项后，再用定格图当首帧生成视频；视频画幅与首帧一致。`
: `生成一张${fragOf(ASPECTS, c.aspect)}的场景定格图，用原三视图作参考。`;
const outfitFrag = fragOf(OUTFITS, c.outfit);
const sceneParts = [
fragOf(SCENES, c.scene),
fragOf(EXPRESSIONS, c.expression),
c.mode === "video"? fragOf(POSES, c.pose): "人物正对镜头静止定格",
c.mode === "video"? motionText(c.motion): "",
outfitFrag,
c.custom.trim()? `自由补充：${c.custom.trim()}`: "",
].filter(Boolean);
const cameraParts = [
fragOf(SHOTS, c.shot),
c.mode === "video"? fragOf(CAMERAS, c.camera): "静帧构图，人物居中，头顶留白适中",
`画风：${fragOf(STYLES, c.style)}`,
`画幅：${fragOf(ASPECTS, c.aspect)}${c.mode === "video"? `，时长 ${c.duration} 秒`: ""}`,
];
const bans = BANS.filter((b) => c[b.id]).map((b) => b.frag);
return [
head,
"",
"第一部分 · 人物（锁定段，逐字照用，不得缩写改写；与其他部分冲突时以本段为准）",
ch.locked,
"",
"第二部分 · 场景与动作",
sceneParts.join("；") + "。",
"",
"第三部分 · 镜头与画风",
cameraParts.join("；") + "。",
"",
"第四部分 · 光线与色彩",
`${fragOf(LIGHTS, c.light)}；${makeupText(c.makeup)}。`,
"",
"第五部分 · 禁止项",
[...bans, "不得改写、缩略或替换第一部分人物锁定段的任何描述"].join("；") + "。",
].join("\n");
}

function configTitle(c: Config): string {
const ch = CHARACTERS.find((x) => x.id === c.character);
return `${ch?.name?? c.character} · ${labelOf(SCENES, c.scene)} · ${c.mode === "video"? `视频${c.duration}s`: "定格图"}`;
}
function toRecord(c: Config): Record<string, string | number | boolean> {
return {...c};
}
function fromRecord(r: Record<string, string | number | boolean>): Config {
const out: Config = {...DEFAULTS};
for (const k of Object.keys(DEFAULTS) as (keyof Config)[]) {
const v = r[k];
if (v === undefined) continue;
if (typeof DEFAULTS[k] === "number" && typeof v === "number") (out[k] as number) = v;
else if (typeof DEFAULTS[k] === "boolean" && typeof v === "boolean") (out[k] as boolean) = v;
else if (typeof DEFAULTS[k] === "string" && typeof v === "string") (out[k] as string) = v;
}
if (out.mode!== "image" && out.mode!== "video") out.mode = "video";
return out;
}
function fmtTime(iso: string): string {
const d = new Date(iso);
return `${d.getMonth() + 1}/${d.getDate()} ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

// ---------- 小组件 ----------
function SelectField(props: {
  label: string; value: string; options: Opt[]; onChange: (v: string) => void;
}) {
  const id = `sel-${props.label}`;
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-xs font-medium text-[var(--dim)]">{props.label}</label>
      <select id={id} aria-label={props.label} value={props.value} onChange={(e) => props.onChange(e.target.value)}>
        {props.options.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
      </select>
    </div>
  );
}

function SliderField(props: {
  label: string; value: number; hint: string; onChange: (v: number) => void;
}) {
  return (
    <div>
      <div className="mb-1 flex items-baseline justify-between">
        <label htmlFor={`slider-${props.label}`} className="text-xs font-medium text-[var(--dim)]">{props.label}</label>
        <span className="text-sm font-semibold tabular-nums">{props.value}</span>
      </div>
      <input
        id={`slider-${props.label}`} aria-label={props.label} type="range" min={0} max={100} step={5}
        value={props.value} onChange={(e) => props.onChange(Number(e.target.value))} className="w-full"
      />
      <p className="mt-0.5 text-xs leading-snug text-[var(--dim)]">{props.hint}</p>
    </div>
  );
}

const FRAMES = ["1s", "3s", "5s", "7s", "9s"];
const DIMS = [
  { id: "face", label: "脸" }, { id: "hair", label: "发型" },
  { id: "outfit", label: "服装" }, { id: "makeup", label: "妆容" },
] as const;
type DimId = (typeof DIMS)[number]["id"];
type FrameScore = Record<DimId, number>;
const emptyScores = (): FrameScore[] =>
  FRAMES.map(() => ({ face: 80, hair: 80, outfit: 80, makeup: 80 }));
function avgOf(scores: FrameScore[]): number {
  const all = scores.flatMap((s) => DIMS.map((d) => s[d.id]));
  return Math.round((all.reduce((a, b) => a + b, 0) / all.length) * 10) / 10;
}

export function App() {
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<"studio" | "library" | "check">("studio");
  const [cfg, setCfg] = useState<Config>(DEFAULTS);
  const [notice, setNotice] = useState("");
  const [presetName, setPresetName] = useState("");
  const [presetError, setPresetError] = useState("");
  const [expanded, setExpanded] = useState<string | null>(null);

  const [checkTitle, setCheckTitle] = useState("");
  const [checkChar, setCheckChar] = useState("红围巾波波头");
  const [checkNote, setCheckNote] = useState("");
  const [scores, setScores] = useState<FrameScore[]>(emptyScores);
  const [checkError, setCheckError] = useState("");

  const state = useQuery({ queryKey: ["state"], queryFn: () => api.getState({}) });
  const invalidate = () => queryClient.invalidateQueries({ queryKey: ["state"] });
  const onErr = (e: unknown) => setNotice(`操作失败：${e instanceof Error ? e.message : String(e)}`);

  const savePreset = useMutation({
    mutationFn: () => api.savePreset({ name: presetName.trim(), config: toRecord(cfg), prompt: prompt }),
    onSuccess: () => { setPresetName(""); setNotice("预设已保存，去「预设与历史」里载入。"); },
    onError: onErr, onSettled: invalidate,
  });
  const addHistory = useMutation({
    mutationFn: () => api.addHistory({ title: configTitle(cfg), config: toRecord(cfg), prompt }),
    onError: onErr, onSettled: invalidate,
  });
  const deletePreset = useMutation({
    mutationFn: (id: number) => api.deletePreset({ id }),
    onSuccess: () => setNotice("预设已删除。"), onError: onErr, onSettled: invalidate,
  });
  const deleteHistory = useMutation({
    mutationFn: (id: number) => api.deleteHistory({ id }),
    onSuccess: () => setNotice("历史记录已删除。"), onError: onErr, onSettled: invalidate,
  });
  const saveCheck = useMutation({
    mutationFn: () => api.saveCheck({
      title: checkTitle.trim(), character: checkChar, scores, note: checkNote.trim(),
    }),
    onSuccess: ({ average }) => {
      setNotice(average >= 80 ? `自检已保存，平均 ${average}% —— 过线。` : `自检已保存，平均 ${average}% —— 低于 80%，只改一个变量重生成。`);
      setCheckTitle(""); setCheckNote("");
    },
    onError: onErr, onSettled: invalidate,
  });
  const deleteCheck = useMutation({
    mutationFn: (id: number) => api.deleteCheck({ id }),
    onSuccess: () => setNotice("自检记录已删除。"), onError: onErr, onSettled: invalidate,
  });

  const prompt = useMemo(() => buildPrompt(cfg), [cfg]);
  const set = <K extends keyof Config>(k: K, v: Config[K]) => setCfg((c) => ({ ...c, [k]: v }));
  const checkAvg = avgOf(scores);

  async function copyPrompt(text: string, record: boolean) {
    try {
      await navigator.clipboard.writeText(text);
      setNotice(record ? "提示词已复制，并记入历史。" : "提示词已复制。");
      if (record) addHistory.mutate();
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand("copy");
      document.body.removeChild(ta);
      setNotice(ok ? "提示词已复制。" : "复制失败，请长按提示词手动复制。");
      if (ok && record) addHistory.mutate();
    }
  }

  function loadConfig(r: Record<string, string | number | boolean>, name: string) {
    setCfg(fromRecord(r));
    setTab("studio");
    setNotice(`已载入「${name}」，控件已还原。`);
  }

  const presets: Preset[] = state.data?.presets ?? [];
  const history: HistoryRow[] = state.data?.history ?? [];
  const checks: CheckRow[] = state.data?.checks ?? [];

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
      <SafeAreaTopScrim backgroundColor="var(--bg)" />
      <main className="mx-auto max-w-6xl px-4 pb-28 pt-3 lg:pb-10">
        <p className="text-sm leading-relaxed text-[var(--dim)]">
          调控件拼提示词，人物锁定段逐字不动；复制即记入历史。生成后到「抽帧自检」给五帧打分。
        </p>

        <nav aria-label="工房分区" className="mt-3 flex gap-2">
          {([
            ["studio", "提示词工房"], ["library", `预设与历史${presets.length + history.length ? ` (${presets.length + history.length})` : ""}`],
            ["check", `抽帧自检${checks.length ? ` (${checks.length})` : ""}`],
          ] as const).map(([id, label]) => (
            <button
              key={id} type="button" aria-pressed={tab === id} onClick={() => setTab(id)}
              className={`rounded-full px-4 py-2 text-sm font-medium ${tab === id ? "bg-[var(--accent)] text-[var(--on-accent)]" : "bg-[var(--surface)] text-[var(--dim)] border border-[var(--border)]"}`}
            >{label}</button>
          ))}
        </nav>

        {notice && <p role="status" className="mt-3 rounded-[var(--radius)] bg-[var(--surface2)] px-3 py-2 text-sm">{notice}</p>}
        {state.isPending && <p className="mt-4 text-sm text-[var(--dim)]">正在读取预设与记录…</p>}
        {state.error && <p className="mt-4 text-sm text-[var(--bad)]">读取记录失败，控件与拼装仍可正常使用；保存功能稍后再试。</p>}

        {tab === "studio" && (
          <div className="mt-4 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
            <section aria-label="控件" className="space-y-5">
              <div>
                <h2 className="font-display text-lg font-semibold">模式</h2>
                <div className="mt-2 grid grid-cols-2 gap-2" role="group" aria-label="生成模式">
                  {([["image", "图片 · 场景定格图"], ["video", "视频 · 首帧后生成"]] as const).map(([id, label]) => (
                    <button key={id} type="button" aria-pressed={cfg.mode === id} onClick={() => set("mode", id)}
                      className={`rounded-[var(--radius)] px-3 py-2.5 text-sm font-medium ${cfg.mode === id ? "bg-[var(--accent)] text-[var(--on-accent)]" : "bg-[var(--surface)] border border-[var(--border)]"}`}>
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <h2 className="font-display text-lg font-semibold">角色（锁定段）</h2>
                <div className="mt-2 grid grid-cols-2 gap-2" role="group" aria-label="角色预设">
                  {CHARACTERS.map((ch) => (
                    <button key={ch.id} type="button" aria-pressed={cfg.character === ch.id}
                      onClick={() => set("character", ch.id)}
                      className={`rounded-[var(--radius)] px-3 py-2.5 text-left ${cfg.character === ch.id ? "bg-[var(--surface)] ring-2 ring-[var(--accent)]" : "bg-[var(--surface)] border border-[var(--border)]"}`}>
                      <span className="flex items-center gap-2 text-sm font-semibold">
                        <span aria-hidden className="inline-block h-2.5 w-2.5 rounded-full" style={{ background: ch.dot }} />
                        {ch.name}
                      </span>
                      <span className="mt-0.5 block text-xs text-[var(--dim)]">{ch.tag}</span>
                    </button>
                  ))}
                </div>
                <p className="mt-1.5 text-xs text-[var(--dim)]">选中角色的人物段在提示词第一部分逐字出现，其他控件不会改写它。</p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <SelectField label="服装" value={cfg.outfit} options={OUTFITS} onChange={(v) => set("outfit", v)} />
                <SelectField label="表情" value={cfg.expression} options={EXPRESSIONS} onChange={(v) => set("expression", v)} />
                <SelectField label="姿势 / 动作" value={cfg.pose} options={POSES} onChange={(v) => set("pose", v)} />
                <SelectField label="场景背景" value={cfg.scene} options={SCENES} onChange={(v) => set("scene", v)} />
                <SelectField label="画风" value={cfg.style} options={STYLES} onChange={(v) => set("style", v)} />
                <SelectField label="景别" value={cfg.shot} options={SHOTS} onChange={(v) => set("shot", v)} />
                <SelectField label="镜头运动" value={cfg.camera} options={CAMERAS} onChange={(v) => set("camera", v)} />
                <SelectField label="光线色调" value={cfg.light} options={LIGHTS} onChange={(v) => set("light", v)} />
                <SelectField label="画幅" value={cfg.aspect} options={ASPECTS} onChange={(v) => set("aspect", v)} />
                <div>
                  <label htmlFor="duration" className="mb-1 block text-xs font-medium text-[var(--dim)]">时长（视频）</label>
                  <select id="duration" aria-label="时长" value={cfg.duration} disabled={cfg.mode === "image"}
                    onChange={(e) => set("duration", Number(e.target.value))}>
                    {DURATIONS.map((d) => <option key={d} value={d}>{d} 秒</option>)}
                  </select>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <SliderField label="妆容强度" value={cfg.makeup} onChange={(v) => set("makeup", v)}
                  hint={cfg.makeup <= 30 ? "淡妆版：收小眼影面积与 R-G 差值，抵住视频放大妆面。" : cfg.makeup <= 60 ? "按人物段原妆面，RGB 范围控制颜色。" : "偏浓，视频里还会再放大，慎用。"} />
                <SliderField label="动作幅度" value={cfg.motion} onChange={(v) => set("motion", v)}
                  hint={cfg.motion <= 25 ? "近乎静止，一致性最稳。" : cfg.motion <= 55 ? "小到中幅度，正脸保持。" : "大幅度漂移明显，验收要放宽。"} />
              </div>

              <div>
                <label htmlFor="custom" className="mb-1 block text-xs font-medium text-[var(--dim)]">自由补充（场景细节 / 换装描述 / 剧情）</label>
                <textarea id="custom" aria-label="自由补充" rows={3} value={cfg.custom}
                  onChange={(e) => set("custom", e.target.value)}
                  placeholder="例如：手里捧着一杯热可可，背景有圣诞树；只写场景与动作，不要改人物长相" />
              </div>

              <fieldset>
                <legend className="text-xs font-medium text-[var(--dim)]">禁止项（写入第五部分）</legend>
                <div className="mt-2 flex flex-wrap gap-2">
                  {BANS.map((b) => (
                    <label key={b.id} className={`flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-2 text-sm ${cfg[b.id] ? "bg-[var(--surface2)] font-medium" : "bg-[var(--surface)] text-[var(--dim)] border border-[var(--border)]"}`}>
                      <input type="checkbox" aria-label={b.label} checked={cfg[b.id]}
                        onChange={(e) => set(b.id, e.target.checked)} className="h-4 w-4" />
                      {b.label}
                    </label>
                  ))}
                </div>
              </fieldset>

              <div className="rounded-[var(--radius)] bg-[var(--surface)] p-3 border border-[var(--border)]">
                <label htmlFor="preset-name" className="mb-1 block text-xs font-medium text-[var(--dim)]">保存为预设</label>
                <div className="flex gap-2">
                  <input {...FIELDS.savePreset.name} id="preset-name" aria-label="预设名" type="text"
                    value={presetName} onChange={(e) => { setPresetName(e.target.value); setPresetError(""); }}
                    placeholder={configTitle(cfg)} />
                  <button type="button" disabled={savePreset.isPending}
                    onClick={() => {
                      if (!presetName.trim()) { setPresetError("先给预设起个名字。"); return; }
                      savePreset.mutate();
                    }}
                    className="shrink-0 rounded-[10px] bg-[var(--accent)] px-4 text-sm font-medium text-[var(--on-accent)] disabled:opacity-50">
                    {savePreset.isPending ? "保存中…" : "保存预设"}
                  </button>
                </div>
                {presetError && <p className="mt-1 text-xs text-[var(--bad)]">{presetError}</p>}
              </div>
            </section>

            <section aria-label="拼装结果" className="lg:sticky lg:top-4 lg:self-start">
              <div className="flex items-baseline justify-between gap-2">
                <h2 className="font-display text-lg font-semibold">结构化提示词</h2>
                <span className="text-xs tabular-nums text-[var(--dim)]">{prompt.length} 字</span>
              </div>
              <pre aria-label="生成的提示词全文"
                className="mt-2 max-h-[65vh] overflow-auto whitespace-pre-wrap break-words rounded-[var(--radius)] bg-[var(--surface)] p-4 text-sm leading-relaxed border border-[var(--border)] lg:max-h-[72vh]">
                {prompt}
              </pre>
              <div className="mt-3 hidden gap-2 lg:flex">
                <button type="button" onClick={() => void copyPrompt(prompt, true)}
                  className="flex-1 rounded-[10px] bg-[var(--accent)] px-4 py-3 text-sm font-semibold text-[var(--on-accent)]">
                  一键复制提示词
                </button>
                <button type="button" onClick={() => setCfg(DEFAULTS)}
                  className="rounded-[10px] bg-[var(--surface)] px-4 py-3 text-sm border border-[var(--border)]">
                  重置控件
                </button>
              </div>
              <p className="mt-2 text-xs text-[var(--dim)]">复制会自动记入历史，可在「预设与历史」回看载入。</p>
            </section>
          </div>
        )}

        {tab === "library" && (
          <div className="mt-4 grid gap-6 lg:grid-cols-2">
            <section aria-label="我的预设">
              <h2 className="font-display text-lg font-semibold">我的预设</h2>
              {presets.length === 0 && <p className="mt-2 text-sm text-[var(--dim)]">还没有预设。在工房调好控件，起个名字保存，下次一键载入。</p>}
              <ul className="mt-3 space-y-2">
                {presets.map((p) => (
                  <li key={p.id} className="rounded-[var(--radius)] bg-[var(--surface)] p-3 border border-[var(--border)]">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold">{p.name}</p>
                        <p className="text-xs text-[var(--dim)]">{fmtTime(p.created_at)} · {p.prompt.length} 字</p>
                      </div>
                      <div className="flex shrink-0 gap-1.5">
                        <button type="button" aria-label={`载入预设 ${p.name}`} onClick={() => loadConfig(p.config, p.name)}
                          className="rounded-lg bg-[var(--accent)] px-3 py-1.5 text-xs font-medium text-[var(--on-accent)]">载入</button>
                        <button type="button" aria-label={`复制预设 ${p.name} 的提示词`} onClick={() => void copyPrompt(p.prompt, false)}
                          className="rounded-lg bg-[var(--surface2)] px-3 py-1.5 text-xs">复制</button>
                        <button type="button" aria-label={`删除预设 ${p.name}`} onClick={() => deletePreset.mutate(p.id)}
                          className="rounded-lg bg-[var(--surface2)] px-3 py-1.5 text-xs text-[var(--bad)]">删除</button>
                      </div>
                    </div>
                    <button type="button" aria-expanded={expanded === `p${p.id}`}
                      onClick={() => setExpanded(expanded === `p${p.id}` ? null : `p${p.id}`)}
                      className="mt-1 text-xs text-[var(--dim)] underline">
                      {expanded === `p${p.id}` ? "收起提示词" : "查看提示词"}
                    </button>
                    {expanded === `p${p.id}` && (
                      <pre className="mt-2 max-h-64 overflow-auto whitespace-pre-wrap break-words rounded-lg bg-[var(--surface2)] p-3 text-xs leading-relaxed">{p.prompt}</pre>
                    )}
                  </li>
                ))}
              </ul>
            </section>

            <section aria-label="提示词历史">
              <h2 className="font-display text-lg font-semibold">提示词历史</h2>
              {history.length === 0 && <p className="mt-2 text-sm text-[var(--dim)]">还没有历史。在工房点一次「一键复制」，这里就会留下记录。</p>}
              <ul className="mt-3 space-y-2">
                {history.map((h) => (
                  <li key={h.id} className="rounded-[var(--radius)] bg-[var(--surface)] p-3 border border-[var(--border)]">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold">{h.title}</p>
                        <p className="text-xs text-[var(--dim)]">{fmtTime(h.created_at)} · {h.prompt.length} 字</p>
                      </div>
                      <div className="flex shrink-0 gap-1.5">
                        <button type="button" aria-label={`载入历史 ${h.title}`} onClick={() => loadConfig(h.config, h.title)}
                          className="rounded-lg bg-[var(--accent)] px-3 py-1.5 text-xs font-medium text-[var(--on-accent)]">载入</button>
                        <button type="button" aria-label={`复制历史 ${h.title} 的提示词`} onClick={() => void copyPrompt(h.prompt, false)}
                          className="rounded-lg bg-[var(--surface2)] px-3 py-1.5 text-xs">复制</button>
                        <button type="button" aria-label={`删除历史 ${h.title}`} onClick={() => deleteHistory.mutate(h.id)}
                          className="rounded-lg bg-[var(--surface2)] px-3 py-1.5 text-xs text-[var(--bad)]">删除</button>
                      </div>
                    </div>
                    <button type="button" aria-expanded={expanded === `h${h.id}`}
                      onClick={() => setExpanded(expanded === `h${h.id}` ? null : `h${h.id}`)}
                      className="mt-1 text-xs text-[var(--dim)] underline">
                      {expanded === `h${h.id}` ? "收起提示词" : "查看提示词"}
                    </button>
                    {expanded === `h${h.id}` && (
                      <pre className="mt-2 max-h-64 overflow-auto whitespace-pre-wrap break-words rounded-lg bg-[var(--surface2)] p-3 text-xs leading-relaxed">{h.prompt}</pre>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          </div>
        )}

        {tab === "check" && (
          <div className="mt-4 grid gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
            <section aria-label="新建抽帧自检">
              <h2 className="font-display text-lg font-semibold">抽帧自检 · 五帧打分</h2>
              <p className="mt-1 text-sm text-[var(--dim)]">抽 1s/3s/5s/7s/9s 五帧，对照原三视图逐项打分（0-100）。平均低于 80% 时，只改一个变量重生成。</p>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="check-title" className="mb-1 block text-xs font-medium text-[var(--dim)]">这次自检的名字</label>
                  <input {...FIELDS.saveCheck.title} id="check-title" aria-label="自检名字" type="text"
                    value={checkTitle} onChange={(e) => { setCheckTitle(e.target.value); setCheckError(""); }}
                    placeholder="例如：红围巾雪夜静止 v3" />
                </div>
                <div>
                  <label htmlFor="check-char" className="mb-1 block text-xs font-medium text-[var(--dim)]">角色</label>
                  <select id="check-char" aria-label="自检角色" value={checkChar} onChange={(e) => setCheckChar(e.target.value)}>
                    {CHARACTERS.map((ch) => <option key={ch.id} value={ch.name}>{ch.name}</option>)}
                  </select>
                </div>
              </div>

              <div className="mt-4 space-y-2">
                {FRAMES.map((frame, fi) => {
                  const row = scores[fi] ?? { face: 0, hair: 0, outfit: 0, makeup: 0 };
                  const rowAvg = Math.round(DIMS.reduce((a, d) => a + row[d.id], 0) / DIMS.length);
                  return (
                    <div key={frame} className="flex items-center gap-2 rounded-[var(--radius)] bg-[var(--surface)] p-2.5 border border-[var(--border)]">
                      <span className="w-9 shrink-0 text-center font-display text-base font-semibold">{frame}</span>
                      {DIMS.map((d) => (
                        <div key={d.id} className="min-w-0 flex-1">
                          <label htmlFor={`score-${frame}-${d.id}`} className="block text-center text-xs text-[var(--dim)]">{d.label}</label>
                          <input id={`score-${frame}-${d.id}`} aria-label={`${frame} ${d.label}分`} type="number"
                            min={0} max={100} step={1} value={row[d.id]}
                            onChange={(e) => {
                              const v = Math.min(100, Math.max(0, Number(e.target.value) || 0));
                              setScores((prev) => prev.map((s, i) => (i === fi ? { ...s, [d.id]: v } : s)));
                            }}
                            className="text-center tabular-nums" />
                        </div>
                      ))}
                      <span className={`w-12 shrink-0 text-center text-sm font-semibold tabular-nums ${rowAvg >= 80 ? "text-[var(--good)]" : "text-[var(--bad)]"}`}>
                        {rowAvg}%
                      </span>
                    </div>
                  );
                })}
              </div>

              <div className={`mt-4 rounded-[var(--radius)] p-4 ${checkAvg >= 80 ? "bg-[var(--surface2)]" : "bg-[var(--surface)] border-2 border-[var(--accent)]"}`}>
                <p className="text-sm">
                  五帧平均 <span className={`text-2xl font-bold tabular-nums ${checkAvg >= 80 ? "text-[var(--good)]" : "text-[var(--bad)]"}`}>{checkAvg}%</span>
                </p>
                <p className="mt-1 text-sm leading-relaxed">
                  {checkAvg >= 80
                    ? "过线（≥80%）。这条可以当正式版，或只微调一个变量冲更高。"
                    : "低于 80% —— 不要大改。只改一个变量重生成：先看最低的那一帧拖在哪一项（闭眼改表情、妆浓降妆容强度、侧脸改姿势为正对静止），其余全部保持。"}
                </p>
              </div>

              <div className="mt-3">
                <label htmlFor="check-note" className="mb-1 block text-xs font-medium text-[var(--dim)]">备注（这次只改了哪个变量）</label>
                <input {...FIELDS.saveCheck.note} id="check-note" aria-label="自检备注" type="text" value={checkNote}
                  onChange={(e) => setCheckNote(e.target.value)} placeholder="例如：只把妆容强度从 50 降到 25，其余不变" />
              </div>
              {checkError && <p className="mt-1 text-xs text-[var(--bad)]">{checkError}</p>}
              <button type="button" disabled={saveCheck.isPending}
                onClick={() => {
                  if (!checkTitle.trim()) { setCheckError("先给这次自检起个名字，方便回看对比。"); return; }
                  saveCheck.mutate();
                }}
                className="mt-3 w-full rounded-[10px] bg-[var(--accent)] px-4 py-3 text-sm font-semibold text-[var(--on-accent)] disabled:opacity-50">
                {saveCheck.isPending ? "保存中…" : "保存这次自检"}
              </button>
            </section>

            <section aria-label="自检记录">
              <h2 className="font-display text-lg font-semibold">自检记录</h2>
              {checks.length === 0 && <p className="mt-2 text-sm text-[var(--dim)]">还没有记录。生成第一条视频后，把五帧分数填进来。</p>}
              <ul className="mt-3 space-y-2">
                {checks.map((c: CheckRow) => (
                  <li key={c.id} className="rounded-[var(--radius)] bg-[var(--surface)] p-3 border border-[var(--border)]">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold">{c.title}</p>
                        <p className="text-xs text-[var(--dim)]">{c.character} · {fmtTime(c.created_at)}</p>
                      </div>
                      <span className={`shrink-0 text-lg font-bold tabular-nums ${c.average >= 80 ? "text-[var(--good)]" : "text-[var(--bad)]"}`}>
                        {c.average}%
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs tabular-nums text-[var(--dim)]">
                      {FRAMES.map((f, i) => {
                        const s = c.scores[i];
                        const a = s ? Math.round((s.face + s.hair + s.outfit + s.makeup) / 4) : 0;
                        return `${f} ${a}%`;
                      }).join(" · ")}
                    </p>
                    {c.note && <p className="mt-1 text-xs leading-relaxed">{c.note}</p>}
                    <div className="mt-2 flex gap-1.5">
                      <button type="button" aria-label={`载入自检 ${c.title} 到打分表`}
                        onClick={() => {
                          setScores(c.scores.map((s) => ({ ...s })));
                          setCheckChar(c.character);
                          setCheckTitle(c.title);
                          setNotice(`已把「${c.title}」载入打分表，改完可另存。`);
                        }}
                        className="rounded-lg bg-[var(--surface2)] px-3 py-1.5 text-xs">载入打分表</button>
                      <button type="button" aria-label={`删除自检 ${c.title}`} onClick={() => deleteCheck.mutate(c.id)}
                        className="rounded-lg bg-[var(--surface2)] px-3 py-1.5 text-xs text-[var(--bad)]">删除</button>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        )}
      </main>

      {tab === "studio" && (
        <div className="fixed inset-x-0 bottom-0 z-10 border-t border-[var(--border)] bg-[var(--bg)] px-4 pt-2 pb-safe lg:hidden">
          <div className="mx-auto flex max-w-6xl gap-2 pb-2">
            <button type="button" onClick={() => void copyPrompt(prompt, true)}
              className="flex-1 rounded-[10px] bg-[var(--accent)] px-4 py-3 text-sm font-semibold text-[var(--on-accent)]">
              一键复制提示词（{prompt.length} 字）
            </button>
            <button type="button" onClick={() => setCfg(DEFAULTS)}
              className="rounded-[10px] bg-[var(--surface)] px-4 py-3 text-sm border border-[var(--border)]">
              重置
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
