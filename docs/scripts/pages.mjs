// The pages that this package alone can write: a page for every component, generated from its source so that it cannot drift
// from the code. For each component: how to import it, a usage line, the live example (the real component with the styles of
// mithril-scss, and the code shown is the file itself), then its props, events and slots, read by vue-docgen-api.
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { parse } from 'vue-docgen-api'

// In a code span only the pipe has to be escaped.
const code = (text) =>
  String(text ?? '')
    .replace(/\|/g, '\\|')
    .replace(/\n/g, ' ')
// In plain text, MDX would read < and { as a tag or as an expression.
const escapeCell = (text) =>
  String(text ?? '')
    .replace(/\|/g, '\\|')
    .replace(/\n/g, ' ')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/\{/g, '&#123;')
    .replace(/\}/g, '&#125;')

// The `//` comment lines written above each prop are its description.
function propComments(source) {
  const start = source.indexOf('defineProps({')
  const comments = {}

  if (-1 === start) {
    return comments
  }

  let pending = []

  for (const line of source.slice(start).split('\n').slice(1)) {
    const comment = /^ {4}\/\/\s?(.*)$/.exec(line)
    const prop = /^ {4}(\w+)\s*[:,]/.exec(line)

    if (comment) {
      pending.push(comment[1])
    } else if (prop) {
      comments[prop[1]] = pending.join(' ')
      pending = []
    } else if (/^ {2}\}\)/.test(line)) {
      break
    } else {
      pending = []
    }
  }

  return comments
}

function exportsOf(root, category) {
  const index = readFileSync(join(root, 'src', category, 'index.ts'), 'utf8')

  return [
    ...index.matchAll(
      /export \{ default as (\w+) \} from '\.\/([\w-]+\.vue)'/g,
    ),
  ].map((match) => ({
    name: match[1],
    file: join(root, 'src', category, match[2]),
  }))
}

function usage(name, props) {
  const required = (props ?? []).filter((prop) => prop.required)
  const attributes = required
    .map((prop) =>
      'string' === prop.type?.name ? `${prop.name}="…"` : `:${prop.name}="…"`,
    )
    .join(' ')

  return `<${name}${attributes ? ` ${attributes}` : ''} />`
}

export default async ({ root, dataDir, banner }) => {
  const docs = join(root, 'docs')
  const descriptions = JSON.parse(
    readFileSync(join(dataDir, 'descriptions.json'), 'utf8'),
  )
  const categories = JSON.parse(
    readFileSync(join(dataDir, 'categories.json'), 'utf8'),
  )
  const pages = new Map()
  let total = 0

  for (const [category, summary] of Object.entries(categories)) {
    const folder = `components/${category.toLowerCase()}`
    const items = []

    for (const { name, file } of exportsOf(root, category).sort((a, b) =>
      a.name.localeCompare(b.name),
    )) {
      const doc = await parse(file)
      const comments = propComments(readFileSync(file, 'utf8'))
      const description =
        descriptions[name] ?? `A component of the ${category} category.`
      const example = join(docs, 'examples', `${name}.vue`)
      const lines = [
        '---',
        `title: ${name}`,
        `description: ${JSON.stringify(description.split('. ')[0])}`,
      ]

      if (banner) {
        lines.push(banner.trimEnd())
      }

      lines.push('---', '', escapeCell(description), '')

      // The imports of an MDX page go after the front matter and before the content.
      if (existsSync(example)) {
        lines.push(`import Demo from '@examples/${name}.vue'`, '')
      }

      lines.push(
        '```ts',
        `import { ${name} } from '@zairakai/vue-components/${category}'`,
        '```',
        '',
      )
      lines.push('## Usage', '', '```vue', usage(name, doc.props), '```', '')

      if (existsSync(example)) {
        lines.push(
          '## Example',
          '',
          '<div class="zk-demo not-content">',
          '  <Demo client:only="vue" />',
          '</div>',
          '',
          '```vue',
          readFileSync(example, 'utf8').trimEnd(),
          '```',
          '',
        )
      }

      if (doc.props?.length) {
        lines.push(
          '## Props',
          '',
          '| Name | Type | Default | Description |',
          '| :--- | :--- | :--- | :--- |',
        )

        for (const prop of doc.props) {
          const def = prop.defaultValue
            ? `\`${code(prop.defaultValue.value)}\``
            : prop.required
              ? 'required'
              : ''

          lines.push(
            `| \`${prop.name}\` | \`${code(prop.type?.name ?? '')}\` | ${def} | ${escapeCell(prop.description || comments[prop.name])} |`,
          )
        }

        lines.push('')
      }

      if (doc.events?.length) {
        lines.push('## Events', '', '| Name | Description |', '| :--- | :--- |')
        doc.events.forEach((event) =>
          lines.push(
            `| \`${event.name}\` | ${escapeCell(event.description)} |`,
          ),
        )
        lines.push('')
      }

      if (doc.slots?.length) {
        lines.push('## Slots', '', '| Name | Description |', '| :--- | :--- |')
        doc.slots.forEach((slot) =>
          lines.push(
            `| \`${code(slot.name)}\` | ${escapeCell(slot.description)} |`,
          ),
        )
        lines.push('')
      }

      lines.push(
        'See [Theming](../../../guides/theming/) for the class hooks and the `data-*` state of the components.',
        '',
      )
      pages.set(`${folder}/${name}.mdx`, lines.join('\n'))
      items.push({
        name,
        link: `../${category.toLowerCase()}/${name.toLowerCase()}/`,
      })
      total += 1
    }

    pages.set(
      `${folder}/index.mdx`,
      [
        '---',
        `title: ${category}`,
        `description: ${JSON.stringify(summary)}`,
        'sidebar:',
        '  label: Overview',
        '  order: 0',
        ...(banner ? [banner.trimEnd()] : []),
        '---',
        '',
        summary,
        '',
        ...items.map((item) =>
          `- [${item.name}](${item.link}) ${descriptions[item.name]?.split('. ')[0] ?? ''}`.trimEnd(),
        ),
        '',
      ].join('\n'),
    )
  }

  return { pages, note: `${total} components`, skipMenu: ['components'] }
}
