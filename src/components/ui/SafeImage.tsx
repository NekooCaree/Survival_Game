import { useState, type ReactNode } from 'react'
import { Mountain } from 'lucide-react'

type Props = { src?: string; alt: string; className?: string; fallback?: ReactNode }
export function SafeImage({ src, alt, className = '', fallback }: Props) {
  const [failedSource, setFailedSource] = useState<string | undefined>()
  if (!src || src === failedSource) return <span className={`image-fallback ${className}`} role={alt ? 'img' : undefined} aria-label={alt || undefined}>{fallback ?? <Mountain aria-hidden="true" />}</span>
  return <img className={className} src={src} alt={alt} draggable={false} onError={() => setFailedSource(src)} />
}
