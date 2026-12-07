import { usePathname, useRouter } from 'next/navigation'
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { deleteAllCookies, getCookie } from '@/app/components/cookieMgment'
import decodeToken from '@/app/components/decodeToken'
import { MenuItem, MenuStructure } from '../../interfaces/interfaces'
import Image from 'next/image'
import { isLightColor } from '../utils'
import {
  FileGallery,
  LogoutIcon,
  RotateIcon,
  SettingsIcon
} from '../../utils/svgApplications'
import { Tooltip } from '@/components/Tooltip'
import { DropdownMenu } from '@/components/DropdownMenu'
import { Avatar } from '@/components/Avatar'
import { useTheme } from '@/hooks/useTheme'
import { twMerge } from 'tailwind-merge'
import { getCdnImage } from '../../utils/getAssets'
import Popup from '@/components/Popup'
import { Text } from '@/components/Text'
import clsx from 'clsx'
import OPRTopNavSelector from './OPRTopNavSelector'
import { OrgStructure, ProdStructure, RoleStructure } from '../svgApplication'
import { Logo } from '../Logo'
import { AxiosService } from '@/app/components/axiosService'
import { useGlobal } from '@/context/GlobalContext'
import { logout } from "@/app/components/utils";
import OPRTemplate from './OPRTemplate'

/*
 * GRID CONFIG
 * The sidebar grid is now 24 rows (it was 12 before) and the columns
 * are doubled too (6 -> 12, 12 -> 24).
 * Old saved data has no `gridSize` field and is based on a 12 grid,
 * so it is scaled x2 here. New data is saved with `gridSize: 24`.
 * Example: "1/6" -> "1/11", "12/13" -> "23/25"
 */
const GRID_SIZE = 24

const scaleRange = (range?: string) => {
  if (!range) return range
  const [start, end] = range.split('/').map(Number)
  if (isNaN(start) || isNaN(end)) return range
  return `${(start - 1) * 2 + 1}/${(end - 1) * 2 + 1}`
}

type NavBarOrderItem = {
  name: string
  gridColumn?: string
  gridRow?: string
  gridSize?: number
}

const normalizeNavBarItems = (items?: NavBarOrderItem[]) => {
  if (!items?.length) return items
  return items.map(item => {
    if (item.gridSize === GRID_SIZE) return item
    return {
      ...item,
      gridColumn: scaleRange(item.gridColumn),
      gridRow: scaleRange(item.gridRow),
      gridSize: GRID_SIZE
    }
  })
}

