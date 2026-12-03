import { FileDown } from 'lucide-react'
import { type ReactElement } from 'react'

import { Button } from '@/components/ui/button'
import {
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockHeader
} from '@/components/ui/code-block'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog'

/**
 * Shows a run's R script to read or copy, with Save to keep it as a file.
 * Lines aren't wrapped, so the code reads as it would in R; long ones
 * scroll sideways.
 */
export function RScriptDialog({
  script,
  open,
  onOpenChange,
  onSave
}: {
  script: string
  open: boolean
  onOpenChange: (open: boolean) => void
  onSave: () => void
}): ReactElement {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {/* Never taller than the window: the title and buttons stay in view
          and only the code shrinks and scrolls (e.g. at 200% zoom) */}
      <DialogContent className="max-h-[calc(100dvh-2rem)] grid-rows-[auto_minmax(0,1fr)_auto] sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>R script</DialogTitle>
          <DialogDescription>
            The R code that runs this simulation with BATSS. Copy it into R or RStudio, or save it
            as a file.
          </DialogDescription>
        </DialogHeader>

        <CodeBlock size="sm" className="max-h-[60vh] min-h-0">
          {/* In the header, so Copy is always shown rather than on hover */}
          <CodeBlockHeader>
            <CodeBlockActions>
              <CodeBlockCopyButton value={script} aria-label="Copy R script" />
            </CodeBlockActions>
          </CodeBlockHeader>
          <CodeBlockContent role="region" aria-label="R script code">
            {script}
          </CodeBlockContent>
        </CodeBlock>

        <DialogFooter>
          <DialogClose render={<Button variant="outline" />}>Close</DialogClose>
          <Button onClick={onSave}>
            <FileDown />
            Save as .R file
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
