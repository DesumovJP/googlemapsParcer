'use client'

import { useEffect, useRef } from 'react'
import { ScrollArea } from '@/components/ui/scroll-area'
import { type LogMessage } from '@/hooks/useSearch'
import { useLocale } from '@/hooks/useLocale'
import { cn } from '@/lib/utils'

interface LogModalProps {
  logs: LogMessage[]
}

function LogLine({ log }: { log: LogMessage }) {
  const typeClass = {
    success: 'text-emerald-400',
    error: 'text-red-400',
    warning: 'text-amber-400',
    info: 'text-blue-400'
  }[log.type]

  return (
    <div className={cn('text-xs font-mono py-0.5', typeClass)}>
      <span className="opacity-50">[{log.timestamp.toLocaleTimeString()}]</span>{' '}
      {log.message}
    </div>
  )
}

export function LogModal({ logs }: LogModalProps) {
  const { t } = useLocale()
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [logs])

  return (
    <div ref={scrollRef} className="h-full overflow-auto neo-inset rounded-lg p-4">
      {logs.length === 0 ? (
        <div className="h-full flex items-center justify-center text-muted-foreground/50 text-sm">
          {t.logsWillAppear}
        </div>
      ) : (
        <div className="space-y-1">
          {logs.map((log) => (
            <LogLine key={log.id} log={log} />
          ))}
        </div>
      )}
    </div>
  )
}
