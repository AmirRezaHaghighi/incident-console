export interface ConflictSideProps {
  title: string
  status: string
  version: number
  updated: string
  description?: string
}

export type ConflictModalProps = Record<string, never>
