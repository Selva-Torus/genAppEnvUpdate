
'use client'
import React, {
  useContext,
  useEffect,
  useMemo,
  useState,
  useTransition
} from 'react'
import { useInfoMsg } from '@/app/components/infoMsgHandler'
import axios from 'axios'
import { getCookie, setCookie, deleteAllCookies } from '@/app/components/cookieMgment'
import { useRouter } from 'next/navigation'
import decodeToken from '@/app/components/decodeToken'
import { Text } from '@/components/Text'
import { useGlobal } from '@/context/GlobalContext'
import { useTheme } from '@/hooks/useTheme'
import { Dropdown } from '@/components/Dropdown'
import { Button } from '@/components/Button'
import Spin from '@/components/Spin'
import { AxiosService } from '@/app/components/axiosService'
import { TotalContext, TotalContextProps } from '../../globalContext'
import TopNav from '@/app/components/Layout/TopNav'
import OPRList from './OprList'
import { LuBuilding2 } from 'react-icons/lu'
import { hexWithOpacity } from '@/app/components/utils'
import { BiPackage } from 'react-icons/bi'
import { RiUserShared2Line } from 'react-icons/ri'
import clsx from 'clsx'
import { logout } from "@/app/components/utils";
import { getPublicEnv } from '@/app/components/public-env'
import { findScreenByKey, navData } from '@/lib/navDetails'

