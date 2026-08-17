import type { LucideProps } from 'lucide-react'
import { Archive, Bomb, BookOpen, CalendarClock, CheckSquare, ChevronRight, CircleUserRound, CloudSun, Coffee, DatabaseBackup, ExternalLink, Flag, Flame, Gamepad2, HeartPulse, Home, Image, Languages, Link2, LockKeyhole, Menu, Moon, NotebookPen, Palette, PanelLeft, PenLine, Plus, Quote, RotateCcw, Search, Settings, Share2, Sparkles, Sun, Trash2, UserRound, Volume2, VolumeX, X } from 'lucide-react'

export type IconName = 'home' | 'hotspots' | 'tasks' | 'notes' | 'recurring' | 'attendance' | 'about' | 'fitness' | 'energy' | 'mood' | 'sleep' | 'settings' | 'menu' | 'close' | 'sun' | 'moon' | 'plus' | 'trash' | 'quote' | 'share' | 'palette' | 'language' | 'backup' | 'lock' | 'user' | 'image' | 'book' | 'sparkles' | 'chevron' | 'pen' | 'check' | 'calendar' | 'bomb' | 'flag' | 'restart' | 'volume' | 'mute' | 'game' | 'archive' | 'external' | 'link' | 'search'

const icons = { home: Home, hotspots: Flame, tasks: CheckSquare, notes: NotebookPen, recurring: CalendarClock, attendance: CalendarClock, about: CircleUserRound, fitness: HeartPulse, energy: Sparkles, mood: CloudSun, sleep: Coffee, settings: Settings, menu: Menu, close: X, sun: Sun, moon: Moon, plus: Plus, trash: Trash2, quote: Quote, share: Share2, palette: Palette, language: Languages, backup: DatabaseBackup, lock: LockKeyhole, user: UserRound, image: Image, book: BookOpen, sparkles: Sparkles, chevron: ChevronRight, pen: PenLine, check: CheckSquare, calendar: CalendarClock, bomb: Bomb, flag: Flag, restart: RotateCcw, volume: Volume2, mute: VolumeX, game: Gamepad2, archive: Archive, external: ExternalLink, link: Link2, search: Search }

export function Icon({ name, ...props }: { name: IconName } & LucideProps) {
  const Component = icons[name] ?? PanelLeft
  return <Component aria-hidden="true" strokeWidth={1.8} {...props} />
}
