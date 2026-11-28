import type { PopupPlacement } from '@/components/Popup'
import React, { useContext, useEffect, useMemo } from 'react'
import { createPortal } from 'react-dom'
import { setCookie } from '../cookieMgment'
import { AxiosService } from '../axiosService'
import clsx from 'clsx'
import { GoChevronDown } from 'react-icons/go'
import { OrgStructure, ProdStructure, RoleStructure } from '../svgApplication'
import { Text } from '@/components/Text'
import { useTheme } from '@/hooks/useTheme'
import { MdClose } from 'react-icons/md'
import { LuSearch, LuPackage } from 'react-icons/lu'
import { TotalContext, TotalContextProps } from '@/app/globalContext'
import { getCdnImage } from '@/app/utils/getAssets'
import { isLightColor } from '../utils'
import Image from 'next/image'
import axios from 'axios'
import { useGlobal } from '@/context/GlobalContext'
import { getPublicEnv } from '@/app/components/public-env'
import { Dropdown } from '@/components/Dropdown'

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

const decodeToken = (token?: string | null): Record<string, any> | null => {
    try {
        if (!token) return null
        const payload = token.split('.')[1]
        if (!payload) return null
        const base64 = payload.replace(/-/g, '+').replace(/_/g, '/')
        const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=')
        const json = decodeURIComponent(
            atob(padded)
                .split('')
                .map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
                .join('')
        )
        return JSON.parse(json)
    } catch (error) {
        console.error('Token decode failed', error)
        return null
    }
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
    closeModal
}: {
    prodGrpData: ProductGroup[]
    selectedProd: any
    onSelectProd: (prod: any, prodItem: Product) => void
    closeModal: () => void
}) => {
    const { borderColor, isDark, bgColor } = useTheme()
    const [searchTerm, setSearchTerm] = React.useState('')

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
            className="fixed inset-0 z-[999]"
            onClick={closeModal}
        >
            <div
                role="dialog"
                onClick={e => e.stopPropagation()}
                className={clsx(
                    'absolute top-[70px] right-[100px] flex w-[310px] max-h-[70vh] flex-col gap-3 rounded-xl border p-3 shadow-xl bg-white',
                    borderColor,
                    bgColor,
                    isDark ? 'text-white' : 'text-black'
                )}
            >
                {/* Header */}
                <div className="flex w-full items-center justify-between">
                    <Text contentAlign="left">Products</Text>
                    <button onClick={closeModal}>
                        <MdClose />
                    </button>
                </div>

                {/* Search */}
                <div
                    className={clsx(
                        'flex w-full items-center gap-2 rounded-lg border px-3 py-2',
                        borderColor
                    )}
                >
                    <LuSearch />
                    <input
                        value={searchTerm}
                        onChange={e => setSearchTerm(e.target.value)}
                        placeholder="Search"
                        className={clsx('w-full outline-none', bgColor)}
                    />
                </div>

                {/* Product List */}
                <div className="flex max-h-[50vh] flex-col gap-4 overflow-y-auto">
                    {filteredData.map((prodGrp: ProductGroup) =>
                        prodGrp?.ps?.length ? (
                            <div
                                key={prodGrp.psGrpId}
                                className="flex flex-col gap-2"
                            >
                                <Text contentAlign="left">
                                    {prodGrp.psGrpName}
                                </Text>

                                <div className="grid grid-cols-1 gap-2">
                                    {prodGrp.ps.map((prod: Product) => (
                                        <button
                                            key={prod.psId}
                                            title={prod.psName}
                                            className={clsx(
                                                'flex h-12 w-full items-center gap-3 rounded-lg border p-2 text-left hover:bg-[var(--hover-color)]',
                                                borderColor,
                                                {
                                                    'bg-[var(--selection-color)]':
                                                        isProdSelected(prod, prodGrp)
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
                                            <span className="flex h-8 w-8 items-center justify-center rounded-md bg-white">
                                                {prod.psLogo ? (
                                                    <Image
                                                        className="h-7 w-7 object-contain"
                                                        width={40}
                                                        height={40}
                                                        src={getCdnImage(prod.psLogo)}
                                                        alt={prod.psName}
                                                    />
                                                ) : (
                                                    <ProdStructure
                                                        height="18"
                                                        width="18"
                                                    />
                                                )}
                                            </span>

                                            <span className="truncate text-sm">
                                                {prod.psName}
                                            </span>
                                        </button>
                                    ))}
                                </div>
                            </div>
                        ) : null
                    )}
                </div>
            </div>
        </div>,
        document.body
    )
}

const OPRTemplate = ({
    className,
    fullView = true,
    popupPlacement
}: {
    fullView: boolean
    className?: string
    popupPlacement?: PopupPlacement
}) => {
    const [isProdOpen, setIsProdOpen] = React.useState(false)
    const { matchedAccessProfileData, setMatchedAccessProfileData } = useContext(
        TotalContext
    ) as TotalContextProps
    const [selectedOrg, setSelectedOrg] = React.useState<null | any>(null)
    const [selectedSubOrg, setSelectedSubOrg] = React.useState<null | any>(null)
    const [selectedProd, setSelectedProd] = React.useState<null | any>(null)
    const [selectedRole, setSelectedRole] = React.useState<null | any>(null)
    const [accessProfiles, setAccessProfiles] = React.useState<any[]>([])
    const [selectedAccessProfile, setSelectedAccessProfile] = React.useState<string[]>([])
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

    const applyAccessProfile = (
        profile: any,
        combo: any = profile?.combinations?.[0],
        callApi: boolean = true
    ) => {
        if (!profile) return

        setMatchedAccessProfileData(profile)
        setSelectedAccessProfile([profile.accessProfile])
        setIsProdOpen(false)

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
            getAccessToken(role, org, subOrg, prod, profile)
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

    const handleSelectProd = (prod: any, prodItem: Product) => {
        const isSameProduct =
            selectedProd?.psCode === prod.psCode &&
            selectedProd?.psGrpCode === prod.psGrpCode
        if (isSameProduct) return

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
            getAccessToken(role, selectedOrg, selectedSubOrg, prod, matchedAccessProfileData)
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
    ) => {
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
            }
        } catch (error) {
            console.error(error)
        }
    }

    return (
        <div className={clsx(`h-full flex items-center gap-2  ${fullView ? "justify-evenly" : "justify-around px-4"} overflow-visible min-w-0`, className)}>
            <>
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
            </>

            <>
                <button
                    onClick={() => setIsProdOpen(prev => !prev)}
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

            <>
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
            </>

            <div title={selectedAccessProfile.length ? selectedAccessProfile[0] : "Select Access Profile"} className='w-[8vw]'>
                <Dropdown
                    placeholder='Select Access Profile'
                    value={selectedAccessProfile[0]}
                    staticProps={accessProfiles.map(item => item.accessProfile)}
                    onChange={handleAccessProfileChange}
                    className='text-left'
                />
            </div>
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
                />
            )}
        </div>
    )
}

export default OPRTemplate