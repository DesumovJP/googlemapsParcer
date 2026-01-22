'use client'

import { useState, useEffect, useRef } from 'react'
import { ChevronDown, ChevronUp, Terminal, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { type LogMessage } from '@/hooks/useSearch'
import { cn } from '@/lib/utils'

interface LogPreviewProps {
  logs: LogMessage[]
  onClear: () => void
}

function LogLine({ log }: { log: LogMessage }) {
  const typeClass = {
    success: 'log-success',
    error: 'log-error',
    warning: 'log-warning',
    info: 'log-info'
  }[log.type]

  return (
    <div className={cn('text-xs md:text-sm font-mono py-0.5', typeClass)}>
      <span className="opacity-50">[{log.timestamp.toLocaleTimeString()}]</span>{' '}
      {log.message}
    </div>
  )
}

export function LogPreview({ logs, onClear }: LogPreviewProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const previewRef = useRef<HTMLDivElement>(null)
  const fullLogsRef = useRef<HTMLDivElement>(null)

  // Auto-scroll preview to bottom
  useEffect(() => {
    if (previewRef.current) {
      previewRef.current.scrollTop = previewRef.current.scrollHeight
    }
  }, [logs])

  // Auto-scroll full logs to bottom
  useEffect(() => {
    if (fullLogsRef.current && isDialogOpen) {
      fullLogsRef.current.scrollTop = fullLogsRef.current.scrollHeight
    }
  }, [logs, isDialogOpen])

  const lastLogs = logs.slice(-3)

  return (
    <div className="w-full">
      <Collapsible open={isOpen} onOpenChange={setIsOpen}>
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2 text-primary">
            <Terminal className="h-4 w-4" />
            <span className="text-sm font-medium">Лог парсера</span>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={onClear} className="h-7 px-2">
              <Trash2 className="h-3 w-3" />
            </Button>
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button variant="outline" size="sm" className="h-7 px-2 text-xs">
                  Повний лог
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-3xl h-[80vh]">
                <DialogHeader>
                  <DialogTitle className="flex items-center gap-2">
                    <Terminal className="h-5 w-5" />
                    Лог парсера
                  </DialogTitle>
                </DialogHeader>
                <div
                  ref={fullLogsRef}
                  className="log-panel flex-1 overflow-auto p-4 h-full"
                >
                  {logs.map((log) => (
                    <LogLine key={log.id} log={log} />
                  ))}
                </div>
              </DialogContent>
            </Dialog>
            <CollapsibleTrigger asChild>
              <Button variant="ghost" size="sm" className="h-7 w-7 p-0">
                {isOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
              </Button>
            </CollapsibleTrigger>
          </div>
        </div>

        {/* Preview (always visible) */}
        <div
          ref={previewRef}
          className="log-panel p-3 h-[80px] overflow-hidden"
        >
          {lastLogs.map((log) => (
            <LogLine key={log.id} log={log} />
          ))}
        </div>

        {/* Expanded view */}
        <CollapsibleContent className="collapsible-content">
          <ScrollArea className="log-panel mt-2 h-[200px] p-3">
            {logs.map((log) => (
              <LogLine key={log.id} log={log} />
            ))}
          </ScrollArea>
        </CollapsibleContent>
      </Collapsible>
    </div>
  )
}
