'use client'

import { useApp } from '@/components/providers/AppProvider'
import { PageTransition } from '@/components/PageTransition'
// @ts-ignore
import TopBar from '@/components/TopBar'
// @ts-ignore
import SideRail from '@/components/SideRail'
// @ts-ignore
import CommandPalette from '@/components/CommandPalette'
// @ts-ignore
import { ActivityModal, AddCardModal, LogoutModal, RequestModal, TransactionModal, TransferModal } from '@/components/Modals'
// @ts-ignore
import { Toasts } from '@/components/ui'
// @ts-ignore
import { Logo } from '@/components/Brand'
import { ReactNode, useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'
import Icon, { IconName } from './Icon'

interface View {
  id: string
  label: string
  rail?: string
  icon: IconName
}

const VIEWS: View[] = [
  { id: 'overview', label: 'Overview', rail: 'Dashboard', icon: 'category' as IconName },
  { id: 'activity', label: 'Activity', icon: 'refresh' as IconName },
  { id: 'manage', label: 'Manage', icon: 'card' as IconName },
  { id: 'program', label: 'Program', icon: 'gift' as IconName },
  { id: 'account', label: 'Account', icon: 'user' as IconName },
  { id: 'reports', label: 'Reports', icon: 'chart' as IconName },
  { id: 'schedule', label: 'Schedule', icon: 'calendar' as IconName },
  { id: 'messages', label: 'Messages', icon: 'mail' as IconName },
  { id: 'invoices', label: 'Invoices', icon: 'note' as IconName },
  { id: 'contacts', label: 'Contacts', icon: 'users' as IconName },
  { id: 'savings', label: 'Savings', icon: 'layers' as IconName },
  { id: 'settings', label: 'Settings', icon: 'gear' as IconName },
  { id: 'monitoring', label: 'Monitoring', icon: 'chart' as IconName },
  { id: 'vehicle', label: 'Vehicle', icon: 'car' as IconName },
  { id: 'finance', label: 'Finance', icon: 'card' as IconName },
  { id: 'help', label: 'Help Center', icon: 'help' as IconName },
]

/** Main content wrapper with entrance animations */
function Main({ children, booting }: { children: ReactNode; booting: boolean }) {
  const [settled, setSettled] = useState(false)

  useEffect(() => {
    const t = window.setTimeout(() => setSettled(true), booting ? 3000 : 1700)
    return () => window.clearTimeout(t)
  }, [booting])

  return (
    <main className={`main ${settled ? 'settled' : ''}`} style={{ '--base': booting ? '520ms' : '0ms' } as any}>
      {children}
    </main>
  )
}

export function DashboardShell({ children }: { children: ReactNode }) {
  const {
    booting,
    modal,
    closeModal,
    paletteOpen,
    closePalette,
    toasts,
    dismissToast,
    signedOut,
    signIn,
    user
  } = useApp()
  const pathname = usePathname()
  const hideRail = pathname.startsWith('/office')

  if (signedOut) {
    return (
      <div className="signed-out">
        <div className="so-card">
          <Logo size={56} />
          <h2>You're signed out</h2>
          <p>Thanks for stopping by, {user.first}. Your session ended safely and your data stays encrypted.</p>
          <button type="button" className="btn solid lg" onClick={signIn}>
            Sign back in
          </button>
        </div>
      </div>
    )
  }

  return (
    <>
      <div className={`shell ${booting ? 'booting' : ''}`}>
        <TopBar />
        <div className={`frame${hideRail ? ' no-rail' : ''}`}>
          {!hideRail && <SideRail />}
          <Main booting={booting}>
            <PageTransition>
              {children}
            </PageTransition>
          </Main>
        </div>
      </div>

      <TransferModal open={modal?.type === 'transfer'} payload={modal?.payload} onClose={closeModal} />
      <RequestModal open={modal?.type === 'request'} payload={modal?.payload} onClose={closeModal} />
      <TransactionModal open={modal?.type === 'transaction'} onClose={closeModal} />
      <AddCardModal open={modal?.type === 'addCard'} onClose={closeModal} />
      <ActivityModal open={modal?.type === 'activity'} payload={modal?.payload} onClose={closeModal} />
      <LogoutModal open={modal?.type === 'logout'} onClose={closeModal} />
      <CommandPalette open={paletteOpen} onClose={closePalette} views={VIEWS} />
      <Toasts items={toasts} onDismiss={dismissToast} />
    </>
  )
}
