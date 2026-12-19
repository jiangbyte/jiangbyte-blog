import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'astro/config';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import rehypeKatex from 'rehype-katex';
import remarkMath from 'remark-math';
import { site } from './src/config/site';
import { validateContentLayout } from './src/lib/content-layout';

validateContentLayout();

function typoraImages() {
  return (tree, file) => {
    if (!file.path) return;

    const rawPath = String(file.path);
    const sourcePath = rawPath.startsWith('file:') ? fileURLToPath(rawPath) : rawPath;
    const sourceDir = path.dirname(sourcePath);
    const filename = path.basename(sourcePath, path.extname(sourcePath));
    const contentRoot = path.resolve(process.cwd(), 'src', 'content');

    const rewrite = (url) => {
      if (/^(?:https?:|data:|blob:|#)/.test(url)) return url;

      let normalized = url.replaceAll('\\', '/');
      normalized = normalized.replaceAll('${filename}', filename).replaceAll('$filename', filename);

      if (!normalized.startsWith('/')) return normalized;

      const relativePath = normalized.replace(/^\/+/, '');
      const diskPath = path.resolve(sourceDir, decodeURIComponent(relativePath));
      const insideContent = diskPath.startsWith(`${contentRoot}${path.sep}`);

      return insideContent && existsSync(diskPath) ? `./${relativePath}` : normalized;
    };

    const visit = (node) => {
      if ((node.type === 'image' || node.type === 'definition') && typeof node.url === 'string') {
        node.url = rewrite(node.url);
      }
      node.children?.forEach(visit);
    };

    visit(tree);
  };
}

function codeMetaTransformer() {
  return {
    name: 'blog-code-meta',
    line(node, line) {
      const meta = this.options.meta?.__raw ?? '';
      const highlightRange = meta.match(/\{\s*[\d,\s-]+\s*\}/)?.[0] ?? '';
      const highlighted = highlightRange
        .slice(1, -1)
        .split(',')
        .some((part) => {
          const [start, end = start] = part.trim().split('-').map(Number);
          return line >= start && line <= end;
        });

      if (highlighted) {
        this.addClassToHast(node, 'highlighted-line');
      }
    },
    pre(node) {
      const meta = this.options.meta?.__raw ?? '';
      const title = meta.match(/title="([^"]+)"/)?.[1];

      if (title) {
        node.properties.dataTitle = title;
      }
    },
  };
}

function externalLinks() {
  const breakUrl = (text) => {
    const nodes = [];
    const protocolEnd = text.indexOf('://');
    const minimumBreak = protocolEnd >= 0 ? protocolEnd + 2 : -1;
    let buffer = '';

    for (let index = 0; index < text.length; index += 1) {
      const character = text[index];
      buffer += character;

      if (
        index >= minimumBreak &&
        (character === '/' || character === '.' || character === '?' || character === '&')
      ) {
        nodes.push({
          type: 'element',
          tagName: 'span',
          properties: { className: ['url-segment'] },
          children: [{ type: 'text', value: buffer }],
        });
        nodes.push({ type: 'element', tagName: 'wbr', properties: {}, children: [] });
        buffer = '';
      }
    }

    if (buffer) {
      nodes.push({
        type: 'element',
        tagName: 'span',
        properties: { className: ['url-segment'] },
        children: [{ type: 'text', value: buffer }],
      });
    }
    return nodes;
  };

  return (tree) => {
    const visit = (node) => {
      if (
        node.type === 'element' &&
        node.tagName === 'a' &&
        typeof node.properties?.href === 'string' &&
        /^https?:\/\//.test(node.properties.href)
      ) {
        node.properties.target = '_blank';
        node.properties.rel = ['noopener', 'noreferrer'];

        const text = node.children
          ?.filter((child) => child.type === 'text')
          .map((child) => child.value)
          .join('');

        if (text && /^https?:\/\//.test(text)) {
          const classes = Array.isArray(node.properties.className)
            ? node.properties.className
            : [node.properties.className].filter(Boolean);
          node.properties.className = [...classes, 'external-url'];
          node.children = node.children.flatMap((child) =>
            child.type === 'text' ? breakUrl(child.value) : [child],
          );
        }
      }

      node.children?.forEach(visit);
    };

    visit(tree);
  };
}

function responsiveTables() {
  return (tree) => {
    const visit = (node) => {
      if (!Array.isArray(node.children)) return;

      node.children = node.children.map((child) => {
        if (child.type === 'element' && child.tagName === 'table') {
          visit(child);
          return {
            type: 'element',
            tagName: 'div',
            properties: {
              className: ['table-scroll'],
              role: 'region',
              ariaLabel: '表格，可横向滚动',
              tabIndex: 0,
            },
            children: [child],
          };
        }

        visit(child);
        return child;
      });
    };

    visit(tree);
  };
}

export default defineConfig({
  site: site.url,
  integrations: [react(), sitemap()],
  markdown: {
    remarkPlugins: [typoraImages, remarkMath],
    rehypePlugins: [[rehypeKatex, { strict: 'warn' }], externalLinks, responsiveTables],
    shikiConfig: {
      theme: 'github-dark',
      wrap: false,
      transformers: [codeMetaTransformer()],
    },
  },
  vite: {
    plugins: [tailwindcss()],
  },
});
