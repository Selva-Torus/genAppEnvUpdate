import React, { useContext, useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { createPortal } from 'react-dom'
import { usePathname, useRouter } from 'next/navigation'
import { setCookie } from '../cookieMgment'
import { AxiosService } from '../axiosService'
import clsx from 'clsx'
import { GoChevronDown } from 'react-icons/go'
import { OrgStructure, ProdStructure, RoleStructure } from '../svgApplication'
import { Text } from '@/components/Text'
import { useTheme } from '@/hooks/useTheme'
import { MdClose } from 'react-icons/md'
import { LuSearch, LuPackage, LuShieldCheck } from 'react-icons/lu'
import { TotalContext, TotalContextProps } from '@/app/globalContext'
import { getCdnImage } from '@/app/utils/getAssets'
import { isLightColor } from '../utils'
import Image from 'next/image'
import axios from 'axios'
import { useGlobal } from '@/context/GlobalContext'
import { getPublicEnv } from '@/app/components/public-env'
import { Dropdown } from '@/components/Dropdown'
import { findScreenByKey, findScreenByname, navData } from '@/lib/navDetails'
import decodeToken from '../decodeToken'

interface Role {
    roleCode: string
    roleName: string
    roleId: string
}

interface RoleGroup {
    roleGrpCode: string
    roleGrpName: string
    roleGrpId: string
    roles: Role[]
}

interface Product {
    psCode: string
    psName: string
    psLogo: string
    psId: string
    roleGrp: RoleGroup[]
    webScreen?: string
    mobileScreen?: string
}

interface ProductGroup {
    psGrpCode: string
    psGrpName: string
    psGrpId: string
    ps: Product[]
}

interface SubOrg {
    subOrgCode: string
    subOrgName: string
    subOrgId: string
    srcId: string
    psGrp: ProductGroup[]
}

interface SubOrgGroup {
    subOrgGrpCode: string
    subOrgGrpName: string
    subOrgGrpId: string
    srcId: string
    subOrg: SubOrg[]
}

interface Organization {
    orgCode: string
    orgName: string
    orgId: string
    srcId: string
    psGrp: ProductGroup[]
    subOrgGrp?: SubOrgGroup[]
}

interface OrgGroup {
    orgGrpCode: string
    orgGrpName: string
    orgGrpId: string
    srcId: string
    org: Organization[]
}

const buildSelectionFromCombination = (profile: any, combo: any) => {
    const orgGrps: OrgGroup[] = profile?.orgGrp ?? []

    const ogIdx = orgGrps.findIndex(og => og.orgGrpCode === combo?.orgGrpCode)
    const og = ogIdx >= 0 ? orgGrps[ogIdx] : undefined

    const oIdx = og ? og.org.findIndex(o => o.orgCode === combo?.orgCode) : -1
    const o = og && oIdx >= 0 ? og.org[oIdx] : undefined

    const org = {
        orgGrpCode: combo?.orgGrpCode,
        orgGrpName: combo?.orgGrpName,
        orgCode: combo?.orgCode,
        orgName: combo?.orgName,
        path: o ? `${ogIdx}.org.${oIdx}.psGrp` : '',
        id: o?.orgId ?? ''
    }

    let subOrg: any = null
    let subOrgFound = true
    let productGroups: ProductGroup[] = o?.psGrp ?? []

    if (combo?.subOrgGrpCode && combo?.subOrgCode) {
        subOrgFound = false
        if (o) {
            const sogIdx = (o.subOrgGrp ?? []).findIndex(
                sog => sog.subOrgGrpCode === combo.subOrgGrpCode
            )
            const sog = sogIdx >= 0 ? o.subOrgGrp![sogIdx] : undefined
            const soIdx = sog
                ? sog.subOrg.findIndex(so => so.subOrgCode === combo.subOrgCode)
                : -1
            const so = sog && soIdx >= 0 ? sog.subOrg[soIdx] : undefined

            if (so) {
                subOrgFound = true
                subOrg = {
                    subOrgGrpCode: combo.subOrgGrpCode,
                    subOrgGrpName: combo.subOrgGrpName,
                    subOrgCode: combo.subOrgCode,
                    subOrgName: combo.subOrgName,
                    path: `${ogIdx}.org.${oIdx}.subOrgGrp.${sogIdx}.subOrg.${soIdx}.psGrp`,
                    id: so.subOrgId
                }
                productGroups = so.psGrp ?? []
            }
        }
    }

    const psGrp = productGroups.find(pg => pg.psGrpCode === combo?.psGrpCode)
    const ps = psGrp?.ps?.find(p => p.psCode === combo?.psCode)

    const prod = {
        psGrpCode: combo?.psGrpCode,
        psGrpName: combo?.psGrpName,
        psCode: combo?.psCode,
        psName: combo?.psName,
        psLogo: ps?.psLogo ?? ''
    }

    const role = {
        roleGrpCode: combo?.roleGrpCode,
        roleGrpName: combo?.roleGrpName,
        roleCode: combo?.roleCode,
        roleName: combo?.roleName
    }

    const roleFound = !!ps?.roleGrp?.some(
        rg =>
            rg.roleGrpCode === combo?.roleGrpCode &&
            rg.roles?.some(r => r.roleCode === combo?.roleCode)
    )

    const valid = !!o && subOrgFound && !!ps && roleFound

    return { org, subOrg, prod, role, valid }
}

const RenderProd = ({
    prodGrpData,
    selectedProd,
    onSelectProd,
    closeModal,
    anchorRef,
    placement
}: {
    prodGrpData: ProductGroup[]
    selectedProd: any
    onSelectProd: (prod: any, prodItem: Product) => void
    closeModal: () => void
    anchorRef: React.RefObject<HTMLElement | null>
    placement?: string
}) => {
    const { borderColor, isDark, bgColor } = useTheme()
    const [searchTerm, setSearchTerm] = React.useState('')
    const panelRef = useRef<HTMLDivElement>(null)
    const [panelStyle, setPanelStyle] = React.useState<React.CSSProperties>({
        position: 'fixed',
        visibility: 'hidden'
    })

    useLayoutEffect(() => {
        const GAP = 8
        const MARGIN = 8

        const recalc = () => {
            const anchor = anchorRef.current
            if (!anchor) return
            const rect = anchor.getBoundingClientRect()
            const width = Math.min(400, window.innerWidth - MARGIN * 2)

            let left: number
            if (String(placement).endsWith('-end')) {
                left = rect.right - width
            } else if (String(placement).endsWith('-start')) {
                left = rect.left
            } else {
                left = rect.left + rect.width / 2 - width / 2
            }
            left = Math.max(MARGIN, Math.min(left, window.innerWidth - width - MARGIN))

            const top = rect.bottom + GAP
            const maxHeight = Math.max(200, window.innerHeight - top - MARGIN)

            setPanelStyle({
                position: 'fixed',
                top,
                left,
                width,
                maxHeight,
                zIndex: 9999
            })
        }

        recalc()
        window.addEventListener('resize', recalc)
        window.addEventListener('scroll', recalc, true)
        return () => {
            window.removeEventListener('resize', recalc)
            window.removeEventListener('scroll', recalc, true)
        }
    }, [anchorRef, placement])

    useEffect(() => {
        const onMouseDown = (e: MouseEvent) => {
            const target = e.target as Node
            if (panelRef.current?.contains(target)) return
            if (anchorRef.current?.contains(target)) return
            closeModal()
        }
        document.addEventListener('mousedown', onMouseDown)
        return () => document.removeEventListener('mousedown', onMouseDown)
    }, [anchorRef, closeModal])

    useEffect(() => {
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') closeModal()
        }
        document.addEventListener('keydown', onKeyDown)
        return () => document.removeEventListener('keydown', onKeyDown)
    }, [closeModal])

    const filterProdData = (prodGrpData: ProductGroup[], searchTerm: string) => {
        if (!searchTerm) return prodGrpData

        const lowerSearch = searchTerm.toLowerCase()

        return prodGrpData
            .map(prodGrp => {
                const prodGrpMatches = prodGrp.psGrpName
                    .toLowerCase()
                    .includes(lowerSearch)

                const filteredProds =
                    prodGrp.ps?.filter(prod =>
                        prod.psName.toLowerCase().includes(lowerSearch)
                    ) || []

                if (prodGrpMatches || filteredProds.length > 0) {
                    return {
                        ...prodGrp,
                        ps: prodGrpMatches ? prodGrp.ps : filteredProds
                    }
                }
                return null
            })
            .filter(Boolean) as ProductGroup[]
    }

    const filteredData = filterProdData(prodGrpData, searchTerm)

    const isProdSelected = (prod: Product, prodGrp: ProductGroup) => {
        return (
            selectedProd?.psCode === prod.psCode &&
            selectedProd?.psGrpCode === prodGrp.psGrpCode
        )
    }

    return createPortal(
        <div
            ref={panelRef}
            role='dialog'
            style={panelStyle}
            className={clsx(
                'flex flex-col gap-4 rounded-xl border p-4 shadow-xl bg-white',
                borderColor,
                isDark ? 'text-white' : 'text-black'
            )}
        >
            <div className='flex w-full items-center justify-between'>
                <Text contentAlign='left'>Products</Text>
                <button onClick={closeModal}>
                    <MdClose />
                </button>
            </div>

            <div
                className={clsx(
                    'flex w-full items-center gap-[.5vw] rounded-lg border px-4 py-2',
                    borderColor
                )}
            >
                <span>
                    <LuSearch />
                </span>
                <input
                    value={searchTerm}
                    onChange={e => setSearchTerm(e.target.value)}
                    placeholder={'Search'}
                    className={clsx(`w-full outline-none`, bgColor)}
                />
            </div>

            <div className='flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto pr-1 scrollbar-hide'>
                {filteredData.map((prodGrp: ProductGroup) =>
                    prodGrp?.ps?.length ? (
                        <div key={prodGrp.psGrpId} className='flex flex-col gap-2'>
                            <Text contentAlign='left'>{prodGrp.psGrpName}</Text>

                            <div className='grid grid-cols-4 gap-3'>
                                {prodGrp.ps.map((prod: Product) => (
                                    <button
                                        key={prod.psId}
                                        title={prod.psName}
                                        className={clsx(
                                            'flex h-24 min-w-0 flex-col justify-between rounded-lg border p-3 text-left transition-colors hover:bg-[var(--hover-color)]',
                                            borderColor,
                                            {
                                                'bg-[var(--selection-color)]': isProdSelected(
                                                    prod,
                                                    prodGrp
                                                )
                                            }
                                        )}
                                        onClick={() => {
                                            onSelectProd(
                                                {
                                                    psGrpCode: prodGrp.psGrpCode,
                                                    psGrpName: prodGrp.psGrpName,
                                                    psCode: prod.psCode,
                                                    psName: prod.psName,
                                                    psLogo: prod?.psLogo ?? ''
                                                },
                                                prod
                                            )
                                            closeModal()
                                        }}
                                    >
                                        <span className='flex h-9 w-9 items-center justify-center rounded-md bg-white'>
                                            {prod.psLogo ? (
                                                <Image
                                                    className='h-7 w-7 object-contain'
                                                    width={40}
                                                    height={40}
                                                    src={getCdnImage(prod.psLogo)}
                                                    alt={prod.psName}
                                                />
                                            ) : (
                                                <LuPackage className='text-black' size={20} />
                                            )}
                                        </span>
                                        <span className='block w-full truncate text-sm'>
                                            {prod.psName}
                                        </span>
                                    </button>
                                ))}
                            </div>
                        </div>
                    ) : null
                )}
            </div>
        </div>,
        document.body
    )
}

