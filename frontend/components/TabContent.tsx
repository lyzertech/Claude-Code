'use client'

import { ReactNode } from 'react'
import { useSearchParams } from 'next/navigation'

interface TabContentProps {
  children: ReactNode
  tabId: string
  defaultTab?: boolean
}

export function TabContent({ children, tabId, defaultTab = false }: TabContentProps) {
  const searchParams = useSearchParams()
  const activeTab = searchParams?.get('tab')

  // Show if this is the active tab, or if no tab is selected and this is the default
  const isActive = activeTab === tabId || (!activeTab && defaultTab)

  if (!isActive) return null

  return <>{children}</>
}