const SideNav = ({
  navData,
  mode = 'fluid',
  sidebarStyle = 'default',
  fullView,
  setFullView,
  brandColor,
  hoverColor,
  userDetails,
  navBarItemsOrder: navBarItemsOrderProp,
  logo,
  appLogo,
  appName,
  selectedAccessProfileForWallet,
  setSelectedAccessProfileForWallet
}: {
  navData: MenuStructure
  mode?: 'fluid' | 'closed' | 'detached'
  sidebarStyle:
  | 'default'
  | 'compact'
  | 'condensed'
  | 'hoverView'
  | 'fullLayout'
  | 'hidden'
  fullView: boolean
  setFullView: React.Dispatch<React.SetStateAction<boolean>>
  brandColor: string
  hoverColor: string
  userDetails: any
  navBarItemsOrder?: NavBarOrderItem[],
  logo?: string
  appLogo?: string
  appName: string
  selectedAccessProfileForWallet?: string[]
  setSelectedAccessProfileForWallet?: React.Dispatch<React.SetStateAction<string[]>>
}) => {
  const oprTemplate : "standard"| "wallet" ="wallet"
  const router = useRouter()
  const tp_ps = getCookie('tp_ps')
  const { token } = useGlobal()
  const decodedTokenObj: any = decodeToken(token)
  const user = decodedTokenObj?.loginId
  const selectedAccessProfile = decodedTokenObj?.selectedAccessProfile
  const pathname = usePathname()
  const { isDark } = useTheme()
  // Compact sidebar is a narrow rail (about 5% width): everything must be centered and fit inside it
  const isCompact = sidebarStyle === 'compact'
  const handleLogout = useCallback(() => {
    logout(token)
  }, [token])

  // Always work with the 24 grid version of the saved order
  const navBarItemsOrder = useMemo(
    () => normalizeNavBarItems(navBarItemsOrderProp),
    [navBarItemsOrderProp]
  )

  const getNestedMenu = (menu: MenuItem): any => {
    const nestedMenu = []
    for (const screen of menu.screenDetails) {
      nestedMenu.push({
        text: (
          <p
            className='m-0 p-0'
            style={{
              transition: 'all 0.2s ease-in-out'
            }}
          >
            {screen.label ?? screen.name}
          </p>
        ),
        action: () => {
          if (screen.static) {
            router.push('/' + screen.name.replace(/ /g, '_'))
          } else {
            router.push(
              '/' +
              screen.name.replace(/ /g, '_') +
              '_' +
              screen.key.split(':').at(-1)
            )
          }
        },
        icon: screen.icon ? (
          <Image
            className='h-[2vh] w-[1vw]'
            width={100}
            height={100}
            alt='icon'
            src={getCdnImage(screen.icon)}
            style={{
              filter: isDark
                ? 'invert(1) sepia(1) hue-rotate(180deg) saturate(3)'
                : 'unset'
            }}
          />
        ) : (
          <span>
            <FileGallery
              height='20'
              width='20'
              fill={isDark ? '#ffffff' : '#000000'}
            />
          </span>
        )
      })
    }

    if (menu.items) {
      for (const item of menu.items) {
        nestedMenu.push({
          text: (
            <p
              style={{
                transition: 'all 0.2s ease-in-out'
              }}
            >
              {' '}
              {item.menuGroupLabel}{' '}
            </p>
          ),
          items: getNestedMenu(item),
          icon: item.icon ? (
            <Image
              className='h-[2vh] w-[1vw]'
              width={100}
              height={100}
              alt='icon'
              src={getCdnImage(item.icon)}
              style={{
                filter: isDark
                  ? 'invert(1) sepia(1) hue-rotate(180deg) saturate(3)'
                  : 'unset'
              }}
            />
          ) : (
            <FileGallery
              height='20'
              width='20'
              fill={isDark ? '#ffffff' : '#000000'}
            />
          )
        })
      }
    }
    return nestedMenu
  }

  const getMenuClassName = () => {
    if (sidebarStyle == 'compact') {
      return 'flex flex-col gap-[0.25vh] cursor-pointer items-center'
    }
    return `flex ${sidebarStyle === 'condensed' ? 'flex-col' : 'flex-row'
      } gap-[0.95vh] cursor-pointer items-center`
  }

  const hasMatchingName = (obj: any, input: string): boolean => {
    if (typeof obj !== 'object' || obj === null) return false
    for (const key in obj) {
      if (key === 'name' && obj[key] === input) {
        return true
      }
      if (typeof obj[key] === 'object') {
        if (hasMatchingName(obj[key], input)) {
          return true
        }
      }
    }

    return false
  }

  const getDropDownStyles = useCallback(
    (menuGroup: any, imageUrl?: boolean) => {
      const menuGrp = navData.find(item => item.menuGroup === menuGroup)
      const currentScreen = pathname.includes('_')
        ? pathname.split('/').pop()?.split('_').slice(0, -1).join(' ') || ''
        : pathname.split('/').pop() || ''

      const selectedRoute = hasMatchingName(menuGrp, currentScreen)
      if (selectedRoute) {
        if (imageUrl) {
          return true
        }
        return {
          backgroundColor: brandColor,
          color: isLightColor(brandColor)
        }
      }

      return {
        backgroundColor: 'transparent',
        color: 'unset'
      }
    },
    [hoverColor, brandColor, sidebarStyle]
  )

  const menuPlacement = useMemo(() => {
    if (fullView) return ''
    return 'center'
  }, [fullView])

  // Helper function to get grid style for a section (uses the 24 grid order)
  const getGridStyle: (sectionName: string) => React.CSSProperties = (
    sectionName: string
  ) => {
    if (!navBarItemsOrder?.length) return {}

    const item = navBarItemsOrder.find(
      order => order.name.toLowerCase() === sectionName.toLowerCase()
    )

    if (!item) return { display: 'none' }

    return {
      gridRow: item['gridRow']
    }
  }

  /*
   * NOTE: The sections below are plain JSX elements (not components created
   * with useCallback). Rendering them as <Section /> made React remount them
   * whenever the memoized function changed, which reset dropdown/popup state
   * (for example the OPR dropdown opened and closed immediately).
   */

  // Menu Items section - with conditional overflow handling
  const menuItemsSection = (
    <div
      className={clsx('scrollbar-none col-span-full flex w-full flex-col justify-start content-start gap-2 overflow-x-hidden pt-2 [&>*]:h-auto [&>*]:flex-none', {
        'max-h-[70vh] overflow-y-scroll': !navBarItemsOrder?.length,
        'overflow-y-auto min-h-0': navBarItemsOrder,
      })}
      style={{
        ...getGridStyle('menu items'),
        alignItems: isCompact ? 'center' : menuPlacement
      }}
    >
      {navData &&
        navData.map((menu, index): any => {
          if (menu.menuGroup) {
            const isSelected = typeof getDropDownStyles(menu.menuGroup, true) == 'boolean';
            return (
              <Tooltip
                key={index}
                title={menu.menuGroupLabel}
                placement='right-start'
              >
                <DropdownMenu
                  renderSwitcher={(props: any) => (
                    <div
                      {...props}
                      className={clsx('flex cursor-pointer items-center justify-center bg-transparent', { 'w-full min-w-0': isCompact })}
                    >
                      {fullView ? (
                        <button
                          className={clsx('p-[0.3vw] rounded-[0.3vw]', isCompact && 'w-full min-w-0 max-w-full', {
                            'text-[var(--brand-color)] hover:bg-[var(--hover-color)]': !isSelected,
                            'bg-[var(--brand-color)]': isSelected
                          })}
                        >
                          <div className={`${getMenuClassName()} w-[100%] min-w-0`}>
                            <div className={clsx('flex items-center', isCompact ? 'w-full justify-center' : 'w-[20%] justify-end')}>
                              {menu.icon ? (
                                <Image
                                  className='h-[2vh] w-[1vw]'
                                  width={100}
                                  height={100}
                                  alt='icon'
                                  src={getCdnImage(menu.icon)}
                                  style={{
                                    filter:
                                      isSelected || isDark
                                        ? 'invert(1) sepia(1) hue-rotate(180deg) saturate(3)'
                                        : 'unset'
                                  }}
                                />
                              ) : (
                                <FileGallery
                                  height='20'
                                  width='20'
                                  fill={
                                    isSelected
                                      ? isLightColor(brandColor)
                                      : isDark
                                        ? '#fff'
                                        : '#1C274C'
                                  }
                                />
                              )}
                            </div>
                            <span
                              style={{
                                padding: '0px',
                                width: isCompact ? '100%' : '80%',
                                display: 'flex',
                                justifyContent: `${sidebarStyle === 'condensed' || isCompact
                                  ? 'center'
                                  : 'flex-start'
                                  }`,
                                alignItems: 'center'
                              }}
                              className={clsx('flex min-w-0 items-center justify-center whitespace-nowrap bg-transparent text-center transition-all delay-0 duration-75 ease-in-out', { 'pl-2': !isCompact })}
                            >
                              <p
                                className={twMerge(
                                  isCompact ? 'w-full' : 'w-[110px]',
                                  'truncate font-medium leading-[2vh]',
                                  fullView && sidebarStyle !== 'condensed' && !isCompact
                                    ? 'text-start'
                                    : 'text-center'
                                )}
                                style={{
                                  transition: 'all 0.2s ease-in-out'
                                }}
                              >
                                {menu.menuGroupLabel}
                              </p>
                            </span>
                          </div>
                        </button>
                      ) : (
                        <button
                          className={clsx('p-[0.3vw] rounded-[0.3vw]', isCompact && 'w-full min-w-0 max-w-full', {
                            'text-[var(--brand-color)] hover:bg-[var(--hover-color)]': !isSelected,
                            'bg-[var(--brand-color)]': isSelected
                          })}
                        >
                          <span className='flex items-center'>
                            {menu.icon ? (
                              <Image
                                className='h-[2vh] w-[1vw]'
                                width={100}
                                height={100}
                                alt='icon'
                                src={getCdnImage(menu.icon)}
                                style={{
                                  filter:
                                    isSelected || isDark
                                      ? 'invert(1) sepia(1) hue-rotate(180deg) saturate(3)'
                                      : 'unset'
                                }}
                              />
                            ) : (
                              <FileGallery
                                height='20'
                                width='20'
                                fill={
                                  isSelected
                                    ? isLightColor(brandColor)
                                    : isDark
                                      ? '#fff'
                                      : '#1C274C'
                                }
                              />
                            )}
                          </span>
                        </button>
                      )}
                    </div>
                  )}
                  key={index}
                  items={getNestedMenu(menu)}
                  popupProps={{
                    style: {
                      position: 'fixed'
                    }
                  }}
                />
              </Tooltip>
            )
          } else {
            const routingName =
              '/' +
              menu.screenDetails[0].name.replace(/ /g, '_') +
              '_' +
              menu.screenDetails[0].key.split(':').at(-1);
            const isSelected = routingName == pathname;
            return (
              <Tooltip
                key={index}
                title={menu.menuGroupLabel}
                placement='right-start'
              >
                <button
                  className={clsx('p-[0.3vw] rounded-[0.3vw]', isCompact && 'w-full min-w-0 max-w-full', {
                    'text-[var(--brand-color)] hover:bg-[var(--hover-color)]': !isSelected,
                    'bg-[var(--brand-color)]': isSelected
                  })}
                >
                  <div
                    key={index}
                    className={twMerge(
                      `${getMenuClassName()} rounded bg-transparent px-0.5 py-2`,
                      fullView ? '' : 'px-3 py-2'
                    )}
                    onClick={() => router.push(routingName)}
                    style={{
                      width: '100%',
                      justifyContent: fullView && !isCompact ? 'unset' : 'center',
                      color:
                        routingName == pathname
                          ? `${isLightColor(brandColor)}`
                          : 'unset'
                    }}
                  >
                    {menu.screenDetails[0].icon ? (
                      <Image
                        className='h-[2vh] w-[1vw]'
                        width={100}
                        height={100}
                        alt='icon'
                        src={getCdnImage(menu.screenDetails[0].icon)}
                        style={{
                          filter:
                            routingName == pathname || isDark
                              ? 'invert(1) sepia(1) hue-rotate(180deg) saturate(3)'
                              : 'unset'
                        }}
                      />
                    ) : (
                      <FileGallery
                        height='20'
                        width='20'
                        fill={
                          routingName == pathname
                            ? `${isLightColor(brandColor)}`
                            : isDark
                              ? '#fff'
                              : '#1C274C'
                        }
                      />
                    )}
                    {fullView && (
                      <div className={clsx('truncate', isCompact ? 'w-full text-center' : 'w-[100px]', {
                        'text-left': sidebarStyle !== 'condensed' && !isCompact
                      })} key={index}>
                        {menu.menuGroupLabel}
                      </div>
                    )}
                  </div>
                </button>
              </Tooltip>
            )
          }
        })}
    </div>
  )

  // OPR Matrix section
  const oprMatrixSection = (
    <div
      className={clsx('px-0 col-span-full flex flex-col justify-start overflow-x-hidden [&>*]:h-auto [&>*]:flex-none', {
        hidden: !tp_ps && oprTemplate !== "wallet",
        '': fullView
      })}
      style={getGridStyle('opr matrix')}
    >
      {oprTemplate == 'wallet' ?
        <OPRTemplate
          fullView={fullView && !isCompact}
          popupPlacement='bottom-start'
          className='flex-col justify-start content-start gap-2 pb-2 px-[unset] 2xl:px-4 [&>*]:h-auto [&>*]:flex-none'
          selectedAccessProfileForWallet={selectedAccessProfileForWallet}
          setSelectedAccessProfileForWallet={setSelectedAccessProfileForWallet}
        /> :
        <OPRTopNavSelector
          selectedAccessProfile={selectedAccessProfile}
          className='flex-col justify-start content-start gap-2 pb-2 px-[unset] 2xl:px-4 [&>*]:h-auto [&>*]:flex-none'
          popupPlacement='right-end'
          fullView={fullView && !isCompact}
        />
      }
    </div>
  )

  // Profile section
  const profileSection = (
    <div
      style={getGridStyle('profile')}
      className='flex col-span-full items-center justify-center'
    >
      {fullView && !isCompact ? (
        <FullViewAvatar
          brandColor={brandColor}
          logout={handleLogout}
          user={user}
          fullView={fullView}
          userDetails={userDetails}
          selectedAccessProfile={selectedAccessProfile}
          oprTemplate={oprTemplate}
        />
      ) : (
        <PartialViewAvatar
          brandColor={brandColor}
          logout={handleLogout}
          user={user}
          fullView={fullView}
          userDetails={userDetails}
          oprTemplate={oprTemplate}
        />
      )}
    </div>
  )

  const logoSection = (
    // span all columns so the logo is always centered inside the sidebar
    <div className='flex flex-col w-full items-center justify-center gap-1 pb-[0.5vh]' style={getGridStyle('logo') ? { ...getGridStyle('logo'), gridColumn: '1 / -1' } : {}}>
      {logo ? (
        <Image
          className='min-h-[3vh] max-h-[5vh] h-auto w-auto'
          width={100}
          height={100}
          src={getCdnImage(logo)}
          alt='logo'
        />
      ) : (
        <Logo />
      )}
      <span
        className={clsx("truncate font-semibold text-[var(--brand-color)] text-fsbase", {
          "w-[4vw]": !fullView && !isCompact,
          "w-[8vw]": fullView && !isCompact,
          "w-full text-center": isCompact
        })}
        title={appName}>
        {appName}
      </span>
    </div>
  )

  const appLogoSection = (
    <div className='flex items-center gap-1 justify-center' style={getGridStyle('app logo')}>
      {appLogo && (
        <Image
          width={100}
          height={100}
          className='min-h-[3vh] max-h-[5vh] h-auto w-auto'
          src={getCdnImage(appLogo)}
          alt='appLogo'
        />
      )}
    </div>
  )

  // Default layout (without grid)
  if (!navBarItemsOrder || navBarItemsOrder?.length === 0) {
    return (
      <div
        className={`g-root flex h-full flex-col items-center justify-between px-2 py-2 text-center`}
        onMouseEnter={() => sidebarStyle == 'hoverView' && setFullView(true)}
        onMouseLeave={() => sidebarStyle == 'hoverView' && setFullView(false)}
      >
        <div>
          {logoSection}
          {appLogoSection}
          {menuItemsSection}
        </div>
        <div className='flex w-full flex-col items-center justify-center'>
          {oprMatrixSection}
          {profileSection}
        </div>
      </div>
    )
  }

  // Grid layout (with navBarItemsOrder) - 24 rows, columns doubled (6 -> 12, 12 -> 24)
  return (
    <div
      className={`grid h-full w-full px-2 py-2 text-center overflow-hidden`}
      style={{
        gridTemplateRows: `repeat(${GRID_SIZE}, minmax(0, 1fr))`,
        gridTemplateColumns: `repeat(${sidebarStyle == "compact" ? 12 : sidebarStyle === "hoverView" && fullView ? 24 : 12}, minmax(0, 1fr))`,
        gap: '0.5rem'
      }}
      onMouseEnter={() => sidebarStyle == 'hoverView' && setFullView(true)}
      onMouseLeave={() => sidebarStyle == 'hoverView' && setFullView(false)}
    >
      {logoSection}
      {appLogoSection}
      {menuItemsSection}
      {oprMatrixSection}
      {profileSection}
    </div>
  )
}