const RenderAccessProfileMenu = ({
    profiles,
    selectedProfile,
    onSelect,
    closeMenu,
    anchorRef
}: {
    profiles: string[]
    selectedProfile?: string
    onSelect: (profile: string) => void
    closeMenu: () => void
    anchorRef: React.RefObject<HTMLElement | null>
}) => {
    const { borderColor, isDark } = useTheme()
    const panelRef = useRef<HTMLDivElement>(null)
    const [panelStyle, setPanelStyle] = React.useState<React.CSSProperties>({
        position: 'fixed',
        visibility: 'hidden'
    })

    useLayoutEffect(() => {
        const GAP = 8
        const MARGIN = 8
        const PANEL_WIDTH = 220

        const recalc = () => {
            const anchor = anchorRef.current
            if (!anchor) return
            const rect = anchor.getBoundingClientRect()

            const style: React.CSSProperties = {
                position: 'fixed',
                width: PANEL_WIDTH,
                zIndex: 9999
            }

            if (rect.right + GAP + PANEL_WIDTH + MARGIN <= window.innerWidth) {
                style.left = rect.right + GAP
            } else {
                style.right = window.innerWidth - rect.left + GAP
            }

            if (rect.top > window.innerHeight / 2) {
                style.bottom = window.innerHeight - rect.bottom
                style.maxHeight = Math.max(160, rect.bottom - MARGIN)
            } else {
                style.top = rect.top
                style.maxHeight = Math.max(160, window.innerHeight - rect.top - MARGIN)
            }

            setPanelStyle(style)
        }

        recalc()
        window.addEventListener('resize', recalc)
        window.addEventListener('scroll', recalc, true)
        return () => {
            window.removeEventListener('resize', recalc)
            window.removeEventListener('scroll', recalc, true)
        }
    }, [anchorRef])

    useEffect(() => {
        const onMouseDown = (e: MouseEvent) => {
            const target = e.target as Node
            if (panelRef.current?.contains(target)) return
            if (anchorRef.current?.contains(target)) return
            closeMenu()
        }
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') closeMenu()
        }
        document.addEventListener('mousedown', onMouseDown)
        document.addEventListener('keydown', onKeyDown)
        return () => {
            document.removeEventListener('mousedown', onMouseDown)
            document.removeEventListener('keydown', onKeyDown)
        }
    }, [anchorRef, closeMenu])

    return createPortal(
        <div
            ref={panelRef}
            role='listbox'
            style={panelStyle}
            className={clsx(
                'flex flex-col gap-1 overflow-y-auto rounded-xl border bg-white p-2 shadow-xl scrollbar-hide',
                borderColor,
                isDark ? 'text-white' : 'text-black'
            )}
        >
            <div className='px-2 py-1'>
                <Text contentAlign='left'>Access Profile</Text>
            </div>
            {profiles.map(profile => (
                <button
                    key={profile}
                    role='option'
                    aria-selected={profile === selectedProfile}
                    title={profile}
                    className={clsx(
                        'w-full truncate rounded-lg px-3 py-2 text-left text-sm transition-colors hover:bg-[var(--hover-color)]',
                        {
                            'bg-[var(--selection-color)]': profile === selectedProfile
                        }
                    )}
                    onClick={() => {
                        onSelect(profile)
                        closeMenu()
                    }}
                >
                    {profile}
                </button>
            ))}
        </div>,
        document.body
    )
}

