import React from 'react'
import Link from 'next/link'

export interface AuthTabsProps {
  activeTab: 'login' | 'create-account'
  className?: string
}

export const AuthTabs: React.FC<AuthTabsProps> = ({
  activeTab,
  className = '',
}) => {
  return (
    <div
      className={`seg ${className}`.trim()}
      role="tablist"
      aria-label="Account"
    >
      <Link
        role="tab"
        aria-selected={activeTab === 'create-account'}
        className={activeTab === 'create-account' ? 'on' : ''}
        href="/create-account"
      >
        Create account
      </Link>
      <Link
        role="tab"
        aria-selected={activeTab === 'login'}
        className={activeTab === 'login' ? 'on' : ''}
        href="/log-in"
      >
        Log in
      </Link>
    </div>
  )
}

export default AuthTabs