export default SideNav

// FullViewAvatar and PartialViewAvatar components remain the same...

const FullViewAvatar = ({
  logout,
  user,
  brandColor,
  fullView,
  userDetails,
  selectedAccessProfile,
  oprTemplate
}: {
  fullView: boolean
  logout: () => void
  user: string
  brandColor: string
  userDetails: any
  selectedAccessProfile: string
  oprTemplate: "standard" | "wallet"
}) => {
  const router = useRouter()
  const [isPopoverOpen, setIsPopoverOpen] = useState(false)
  const popoverButtonElement = useRef<HTMLDivElement>(null)
  const popupContentRef = useRef<HTMLDivElement>(null)

  // Close the popup when the user clicks anywhere outside the avatar or the popup content
  useEffect(() => {
    if (!isPopoverOpen) return

    const handleOutsideClick = (event: MouseEvent) => {
      const target = event.target as Node
      if (popoverButtonElement.current?.contains(target)) return
      if (popupContentRef.current?.contains(target)) return
      setIsPopoverOpen(false)
    }

    document.addEventListener('mousedown', handleOutsideClick, true)
    return () =>
      document.removeEventListener('mousedown', handleOutsideClick, true)
  }, [isPopoverOpen])
  const { borderColor, isDark } = useTheme()
  const pathname = usePathname()
  const { token } = useGlobal();
  const decodedTokenObj: any = decodeToken(token)
  return (
    <>
      <div
        onClick={() => setIsPopoverOpen(prev => !prev)}
        ref={popoverButtonElement}
        className={twMerge(
          'flex items-center gap-2 rounded-lg border px-[0.8vw] py-[0.7vh]',
          borderColor
        )}
      >
        <div className='h-9 w-10 cursor-pointer rounded-full justify-self-center'>
          <Avatar
            theme='brand'
            view='filled'
            imageUrl={getCdnImage(userDetails?.profile)}
            icon='FaRegUser'
          />
        </div>
        <div className='flex flex-col gap-[0.15rem] justify-center items-start ' >
          <Text contentAlign='left'>{user}</Text>
          <Text className='whitespace-nowrap text-xs' contentAlign='left'>{userDetails.accessProfile[0]}</Text>
        </div>
      </div>
      <div>
        <Popup
          anchorRef={popoverButtonElement}
          open={isPopoverOpen}
          onClose={() => setIsPopoverOpen(false)}
          placement='right'
          hasArrow={false}
        >
          <div ref={popupContentRef}>
            <div className='flex flex-col items-center gap-1'>
              <div className='h-11 w-11 rounded-full'>
                <Avatar
                  theme='brand'
                  view='filled'
                  imageUrl={getCdnImage(userDetails?.profile)}
                  icon='FaRegUser'
                />
              </div>

              <Text className='font-medium'>
                {`${userDetails.firstName} ${userDetails.lastName}`}
              </Text>
            </div>

            <hr className={twMerge('mt-1 w-full border', borderColor)} />

            <div className='mt-2 flex flex-col gap-2'>
              <Text contentAlign='left'>
                ORGANIZATION MATRIX
              </Text>
              <div className='flex items-center gap-1'>
                <OrgStructure
                  height='20'
                  width='20'
                  fill={isDark ? 'white' : 'black'}
                />
                <Text contentAlign='left'>
                  Organization
                </Text>
              </div>
              <Text
                color='brand'
                contentAlign='left'
                className='block w-full truncate text-left'
              >
                {decodedTokenObj.orgName}
              </Text>
              <div className='flex items-center gap-1'>
                <ProdStructure
                  height='20'
                  width='20'
                  fill={isDark ? 'white' : 'black'}
                />
                <Text contentAlign='left'>
                  Products
                </Text>
              </div>
              <Text
                color='brand'
                contentAlign='left'
                className='block w-full truncate text-left'
              >
                {decodedTokenObj.psName}
              </Text>
              <div className='flex items-center gap-1'>
                <RoleStructure
                  height='20'
                  width='20'
                  fill={isDark ? 'white' : 'black'}
                />
                <Text contentAlign='left'>
                  Roles
                </Text>
              </div>
              <Text
                color='brand'
                contentAlign='left'
                className='block w-full truncate text-left'
              >
                {decodedTokenObj.roleName}
              </Text>
            </div>

            <hr className={twMerge('mt-1 w-full border', borderColor)} />

            <div className='flex flex-col gap-2 pt-2'>
              {pathname !== '/select-context' && oprTemplate !== "wallet" && (
                <div
                  onClick={() => router.push('/select-context')}
                  className='flex cursor-pointer items-center gap-2'
                >
                  <RotateIcon fill={isDark ? 'white' : 'black'} />
                  <div>
                    <Text>Change Profile</Text>
                  </div>
                </div>
              )}

              {pathname !== '/app-hub' && <div
                onClick={() => router.push('/app-hub')}
                className='flex cursor-pointer items-center gap-2'
              >
                <RotateIcon fill={isDark ? 'white' : 'black'} />
                <div>
                  <Text>Switch Application</Text>
                </div>
              </div>}

              {pathname !== '/select-context' && pathname !== '/user' && pathname !== '/app-hub' && (
                <div
                  onClick={() => router.push('/user')}
                  className='flex cursor-pointer items-center gap-2'
                >
                  <SettingsIcon fill={isDark ? 'white' : 'black'} />
                  <div>
                    <Text>Settings</Text>
                  </div>
                </div>
              )}
              <div
                onClick={logout}
                className='flex cursor-pointer items-center gap-2'
              >
                <LogoutIcon />
                <div>
                  <Text className='text-[#F44336]'>
                    Log out
                  </Text>
                </div>
              </div>
            </div>
          </div>
        </Popup>
      </div>
    </>
  )
}

