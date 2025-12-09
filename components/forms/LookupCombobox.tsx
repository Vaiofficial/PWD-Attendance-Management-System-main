"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command"
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Check, ChevronsUpDown, Plus } from "lucide-react"

type Option = Record<string, any>

type LookupComboboxProps = {
  collection: string
  label?: string
  value: number | null
  onChange: (id: number | null, option?: Option | null) => void
  query?: string
  displayField?: string
  idField?: string
  placeholder?: string
  allowCreate?: boolean
  createField?: string
  formatOption?: (o: Option) => string
  disabled?: boolean
  canCreate?: boolean // explicit permission toggle
}

export default function LookupCombobox({
  collection,
  label,
  value,
  onChange,
  query = "?limit=-1",
  displayField = "name",
  idField = "id",
  placeholder = "Search…",
  allowCreate = true,
  createField = "name",
  formatOption,
  disabled = false,
  canCreate,
}: LookupComboboxProps) {
  const [open, setOpen] = React.useState(false)
  const [createOpen, setCreateOpen] = React.useState(false)
  const [createValue, setCreateValue] = React.useState("")
  const [search, setSearch] = React.useState("")
  const [loading, setLoading] = React.useState(false)
  const [options, setOptions] = React.useState<Option[]>([])
  const [selectedId, setSelectedId] = React.useState<number | null>(value ?? null)

  React.useEffect(() => {
    setSelectedId(value ?? null)
  }, [value])

  React.useEffect(() => {
    let abort = false
    setLoading(true)
    fetch(`/api/directus/items/${collection}${query}`)
      .then((r) => r.json())
      .then((r) => {
        if (!abort) setOptions(Array.isArray(r?.data) ? r.data : [])
      })
      .catch(() => void 0)
      .finally(() => {
        if (!abort) setLoading(false)
      })
    return () => {
      abort = true
    }
  }, [collection, query])

  const visible = React.useMemo(() => {
    const s = search.trim().toLowerCase()
    if (!s) return options
    return options.filter((o) => String(o?.[displayField] ?? "").toLowerCase().includes(s))
  }, [options, search, displayField])

  const effectiveId = value ?? selectedId
  const selected = React.useMemo(() => {
    return options.find((o) => Number(o?.[idField]) === effectiveId) || null
  }, [options, effectiveId, idField])

  async function createItem() {
    if (!createValue.trim()) return
    const body: any = { [createField]: createValue.trim() }
    const res = await fetch(`/api/directus/items/${collection}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    })
    if (!res.ok) return
    const created = (await res.json())?.data as Option
    setOptions((prev) => [created, ...prev])
    const idNum = Number(created?.[idField]) || null
    setSelectedId(idNum)
    onChange(idNum, created)
    setCreateOpen(false)
    setOpen(false)
    setCreateValue("")
    setSearch("")
  }

  return (
    <div className="w-full">
      {label && <div className="mb-1 text-sm text-gray-700 dark:text-gray-300">{label}</div>}
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button variant="outline" role="combobox" disabled={disabled} className="w-full justify-between">
            {selected ? (
              formatOption ? formatOption(selected) : String(selected?.[displayField] ?? "")
            ) : (
              "Select"
            )}
            <ChevronsUpDown className="ml-2 h-4 w-4 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="p-0 w-[var(--radix-popover-trigger-width)]">
          <Command shouldFilter={false}>
            <CommandInput value={search} onValueChange={setSearch} placeholder={placeholder} />
            <CommandList>
              {(allowCreate && (canCreate ?? true)) && (
                <CommandGroup>
                  <CommandItem
                    onSelect={() => {
                      setCreateValue(search || '')
                      setCreateOpen(true)
                    }}
                  >
                    <Plus className="mr-2 h-4 w-4" /> Create “{search || 'new'}”
                  </CommandItem>
                </CommandGroup>
              )}
              <CommandEmpty>
                <div className="px-3 py-2 text-sm text-muted-foreground">No results</div>
                {allowCreate && (canCreate ?? true) && (
                  <div className="px-2 pb-2">
                    <Button variant="outline" className="w-full justify-center" onClick={() => setCreateOpen(true)}>
                      <Plus className="mr-2 h-4 w-4" /> Create “{search || "new"}”
                    </Button>
                  </div>
                )}
              </CommandEmpty>
              <CommandGroup heading={loading ? "Loading…" : undefined}>
                {visible.map((o) => {
                  const text = formatOption ? formatOption(o) : String(o?.[displayField] ?? "")
                  const idNum = Number(o?.[idField])
                  const isSelected = idNum === value
                  return (
                    <CommandItem
                      key={`${collection}-${idNum}`}
                      value={String(idNum)}
                      onSelect={() => {
                        setSelectedId(idNum)
                        onChange(idNum, o)
                        setOpen(false)
                      }}
                    >
                      <Check className={`mr-2 h-4 w-4 ${isSelected ? "opacity-100" : "opacity-0"}`} />
                      {text}
                    </CommandItem>
                  )
                })}
              </CommandGroup>
            </CommandList>
          </Command>

          <Dialog open={createOpen} onOpenChange={setCreateOpen}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create {label || collection}</DialogTitle>
              </DialogHeader>
              <input
                className="w-full border px-3 py-2 rounded"
                placeholder={`Enter ${label || displayField}`}
                value={createValue}
                onChange={(e) => setCreateValue(e.target.value)}
              />
              <DialogFooter>
                <Button variant="outline" onClick={() => setCreateOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={createItem}>Create</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </PopoverContent>
      </Popover>
    </div>
  )
}


