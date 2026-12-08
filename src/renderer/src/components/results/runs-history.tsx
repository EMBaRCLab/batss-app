import { type ReactElement, useEffect, useRef } from 'react'

import { RunStatusIcon } from '@/components/common/run-status-icon'
import { Button } from '@/components/ui/button'
import { Item, ItemContent, ItemDescription, ItemMedia, ItemTitle } from '@/components/ui/item'
import { ScrollArea } from '@/components/ui/scroll-area'
import { formatRunDate, formatRunDuration } from '@/lib/run-format'
import { runStatusLabel } from '@/lib/run-status'
import { cn } from '@/lib/utils'
import { useDesign, useSelectedEntry } from '@/stores/design'

export function RunsHistory(): ReactElement | null {
  const design = useDesign((state) => state.design)
  const selectedResults = useDesign((state) => state.selectedResults)
  const selectResult = useDesign((state) => state.selectResult)
  const showAllResults = useDesign((state) => state.showAllResults)

  const selectedEntry = useSelectedEntry()

  // Brings the run being viewed into view in the list, e.g. one opened
  // from the runs table that's further down, or after Show all runs puts
  // the other runs back around it. 'nearest' scrolls only as far as
  // needed, and not at all when it's already visible.
  const selectedButton = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    selectedButton.current?.scrollIntoView({ block: 'nearest' })
  }, [selectedEntry?.id, selectedResults])

  if (!design || design.results.length === 0) {
    return null
  }

  // Narrowed to the runs being compared, if any (see openResults)
  const comparing = selectedResults !== null && selectedResults.length > 0
  const list = comparing
    ? design.results.filter((entry) => selectedResults.includes(entry.id))
    : design.results

  return (
    // Above the details when the page is narrow (see results.tsx), at a
    // fixed height (its scroll area needs one) that fits about three runs
    // and scrolls past that, but at most half the window, so the details
    // still show at high zoom
    <aside className="flex h-80 max-h-[50vh] shrink-0 flex-col border-b border-border pb-4 @3xl:h-full @3xl:max-h-none @3xl:w-64 @3xl:border-r @3xl:border-b-0 @3xl:p-4">
      <h2 className="mb-1 truncate text-sm font-semibold">{design.name}</h2>
      {comparing ? (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
          <p className="text-xs text-muted-foreground">
            Comparing {list.length} of {design.results.length} runs
          </p>
          <Button variant="link" size="xs" className="h-auto p-0" onClick={showAllResults}>
            Show all runs
          </Button>
        </div>
      ) : (
        <p className="mb-4 text-xs text-muted-foreground">
          {list.length} run{list.length === 1 ? '' : 's'}
        </p>
      )}

      <ScrollArea className="min-h-0 flex-1">
        <div className="flex flex-col gap-2 pr-4">
          {[...list].reverse().map((entry) => {
            const isSelected = entry.id === selectedEntry?.id
            const createdAt = formatRunDate(entry.createdAt)
            const duration = formatRunDuration(entry.result.durationMs)
            // Known by its name if it has one, else by its date
            const title = entry.name ?? createdAt
            const details = [entry.name && createdAt, runStatusLabel(entry.result.status), duration]
              .filter(Boolean)
              .join(' · ')
            return (
              // A div with a full-size button laid over it, rather than the
              // Item rendered as a <button>: Item's parts are divs and a <p>,
              // which aren't valid inside a button
              <Item
                key={entry.id}
                variant={isSelected ? 'outline' : 'muted'}
                className={cn(
                  'relative border-border hover:bg-muted',
                  isSelected && 'border-primary'
                )}
              >
                <ItemMedia variant="icon">
                  <RunStatusIcon status={entry.result.status} />
                </ItemMedia>
                <ItemContent>
                  {/* Wraps rather than being cut short, so a long name can
                      be read in full; even one long word breaks to fit */}
                  <ItemTitle className="line-clamp-none wrap-anywhere">{title}</ItemTitle>
                  <ItemDescription>{details}</ItemDescription>
                </ItemContent>
                <button
                  type="button"
                  aria-label={`${title}, ${details}`}
                  aria-current={isSelected ? 'true' : undefined}
                  ref={isSelected ? selectedButton : undefined}
                  onClick={() => selectResult(entry.id)}
                  className="absolute inset-0 cursor-pointer rounded-[inherit] outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              </Item>
            )
          })}
        </div>
      </ScrollArea>
    </aside>
  )
}
