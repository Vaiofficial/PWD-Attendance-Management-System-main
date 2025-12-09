import { Button } from '@/components/ui/button'
import { Plus, Download, Settings, Bell } from 'lucide-react'

export function QuickActions() {
  return (
    <div className="flex items-center gap-3">
      <Button 
        size="sm" 
        className="bg-[#fbac1b] hover:bg-[#fbac1b]/90 text-black font-medium shadow-lg hover:shadow-xl transition-all duration-300"
      >
        <Plus className="h-4 w-4 mr-2" />
        Add School
      </Button>
      <Button size="sm" variant="outline" className="hover:bg-[#fbac1b] hover:text-black hover:border-[#fbac1b]">
        <Download className="h-4 w-4 mr-2" />
        Export
      </Button>
      <Button size="sm" variant="outline" className="hover:bg-[#fbac1b] hover:text-black hover:border-[#fbac1b]">
        <Settings className="h-4 w-4" />
      </Button>
      <Button size="sm" variant="outline" className="relative hover:bg-[#fbac1b] hover:text-black hover:border-[#fbac1b]">
        <Bell className="h-4 w-4" />
        <span className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full"></span>
      </Button>
    </div>
  )
}