const ContextSelector = () => {
  const [selectedAccessProfile, setSelectedAccessProfile] = useState<string[]>(
    []
  )
  const [navigationStyles] = useState<'vertical' | 'horizontal'>("horizontal");
  const { userDetails, setUserDetails, setMatchedAccessProfileData, setLockedData } = useContext(
    TotalContext
  ) as TotalContextProps
  const tp_ps: any = getCookie('tp_ps')
  const toast = useInfoMsg()
  const basePath = getPublicEnv('NEXT_PUBLIC_BASE_PATH');
  const appName = 'SMX'
  const [accessProfiles, setAccessProfiles] = useState<any[]>([])
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const { branding, token } = useGlobal()
  const { brandColor } = branding
  const [selectedCombination, setSelectedCombination] = useState<
    Record<string, string>
  >({})
  const { borderColor, isDark } = useTheme()
  const bgHeaderColor = isDark ? "bg-gray-700" : "bg-gray-100"
  const [selectedOrg, setSelectedOrg] = useState<Record<string, string>>({})
  const [selectedPs, setSelectedPs] = useState<Record<string, string>>({})
  const [selectedRole, setSelectedRole] = useState<Record<string, string>>({})
  const [orgGrpData, setOrgGrpData] = useState<any>([])
  const [isPending, startTransition] = useTransition();
  let landingScreen: string = 'CK:CT005:FNGK:AF:FNK:UF-UFW:CATK:GSS:AFGK:SMX:AFK:transactionProduct:AFVK:v1';
  let screenDetails: any = {
    keys: [
      {
        "screenName": "transactions",
        "screensName": "transactions-v1",
        "ufKey": "CK:CT005:FNGK:AF:FNK:UF-UFW:CATK:GSS:AFGK:SMX:AFK:transactionProduct:AFVK:v1"
      },
      {
        "screenName": "nf transactions",
        "screensName": "nf_transactions-v1",
        "ufKey": "CK:CT005:FNGK:AF:FNK:UF-UFW:CATK:GSS:AFGK:SMX:AFK:nfTransactionProduct:AFVK:v1"
      },
      {
        "screenName": "simulator",
        "screensName": "simulator-v1",
        "ufKey": "CK:CT005:FNGK:AF:FNK:UF-UFW:CATK:GSS:AFGK:SMX:AFK:ackSimulator:AFVK:v1"
      },
      {
        "screenName": "dashboard",
        "screensName": "dashboard-v1",
        "ufKey": "CK:CT005:FNGK:AF:FNK:UF-UFW:CATK:GSS:AFGK:SMX:AFK:dashboard:AFVK:v1"
      }
    ]
  }
  screenDetails = screenDetails.keys

  if (landingScreen === 'User Screen') {
    landingScreen = 'user'
  } else if (landingScreen === 'Logs Screen') {
    landingScreen = 'logs'
  } else {
    screenDetails.forEach((screen: any) => {
      if (landingScreen === screen.ufKey) {
        landingScreen = screen.screensName
      }
    })
    landingScreen =
      landingScreen.split('-')[0] + '_' + landingScreen.split('-').at(-1)
  }

  const introspect = async () => {
    const res = await fetch(`${basePath}/next-api/auth/introspect?key=context-selector`)
    if (!res.ok) {
      logout(token)
      return
    }
    router.refresh()
  }

  useEffect(() => {
    introspect()
  }, [])

  useEffect(() => {
    if (token) {
      orpsData()
      userDetailsData()
      releaseAllLocks()
    }
  }, [token])

  const releaseAllLocks = async () => {
    try {
      if (token) {
        await AxiosService.post('/UF/release-all-locks', null, {
          headers: { Authorization: `Bearer ${token}` }
        })
      }
    } catch (error) {
      // ignore error, proceed
    }
    setLockedData({})
  }

  const userDetailsData = async () => {
    try {
      let myAccount = await AxiosService.get('/UF/myAccount-for-client', {
        headers: {
          Authorization: `Bearer ${token}`
        },
        params: {
          key: 'Logs Screen'
        }
      })
      setUserDetails(myAccount?.data)
    } catch (error) {
      console.error(error)
    }
  }

  useEffect(() => {
    if (tp_ps) {
      const selectedCombinationData = JSON.parse(atob(tp_ps))
        ?.selectedCombination
      setSelectedCombination(selectedCombinationData ?? {})
      setSelectedAccessProfile(
        JSON.parse(atob(tp_ps))?.selectedAccessProfile ?? []
      )
      const selectedAccessProfileExist = accessProfiles.find(
        item =>
          item.accessProfile ===
          JSON.parse(atob(tp_ps))?.selectedAccessProfile[0]
      )

      if (selectedAccessProfileExist) {
        setOrgGrpData(selectedAccessProfileExist?.orgGrp)
      }

      setSelectedOrg(
        selectedCombinationData
          ? {
            orgCode: selectedCombinationData?.subOrgCode
              ? selectedCombinationData.subOrgCode
              : selectedCombinationData.orgCode,
            orgGrpCode: selectedCombinationData?.subOrgGrpCode
              ? selectedCombinationData.subOrgGrpCode
              : selectedCombinationData.orgGrpCode,
            orgGrpName: selectedCombinationData?.subOrgGrpName
              ? selectedCombinationData.subOrgGrpName
              : selectedCombinationData.orgGrpName,
            orgName: selectedCombinationData?.subOrgName
              ? selectedCombinationData.subOrgName
              : selectedCombinationData.orgName,
            path: selectedCombinationData?.orgPath,
            id: selectedCombinationData?.id,
            mainOrgGrpCode: selectedCombinationData?.subOrgGrpCode
              ? selectedCombinationData.orgGrpCode
              : undefined,
            mainOrgCode: selectedCombinationData?.subOrgCode
              ? selectedCombinationData.orgCode
              : undefined,
            mainOrgGrpName: selectedCombinationData?.subOrgGrpName
              ? selectedCombinationData.orgGrpName
              : undefined,
            mainOrgName: selectedCombinationData?.subOrgName
              ? selectedCombinationData.orgName
              : undefined
          }
          : {}
      )
    }
  }, [tp_ps, accessProfiles])

  const orpsData = async () => {
    try {
      const res = await AxiosService.get(`UF/getAccessTemplates`, {
        headers: {
          authorization: `Bearer ${token}`
        }
      })
      if (res.status == 200) {
        setAccessProfiles(res.data)
      }
    } catch (error) {
      toast('Error Fetching ORPS', 'danger')
    }
  }

  const handleNavigationClick = async () => {
    if (
      !Object.keys(selectedOrg).length ||
      !Object.keys(selectedPs).length ||
      !Object.keys(selectedRole).length
    ) {
      toast('Please select all the fields', 'warning')
      return
    }
    const orgGrpName = selectedOrg?.mainOrgGrpName
      ? selectedOrg?.mainOrgGrpName
      : selectedOrg?.orgGrpName
    const orgGrpCode = selectedOrg?.mainOrgGrpCode
      ? selectedOrg?.mainOrgGrpCode
      : selectedOrg?.orgGrpCode
    const orgName = selectedOrg?.mainOrgName
      ? selectedOrg?.mainOrgName
      : selectedOrg?.orgName
    const orgCode = selectedOrg?.mainOrgCode
      ? selectedOrg?.mainOrgCode
      : selectedOrg?.orgCode
    const subOrgGrpName = selectedOrg?.mainOrgGrpName
      ? selectedOrg?.orgGrpName
      : ''
    const subOrgGrpCode = selectedOrg?.mainOrgGrpCode
      ? selectedOrg?.orgGrpCode
      : ''
    const subOrgName = selectedOrg?.mainOrgName ? selectedOrg?.orgName : ''
    const subOrgCode = selectedOrg?.mainOrgCode ? selectedOrg?.orgCode : ''

    const selectedCombo = {
      orgGrpCode,
      orgCode,
      orgPath: selectedOrg?.path,
      orgGrpName,
      orgName,
      roleGrpCode: selectedRole?.roleGrpCode,
      roleCode: selectedRole?.roleCode,
      roleGrpName: selectedRole?.roleGrpName,
      roleName: selectedRole?.roleName,
      psGrpCode: selectedPs?.psGrpCode,
      psCode: selectedPs?.psCode,
      psGrpName: selectedPs?.psGrpName,
      psName: selectedPs?.psName,
      psLogo: selectedPs?.psLogo,
      psPath: selectedPs?.path,
      subOrgGrpCode,
      subOrgGrpName,
      subOrgCode,
      subOrgName,
      id: selectedOrg?.id
    }
    setLoading(true)
    try {
      const accessProfileObj = accessProfiles.find(
        item => item.accessProfile === selectedAccessProfile[0]
      )
      const res = await axios.post(`${basePath}/next-api/auth/get-access-token`,
        {
          selectedCombination: selectedCombo,
          selectedAccessProfile: selectedAccessProfile[0],
          dap: accessProfileObj?.dap ?? undefined,
          ufClientType: 'UFW'
        }
      )
      if (res.status == 200) {
        setCookie(
          'tp_ps',
          btoa(
            JSON.stringify({
              selectedCombination: selectedCombo,
              selectedAccessProfile
            })
          )
        )
        setMatchedAccessProfileData({})
        startTransition(() => {
          if (accessProfileObj?.landingScreen?.webScreen) {
            const processMenuItems = findScreenByKey(
              navData,
              accessProfileObj.landingScreen.webScreen
            )

            if (
              processMenuItems &&
              !processMenuItems.restrictedAccessProfile.includes(selectedAccessProfile[0])
            ) {
              landingScreen = `${processMenuItems.name.replace(/ /g, '_')}_${processMenuItems.key.split(':').at(-1)}`
            }
          }

          router.push(landingScreen)
        })
        router.refresh()
        // here we have to set the default authentication route
        setLoading(false)
      } else {
        setLoading(false)
        toast('Error Fetching AccessToken', 'danger')
      }
    } catch (error) {
      setLoading(false)
      toast('Error Fetching AccessToken', 'danger')
    }
  }

  const blocks = useMemo(() => {
    const data = [
      {
        icon: LuBuilding2,
        group: selectedOrg.orgGrpName,
        title: selectedOrg.orgName,
        subtitle: selectedOrg.orgCode
      },
      {
        icon: BiPackage,
        group: selectedPs.psGrpName,
        title: selectedPs.psName,
        subtitle: selectedPs.psCode
      },
      {
        icon: RiUserShared2Line,
        group: selectedRole.roleGrpName,
        title: selectedRole?.roleCount ? `${selectedRole.roleCount} Role` : ''
      }
    ]
    return data
  }, [selectedOrg, selectedPs, selectedRole])

  const navBarItemsOrder: {
    name: string
    'gridColumn'?: string
    'gridRow'?: string
  }[] = [
      {
        "name": "app logo",
        "gridColumn": "1/3"
      },
      {
        "name": "menu items",
        "gridRow": "1/6",
        "gridColumn": "3/8"
      },
      {
        "name": "profile",
        "gridRow": "12/13",
        "gridColumn": "12/13"
      },
      {
        "name": "opr matrix",
        "gridRow": "6/9",
        "gridColumn": "9/12"
      }
    ]

  const logo: string = ""
  const appLogo: string = "torus/9.1/CT005/resources/images/White global payment hub.png"

  return (
    <div className='h-full w-full  bg-cover bg-center'>
      <TopNav
        appName={appName}
        navData={[]}
        userDetails={userDetails}
        brandColor={brandColor}
        mode='closed'
        listMenuItems={false}
        navBarItemsOrder={navigationStyles === 'vertical' ? [] : navBarItemsOrder}
        appLogo={appLogo}
        logo={logo}
      />

      <div className='px-5 py-2.5'>
        <div className='flex w-full items-center justify-end gap-1'>
          <div title={selectedAccessProfile.length ? selectedAccessProfile[0] : "Select Access Profile"} className='w-[8vw]'>
            <Dropdown
              placeholder='Select Access Profile'
              value={selectedAccessProfile[0]}
              staticProps={accessProfiles.map(item => item.accessProfile)}
              onChange={val => {
                setSelectedAccessProfile([val] as string[])
                const resultORGData = accessProfiles.find(
                  item => item.accessProfile === val
                )
                if (
                  resultORGData &&
                  resultORGData['orgGrp'] &&
                  Array.isArray(resultORGData['orgGrp'])
                ) {
                  setOrgGrpData(resultORGData?.orgGrp ?? [])
                } else {
                  setOrgGrpData([])
                }
                setSelectedOrg({})
                setSelectedPs({})
                setSelectedRole({})
                setSelectedCombination({})
              }}
              className='text-left'
            />
          </div>
          <div className='flex py-1'>
            <Button
              className='flex items-center rounded-md px-5 py-3 disabled:opacity-50'
              icon={'MdArrowForward'}
              onClick={handleNavigationClick}
              disabled={
                Object.keys(selectedRole).length === 0 || loading || isPending
              }
            >
              {loading || isPending ? (
                <Spin
                  className='flex w-full justify-center py-2'
                  spinning
                  color='success'
                  style='dots'
                />
              ) : (
                'Next'
              )}
            </Button>
          </div>
        </div>
        <div className={'gap-[2vh] flex h-full flex-col rounded-md px-5 py-2'}>
          <div className='h-1\5 flex w-full items-center justify-between'>
            <div className={clsx('flex h-[18vh] w-full items-center justify-center rounded-lg', bgHeaderColor)}>
              {blocks.map((block, idx) => (
                <div key={idx} className='flex items-center '>
                  {/* Circle */}
                  <div className='flex w-[8vw] flex-col items-center gap-[0.5vh]'>
                    <div
                      style={{
                        backgroundColor: hexWithOpacity(brandColor, 0.2)
                      }}
                      className={clsx(
                        `flex h-[2.5vw] w-[2.5vw] items-center justify-center rounded-full shadow-sm transition-all duration-300 ease-in-out`,
                        {
                          'h-[4vw] w-[4vw]': !block?.group || !block?.title
                        }
                      )}
                    >
                      <block.icon
                        className={clsx(
                          'h-[0.8vw] w-[0.8vw] transition-all duration-300 ease-in-out',
                          {
                            'h-[1.1vw] w-[1.1vw]':
                              !block?.group || !block?.title
                          }
                        )}
                        style={{
                          color: brandColor
                        }}
                      />
                    </div>

                    {/* Texts */}
                    <div className='flex w-full flex-col items-center'>
                      <Text
                        className={`w-full truncate text-nowrap text-center text-[var(--brand-color)]`}
                      >
                        {block?.group}
                      </Text>
                      <Text
                        className='w-full truncate text-nowrap text-center font-semibold'
                      >
                        {block?.title}
                      </Text>
                      <Text
                        className='w-full truncate text-nowrap text-center !min-h-4'
                        color='secondary'
                      >
                        {block.subtitle}
                      </Text>
                    </div>
                  </div>

                  {/* Arrow */}
                  {idx < blocks.length - 1 && (
                    <div className='mx-4 text-lg text-gray-400'>→</div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Main Content Area */}
          <div className='flex h-4/5'>
            <OPRList
              orgData={orgGrpData}
              setOrgData={setOrgGrpData}
              selectedOrg={selectedOrg}
              selectedPs={selectedPs}
              selectedRole={selectedRole}
              setSelectedOrg={setSelectedOrg}
              setSelectedPs={setSelectedPs}
              setSelectedRole={setSelectedRole}
            />
          </div>
        </div>
      </div>
    </div>
  )
}

export default ContextSelector
