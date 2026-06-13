import { z } from "zod";

export const PROJECT_CATEGORIES = [
  "commercial",
  "music-video",
  "narrative",
  "motion-graphics",
] as const;

export const PROJECT_VIDEO_PROVIDERS = ["youtube", "vimeo"] as const;

const SLUG_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const THUMBNAIL_PATTERN = /^(\/[^\s]*|https?:\/\/[^\s]+)$/;

const CURRENT_YEAR_PLUS_ONE = new Date().getFullYear() + 1;

export const ProjectFrontmatterSchema = z.object({
  slug: z
    .string()
    .min(1, { message: "slug must not be empty" })
    .regex(SLUG_PATTERN, { message: "slug must be kebab-case" }),
  title: z.string().min(1),
  year: z.number().int().min(1900).max(CURRENT_YEAR_PLUS_ONE),
  role: z.string().min(1),
  client: z.string().min(1),
  category: z.enum(PROJECT_CATEGORIES),
  videoProvider: z.enum(PROJECT_VIDEO_PROVIDERS),
  videoId: z.string().min(1),
  thumbnail: z
    .string()
    .min(1)
    .regex(THUMBNAIL_PATTERN, {
      message: "thumbnail must be an absolute URL or a /public path",
    }),
  tags: z.array(z.string()),
  featured: z.boolean(),
  summary: z.string().min(1).max(280),
});

export type ProjectFrontmatter = z.infer<typeof ProjectFrontmatterSchema>;
export type ProjectCategory = (typeof PROJECT_CATEGORIES)[number];
export type ProjectVideoProvider = (typeof PROJECT_VIDEO_PROVIDERS)[number];

export const CATEGORY_LABELS_ES: Record<ProjectCategory, string> = {
  commercial: "Publicidad",
  "music-video": "Videoclip",
  narrative: "Narrativa",
  "motion-graphics": "Motion graphics",
};

export const ToolItemSchema = z.object({
  name: z.string().min(1),
  icon: z.string().optional(),
});

export const AboutFrontmatterSchema = z.object({
  name: z.string().min(1),
  role: z.string().min(1),
  photo: z.string().min(1).regex(THUMBNAIL_PATTERN, {
    message: "photo must be an absolute URL or a /public path",
  }),
  photoAlt: z.string().min(1),
  summary: z.string().min(1).max(160),
  tools: z.array(ToolItemSchema),
  clients: z.array(z.string()),
});

export type AboutFrontmatter = z.infer<typeof AboutFrontmatterSchema>;
export type ToolItem = z.infer<typeof ToolItemSchema>;