const OPRTemplate = ({
    className,
    fullView = true,
    popupPlacement = 'bottom',
    selectedAccessProfileForWallet,
    setSelectedAccessProfileForWallet
}: {
    fullView: boolean
    className?: string
    popupPlacement?: string
    selectedAccessProfileForWallet?: string[]
    setSelectedAccessProfileForWallet?: React.Dispatch<React.SetStateAction<string[]>>
}) => {
    const router = useRouter()
    const [isProdOpen, setIsProdOpen] = React.useState(false)
    const [isProfileOpen, setIsProfileOpen] = React.useState(false)
    const prodPopupRef = React.useRef<HTMLButtonElement>(null)
    const profileBtnRef = React.useRef<HTMLButtonElement>(null)
    const { matchedAccessProfileData, setMatchedAccessProfileData } = useContext(
        TotalContext
    ) as TotalContextProps
    const [selectedOrg, setSelectedOrg] = React.useState<null | any>(null)
    const [selectedSubOrg, setSelectedSubOrg] = React.useState<null | any>(null)
    const [selectedProd, setSelectedProd] = React.useState<null | any>(null)
    const [selectedRole, setSelectedRole] = React.useState<null | any>(null)
    const [accessProfiles, setAccessProfiles] = React.useState<any[]>([])
    const pathname = usePathname()
    const { branding } = useTheme()
    const { token } = useGlobal()
    const { brandColor } = branding
    const brandTextColor = useMemo(() => {
        if (brandColor) {
            return isLightColor(brandColor)
        } else {
            return '#000'
        }
    }, [brandColor])
    let landingScreenFromAccembler: string = 'CK:CT005:FNGK:AF:FNK:UF-UFW:CATK:GSS:AFGK:SMX:AFK:transactionProduct:AFVK:v1';

    const navigateToWebScreen = (webScreen?: string) => {
        //for productChange to navigate
        if (!webScreen) return

        //landing screen assigned from accessProfile is restricted or not  
        const processMenuItems = findScreenByKey(navData, webScreen)
        if (
            processMenuItems &&
            !processMenuItems.restrictedAccessProfile.includes(selectedAccessProfileForWallet?.[0])
        ) {
            const landingScreen = processMenuItems.name.replace(/ /g, '_') +
                '_' +
                processMenuItems.key.split(':').at(-1)
            return router.push(landingScreen)
        }
    }

    const applyAccessProfile = async (
        profile: any,
        combo: any = profile?.combinations?.[0],
        callApi: boolean = true
    ) => {
        if (!profile) return

        setMatchedAccessProfileData(profile)
        setSelectedAccessProfileForWallet?.([profile.accessProfile])
        setIsProdOpen(false)
        setIsProfileOpen(false)

        if (!combo) {
            setSelectedOrg(null)
            setSelectedSubOrg(null)
            setSelectedProd(null)
            setSelectedRole(null)
            return
        }

        const { org, subOrg, prod, role } = buildSelectionFromCombination(profile, combo)

        setSelectedOrg(org)
        setSelectedSubOrg(subOrg)
        setSelectedProd(prod)
        setSelectedRole(role)

        if (callApi) {
            await getAccessToken(role, org, subOrg, prod, profile)

            const processMenuItemsbyname = findScreenByname(navData, pathname
                .replace(/^\//, "")
                .replace(/_v\d+$/, "")
                .replace(/_/g, " "))                

            if (
                processMenuItemsbyname &&
                processMenuItemsbyname.restrictedAccessProfile.includes(profile.accessProfile)
            ) {
                const currentKey = processMenuItemsbyname.key;
                const landingScreenKey = profile?.landingScreen?.webScreen;

                const getAccessibleLandingScreen = (key: string) => {
                    const screen = findScreenByKey(navData, key);

                    if (
                        screen &&
                        !screen.restrictedAccessProfile.includes(profile.accessProfile)
                    ) {
                        return (
                            screen.name.replace(/ /g, '_') +
                            '_' +
                            screen.key.split(':').at(-1)
                        );
                    }

                    return null;
                };

                // Check access-profile landing screen first
                if (currentKey !== landingScreenKey) {
                    const landingScreen = getAccessibleLandingScreen(landingScreenKey);

                    if (landingScreen) {
                        return router.push(landingScreen);
                    }
                }

                // Check assembler landing screen next
                if (currentKey !== landingScreenFromAccembler) {
                    const landingScreen = getAccessibleLandingScreen(
                        landingScreenFromAccembler
                    );

                    if (landingScreen) {
                        return router.push(landingScreen);
                    }
                }

                return router.push('user');
            }
        }
    }

    const getSecurityTemplate = async () => {
        try {
            const res = await AxiosService.get(`UF/getAccessTemplates`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            })
            if (res.status === 200 && Array.isArray(res['data']) && res.data.length) {
                const profiles: any[] = res.data
                setAccessProfiles(profiles)

                const tokenPayload = decodeToken(token)
                const tokenProfile = tokenPayload?.selectedAccessProfile
                    ? profiles.find(p => p.accessProfile === tokenPayload.selectedAccessProfile)
                    : undefined

                if (
                    tokenProfile &&
                    buildSelectionFromCombination(tokenProfile, tokenPayload).valid
                ) {
                    applyAccessProfile(tokenProfile, tokenPayload, false)
                    return
                }

                applyAccessProfile(tokenProfile ?? profiles[0])
            }
        } catch (error) {
            console.error(error)
        }
    }

    useEffect(() => {
        getSecurityTemplate()
    }, [])

    const handleAccessProfileChange = (val: string | string[]) => {
        const name = Array.isArray(val) ? val[0] : val
        const profile = accessProfiles.find(item => item.accessProfile === name)
        applyAccessProfile(profile)
    }

    const products = useMemo(() => {
        const orgGrpData: OrgGroup[] = matchedAccessProfileData?.orgGrp
        let productList: ProductGroup[] = []
        if (!orgGrpData || !selectedOrg) return productList

        orgGrpData
            .filter(og => og.orgGrpCode === selectedOrg.orgGrpCode)
            .forEach(og => {
                og.org
                    .filter(o => o.orgCode === selectedOrg.orgCode)
                    .forEach(o => {
                        if (selectedSubOrg) {
                            o.subOrgGrp
                                ?.filter(sog => sog.subOrgGrpCode === selectedSubOrg.subOrgGrpCode)
                                .forEach(sog => {
                                    sog.subOrg
                                        .filter(so => so.subOrgCode === selectedSubOrg.subOrgCode)
                                        .forEach(so => {
                                            productList = so.psGrp
                                        })
                                })
                        } else {
                            productList = o.psGrp
                        }
                    })
            })
        return productList
    }, [matchedAccessProfileData, selectedOrg, selectedSubOrg])

    const handleSelectProd = async (prod: any, prodItem: Product) => {
        const isSameProduct =
            selectedProd?.psCode === prod.psCode &&
            selectedProd?.psGrpCode === prod.psGrpCode

        if (isSameProduct) {
            navigateToWebScreen(prodItem.webScreen)
            return
        }

        setSelectedProd(prod)

        const firstRoleGrp = prodItem.roleGrp?.[0]
        const firstRole = firstRoleGrp?.roles?.[0]

        if (firstRoleGrp && firstRole) {
            const role = {
                roleGrpCode: firstRoleGrp.roleGrpCode,
                roleGrpName: firstRoleGrp.roleGrpName,
                roleCode: firstRole.roleCode,
                roleName: firstRole.roleName
            }
            setSelectedRole(role)

            const success = await getAccessToken(
                role,
                selectedOrg,
                selectedSubOrg,
                prod,
                matchedAccessProfileData
            )
            if (success) {
                navigateToWebScreen(prodItem.webScreen)
            }
        } else {
            setSelectedRole(null)
        }
    }

    const getAccessToken = async (
        role: any,
        org: any,
        subOrg: any,
        prod: any,
        profile: any
    ): Promise<boolean> => {
        try {
            const selectedCombo = {
                orgGrpCode: org?.orgGrpCode,
                orgCode: org?.orgCode,
                orgGrpName: org?.orgGrpName,
                orgName: org?.orgName,
                roleGrpCode: role?.roleGrpCode,
                roleCode: role?.roleCode,
                roleGrpName: role?.roleGrpName,
                roleName: role?.roleName,
                psGrpCode: prod?.psGrpCode,
                psCode: prod?.psCode,
                psGrpName: prod?.psGrpName,
                psName: prod?.psName,
                psLogo: prod?.psLogo,
                subOrgGrpCode: subOrg ? subOrg?.subOrgGrpCode : '',
                subOrgGrpName: subOrg ? subOrg?.subOrgGrpName : '',
                subOrgCode: subOrg ? subOrg?.subOrgCode : '',
                subOrgName: subOrg ? subOrg?.subOrgName : '',
                orgPath: subOrg ? subOrg?.path : org?.path,
                id: subOrg ? subOrg?.id : org?.id
            }

            const basePath = getPublicEnv('NEXT_PUBLIC_BASE_PATH')
            const res = await axios.post(`${basePath}/next-api/auth/get-access-token`, {
                selectedCombination: selectedCombo,
                selectedAccessProfile: profile?.accessProfile,
                dap: profile?.dap,
                ufClientType: 'UFW'
            })
            if (res.status == 200) {
                setCookie(
                    'tp_ps',
                    btoa(
                        JSON.stringify({
                            selectedCombination: selectedCombo,
                            selectedAccessProfile: [profile?.accessProfile]
                        })
                    )
                )
                return true
            }
            return false
        } catch (error) {
            console.error(error)
            return false
        }
    }

    return (
        <div className={clsx(`h-full flex items-center gap-2  ${fullView ? "justify-evenly" : "justify-around px-4"} overflow-visible min-w-0`, className)}>
            {/* <>
                <button
                    className={clsx(
                        'flex items-center justify-center gap-2 rounded-full bg-[var(--brand-color)]',
                        {
                            'w-[unset] px-3 py-1': !fullView,
                            'max-w-[8vw] min-w-[7vw] px-[1vw] py-[0.3vh]': fullView
                        }
                    )}
                    style={{
                        color: brandTextColor
                    }}
                    title={selectedOrg?.orgName ? `Organization: \n${selectedOrg?.orgName}` : 'Select Organization'}
                    disabled
                >
                    {fullView ? (
                        <>
                            <div className='w-[90%]'>
                                <div className='flex items-center gap-1'>
                                    <OrgStructure height='1vw' width='1vw' />
                                    <Text contentAlign='left' className='!text-[0.6vw]'>
                                        Organization
                                    </Text>
                                </div>
                                <Text
                                    contentAlign='left'
                                    className='block w-full truncate text-left'
                                >
                                    {selectedOrg?.orgName}
                                </Text>
                            </div>
                            <div className='w-[10%]'>
                                <GoChevronDown />
                            </div>
                        </>
                    ) : (
                        <div>
                            <OrgStructure height='18' width='18' />
                        </div>
                    )}
                </button>
            </> */}

            <>
                <button
                    ref={prodPopupRef}
                    onClick={() => {
                        setIsProfileOpen(false)
                        setIsProdOpen(prev => !prev)
                    }}
                    className={clsx(
                        'flex items-center justify-center gap-2 rounded-full bg-[var(--brand-color)]',
                        {
                            'w-[unset] px-3 py-1': !fullView,
                            'max-w-[8vw] min-w-[7vw] px-[1vw] py-[0.3vh]': fullView
                        }
                    )}
                    style={{
                        color: brandTextColor
                    }}
                    title={selectedProd?.psName ? `Product: \n${selectedProd?.psName}` : 'Select Product'}
                >
                    {fullView ? (
                        <>
                            <div className='w-[90%]'>
                                <div className='flex items-center gap-1'>
                                    <ProdStructure height='1vw' width='1vw' />
                                    <Text contentAlign='left' className='!text-[0.6vw]'>
                                        Products
                                    </Text>
                                </div>
                                <Text
                                    contentAlign='left'
                                    className='block w-full truncate text-left'
                                >
                                    {selectedProd?.psName}
                                </Text>
                            </div>
                            <div
                                className={clsx('w-[10%] transition-transform duration-300', {
                                    'rotate-180': isProdOpen
                                })}
                            >
                                <GoChevronDown />
                            </div>
                        </>
                    ) : (
                        <div>
                            <ProdStructure height='18' width='18' />
                        </div>
                    )}
                </button>
            </>

            {/* <>
                <button
                    className={clsx(
                        'flex items-center justify-center gap-2 rounded-full bg-[var(--brand-color)]',
                        {
                            'w-[unset] px-3 py-1': !fullView,
                            'max-w-[8vw] min-w-[7vw] px-[1vw] py-[0.3vh]': fullView
                        }
                    )}
                    style={{
                        color: brandTextColor
                    }}
                    title={selectedRole?.roleName ? `Role: \n${selectedRole?.roleName}` : 'Select Role'}
                    disabled
                >
                    {fullView ? (
                        <>
                            <div className='w-[90%]'>
                                <div className='flex items-center gap-1'>
                                    <RoleStructure height='1vw' width='1vw' />
                                    <Text contentAlign='left' className='!text-[0.6vw]'>
                                        Roles
                                    </Text>
                                </div>
                                <Text
                                    contentAlign='left'
                                    className='block w-full truncate text-left'
                                >
                                    {selectedRole?.roleName}
                                </Text>
                            </div>
                            <div className='w-[10%]'>
                                <GoChevronDown />
                            </div>
                        </>
                    ) : (
                        <div>
                            <RoleStructure height='18' width='18' />
                        </div>
                    )}
                </button>
            </> */}

            {fullView ? (
                <div title={selectedAccessProfileForWallet?.length ? selectedAccessProfileForWallet?.[0] : "Select Access Profile"} className='w-[8vw]'>
                    <Dropdown
                        placeholder='Select Access Profile'
                        value={selectedAccessProfileForWallet?.[0]}
                        staticProps={accessProfiles.map(item => item.accessProfile)}
                        onChange={handleAccessProfileChange}
                        className='text-left'
                    />
                </div>
            ) : (
                <button
                    ref={profileBtnRef}
                    onClick={() => {
                        setIsProdOpen(false)
                        setIsProfileOpen(prev => !prev)
                    }}
                    className='flex w-[unset] items-center justify-center gap-2 rounded-full bg-[var(--brand-color)] px-3 py-1'
                    style={{
                        color: brandTextColor
                    }}
                    title={
                        selectedAccessProfileForWallet?.[0]
                            ? `Access Profile: \n${selectedAccessProfileForWallet?.[0]}`
                            : 'Select Access Profile'
                    }
                >
                    <LuShieldCheck size={18} />
                </button>
            )}
            {selectedProd?.psLogo && (
                <Image
                    className={clsx('h-fit w-fit max-h-[3vh] flex-shrink-0', {
                        'border-l px-2': fullView,
                        'border-t py-2': !fullView,
                    })}
                    width={100}
                    height={100}
                    src={getCdnImage(selectedProd?.psLogo)}
                    alt='appLogo'
                />
            )}
            {isProdOpen && (
                <RenderProd
                    prodGrpData={products}
                    selectedProd={selectedProd}
                    onSelectProd={handleSelectProd}
                    closeModal={() => setIsProdOpen(false)}
                    anchorRef={prodPopupRef}
                    placement={popupPlacement}
                />
            )}
            {!fullView && isProfileOpen && (
                <RenderAccessProfileMenu
                    profiles={accessProfiles.map(item => item.accessProfile)}
                    selectedProfile={selectedAccessProfileForWallet?.[0]}
                    onSelect={name => handleAccessProfileChange(name)}
                    closeMenu={() => setIsProfileOpen(false)}
                    anchorRef={profileBtnRef}
                />
            )}
        </div>
    )
}

export default OPRTemplate