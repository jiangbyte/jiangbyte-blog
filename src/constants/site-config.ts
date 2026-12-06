/**
 * Site configuration assembly layer.
 *
 * Re-exports the normalized values from `@lib/config/site` and maps the
 * remaining YAML sections onto their runtime shapes. Nothing under `src/lib/**`
 * may import this module — depend on `@lib/config/*` instead.
 */

import { resolveEditorNavigation } from '@lib/config/editor';
import {
  contentConfig,
  coversConfig,
  editorConfig,
  enabledSeriesSlugList,
  featuredSeriesList,
  i18nConfig,
  motionConfig,
  siteConfig,
} from '@lib/config/site';
import type { AnalyticsConfig, BgmAudioGroup, CommentConfig, DevConfig, RouterItem, SocialConfig } from '@lib/config/types';
import { createUmamiStatsConfig } from '@lib/umami-stats';
import type { UmamiStatsConfig } from '@/types/umami-stats';
import yamlConfig from '../../config/site.yaml';
import { DEFAULT_ROUTERS } from './router';

export { contentConfig, coversConfig, editorConfig, i18nConfig, motionConfig, siteConfig };

export const socialConfig: SocialConfig = yamlConfig.social ?? {};

// ICP filing config — normalize string shorthand to { text } object
export const icpConfig: { text: string; link?: string } | undefined = (() => {
  const raw = yamlConfig.site.icp;
  if (!raw) return undefined;
  if (typeof raw === 'string') return { text: raw };
  return raw;
})();

/** 公安备案：文案、查询链接与可选图标 */
export const policeConfig: { text: string; link?: string; icon?: string } | undefined = (() => {
  const raw = yamlConfig.site.police;
  if (!raw) return undefined;
  if (typeof raw === 'string') return { text: raw };
  return raw;
})();

const { title, alternate, subtitle } = siteConfig;

/** Site-wide SEO title/description. Keep `site.description` as the home bio tagline. */
export const seoConfig = {
  title: `${alternate ? `${alternate} · ` : ''}${title}${subtitle ? ` · ${subtitle}` : ''}`,
  description:
    '狐栈记是 Charlie 的个人技术博客，记录工具链、Debian/Docker/Nginx 运维、嵌入式开发、软考与源码阅读等工程实践，并链到开源项目与简历站。',
  keywords: siteConfig?.keywords?.join(',') ?? '',
  url: siteConfig.site,
};

/** 文章无封面且 mode=local 时的可选本地池（未配置则为空） */
export const defaultCoverList = coversConfig.post.fallbackList ?? [];

// Map YAML comment config
export const commentConfig: CommentConfig = yamlConfig.comment || {};

// Map YAML analytics config
export const analyticsConfig: AnalyticsConfig = yamlConfig.analytics || {};

const _umami = analyticsConfig?.umami;

/** Pre-computed site-wide pageview stats config. null when disabled or token missing. */
export const umamiSiteStatsConfig: UmamiStatsConfig | null =
  _umami?.enabled && _umami.statistics_display?.token && _umami.statistics_display?.footer_site_stats
    ? createUmamiStatsConfig(_umami)
    : null;

/** Create per-page article stats config. Returns null when disabled or token missing. */
export function createArticleStatsConfig(href: string): UmamiStatsConfig | null {
  return _umami?.enabled && _umami.statistics_display?.token && _umami.statistics_display?.article_page_views
    ? createUmamiStatsConfig(_umami, href)
    : null;
}

// Map YAML bgm config
export const bgmConfig: { enabled: boolean; metingApi?: string; audio: BgmAudioGroup[] } = {
  enabled: yamlConfig.bgm?.enabled ?? (yamlConfig.bgm?.audio?.length ?? 0) > 0,
  metingApi: yamlConfig.bgm?.metingApi,
  audio: yamlConfig.bgm?.audio ?? [],
};

/** Navigation routers with writing-room placeholder resolved */
export const routers: RouterItem[] = resolveEditorNavigation(yamlConfig.navigation ?? DEFAULT_ROUTERS, editorConfig);

// Map YAML dev tools config with defaults (dev only)
export const devConfig: DevConfig = {
  localProjectPath: yamlConfig.dev?.localProjectPath ?? '',
  contentRelativePath: yamlConfig.dev?.contentRelativePath ?? 'src/content/blog',
  editors: yamlConfig.dev?.editors ?? [],
};

/** All configured series slugs (lowercase) */
export const configuredSeriesSlugs = new Set(featuredSeriesList.map((series) => series.slug));

/** Only enabled series slugs (lowercase) */
export const enabledSeriesSlugs = new Set(enabledSeriesSlugList);
