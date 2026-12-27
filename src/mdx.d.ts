declare module '*.mdx' {
  import type { ComponentType } from 'react'

  export const frontmatter: {
    title: string
    date: string
    description: string
    image?: string
    tags?: string[]
    published?: boolean
  }

  const MDXComponent: ComponentType
  export default MDXComponent
}