const PartialViewAvatar = ({
  logout,
  user,
  brandColor,
  fullView,
  userDetails,
  oprTemplate
}: {
  fullView: boolean
  logout: () => void
  user: string
  brandColor: string
  userDetails: any
  oprTemplate: "standard" | "wallet"
}) => {
  const router = useRouter()
  const tp_ps = getCookie('tp_ps')
  const [isPopoverOpen, setIsPopoverOpen] = useState(false)
  const popoverButtonElement = useRef<HTMLDivElement>(null)
  const popupContentRef = useRef<HTMLDivElement>(null)

  // Close the popup when the user clicks anywhere outside the avatar or the popup content
  useEffect(() => {
    if (!isPopoverOpen) return

    const handleOutsideClick = (event: MouseEvent) => {
      const target = event.target as Node
      if (popoverButtonElement.current?.contains(target)) return
      if (popupContentRef.current?.contains(target)) return
      setIsPopoverOpen(false)
    }

    document.addEventListener('mousedown', handleOutsideClick, true)
    return () =>
      document.removeEventListener('mousedown', handleOutsideClick, true)
  }, [isPopoverOpen])
  const { borderColor, isDark } = useTheme()
  const pathname = usePathname()
  const { token } = useGlobal();
  const decodedTokenObj: any = decodeToken(token)

  return (
    <>
      <div
        onClick={() => setIsPopoverOpen(prev => !prev)}
        ref={popoverButtonElement}
        className='h-9 w-10 cursor-pointer rounded-full justify-self-center'
      >
        <Avatar
          theme='brand'
          view='filled'
          imageUrl={getCdnImage(userDetails?.profile)}
          icon='FaRegUser'
        />
      </div>
      <div>
        <Popup
          anchorRef={popoverButtonElement}
          open={isPopoverOpen}
          onClose={() => setIsPopoverOpen(false)}
          placement='right'
          hasArrow={false}
        >
          <div ref={popupContentRef}>
            <div className='flex flex-col items-center gap-1'>
              <div className='h-11 w-11 rounded-full'>
                <Avatar
                  theme='brand'
                  view='filled'
                  imageUrl={getCdnImage(userDetails?.profile)}
                  icon='FaRegUser'
                />
              </div>

              <Text className='font-medium'>
                {`${userDetails.firstName} ${userDetails.lastName}`}
              </Text>
            </div>

            <hr className={twMerge('mt-1 w-full border', borderColor)} />

            <div className='mt-2 flex flex-col gap-2'>
              <Text contentAlign='left'>
                ORGANIZATION MATRIX
              </Text>
              <div className='flex items-center gap-1'>
                <OrgStructure
                  height='20'
                  width='20'
                  fill={isDark ? 'white' : 'black'}
                />
                <Text contentAlign='left'>
                  Organization
                </Text>
              </div>
              <Text
                color='brand'
                contentAlign='left'
                className='block w-full truncate text-left'
              >
                {decodedTokenObj.orgName}
              </Text>
              <div className='flex items-center gap-1'>
                <ProdStructure
                  height='20'
                  width='20'
                  fill={isDark ? 'white' : 'black'}
                />
                <Text contentAlign='left'>
                  Products
                </Text>
              </div>
              <Text
                color='brand'
                contentAlign='left'
                className='block w-full truncate text-left'
              >
                {decodedTokenObj.psName}
              </Text>
              <div className='flex items-center gap-1'>
                <RoleStructure
                  height='20'
                  width='20'
                  fill={isDark ? 'white' : 'black'}
                />
                <Text contentAlign='left'>
                  Roles
                </Text>
              </div>
              <Text
                color='brand'
                contentAlign='left'
                className='block w-full truncate text-left'
              >
                {decodedTokenObj.roleName}
              </Text>
            </div>

            <hr className={twMerge('mt-1 w-full border', borderColor)} />

            <div className='flex flex-col gap-2 pt-2'>
              {pathname !== '/select-context' && oprTemplate !== "wallet" && (
                <div
                  onClick={() => router.push('/select-context')}
                  className='flex cursor-pointer items-center gap-2'
                >
                  <RotateIcon fill={isDark ? 'white' : 'black'} />
                  <div>
                    <Text>Change Profile</Text>
                  </div>
                </div>
              )}

              {pathname !== '/app-hub' && <div
                onClick={() => router.push('/app-hub')}
                className='flex cursor-pointer items-center gap-2'
              >
                <RotateIcon fill={isDark ? 'white' : 'black'} />
                <div>
                  <Text>Switch Application</Text>
                </div>
              </div>}

              {pathname !== '/select-context' && pathname !== '/user' && pathname !== '/app-hub' && (
                <div
                  onClick={() => router.push('/user')}
                  className='flex cursor-pointer items-center gap-2'
                >
                  <SettingsIcon fill={isDark ? 'white' : 'black'} />
                  <div>
                    <Text>Settings</Text>
                  </div>
                </div>
              )}
              <div
                onClick={logout}
                className='flex cursor-pointer items-center gap-2'
              >
                <LogoutIcon />
                <div>
                  <Text className='text-[#F44336]'>
                    Log out
                  </Text>
                </div>
              </div>
            </div>
          </div>
        </Popup>
      </div>
    </>
  )
}