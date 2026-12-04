'use client'

import { useSession, signOut } from "next-auth/react";
import { usePathname } from 'next/navigation';
import Link from 'next/link';

export default function NavLinks() {
  const pathname = usePathname();
  const { data: session, status } = useSession();

  return (
    <nav className="navbar navbar-expand-sm">
      <div className="container-fluid justify-content-center">
        <ul className="navbar-nav gap-3">
          <li className="nav-item">
            <Link
                className={`nav-link ${pathname === '/' ? 'active text-primary fw-semibold' : ''}`}
                href="/">
                Home
            </Link>
          </li>
          <li className="nav-item">
            <Link 
                className={`nav-link ${pathname === '/equipment' ? 'active text-primary fw-semibold' : ''}`}
                href="/equipment">
                Equipment
            </Link>
          </li>
          {status !== 'loading' && status !== 'authenticated' && (
            <>
              <li className="nav-item">
                <Link
                  className={`nav-link ${pathname === '/requests' ? 'active text-primary fw-semibold' : ''}`}
                  href="/requests"
                >
                  Submit Request
                </Link>
              </li>

              <li className="nav-item">
                <Link 
                    className={`nav-link ${pathname === '/statuses' ? 'active text-primary fw-semibold' : ''}`}
                    href="/statuses">
                    Statuses
                </Link>
              </li>
            </>
          )}
          {(status === 'authenticated' && session?.user?.role === "Coordinator") && (
            <>
              <li className="nav-item">
                <Link
                  className={`nav-link ${pathname === '/manage_requests' ? 'active text-primary fw-semibold' : ''}`}
                  href="/manage_requests"
                >
                  Manage Requests
                </Link>
              </li>
              <li className="nav-item">
                <Link
                  className={`nav-link ${pathname === '/manage_api' ? 'active text-primary fw-semibold' : ''}`}
                  href="/manage_api"
                >
                  Manage API
                </Link>
              </li>
            </>
          )}
          {(status === 'authenticated' && session?.user?.role === "Depot Staff") && (
            <li className="nav-item">
              <Link
                className={`nav-link ${pathname === '/manage_equipment' ? 'active text-primary fw-semibold' : ''}`}
                href="/manage_equipment"
              >
                Manage Equipment
              </Link>
            </li>
          )}
          {status === 'loading' ? null : status === 'authenticated' ? (
            <li className="nav-item">
              <button
                type="button"
                className="nav-link"
                onClick={() => signOut({ callbackUrl: '/' })}
              >
                Logout
              </button>
            </li>
          ) : (
            <li className="nav-item">
              <Link
                className={`nav-link ${pathname === '/login' ? 'active text-primary fw-semibold' : ''}`}
                href="/login"
              >
                Login
              </Link>
            </li>
          )}
        </ul>
      </div>
    </nav>
  )
}