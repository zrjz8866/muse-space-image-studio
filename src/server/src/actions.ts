import { defineAction, z, type ActionsModule } from "@hatch/space-sdk";
import { desc, eq } from "drizzle-orm";
import * as schema from "./schema";

const configSchema = z.record(z.string(), z.union([z.string(), z.number(), z.boolean()]));
const presetOut = z.object({
  id: z.number(), name: z.string(), config: configSchema, prompt: z.string(), created_at: z.string(),
});
const historyOut = z.object({
  id: z.number(), title: z.string(), config: configSchema, prompt: z.string(), created_at: z.string(),
});
const frameScore = z.object({
  face: z.number().min(0).max(100), hair: z.number().min(0).max(100),
  outfit: z.number().min(0).max(100), makeup: z.number().min(0).max(100),
});
const checkOut = z.object({
  id: z.number(), title: z.string(), character: z.string(),
  scores: z.array(frameScore).length(5), average: z.number(), note: z.string(), created_at: z.string(),
});

function parseConfig(json: string): Record<string, string | number | boolean> {
  try {
    const v: unknown = JSON.parse(json);
    if (v && typeof v === "object" && !Array.isArray(v)) {
      const out: Record<string, string | number | boolean> = {};
      for (const [k, val] of Object.entries(v as Record<string, unknown>)) {
        if (typeof val === "string" || typeof val === "number" || typeof val === "boolean") out[k] = val;
      }
      return out;
    }
  } catch { /* fall through */ }
  return {};
}
function parseScores(json: string) {
  const empty = { face: 0, hair: 0, outfit: 0, makeup: 0 };
  try {
    const v: unknown = JSON.parse(json);
    if (Array.isArray(v)) {
      return [0, 1, 2, 3, 4].map((i) => {
        const s = v[i] as Record<string, unknown> | undefined;
        const num = (x: unknown) => (typeof x === "number" ? Math.min(100, Math.max(0, x)) : 0);
        return s ? { face: num(s.face), hair: num(s.hair), outfit: num(s.outfit), makeup: num(s.makeup) } : { ...empty };
      });
    }
  } catch { /* fall through */ }
  return [0, 1, 2, 3, 4].map(() => ({ ...empty }));
}

export const Actions = {
  getState: defineAction({
    description: "读取全部预设、提示词历史与抽帧自检记录。",
    request: z.object({}),
    response: z.object({
      presets: z.array(presetOut),
      history: z.array(historyOut),
      checks: z.array(checkOut),
    }),
    async handler(ctx) {
      const db = ctx.db<typeof schema>();
      const [p, h, c] = await Promise.all([
        db.select().from(schema.presets).orderBy(desc(schema.presets.id)).limit(100),
        db.select().from(schema.history).orderBy(desc(schema.history.id)).limit(100),
        db.select().from(schema.checks).orderBy(desc(schema.checks.id)).limit(100),
      ]);
      return {
        presets: p.map((r) => ({ id: r.id, name: r.name, config: parseConfig(r.configJson), prompt: r.prompt, created_at: r.createdAt.toISOString() })),
        history: h.map((r) => ({ id: r.id, title: r.title, config: parseConfig(r.configJson), prompt: r.prompt, created_at: r.createdAt.toISOString() })),
        checks: c.map((r) => ({ id: r.id, title: r.title, character: r.character, scores: parseScores(r.scoresJson), average: r.average, note: r.note, created_at: r.createdAt.toISOString() })),
      };
    },
  }),

  savePreset: defineAction({
    description: "把当前控件配置与拼装好的提示词保存为一个命名预设。",
    request: z.object({
      name: z.string().trim().min(1, "预设名不能为空").max(60),
      config: configSchema,
      prompt: z.string().min(1).max(20000),
    }),
    response: z.object({ id: z.number() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const [row] = await db.insert(schema.presets)
        .values({ name: args.name, configJson: JSON.stringify(args.config), prompt: args.prompt })
        .returning();
      if (!row) throw new Error("保存预设失败");
      ctx.invalidateQueries();
      return { id: row.id };
    },
  }),

  deletePreset: defineAction({
    description: "删除一个已保存的预设。",
    request: z.object({ id: z.number().int().positive() }),
    response: z.object({ ok: z.boolean() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      await db.delete(schema.presets).where(eq(schema.presets.id, args.id));
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  addHistory: defineAction({
    description: "把一次复制或手动保存的提示词记入历史，可回看载入。",
    request: z.object({
      title: z.string().trim().min(1).max(80),
      config: configSchema,
      prompt: z.string().min(1).max(20000),
    }),
    response: z.object({ id: z.number() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const [row] = await db.insert(schema.history)
        .values({ title: args.title, configJson: JSON.stringify(args.config), prompt: args.prompt })
        .returning();
      if (!row) throw new Error("写入历史失败");
      ctx.invalidateQueries();
      return { id: row.id };
    },
  }),

  deleteHistory: defineAction({
    description: "删除一条提示词历史记录。",
    request: z.object({ id: z.number().int().positive() }),
    response: z.object({ ok: z.boolean() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      await db.delete(schema.history).where(eq(schema.history.id, args.id));
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  saveCheck: defineAction({
    description: "保存一次 1s/3s/5s/7s/9s 五帧自检打分，服务端重算平均分。",
    request: z.object({
      title: z.string().trim().min(1, "给这次自检起个名字").max(80),
      character: z.string().trim().min(1).max(40),
      scores: z.array(frameScore).length(5),
      note: z.string().max(500).default(""),
    }),
    response: z.object({ id: z.number(), average: z.number() }),
    async handler(ctx, args) {
      const all = args.scores.flatMap((s) => [s.face, s.hair, s.outfit, s.makeup]);
      const average = Math.round((all.reduce((a, b) => a + b, 0) / all.length) * 10) / 10;
      const db = ctx.db<typeof schema>();
      const [row] = await db.insert(schema.checks).values({
        title: args.title, character: args.character,
        scoresJson: JSON.stringify(args.scores), average, note: args.note,
      }).returning();
      if (!row) throw new Error("保存自检失败");
      ctx.invalidateQueries();
      return { id: row.id, average };
    },
  }),

  deleteCheck: defineAction({
    description: "删除一条抽帧自检记录。",
    request: z.object({ id: z.number().int().positive() }),
    response: z.object({ ok: z.boolean() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      await db.delete(schema.checks).where(eq(schema.checks.id, args.id));
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),
} satisfies ActionsModule;
