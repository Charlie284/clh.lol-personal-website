import { defineConfig } from 'vitest/config'
import preact from '@preact/preset-vite'
import remarkFrontmatter from 'remark-frontmatter'
import remarkGfm from 'remark-gfm'
import remarkMdxFrontmatter from 'remark-mdx-frontmatter'
import { rehypePrettyCode } from 'rehype-pretty-code'
import mdx from '@mdx-js/rollup'

type RehypeNode = {
  children: unknown[]
  properties: {
    className: string[]
  }
}

type HastNode = {
  type: string
  tagName?: string
  value?: string
  properties?: Record<string, unknown>
  children?: HastNode[]
}

const textOf = (node: HastNode): string => node.value ?? (node.children ?? []).map(textOf).join('')
const element = (tagName: string, children: HastNode[], properties: Record<string, unknown> = {}): HastNode =>
  ({ type: 'element', tagName, properties, children })
const text = (value: string): HastNode => ({ type: 'text', value })

// Section headings become link targets, and long articles open with an outline.
function rehypeArticleOutline() {
  return (tree: { children: HastNode[] }) => {
    const sections = tree.children.filter((node) => node.tagName === 'h2').map((heading) => {
      const title = textOf(heading)
      const id = title.toLowerCase().replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
      heading.properties = { ...heading.properties, id, tabIndex: -1 }
      return { id, title }
    })
    if (sections.length < 5) return
    tree.children.unshift(element('details', [
      element('summary', [text('In this article')]),
      element('ol', sections.map(({ id, title }) =>
        element('li', [element('a', [text(title)], { href: `#${id}` })]))),
    ], { className: ['article-outline'] }))
  }
}

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  resolve: {
    mainFields: ["module", "browser", "main"],
    conditions: ["module", "module-sync", "browser", "development|production"],
    alias: [
      { find: /^@testing-library\/react$/, replacement: "@testing-library/preact" },
      { find: /^react$/, replacement: "preact/compat" },
      { find: /^react-dom$/, replacement: "preact/compat" },
      { find: /^react-dom\/client$/, replacement: "preact/compat/client" },
      { find: /^react-dom\/server$/, replacement: "preact/compat/server" },
      { find: /^react-dom\/test-utils$/, replacement: "preact/test-utils" },
      { find: /^react\/jsx-runtime$/, replacement: "preact/jsx-runtime" },
      { find: /^react\/jsx-dev-runtime$/, replacement: "preact/jsx-dev-runtime" },
    ],
    dedupe: ["preact"],
  },
  ssr: { resolve: { mainFields: ["module", "main"] }, noExternal: ["react-router", "react-router-dom", "framer-motion", "lucide-react", "@mdx-js/react"] },
  plugins: [
    mdx({
      include: /\.mdx\?metadata$/,
      remarkPlugins: [
        remarkFrontmatter,
        remarkMdxFrontmatter,
        () => (tree: { children: { type: string }[] }) => {
          tree.children = tree.children.filter((node) => node.type === "mdxjsEsm");
        },
      ],
    }),
    mdx({
      // Use remark plugins to parse frontmatter
      remarkPlugins: [remarkFrontmatter, remarkMdxFrontmatter, remarkGfm],
      // Use rehype plugins for syntax highlighting
      rehypePlugins: [
        rehypeArticleOutline,
        [
          rehypePrettyCode,
          {
            theme: 'github-dark',
            onVisitLine(node: RehypeNode) {
              // Prevent lines from becoming overly wide
              if (node.children.length === 0) {
                node.children = [{ type: 'text', value: ' ' }]
              }
            },
            onVisitHighlightedLine(node: RehypeNode) {
              node.properties.className.push('highlighted')
            },
            onVisitHighlightedEmpty(node: RehypeNode) {
              node.properties.className.push('empty')
            },
          },
        ],
      ],
    }),
    preact({ reactAliasesEnabled: false, prefreshEnabled: mode !== "test" }),
  ],
  build: {
    manifest: true,
    // Keep small fonts as files: the production CSP permits self-hosted fonts.
    assetsInlineLimit: (file) => file.endsWith(".woff2") ? false : undefined,
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [{
            name: "startup",
            // The initial route and shell share one compressed module. Other
            // destinations stay dynamic, without fragmenting the first visit.
            test: /\/src\/(?:main|pages\/Home)\.tsx$/,
          }],
        },
      },
      onwarn(warning, warn) {
        if (warning.code === 'INEFFECTIVE_DYNAMIC_IMPORT') return
        warn(warning)
      },
    },
  },
  test: {
    environment: 'jsdom',
    exclude: ['tests/e2e/**', 'node_modules/**', 'dist/**'],
    setupFiles: './src/test/setup.ts',
    server: {
      deps: { inline: [/react-router/, /framer-motion/, /lucide-react/, /@mdx-js\/react/, /@testing-library\/preact/] },
    },
  },
}))
