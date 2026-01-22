'use client'

import { useState, useEffect } from 'react'
import { ChevronDown, ChevronUp, Settings, Play, Square } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Checkbox } from '@/components/ui/checkbox'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { ScrollArea } from '@/components/ui/scroll-area'
import { cn } from '@/lib/utils'

interface SearchPanelProps {
  isSearching: boolean
  onStart: (category: string, city: string, districts: string[]) => void
  onStop: () => void
}

export function SearchPanel({ isSearching, onStart, onStop }: SearchPanelProps) {
  const [isOpen, setIsOpen] = useState(true)
  const [categories, setCategories] = useState<Record<string, string>>({})
  const [districts, setDistricts] = useState<string[]>([])
  const [selectedCategory, setSelectedCategory] = useState('')
  const [city, setCity] = useState('Київ')
  const [selectedDistricts, setSelectedDistricts] = useState<Set<string>>(new Set())

  // Load categories and districts
  useEffect(() => {
    fetch('/api/categories')
      .then(res => res.json())
      .then(data => {
        setCategories(data)
        if (Object.keys(data).length > 0) {
          setSelectedCategory(Object.keys(data)[0])
        }
      })
      .catch(() => setCategories({ restaurant: 'Ресторани' }))

    fetch('/api/districts')
      .then(res => res.json())
      .then(data => {
        setDistricts(data)
        setSelectedDistricts(new Set(data))
      })
      .catch(() => {})
  }, [])

  const selectAllDistricts = () => setSelectedDistricts(new Set(districts))
  const deselectAllDistricts = () => setSelectedDistricts(new Set())

  const toggleDistrict = (district: string) => {
    setSelectedDistricts(prev => {
      const next = new Set(prev)
      if (next.has(district)) {
        next.delete(district)
      } else {
        next.add(district)
      }
      return next
    })
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (selectedDistricts.size === 0) {
      alert('Виберіть хоча б один район')
      return
    }
    onStart(selectedCategory, city, Array.from(selectedDistricts))
  }

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen}>
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2 text-primary">
          <Settings className="h-4 w-4" />
          <span className="text-sm font-medium">Налаштування пошуку</span>
        </div>
        <CollapsibleTrigger asChild>
          <Button variant="ghost" size="sm" className="h-7 w-7 p-0">
            {isOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </Button>
        </CollapsibleTrigger>
      </div>

      <CollapsibleContent className="collapsible-content">
        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
            <div>
              <label className="text-xs text-muted-foreground mb-1 block">Категорія</label>
              <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                <SelectTrigger>
                  <SelectValue placeholder="Виберіть категорію" />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(categories).map(([key, value]) => (
                    <SelectItem key={key} value={key}>
                      {value}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-xs text-muted-foreground mb-1 block">Місто</label>
              <Input
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Київ"
              />
            </div>
          </div>

          <div className="mb-3">
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs text-muted-foreground">Райони</label>
              <div className="flex gap-2">
                <Button type="button" variant="outline" size="sm" onClick={selectAllDistricts} className="h-6 px-2 text-xs">
                  Всі
                </Button>
                <Button type="button" variant="outline" size="sm" onClick={deselectAllDistricts} className="h-6 px-2 text-xs">
                  Жоден
                </Button>
              </div>
            </div>
            <ScrollArea className="h-[100px] rounded-lg bg-secondary p-2 shadow-neo-inset">
              <div className="districts-grid grid grid-cols-2 md:grid-cols-4 gap-2">
                {districts.map((district) => (
                  <label
                    key={district}
                    className={cn(
                      'flex items-center gap-1.5 cursor-pointer text-xs p-1 rounded hover:bg-accent',
                      selectedDistricts.has(district) && 'text-primary'
                    )}
                  >
                    <Checkbox
                      checked={selectedDistricts.has(district)}
                      onCheckedChange={() => toggleDistrict(district)}
                      className="h-3 w-3"
                    />
                    <span className="truncate">{district}</span>
                  </label>
                ))}
              </div>
            </ScrollArea>
          </div>

          <div className="flex gap-2">
            {!isSearching ? (
              <Button type="submit" className="flex-1">
                <Play className="h-4 w-4 mr-2" />
                Почати пошук
              </Button>
            ) : (
              <Button type="button" variant="destructive" onClick={onStop} className="flex-1">
                <Square className="h-4 w-4 mr-2" />
                Зупинити
              </Button>
            )}
          </div>
        </form>
      </CollapsibleContent>

      {/* Collapsed summary */}
      {!isOpen && (
        <div className="text-xs text-muted-foreground mt-2">
          {categories[selectedCategory] || selectedCategory} • {city} • {selectedDistricts.size} районів
        </div>
      )}
    </Collapsible>
  )
}
