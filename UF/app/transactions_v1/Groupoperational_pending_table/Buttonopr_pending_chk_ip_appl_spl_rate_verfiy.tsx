'use client'




import React, { useState,useEffect,useContext, useRef } from 'react';
import axios from 'axios';
import i18n from '@/app/components/i18n';
import { codeExecution, validatedCondition } from '@/app/utils/codeExecution';
import { useInfoMsg } from "@/app/components/infoMsgHandler";
import { TotalContext, TotalContextProps } from '@/app/globalContext';
import { uf_getPFDetailsDto,uf_initiatePfDto,te_eventEmitterDto,uf_ifoDto,te_updateDto, te_refreshDto } from '@/app/interfaces/interfaces';
import { AxiosService } from '@/app/components/axiosService';
import { useGlobal } from '@/context/GlobalContext'
import { nullFilter } from '@/app/utils/nullDataFilter';
import {commonSepareteDataFromTheObject, eventFunction, filterByKeys } from '@/app/utils/eventFunction';
import { useRouter } from 'next/navigation';
import { eventBus } from '@/app/eventBus';
import {Modal} from '@/components/Modal';
import { Button } from '@/components/Button';
import { Text } from '@/components/Text';
import { Icon } from '@/components/Icon';
import UOmapperData from '@/context/dfdmapperContolnames.json';
import { DecodedToken,PrimaryTableData,SecurityData,EncryptionFlagPageData,PaginationData,AllowedGroupNode,ActionDetails } from "@/types/global";
import { AppRouterInstance } from 'next/dist/shared/lib/app-router-context.shared-runtime';
import { getFilterProps,getRouteScreenDetails } from '@/app/utils/assemblerKeys';
import { useHandleDfdRefresh } from '@/context/dfdRefreshContext';
import evaluateDecisionTable  from '@/app/utils/evaluateDecisionTable';
import { eventDecisionTable } from '@/app/utils/evaluateDecisionTable';
import decodeToken from '@/app/components/decodeToken';
import { getGridPositionFromOrder } from '@/app/utils/getGridPositionFromOrder';
import { Scan } from '@/app/utils/scanService';
import ExportOptionsModal from '../../utils/ExportOptionsModal';
import { getGroupOrchestrationData, getControlOrchestrationData } from '@/app/utils/Orchestration';
import { clearSetSarchFilterData } from '@/app/utils/commonfunctions';
import { getPublicEnv } from "@/app/components/public-env";
import PageInboundapplyspecialrateprocesspage2 from '@/app/inboundapplyspecialrateprocess_v1/inboundapplyspecialrateprocess_v1page';
import { XMLParser } from 'fast-xml-parser'

    

function objectToQueryString(obj: any) {
  return Object.keys(obj)
    .map(key => {
      // Determine the modifier based on the type of the value
      const value = obj[key];
      let modifiedKey = key;

      if (typeof value === 'string') {
        modifiedKey += '-contains';  // Append '-contains' if value is a string
      } else if (typeof value === 'number') {
        modifiedKey += '-equals';    // Append '-equals' if value is a number
      }

      // Return the key-value pair with the modified key
      return `${encodeURIComponent(modifiedKey)}=${encodeURIComponent(value)}`;
    })
    .join('&');
}
 

const Buttonopr_pending_chk_ip_appl_spl_rate_verfiy = ({ mainData,lockedData,setLockedData,primaryTableData, setPrimaryTableData,checkToAdd,setCheckToAdd,refetch,setRefetch,encryptionFlagCompData,setIsProcessing,controlData,onSelectLock,rowIndex,currentSelectedIds,skipUnlockRef,tableName}: { mainData:any,lockedData:any,setLockedData:any,checkToAdd:any,setCheckToAdd:any,refetch:any,setRefetch:any,primaryTableData:any,setPrimaryTableData:any,encryptionFlagCompData:any,setIsProcessing:any,controlData:any,onSelectLock?:any,rowIndex?:number,currentSelectedIds?:string[],skipUnlockRef?:React.MutableRefObject<boolean>,tableName?:string}) => {
  const { token } = useGlobal();
  const {currentToken, setCurrentToken} = useContext(TotalContext) as TotalContextProps;
  const decodedTokenObj:any = decodeToken(token);
  const createdBy : string = decodedTokenObj.users;
  const {globalState , setGlobalState} = useContext(TotalContext) as TotalContextProps;
  const {validate , setValidate} = useContext(TotalContext) as TotalContextProps;
  const {validateRefetch , setValidateRefetch} = useContext(TotalContext) as TotalContextProps;
  const {accessProfile, setAccessProfile} = useContext(TotalContext) as TotalContextProps;
  const {refresh, setRefresh} = useContext(TotalContext) as TotalContextProps;
  const {memoryVariables, setMemoryVariables} = useContext(TotalContext) as TotalContextProps;
  const { eventEmitterData,setEventEmitterData}= useContext(TotalContext) as TotalContextProps;
  const [exportModalOpen, setExportModalOpen] = React.useState<boolean>(false);
  const handleDfdRefresh = useHandleDfdRefresh();
  const [selectedData,setSelectedData]=useState<any[]>()
  useEffect(()=>{
    setSelectedData([lockedData?.data||{}])
  },[lockedData])

  let code:string = "";
  const prevRefreshRef = useRef(false);
  const [ruleData,setRulseData]=useState<any>([])
  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const [paginationData, setPaginationData] = React.useState({
    page: 0,
    pageSize: 0,
    total: 0,
  })
  const savedData=useRef<Record<string, any>>({});
  const keyset:any=i18n.keyset("language");
  const confirmMsgFlag: boolean = false; 
  const toast : Function=useInfoMsg();
  let dfKey: string | any;
  const [showFlag, setShowFlag] = React.useState<boolean>(true);
  const lockMode:any = lockedData?.lockMode;
  const [loading, setLoading] = useState<boolean>(false);
  const routes : AppRouterInstance = useRouter();
  const encryptionFlagCont: boolean = encryptionFlagCompData.flag || false;
  let encryptionDpd: string = "";
  encryptionDpd = encryptionDpd !=='' ? encryptionDpd: encryptionFlagCompData.dpd;
  let encryptionMethod: string = "";
  encryptionMethod  = encryptionMethod !=='' ? encryptionMethod: encryptionFlagCompData.method;
  let actionLockData : any = {"ttl":"","name":"","lockMode":""}
  const [allCode,setAllCode]=useState<string>("");
  const [gridPosition, setGridPosition] = useState<any>({ gridColumn: '1 / 3', gridRow: '1 / 12' });
  ////showComponentAsPopup || showArtifactAsModal
  const [showProfileAsModalOpen2, setShowProfileAsModalOpen2] = React.useState<boolean>(false);
    // Modal mounts PageNewassetpage18 right away (so its te/eventEmitter calls
  // can start), but stays visually hidden until the page reports its
  // initial load is done -- avoids revealing a half-loaded modal.
  const [assetDataReady, setAssetDataReady] = React.useState<boolean>(false);
 /////////////
   //another screen

  const {tran_main_group1dc7f, settran_main_group1dc7f}= useContext(TotalContext) as TotalContextProps;
  const {tran_main_group1dc7fProps, settran_main_group1dc7fProps}= useContext(TotalContext) as TotalContextProps;
  const {tran_tab_group08b64, settran_tab_group08b64}= useContext(TotalContext) as TotalContextProps;
  const {tran_tab_group08b64Props, settran_tab_group08b64Props}= useContext(TotalContext) as TotalContextProps;
  const {view_all_tab4a963, setview_all_tab4a963}= useContext(TotalContext) as TotalContextProps;
  const {view_all_tab4a963Props, setview_all_tab4a963Props}= useContext(TotalContext) as TotalContextProps;
  const {view_all_tablec9e87, setview_all_tablec9e87}= useContext(TotalContext) as TotalContextProps;
  const {view_all_tablec9e87Props, setview_all_tablec9e87Props}= useContext(TotalContext) as TotalContextProps;
  const {view_all_journey_group67ce4, setview_all_journey_group67ce4}= useContext(TotalContext) as TotalContextProps;
  const {view_all_journey_group67ce4Props, setview_all_journey_group67ce4Props}= useContext(TotalContext) as TotalContextProps;
  const {failure_queue_tab69f01, setfailure_queue_tab69f01}= useContext(TotalContext) as TotalContextProps;
  const {failure_queue_tab69f01Props, setfailure_queue_tab69f01Props}= useContext(TotalContext) as TotalContextProps;
  const {failure_queue_tablea476f, setfailure_queue_tablea476f}= useContext(TotalContext) as TotalContextProps;
  const {failure_queue_tablea476fProps, setfailure_queue_tablea476fProps}= useContext(TotalContext) as TotalContextProps;
  const {failure_queue_journey_group36aba, setfailure_queue_journey_group36aba}= useContext(TotalContext) as TotalContextProps;
  const {failure_queue_journey_group36abaProps, setfailure_queue_journey_group36abaProps}= useContext(TotalContext) as TotalContextProps;
  const {success_queue_tabef582, setsuccess_queue_tabef582}= useContext(TotalContext) as TotalContextProps;
  const {success_queue_tabef582Props, setsuccess_queue_tabef582Props}= useContext(TotalContext) as TotalContextProps;
  const {success_queue_table63aae, setsuccess_queue_table63aae}= useContext(TotalContext) as TotalContextProps;
  const {success_queue_table63aaeProps, setsuccess_queue_table63aaeProps}= useContext(TotalContext) as TotalContextProps;
  const {success_queue_journey_group755eb, setsuccess_queue_journey_group755eb}= useContext(TotalContext) as TotalContextProps;
  const {success_queue_journey_group755ebProps, setsuccess_queue_journey_group755ebProps}= useContext(TotalContext) as TotalContextProps;
  const {return_queue_tab5611e, setreturn_queue_tab5611e}= useContext(TotalContext) as TotalContextProps;
  const {return_queue_tab5611eProps, setreturn_queue_tab5611eProps}= useContext(TotalContext) as TotalContextProps;
  const {return_queue_journey_group92c55, setreturn_queue_journey_group92c55}= useContext(TotalContext) as TotalContextProps;
  const {return_queue_journey_group92c55Props, setreturn_queue_journey_group92c55Props}= useContext(TotalContext) as TotalContextProps;
  const {return_queue_table267f0, setreturn_queue_table267f0}= useContext(TotalContext) as TotalContextProps;
  const {return_queue_table267f0Props, setreturn_queue_table267f0Props}= useContext(TotalContext) as TotalContextProps;
  const {operational_pending_tab67331, setoperational_pending_tab67331}= useContext(TotalContext) as TotalContextProps;
  const {operational_pending_tab67331Props, setoperational_pending_tab67331Props}= useContext(TotalContext) as TotalContextProps;
  const {operational_pending_table0a253, setoperational_pending_table0a253}= useContext(TotalContext) as TotalContextProps;
  const {operational_pending_table0a253Props, setoperational_pending_table0a253Props}= useContext(TotalContext) as TotalContextProps;
  const {value_date_operational_pending6ecd4, setvalue_date_operational_pending6ecd4}= useContext(TotalContext) as TotalContextProps;
  const {dr_account_operational_pending2ab87, setdr_account_operational_pending2ab87}= useContext(TotalContext) as TotalContextProps;
  const {dr_name_operational_pendinga8ff6, setdr_name_operational_pendinga8ff6}= useContext(TotalContext) as TotalContextProps;
  const {dr_currency_operational_pending5146b, setdr_currency_operational_pending5146b}= useContext(TotalContext) as TotalContextProps;
  const {dr_amount_operational_pending70e3f, setdr_amount_operational_pending70e3f}= useContext(TotalContext) as TotalContextProps;
  const {cr_account_operational_pendingf9a9c, setcr_account_operational_pendingf9a9c}= useContext(TotalContext) as TotalContextProps;
  const {cr_name_operational_pendingbce21, setcr_name_operational_pendingbce21}= useContext(TotalContext) as TotalContextProps;
  const {cr_currency_operational_pending282bc, setcr_currency_operational_pending282bc}= useContext(TotalContext) as TotalContextProps;
  const {cr_amount_operational_pending0df81, setcr_amount_operational_pending0df81}= useContext(TotalContext) as TotalContextProps;
  const {new_payment_chk_verify_btn3918d, setnew_payment_chk_verify_btn3918d}= useContext(TotalContext) as TotalContextProps;
  const {opr_pending_chk_authorize_btne1fa7, setopr_pending_chk_authorize_btne1fa7}= useContext(TotalContext) as TotalContextProps;
  const {opr_pending_chk_approve_btn33fe9, setopr_pending_chk_approve_btn33fe9}= useContext(TotalContext) as TotalContextProps;
  const {opr_pending_chk_reject_btn18529, setopr_pending_chk_reject_btn18529}= useContext(TotalContext) as TotalContextProps;
  const {opr_pending_mk_already_posted_btn4eb90, setopr_pending_mk_already_posted_btn4eb90}= useContext(TotalContext) as TotalContextProps;
  const {opr_pending_mk_retry_btn4af05, setopr_pending_mk_retry_btn4af05}= useContext(TotalContext) as TotalContextProps;
  const {opr_pending_mk_reject_btnb2c93, setopr_pending_mk_reject_btnb2c93}= useContext(TotalContext) as TotalContextProps;
  const {opr_pending_mk_repost_btn4506c, setopr_pending_mk_repost_btn4506c}= useContext(TotalContext) as TotalContextProps;
  const {opr_pending_mk_push_next_step_btn631df, setopr_pending_mk_push_next_step_btn631df}= useContext(TotalContext) as TotalContextProps;
  const {opr_pending_mk_reverse_btndab56, setopr_pending_mk_reverse_btndab56}= useContext(TotalContext) as TotalContextProps;
  const {opr_pending_mk_ip_return_btnb715b, setopr_pending_mk_ip_return_btnb715b}= useContext(TotalContext) as TotalContextProps;
  const {opr_pending_mk_repair_btnc91a5, setopr_pending_mk_repair_btnc91a5}= useContext(TotalContext) as TotalContextProps;
  const {opr_pending_chk_ip_verify_return_btnb8342, setopr_pending_chk_ip_verify_return_btnb8342}= useContext(TotalContext) as TotalContextProps;
  const {opr_pending_mk_op_return_btn311fd, setopr_pending_mk_op_return_btn311fd}= useContext(TotalContext) as TotalContextProps;
  const {opr_pending_chk_op_return_verify_btne3f5b, setopr_pending_chk_op_return_verify_btne3f5b}= useContext(TotalContext) as TotalContextProps;
  const {opr_pending_mk_force_pass_btnc0708, setopr_pending_mk_force_pass_btnc0708}= useContext(TotalContext) as TotalContextProps;
  const {opr_pending_op_mk_applysplrate_btn52343, setopr_pending_op_mk_applysplrate_btn52343}= useContext(TotalContext) as TotalContextProps;
  const {opr_pending_ip_mkr_applysplrate_btna62ff, setopr_pending_ip_mkr_applysplrate_btna62ff}= useContext(TotalContext) as TotalContextProps;
  const {uuid_operational_pendinga5f0a, setuuid_operational_pendinga5f0a}= useContext(TotalContext) as TotalContextProps;
  const {opr_pending_chk_op_appl_spl_rate_verfiy592a5, setopr_pending_chk_op_appl_spl_rate_verfiy592a5}= useContext(TotalContext) as TotalContextProps;
  const {opr_pending_chk_ip_appl_spl_rate_verfiyca082, setopr_pending_chk_ip_appl_spl_rate_verfiyca082}= useContext(TotalContext) as TotalContextProps;
  const {operational_pending_journey_group63667, setoperational_pending_journey_group63667}= useContext(TotalContext) as TotalContextProps;
  const {operational_pending_journey_group63667Props, setoperational_pending_journey_group63667Props}= useContext(TotalContext) as TotalContextProps;
  const {technical_pending_tab0b23f, settechnical_pending_tab0b23f}= useContext(TotalContext) as TotalContextProps;
  const {technical_pending_tab0b23fProps, settechnical_pending_tab0b23fProps}= useContext(TotalContext) as TotalContextProps;
  const {technical_pending_table84f30, settechnical_pending_table84f30}= useContext(TotalContext) as TotalContextProps;
  const {technical_pending_table84f30Props, settechnical_pending_table84f30Props}= useContext(TotalContext) as TotalContextProps;
  const {technical_pending_journey_groupe4f03, settechnical_pending_journey_groupe4f03}= useContext(TotalContext) as TotalContextProps;
  const {technical_pending_journey_groupe4f03Props, settechnical_pending_journey_groupe4f03Props}= useContext(TotalContext) as TotalContextProps;
  const {notification_pending_tab223c7, setnotification_pending_tab223c7}= useContext(TotalContext) as TotalContextProps;
  const {notification_pending_tab223c7Props, setnotification_pending_tab223c7Props}= useContext(TotalContext) as TotalContextProps;
  const {notification_pending_table45836, setnotification_pending_table45836}= useContext(TotalContext) as TotalContextProps;
  const {notification_pending_table45836Props, setnotification_pending_table45836Props}= useContext(TotalContext) as TotalContextProps;
  const {notification_pending_journey_groupc9534, setnotification_pending_journey_groupc9534}= useContext(TotalContext) as TotalContextProps;
  const {notification_pending_journey_groupc9534Props, setnotification_pending_journey_groupc9534Props}= useContext(TotalContext) as TotalContextProps;
  const {enquiry_tabfb252, setenquiry_tabfb252}= useContext(TotalContext) as TotalContextProps;
  const {enquiry_tabfb252Props, setenquiry_tabfb252Props}= useContext(TotalContext) as TotalContextProps;
  const {enquiry_tableb3b4e, setenquiry_tableb3b4e}= useContext(TotalContext) as TotalContextProps;
  const {enquiry_tableb3b4eProps, setenquiry_tableb3b4eProps}= useContext(TotalContext) as TotalContextProps;
  const {enquiry_journey_group047c9, setenquiry_journey_group047c9}= useContext(TotalContext) as TotalContextProps;
  const {enquiry_journey_group047c9Props, setenquiry_journey_group047c9Props}= useContext(TotalContext) as TotalContextProps;
  const {inboundapplyspecialrateprocess_v1Props, setinboundapplyspecialrateprocess_v1Props}= useContext(TotalContext) as TotalContextProps;
  const {cr_accountede53, setcr_accountede53}= useContext(TotalContext) as TotalContextProps;
  const {applyspecialratesubgroup36462, setapplyspecialratesubgroup36462}= useContext(TotalContext) as TotalContextProps;
  const {applyspecialratesubgroup36462Props, setapplyspecialratesubgroup36462Props}= useContext(TotalContext) as TotalContextProps;
  const {cr_currency233af, setcr_currency233af}= useContext(TotalContext) as TotalContextProps;
  const {cr_amount807dd, setcr_amount807dd}= useContext(TotalContext) as TotalContextProps;
  const {account_currency8e273, setaccount_currency8e273}= useContext(TotalContext) as TotalContextProps;
  const {current_exchange_rateb1fbe, setcurrent_exchange_rateb1fbe}= useContext(TotalContext) as TotalContextProps;
  const {credit_amountda91c, setcredit_amountda91c}= useContext(TotalContext) as TotalContextProps;
  const {revised_exchange_ratedb974, setrevised_exchange_ratedb974}= useContext(TotalContext) as TotalContextProps;
  const {revised_credit_amount747be, setrevised_credit_amount747be}= useContext(TotalContext) as TotalContextProps;
  const {applyspecialratedynamicactionsd8714, setapplyspecialratedynamicactionsd8714}= useContext(TotalContext) as TotalContextProps;
  const {applyspecialratedynamicactionsd8714Props, setapplyspecialratedynamicactionsd8714Props}= useContext(TotalContext) as TotalContextProps;
  //////////////

  const pendingAutoSearch = useRef(false);

  // keep update group state in ref to access latest state value
  const operational_pending_table0a253Ref = useRef(operational_pending_table0a253);
  useEffect(() => {
    operational_pending_table0a253Ref.current = operational_pending_table0a253;
    if(pendingAutoSearch.current){
      pendingAutoSearch.current = false;
      handleClick();
    }
  }, [operational_pending_table0a253]);


  const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));
  let customCode:any;
  const handleCustomCode=async () => {
    code = allCode ||""
    if (code != '') {
      let codeStates: Record<string, any> = {};
      codeStates['tran_main_group'] = tran_main_group1dc7f,
      codeStates['settran_main_group'] = settran_main_group1dc7f,
      codeStates['tran_main_group1dc7f'] = tran_main_group1dc7fProps,
      codeStates['settran_main_group1dc7f'] = settran_main_group1dc7fProps,
      codeStates['tran_tab_group'] = tran_tab_group08b64,
      codeStates['settran_tab_group'] = settran_tab_group08b64,
      codeStates['tran_tab_group08b64'] = tran_tab_group08b64Props,
      codeStates['settran_tab_group08b64'] = settran_tab_group08b64Props,
      codeStates['view_all_tab'] = view_all_tab4a963,
      codeStates['setview_all_tab'] = setview_all_tab4a963,
      codeStates['view_all_tab4a963'] = view_all_tab4a963Props,
      codeStates['setview_all_tab4a963'] = setview_all_tab4a963Props,
      codeStates['view_all_table'] = view_all_tablec9e87,
      codeStates['setview_all_table'] = setview_all_tablec9e87,
      codeStates['view_all_tablec9e87'] = view_all_tablec9e87Props,
      codeStates['setview_all_tablec9e87'] = setview_all_tablec9e87Props,
      codeStates['view_all_journey_group'] = view_all_journey_group67ce4,
      codeStates['setview_all_journey_group'] = setview_all_journey_group67ce4,
      codeStates['view_all_journey_group67ce4'] = view_all_journey_group67ce4Props,
      codeStates['setview_all_journey_group67ce4'] = setview_all_journey_group67ce4Props,
      codeStates['failure_queue_tab'] = failure_queue_tab69f01,
      codeStates['setfailure_queue_tab'] = setfailure_queue_tab69f01,
      codeStates['failure_queue_tab69f01'] = failure_queue_tab69f01Props,
      codeStates['setfailure_queue_tab69f01'] = setfailure_queue_tab69f01Props,
      codeStates['failure_queue_table'] = failure_queue_tablea476f,
      codeStates['setfailure_queue_table'] = setfailure_queue_tablea476f,
      codeStates['failure_queue_tablea476f'] = failure_queue_tablea476fProps,
      codeStates['setfailure_queue_tablea476f'] = setfailure_queue_tablea476fProps,
      codeStates['failure_queue_journey_group'] = failure_queue_journey_group36aba,
      codeStates['setfailure_queue_journey_group'] = setfailure_queue_journey_group36aba,
      codeStates['failure_queue_journey_group36aba'] = failure_queue_journey_group36abaProps,
      codeStates['setfailure_queue_journey_group36aba'] = setfailure_queue_journey_group36abaProps,
      codeStates['success_queue_tab'] = success_queue_tabef582,
      codeStates['setsuccess_queue_tab'] = setsuccess_queue_tabef582,
      codeStates['success_queue_tabef582'] = success_queue_tabef582Props,
      codeStates['setsuccess_queue_tabef582'] = setsuccess_queue_tabef582Props,
      codeStates['success_queue_table'] = success_queue_table63aae,
      codeStates['setsuccess_queue_table'] = setsuccess_queue_table63aae,
      codeStates['success_queue_table63aae'] = success_queue_table63aaeProps,
      codeStates['setsuccess_queue_table63aae'] = setsuccess_queue_table63aaeProps,
      codeStates['success_queue_journey_group'] = success_queue_journey_group755eb,
      codeStates['setsuccess_queue_journey_group'] = setsuccess_queue_journey_group755eb,
      codeStates['success_queue_journey_group755eb'] = success_queue_journey_group755ebProps,
      codeStates['setsuccess_queue_journey_group755eb'] = setsuccess_queue_journey_group755ebProps,
      codeStates['return_queue_tab'] = return_queue_tab5611e,
      codeStates['setreturn_queue_tab'] = setreturn_queue_tab5611e,
      codeStates['return_queue_tab5611e'] = return_queue_tab5611eProps,
      codeStates['setreturn_queue_tab5611e'] = setreturn_queue_tab5611eProps,
      codeStates['return_queue_journey_group'] = return_queue_journey_group92c55,
      codeStates['setreturn_queue_journey_group'] = setreturn_queue_journey_group92c55,
      codeStates['return_queue_journey_group92c55'] = return_queue_journey_group92c55Props,
      codeStates['setreturn_queue_journey_group92c55'] = setreturn_queue_journey_group92c55Props,
      codeStates['return_queue_table'] = return_queue_table267f0,
      codeStates['setreturn_queue_table'] = setreturn_queue_table267f0,
      codeStates['return_queue_table267f0'] = return_queue_table267f0Props,
      codeStates['setreturn_queue_table267f0'] = setreturn_queue_table267f0Props,
      codeStates['operational_pending_tab'] = operational_pending_tab67331,
      codeStates['setoperational_pending_tab'] = setoperational_pending_tab67331,
      codeStates['operational_pending_tab67331'] = operational_pending_tab67331Props,
      codeStates['setoperational_pending_tab67331'] = setoperational_pending_tab67331Props,
      codeStates['operational_pending_table'] = operational_pending_table0a253,
      codeStates['setoperational_pending_table'] = setoperational_pending_table0a253,
      codeStates['operational_pending_table0a253'] = operational_pending_table0a253Props,
      codeStates['setoperational_pending_table0a253'] = setoperational_pending_table0a253Props,
      codeStates['value_date_operational_pending'] = value_date_operational_pending6ecd4,
      codeStates['setvalue_date_operational_pending'] = setvalue_date_operational_pending6ecd4,
      codeStates['dr_account_operational_pending'] = dr_account_operational_pending2ab87,
      codeStates['setdr_account_operational_pending'] = setdr_account_operational_pending2ab87,
      codeStates['dr_name_operational_pending'] = dr_name_operational_pendinga8ff6,
      codeStates['setdr_name_operational_pending'] = setdr_name_operational_pendinga8ff6,
      codeStates['dr_currency_operational_pending'] = dr_currency_operational_pending5146b,
      codeStates['setdr_currency_operational_pending'] = setdr_currency_operational_pending5146b,
      codeStates['dr_amount_operational_pending'] = dr_amount_operational_pending70e3f,
      codeStates['setdr_amount_operational_pending'] = setdr_amount_operational_pending70e3f,
      codeStates['cr_account_operational_pending'] = cr_account_operational_pendingf9a9c,
      codeStates['setcr_account_operational_pending'] = setcr_account_operational_pendingf9a9c,
      codeStates['cr_name_operational_pending'] = cr_name_operational_pendingbce21,
      codeStates['setcr_name_operational_pending'] = setcr_name_operational_pendingbce21,
      codeStates['cr_currency_operational_pending'] = cr_currency_operational_pending282bc,
      codeStates['setcr_currency_operational_pending'] = setcr_currency_operational_pending282bc,
      codeStates['cr_amount_operational_pending'] = cr_amount_operational_pending0df81,
      codeStates['setcr_amount_operational_pending'] = setcr_amount_operational_pending0df81,
      codeStates['new_payment_chk_verify_btn'] = new_payment_chk_verify_btn3918d,
      codeStates['setnew_payment_chk_verify_btn'] = setnew_payment_chk_verify_btn3918d,
      codeStates['opr_pending_chk_authorize_btn'] = opr_pending_chk_authorize_btne1fa7,
      codeStates['setopr_pending_chk_authorize_btn'] = setopr_pending_chk_authorize_btne1fa7,
      codeStates['opr_pending_chk_approve_btn'] = opr_pending_chk_approve_btn33fe9,
      codeStates['setopr_pending_chk_approve_btn'] = setopr_pending_chk_approve_btn33fe9,
      codeStates['opr_pending_chk_reject_btn'] = opr_pending_chk_reject_btn18529,
      codeStates['setopr_pending_chk_reject_btn'] = setopr_pending_chk_reject_btn18529,
      codeStates['opr_pending_mk_already_posted_btn'] = opr_pending_mk_already_posted_btn4eb90,
      codeStates['setopr_pending_mk_already_posted_btn'] = setopr_pending_mk_already_posted_btn4eb90,
      codeStates['opr_pending_mk_retry_btn'] = opr_pending_mk_retry_btn4af05,
      codeStates['setopr_pending_mk_retry_btn'] = setopr_pending_mk_retry_btn4af05,
      codeStates['opr_pending_mk_reject_btn'] = opr_pending_mk_reject_btnb2c93,
      codeStates['setopr_pending_mk_reject_btn'] = setopr_pending_mk_reject_btnb2c93,
      codeStates['opr_pending_mk_repost_btn'] = opr_pending_mk_repost_btn4506c,
      codeStates['setopr_pending_mk_repost_btn'] = setopr_pending_mk_repost_btn4506c,
      codeStates['opr_pending_mk_push_next_step_btn'] = opr_pending_mk_push_next_step_btn631df,
      codeStates['setopr_pending_mk_push_next_step_btn'] = setopr_pending_mk_push_next_step_btn631df,
      codeStates['opr_pending_mk_reverse_btn'] = opr_pending_mk_reverse_btndab56,
      codeStates['setopr_pending_mk_reverse_btn'] = setopr_pending_mk_reverse_btndab56,
      codeStates['opr_pending_mk_ip_return_btn'] = opr_pending_mk_ip_return_btnb715b,
      codeStates['setopr_pending_mk_ip_return_btn'] = setopr_pending_mk_ip_return_btnb715b,
      codeStates['opr_pending_mk_repair_btn'] = opr_pending_mk_repair_btnc91a5,
      codeStates['setopr_pending_mk_repair_btn'] = setopr_pending_mk_repair_btnc91a5,
      codeStates['opr_pending_chk_ip_verify_return_btn'] = opr_pending_chk_ip_verify_return_btnb8342,
      codeStates['setopr_pending_chk_ip_verify_return_btn'] = setopr_pending_chk_ip_verify_return_btnb8342,
      codeStates['opr_pending_mk_op_return_btn'] = opr_pending_mk_op_return_btn311fd,
      codeStates['setopr_pending_mk_op_return_btn'] = setopr_pending_mk_op_return_btn311fd,
      codeStates['opr_pending_chk_op_return_verify_btn'] = opr_pending_chk_op_return_verify_btne3f5b,
      codeStates['setopr_pending_chk_op_return_verify_btn'] = setopr_pending_chk_op_return_verify_btne3f5b,
      codeStates['opr_pending_mk_force_pass_btn'] = opr_pending_mk_force_pass_btnc0708,
      codeStates['setopr_pending_mk_force_pass_btn'] = setopr_pending_mk_force_pass_btnc0708,
      codeStates['opr_pending_op_mk_applysplrate_btn'] = opr_pending_op_mk_applysplrate_btn52343,
      codeStates['setopr_pending_op_mk_applysplrate_btn'] = setopr_pending_op_mk_applysplrate_btn52343,
      codeStates['opr_pending_ip_mkr_applysplrate_btn'] = opr_pending_ip_mkr_applysplrate_btna62ff,
      codeStates['setopr_pending_ip_mkr_applysplrate_btn'] = setopr_pending_ip_mkr_applysplrate_btna62ff,
      codeStates['uuid_operational_pending'] = uuid_operational_pendinga5f0a,
      codeStates['setuuid_operational_pending'] = setuuid_operational_pendinga5f0a,
      codeStates['opr_pending_chk_op_appl_spl_rate_verfiy'] = opr_pending_chk_op_appl_spl_rate_verfiy592a5,
      codeStates['setopr_pending_chk_op_appl_spl_rate_verfiy'] = setopr_pending_chk_op_appl_spl_rate_verfiy592a5,
      codeStates['opr_pending_chk_ip_appl_spl_rate_verfiy'] = opr_pending_chk_ip_appl_spl_rate_verfiyca082,
      codeStates['setopr_pending_chk_ip_appl_spl_rate_verfiy'] = setopr_pending_chk_ip_appl_spl_rate_verfiyca082,
      codeStates['operational_pending_journey_group'] = operational_pending_journey_group63667,
      codeStates['setoperational_pending_journey_group'] = setoperational_pending_journey_group63667,
      codeStates['operational_pending_journey_group63667'] = operational_pending_journey_group63667Props,
      codeStates['setoperational_pending_journey_group63667'] = setoperational_pending_journey_group63667Props,
      codeStates['technical_pending_tab'] = technical_pending_tab0b23f,
      codeStates['settechnical_pending_tab'] = settechnical_pending_tab0b23f,
      codeStates['technical_pending_tab0b23f'] = technical_pending_tab0b23fProps,
      codeStates['settechnical_pending_tab0b23f'] = settechnical_pending_tab0b23fProps,
      codeStates['technical_pending_table'] = technical_pending_table84f30,
      codeStates['settechnical_pending_table'] = settechnical_pending_table84f30,
      codeStates['technical_pending_table84f30'] = technical_pending_table84f30Props,
      codeStates['settechnical_pending_table84f30'] = settechnical_pending_table84f30Props,
      codeStates['technical_pending_journey_group'] = technical_pending_journey_groupe4f03,
      codeStates['settechnical_pending_journey_group'] = settechnical_pending_journey_groupe4f03,
      codeStates['technical_pending_journey_groupe4f03'] = technical_pending_journey_groupe4f03Props,
      codeStates['settechnical_pending_journey_groupe4f03'] = settechnical_pending_journey_groupe4f03Props,
      codeStates['notification_pending_tab'] = notification_pending_tab223c7,
      codeStates['setnotification_pending_tab'] = setnotification_pending_tab223c7,
      codeStates['notification_pending_tab223c7'] = notification_pending_tab223c7Props,
      codeStates['setnotification_pending_tab223c7'] = setnotification_pending_tab223c7Props,
      codeStates['notification_pending_table'] = notification_pending_table45836,
      codeStates['setnotification_pending_table'] = setnotification_pending_table45836,
      codeStates['notification_pending_table45836'] = notification_pending_table45836Props,
      codeStates['setnotification_pending_table45836'] = setnotification_pending_table45836Props,
      codeStates['notification_pending_journey_group'] = notification_pending_journey_groupc9534,
      codeStates['setnotification_pending_journey_group'] = setnotification_pending_journey_groupc9534,
      codeStates['notification_pending_journey_groupc9534'] = notification_pending_journey_groupc9534Props,
      codeStates['setnotification_pending_journey_groupc9534'] = setnotification_pending_journey_groupc9534Props,
      codeStates['enquiry_tab'] = enquiry_tabfb252,
      codeStates['setenquiry_tab'] = setenquiry_tabfb252,
      codeStates['enquiry_tabfb252'] = enquiry_tabfb252Props,
      codeStates['setenquiry_tabfb252'] = setenquiry_tabfb252Props,
      codeStates['enquiry_table'] = enquiry_tableb3b4e,
      codeStates['setenquiry_table'] = setenquiry_tableb3b4e,
      codeStates['enquiry_tableb3b4e'] = enquiry_tableb3b4eProps,
      codeStates['setenquiry_tableb3b4e'] = setenquiry_tableb3b4eProps,
      codeStates['enquiry_journey_group'] = enquiry_journey_group047c9,
      codeStates['setenquiry_journey_group'] = setenquiry_journey_group047c9,
      codeStates['enquiry_journey_group047c9'] = enquiry_journey_group047c9Props,
      codeStates['setenquiry_journey_group047c9'] = setenquiry_journey_group047c9Props,
      codeStates['inboundapplyspecialrateprocess_v1'] = inboundapplyspecialrateprocess_v1Props,
      codeStates['setinboundapplyspecialrateprocess_v1'] = setinboundapplyspecialrateprocess_v1Props,
      codeStates['cr_account'] = cr_accountede53,
      codeStates['setcr_account'] = setcr_accountede53,
      codeStates['applyspecialratesubgroup'] = applyspecialratesubgroup36462,
      codeStates['setapplyspecialratesubgroup'] = setapplyspecialratesubgroup36462,
      codeStates['applyspecialratesubgroup36462'] = applyspecialratesubgroup36462Props,
      codeStates['setapplyspecialratesubgroup36462'] = setapplyspecialratesubgroup36462Props,
      codeStates['cr_currency'] = cr_currency233af,
      codeStates['setcr_currency'] = setcr_currency233af,
      codeStates['cr_amount'] = cr_amount807dd,
      codeStates['setcr_amount'] = setcr_amount807dd,
      codeStates['account_currency'] = account_currency8e273,
      codeStates['setaccount_currency'] = setaccount_currency8e273,
      codeStates['current_exchange_rate'] = current_exchange_rateb1fbe,
      codeStates['setcurrent_exchange_rate'] = setcurrent_exchange_rateb1fbe,
      codeStates['credit_amount'] = credit_amountda91c,
      codeStates['setcredit_amount'] = setcredit_amountda91c,
      codeStates['revised_exchange_rate'] = revised_exchange_ratedb974,
      codeStates['setrevised_exchange_rate'] = setrevised_exchange_ratedb974,
      codeStates['revised_credit_amount'] = revised_credit_amount747be,
      codeStates['setrevised_credit_amount'] = setrevised_credit_amount747be,
      codeStates['applyspecialratedynamicactions'] = applyspecialratedynamicactionsd8714,
      codeStates['setapplyspecialratedynamicactions'] = setapplyspecialratedynamicactionsd8714,
      codeStates['applyspecialratedynamicactionsd8714'] = applyspecialratedynamicactionsd8714Props,
      codeStates['setapplyspecialratedynamicactionsd8714'] = setapplyspecialratedynamicactionsd8714Props,
      codeStates['response']  = savedData.current;
      codeStates['mainData'] = mainData,
      customCode = codeExecution(code,codeStates);
      return customCode;
    }
  }
  const handleMapper=async (data?:any) => {
    try{     
      const orchestrationData : any = getControlOrchestrationData(
        controlData,
        "ec0fa3b3e01145269d4d5b2823e0a253",
        "1b1d584d01574dd7ae3a5fc8007ca082"
      );
      if(orchestrationData?.data?.error == true){
        return
      }
      setAllCode(orchestrationData?.data?.code);
      setPaginationData((pre: any) => ({
      ...pre,
          page: +orchestrationData?.data?.action?.pagination?.page || 1,
          pageSize: +orchestrationData?.data?.action?.pagination?.count || 1000
    }))
    }catch(err){
        console.log(err);
    }
  }

  useEffect(()=>{
    handleMapper();
    const handler = (id:any) => {
      if (id === "opr_pending_chk_ip_appl_spl_rate_verfiyca082") {
        handleClick();
      }
    };
    eventBus.on("triggerButton", handler);
    eventBus.emit("buttonReady", "opr_pending_chk_ip_appl_spl_rate_verfiyca082");
    return () => {
      eventBus.off("triggerButton", handler);
    };
  },[currentToken,memoryVariables])


  useEffect(()=>{
    if (!opr_pending_chk_ip_appl_spl_rate_verfiyca082?.trigger) return;
      if(opr_pending_chk_ip_appl_spl_rate_verfiyca082?.trigger){
      setopr_pending_chk_ip_appl_spl_rate_verfiyca082((prev:any) => ({...prev, trigger: false}));
      (async()=>{
        await handleMapper();
        await handleClick()
        pendingAutoSearch.current = true;
      })();
    }
  },[opr_pending_chk_ip_appl_spl_rate_verfiyca082?.trigger])

  useEffect(()=>{
    setShowProfileAsModalOpen2(false)
    if(opr_pending_chk_ip_appl_spl_rate_verfiyca082?.refresh){
    (async()=>{
      await handleMapper();
      pendingAutoSearch.current = true;
    })();
    }
  },[opr_pending_chk_ip_appl_spl_rate_verfiyca082?.refresh])


  function SourceIdFilter(eventProperty:any,matchingSequence?:string){
    let ans : any[] = [];
    let id : string = "";
    if(eventProperty.name=='saveHandler' && eventProperty.sequence == matchingSequence)
    {
      return [eventProperty.id]
    }
    if(eventProperty.name=='eventEmitter' && eventProperty.sequence == matchingSequence)
    {
      return [eventProperty.id]
    }
    for(let i=0;i<eventProperty?.children?.length;i++)
    {
      let temp:any=SourceIdFilter(eventProperty?.children[i],matchingSequence)
      if(temp.length)
      {
        ans.push(eventProperty?.children[i].id)
        id=id+"|"+eventProperty?.children[i].id
        ans.push(...temp)
      }
    }
    return ans
  }

  async function handleSavea082_1_1_5(){
     
    let currentValidate: any = null;
    await new Promise<void>((resolve) => {
      setValidate((prev: any) => {
        currentValidate = prev;
        return prev;
      });
      resolve();
    });

    // Check if any field is invalid using .some() with null safety
     const hasInvalidField = Object.values(validate || currentValidate?.transactionProduct_v1 || {}).some(val => {
  if (typeof val === 'object' && val !== null) {
    return Object.values(val).includes('invalid');
  }
  return val === 'invalid';
});

    if (hasInvalidField) {
      toast('Please verify the data', 'danger');
      return;
    }
    try{
      let copyFormhandlerData :any = {};
      //let mainData:any=structuredClone(operational_pending_table0a253);
      let uf_initiatePf:any;
      let te_eventEmitterBody:te_eventEmitterDto={
        dpdKey: '',
        method: '',
        event: '',
        sourceId: '',
        key: '',
        ssKey: [],
        data: {},
        lock: {}
      }
      let tagetKey:string="CK:CT005:FNGK:AF:FNK:PF-PFD:CATK:GSS:AFGK:SMX:AFK:inboundApplySplRateBindProcess:AFVK:v1|78b10ea216edbba279f7ead41f9f96f3"
      let uf_getPFDetails:any={
        key: "CK:CT005:FNGK:AF:FNK:PF-PFD:CATK:GSS:AFGK:SMX:AFK:inboundApplySplRateBindProcess:AFVK:v1|78b10ea216edbba279f7ead41f9f96f3"
      };
      let uf_ifo:any;
      let lockedKeysLength:number;
      //eventEmitter
      if(operational_pending_table0a253?.upId === "" && (!lockedData?.data || Object.keys(lockedData?.data)?.length == 0)){
         throw 'Please give proper data';
      }
      let eventProperty :any = {
  "id": "1b1d584d01574dd7ae3a5fc8007ca082",
  "type": "button",
  "name": "opr_pending_chk_ip_appl_spl_rate_verfiy",
  "label": "opr_pending_chk_ip_appl_spl_rate_verfiy",
  "sequence": 1,
  "children": [
    {
      "id": "1b1d584d01574dd7ae3a5fc8007ca082.1.1",
      "type": "eventNode",
      "name": "onClick",
      "label": "onClick",
      "sequence": "1.1",
      "children": [
        {
          "id": "1b1d584d01574dd7ae3a5fc8007ca082.1.1.3",
          "eventContext": "riseListen",
          "value": "",
          "type": "handlerNode",
          "name": "showArtifactAsModal",
          "label": "showArtifactAsModal",
          "sequence": "1.1.3",
          "children": [
            {
              "id": "d7035fbb653d4e65b395e50859e99f6f.1.1.3.1",
              "type": "screen",
              "name": "inboundApplySpecialRateProcess.v1",
              "label": "inboundApplySpecialRateProcess.v1|Root",
              "key": "CK:CT005:FNGK:AF:FNK:UF-UFW:CATK:GSS:AFGK:SMX:AFK:inboundApplySpecialRateProcess:AFVK:v1",
              "elementType": "",
              "groupType": "",
              "sequence": "1.1.3.1",
              "children": []
            }
          ],
          "hlr": {
            "params": [
              {
                "name": "width",
                "_type": "text",
                "value": "",
                "enabled": true
              },
              {
                "name": "height",
                "_type": "text",
                "value": "",
                "enabled": true
              },
              {
                "name": "needLabel",
                "_type": "conditionalBoolean",
                "value": false,
                "enabled": true,
                "subSelection": {
                  "_true": {
                    "content": {
                      "name": "Title",
                      "_type": "text",
                      "value": "",
                      "enabled": true
                    }
                  }
                }
              },
              {
                "name": "position",
                "_type": "select",
                "value": "center",
                "enabled": true,
                "selectionList": [
                  "center",
                  "top",
                  "bottom",
                  "left",
                  "right",
                  "top-left",
                  "top-right",
                  "bottom-left",
                  "bottom-right"
                ]
              },
              {
                "name": "showOverlay",
                "_type": "boolean",
                "value": true,
                "enabled": true
              },
              {
                "name": "Filter Conditions",
                "_type": "array",
                "items": [
                  {
                    "name": "DFD Key",
                    "_type": "asyncSelection",
                    "value": "",
                    "enabled": true,
                    "_payload": {
                      "key": "",
                      "nodeType": "searchParams"
                    },
                    "subSelection": {
                      "name": "Select node Name",
                      "_type": "array",
                      "items": [
                        {
                          "name": "nodeName",
                          "_type": "apiSelection",
                          "value": "",
                          "enabled": true,
                          "_payload": {
                            "key": "",
                            "nodeType": "searchParams"
                          },
                          "subSelection": {
                            "name": "filter",
                            "_type": "array",
                            "items": [
                              {
                                "filterParam": {
                                  "name": "filterParam",
                                  "_type": "objectSelection",
                                  "value": {},
                                  "enabled": true,
                                  "selectionList": []
                                },
                                "filterValue": {
                                  "name": "filterValue",
                                  "_type": "comboBox",
                                  "value": "",
                                  "enabled": true,
                                  "selectionList": []
                                }
                              }
                            ],
                            "value": {},
                            "enabled": true,
                            "selectionList": []
                          },
                          "selectionList": []
                        }
                      ],
                      "enabled": true
                    },
                    "selectionList": []
                  }
                ],
                "value": "",
                "_empty": true,
                "selectionList": []
              }
            ]
          }
        },
        {
          "id": "1b1d584d01574dd7ae3a5fc8007ca082.1.1.5",
          "eventContext": "rise",
          "value": "",
          "type": "handlerNode",
          "name": "eventEmitter",
          "label": "eventEmitter",
          "sequence": "1.1.5",
          "children": [
            {
              "id": "1b1d584d01574dd7ae3a5fc8007ca082.1.1.5.1",
              "eventContext": "riseListen",
              "value": "",
              "type": "handlerNode",
              "name": "copyFormData",
              "label": "copyFormData",
              "sequence": "1.1.5.1",
              "children": [
                {
                  "id": "a38b8b08a926d1ee5006cd7800936462|b3c775f72beb5f9c613fa108272ede53.1.1.5.1.1",
                  "value": "",
                  "type": "screen",
                  "name": "inboundApplySpecialRateProcess.v1|applyspecialratesubgroup|cr_account",
                  "label": "inboundApplySpecialRateProcess.v1|applyspecialratesubgroup|cr_account",
                  "key": "CK:CT005:FNGK:AF:FNK:UF-UFW:CATK:GSS:AFGK:SMX:AFK:inboundApplySpecialRateProcess:AFVK:v1|applyspecialratesubgroup|cr_account",
                  "elementType": "textinput",
                  "groupType": "textinput",
                  "sequence": "1.1.5.1.1",
                  "children": []
                }
              ],
              "hlr": {
                "params": [
                  {
                    "name": "parentTable",
                    "_type": "text",
                    "value": "",
                    "enabled": true
                  },
                  {
                    "name": "primaryKey",
                    "_type": "text",
                    "value": "",
                    "enabled": true
                  },
                  {
                    "name": "path",
                    "_type": "text",
                    "value": "data[0]?.cr_account",
                    "enabled": true
                  },
                  {
                    "name": "setValue",
                    "_type": "array",
                    "items": [
                      {
                        "source": "",
                        "target": ""
                      }
                    ],
                    "value": "",
                    "enabled": true
                  }
                ]
              }
            },
            {
              "id": "1b1d584d01574dd7ae3a5fc8007ca082.1.1.5.2",
              "eventContext": "riseListen",
              "value": "",
              "type": "handlerNode",
              "name": "copyFormData",
              "label": "copyFormData",
              "sequence": "1.1.5.2",
              "children": [
                {
                  "id": "a38b8b08a926d1ee5006cd7800936462|6ed034b3ae632496ba443111fc0233af.1.1.5.2.1",
                  "value": "",
                  "type": "screen",
                  "name": "inboundApplySpecialRateProcess.v1|applyspecialratesubgroup|cr_currency",
                  "label": "inboundApplySpecialRateProcess.v1|applyspecialratesubgroup|cr_currency",
                  "key": "CK:CT005:FNGK:AF:FNK:UF-UFW:CATK:GSS:AFGK:SMX:AFK:inboundApplySpecialRateProcess:AFVK:v1|applyspecialratesubgroup|cr_currency",
                  "elementType": "textinput",
                  "groupType": "textinput",
                  "sequence": "1.1.5.2.1",
                  "children": []
                }
              ],
              "hlr": {
                "params": [
                  {
                    "name": "parentTable",
                    "_type": "text",
                    "value": "",
                    "enabled": true
                  },
                  {
                    "name": "primaryKey",
                    "_type": "text",
                    "value": "",
                    "enabled": true
                  },
                  {
                    "name": "path",
                    "_type": "text",
                    "value": "data[0]?.cr_currency",
                    "enabled": true
                  },
                  {
                    "name": "setValue",
                    "_type": "array",
                    "items": [
                      {
                        "source": "",
                        "target": ""
                      }
                    ],
                    "value": "",
                    "enabled": true
                  }
                ]
              }
            },
            {
              "id": "1b1d584d01574dd7ae3a5fc8007ca082.1.1.5.3",
              "eventContext": "riseListen",
              "value": "",
              "type": "handlerNode",
              "name": "copyFormData",
              "label": "copyFormData",
              "sequence": "1.1.5.3",
              "children": [
                {
                  "id": "a38b8b08a926d1ee5006cd7800936462|6b5e0ff16675a10c0b0c08c9f8a807dd.1.1.5.3.1",
                  "value": "",
                  "type": "screen",
                  "name": "inboundApplySpecialRateProcess.v1|applyspecialratesubgroup|cr_amount",
                  "label": "inboundApplySpecialRateProcess.v1|applyspecialratesubgroup|cr_amount",
                  "key": "CK:CT005:FNGK:AF:FNK:UF-UFW:CATK:GSS:AFGK:SMX:AFK:inboundApplySpecialRateProcess:AFVK:v1|applyspecialratesubgroup|cr_amount",
                  "elementType": "textinput",
                  "groupType": "textinput",
                  "sequence": "1.1.5.3.1",
                  "children": []
                }
              ],
              "hlr": {
                "params": [
                  {
                    "name": "parentTable",
                    "_type": "text",
                    "value": "",
                    "enabled": true
                  },
                  {
                    "name": "primaryKey",
                    "_type": "text",
                    "value": "",
                    "enabled": true
                  },
                  {
                    "name": "path",
                    "_type": "text",
                    "value": "data[0]?.cr_amount",
                    "enabled": true
                  },
                  {
                    "name": "setValue",
                    "_type": "array",
                    "items": [
                      {
                        "source": "",
                        "target": ""
                      }
                    ],
                    "value": "",
                    "enabled": true
                  }
                ]
              }
            },
            {
              "id": "1b1d584d01574dd7ae3a5fc8007ca082.1.1.5.4",
              "eventContext": "riseListen",
              "value": "",
              "type": "handlerNode",
              "name": "copyFormData",
              "label": "copyFormData",
              "sequence": "1.1.5.4",
              "children": [
                {
                  "id": "a38b8b08a926d1ee5006cd7800936462|170c061f09bb00ed6f6c03762bd8e273.1.1.5.4.1",
                  "value": "",
                  "type": "screen",
                  "name": "inboundApplySpecialRateProcess.v1|applyspecialratesubgroup|account_currency",
                  "label": "inboundApplySpecialRateProcess.v1|applyspecialratesubgroup|account_currency",
                  "key": "CK:CT005:FNGK:AF:FNK:UF-UFW:CATK:GSS:AFGK:SMX:AFK:inboundApplySpecialRateProcess:AFVK:v1|applyspecialratesubgroup|account_currency",
                  "elementType": "textinput",
                  "groupType": "textinput",
                  "sequence": "1.1.5.4.1",
                  "children": []
                }
              ],
              "hlr": {
                "params": [
                  {
                    "name": "parentTable",
                    "_type": "text",
                    "value": "",
                    "enabled": true
                  },
                  {
                    "name": "primaryKey",
                    "_type": "text",
                    "value": "",
                    "enabled": true
                  },
                  {
                    "name": "path",
                    "_type": "text",
                    "value": "data[0]?.ac_dtl_product_additional?.account_currency",
                    "enabled": true
                  },
                  {
                    "name": "setValue",
                    "_type": "array",
                    "items": [
                      {
                        "source": "",
                        "target": ""
                      }
                    ],
                    "value": "",
                    "enabled": true
                  }
                ]
              }
            },
            {
              "id": "1b1d584d01574dd7ae3a5fc8007ca082.1.1.5.5",
              "eventContext": "riseListen",
              "value": "",
              "type": "handlerNode",
              "name": "copyFormData",
              "label": "copyFormData",
              "sequence": "1.1.5.5",
              "children": [
                {
                  "id": "a38b8b08a926d1ee5006cd7800936462|7374f6cfd5856f271c888dc8f53b1fbe.1.1.5.5.1",
                  "value": "",
                  "type": "screen",
                  "name": "inboundApplySpecialRateProcess.v1|applyspecialratesubgroup|current_exchange_rate",
                  "label": "inboundApplySpecialRateProcess.v1|applyspecialratesubgroup|current_exchange_rate",
                  "key": "CK:CT005:FNGK:AF:FNK:UF-UFW:CATK:GSS:AFGK:SMX:AFK:inboundApplySpecialRateProcess:AFVK:v1|applyspecialratesubgroup|current_exchange_rate",
                  "elementType": "textinput",
                  "groupType": "textinput",
                  "sequence": "1.1.5.5.1",
                  "children": []
                }
              ],
              "hlr": {
                "params": [
                  {
                    "name": "parentTable",
                    "_type": "text",
                    "value": "",
                    "enabled": true
                  },
                  {
                    "name": "primaryKey",
                    "_type": "text",
                    "value": "",
                    "enabled": true
                  },
                  {
                    "name": "path",
                    "_type": "text",
                    "value": "data[0]?.ac2_dtl_product_additional?.current_exchange_rate",
                    "enabled": true
                  },
                  {
                    "name": "setValue",
                    "_type": "array",
                    "items": [
                      {
                        "source": "",
                        "target": ""
                      }
                    ],
                    "value": "",
                    "enabled": true
                  }
                ]
              }
            },
            {
              "id": "1b1d584d01574dd7ae3a5fc8007ca082.1.1.5.6",
              "eventContext": "riseListen",
              "value": "",
              "type": "handlerNode",
              "name": "copyFormData",
              "label": "copyFormData",
              "sequence": "1.1.5.6",
              "children": [
                {
                  "id": "a38b8b08a926d1ee5006cd7800936462|b342a9304959de5c09600e5e135da91c.1.1.5.6.1",
                  "value": "",
                  "type": "screen",
                  "name": "inboundApplySpecialRateProcess.v1|applyspecialratesubgroup|credit_amount",
                  "label": "inboundApplySpecialRateProcess.v1|applyspecialratesubgroup|credit_amount",
                  "key": "CK:CT005:FNGK:AF:FNK:UF-UFW:CATK:GSS:AFGK:SMX:AFK:inboundApplySpecialRateProcess:AFVK:v1|applyspecialratesubgroup|credit_amount",
                  "elementType": "textinput",
                  "groupType": "textinput",
                  "sequence": "1.1.5.6.1",
                  "children": []
                }
              ],
              "hlr": {
                "params": [
                  {
                    "name": "parentTable",
                    "_type": "text",
                    "value": "",
                    "enabled": true
                  },
                  {
                    "name": "primaryKey",
                    "_type": "text",
                    "value": "",
                    "enabled": true
                  },
                  {
                    "name": "path",
                    "_type": "text",
                    "value": "data[0]?.ac2_dtl_product_additional?.credit_amount",
                    "enabled": true
                  },
                  {
                    "name": "setValue",
                    "_type": "array",
                    "items": [
                      {
                        "source": "",
                        "target": ""
                      }
                    ],
                    "value": "",
                    "enabled": true
                  }
                ]
              }
            },
            {
              "id": "1b1d584d01574dd7ae3a5fc8007ca082.1.1.5.7",
              "eventContext": "riseListen",
              "value": "",
              "type": "handlerNode",
              "name": "copyFormData",
              "label": "copyFormData",
              "sequence": "1.1.5.7",
              "children": [
                {
                  "id": "a38b8b08a926d1ee5006cd7800936462|f65d03364b852f0853644020a41db974.1.1.5.7.1",
                  "value": "",
                  "type": "screen",
                  "name": "inboundApplySpecialRateProcess.v1|applyspecialratesubgroup|revised_exchange_rate",
                  "label": "inboundApplySpecialRateProcess.v1|applyspecialratesubgroup|revised_exchange_rate",
                  "key": "CK:CT005:FNGK:AF:FNK:UF-UFW:CATK:GSS:AFGK:SMX:AFK:inboundApplySpecialRateProcess:AFVK:v1|applyspecialratesubgroup|revised_exchange_rate",
                  "elementType": "textinput",
                  "groupType": "textinput",
                  "sequence": "1.1.5.7.1",
                  "children": []
                }
              ],
              "hlr": {
                "params": [
                  {
                    "name": "parentTable",
                    "_type": "text",
                    "value": "",
                    "enabled": true
                  },
                  {
                    "name": "primaryKey",
                    "_type": "text",
                    "value": "",
                    "enabled": true
                  },
                  {
                    "name": "path",
                    "_type": "text",
                    "value": "data[0]?.ac2_dtl_product_additional?.revised_exchange_rate",
                    "enabled": true
                  },
                  {
                    "name": "setValue",
                    "_type": "array",
                    "items": [
                      {
                        "source": "",
                        "target": ""
                      }
                    ],
                    "value": "",
                    "enabled": true
                  }
                ]
              }
            },
            {
              "id": "1b1d584d01574dd7ae3a5fc8007ca082.1.1.5.8",
              "eventContext": "riseListen",
              "value": "",
              "type": "handlerNode",
              "name": "copyFormData",
              "label": "copyFormData",
              "sequence": "1.1.5.8",
              "children": [
                {
                  "id": "a38b8b08a926d1ee5006cd7800936462|aa8e753bebb848fa94e8f20bc38747be.1.1.5.8.1",
                  "value": "",
                  "type": "screen",
                  "name": "inboundApplySpecialRateProcess.v1|applyspecialratesubgroup|revised_credit_amount",
                  "label": "inboundApplySpecialRateProcess.v1|applyspecialratesubgroup|revised_credit_amount",
                  "key": "CK:CT005:FNGK:AF:FNK:UF-UFW:CATK:GSS:AFGK:SMX:AFK:inboundApplySpecialRateProcess:AFVK:v1|applyspecialratesubgroup|revised_credit_amount",
                  "elementType": "textinput",
                  "groupType": "textinput",
                  "sequence": "1.1.5.8.1",
                  "children": []
                }
              ],
              "hlr": {
                "params": [
                  {
                    "name": "parentTable",
                    "_type": "text",
                    "value": "",
                    "enabled": true
                  },
                  {
                    "name": "primaryKey",
                    "_type": "text",
                    "value": "",
                    "enabled": true
                  },
                  {
                    "name": "path",
                    "_type": "text",
                    "value": "data[0]?.ac2_dtl_product_additional?.revised_credit_amount",
                    "enabled": true
                  },
                  {
                    "name": "setValue",
                    "_type": "array",
                    "items": [
                      {
                        "source": "",
                        "target": ""
                      }
                    ],
                    "value": "",
                    "enabled": true
                  }
                ]
              }
            }
          ],
          "hlr": {
            "params": [
              {
                "name": "status",
                "_type": "text",
                "value": "",
                "enabled": true
              },
              {
                "name": "needClearValue",
                "_type": "boolean",
                "value": false,
                "enabled": true
              }
            ]
          },
          "targetKey": [
            "CK:CT005:FNGK:AF:FNK:PF-PFD:CATK:GSS:AFGK:SMX:AFK:inboundApplySplRateBindProcess:AFVK:v1|78b10ea216edbba279f7ead41f9f96f3"
          ]
        },
        {
          "id": "1b1d584d01574dd7ae3a5fc8007ca082.1.1.9",
          "eventContext": "riseListen",
          "value": "",
          "type": "handlerNode",
          "name": "copyFormData",
          "label": "copyFormData",
          "sequence": "1.1.9",
          "children": [
            {
              "id": "449d5ade22c0ee5e01775b4fa99d8714.1.1.9.1",
              "type": "screen",
              "name": "inboundApplySpecialRateProcess.v1|applyspecialratedynamicactions",
              "label": "inboundApplySpecialRateProcess.v1|applyspecialratedynamicactions",
              "key": "CK:CT005:FNGK:AF:FNK:UF-UFW:CATK:GSS:AFGK:SMX:AFK:inboundApplySpecialRateProcess:AFVK:v1|applyspecialratedynamicactions",
              "elementType": "group",
              "groupType": "dynamicactions",
              "sequence": "1.1.9.1",
              "children": []
            }
          ],
          "hlr": {
            "params": [
              {
                "name": "parentTable",
                "_type": "text",
                "value": "",
                "enabled": true
              },
              {
                "name": "primaryKey",
                "_type": "text",
                "value": "",
                "enabled": true
              },
              {
                "name": "path",
                "_type": "text",
                "value": "",
                "enabled": true
              },
              {
                "name": "setValue",
                "_type": "array",
                "items": [
                  {
                    "source": "",
                    "target": ""
                  }
                ],
                "value": "",
                "enabled": true
              }
            ]
          }
        }
      ]
    }
  ]
};
      let eventDetails : any = await eventFunction(eventProperty);
      let eventDetailsArray = eventDetails[0];
      let sourceId : string = "CK:CT005:FNGK:AF:FNK:UF-UFW:CATK:GSS:AFGK:SMX:AFK:transactionProduct:AFVK:v1";
      sourceId+= "|"+"ec0fa3b3e01145269d4d5b2823e0a253";
      let pathIds = SourceIdFilter(eventProperty,"1.1.5");
      let sourceIdNewPath : string = "CK:CT005:FNGK:AF:FNK:UF-UFW:CATK:GSS:AFGK:SMX:AFK:transactionProduct:AFVK:v1"+"|"+"ec0fa3b3e01145269d4d5b2823e0a253"+"|"+eventProperty.id;
      pathIds.map((ele:any,id:number)=>{
        if(id!=pathIds.length-1)
        {
          sourceIdNewPath=sourceIdNewPath+"|"+ele
        }
      })
      for (let k = 0; k < eventDetailsArray.length; k++) {
        if (
          eventDetailsArray[k].type === 'handlerNode' &&
          eventDetailsArray[k].name === 'saveHandler'
        ) {
          if (
            eventDetailsArray[k].targetKey &&
            eventDetailsArray[k].targetKey.length > 0
          ) {
            uf_getPFDetails= {
              key:tagetKey,
              sourceId:sourceIdNewPath
            };
          } else if (!eventDetailsArray[k].targetKey) {
            uf_getPFDetails= {
              sourceId:sourceIdNewPath
            };
          }
        } else if (
          eventDetailsArray[k].type === 'handlerNode' &&
          eventDetailsArray[k].name === 'eventEmitter'
        ) {
          if (
            eventDetailsArray[k].targetKey &&
            eventDetailsArray[k].targetKey.length > 0
          ) {
            uf_getPFDetails= {
              key:tagetKey,
              status: eventDetailsArray[k]?.status,
              sourceId:sourceIdNewPath
            };
          } else if (!eventDetailsArray[k].targetKey) {
            uf_getPFDetails= {
              status: eventDetailsArray[k]?.status,
              sourceId:sourceIdNewPath
            };
          }
        }
      }
    
      if (uf_getPFDetails.key != undefined) {
        const uf_initiatePfBody:uf_initiatePfDto={
          key:uf_getPFDetails.key,
          sourceId:sourceIdNewPath
        };
        if (encryptionFlagCont) {
          uf_initiatePfBody["dpdKey"] = encryptionDpd;
          uf_initiatePfBody["method"] = encryptionMethod;
        }
            uf_initiatePf = await AxiosService.post("/UF/InitiatePF",uf_initiatePfBody,
            {
              headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${token}`
              }
            })
              if(uf_initiatePf?.data?.error == true){
                toast(uf_initiatePf?.data?.errorDetails?.message, 'danger')
                return
              }
      
      } else {
        throw 'Please check PF'
      }
      //eventEmitter
      te_eventEmitterBody = {
        ...uf_initiatePf.data.nodeProperty,
        data:{"trs_event_process_status":uf_getPFDetails.status},
        upId : operational_pending_table0a253?.upId? [operational_pending_table0a253?.upId ] : lockedData.processIds,
        event : uf_initiatePf.data.eventProperty?.source?.status,
        sourceId : uf_initiatePf.data.eventProperty?.sourceId,
        controlName: "opr_pending_chk_ip_appl_spl_rate_verfiy"
      }

    // saveHandler
    let te_save:any;
    let te_saveBody:te_eventEmitterDto ={
      ...uf_initiatePf?.data?.nodeProperty
    }
    let eventData:any = {trs_event_process_status:uf_initiatePf?.data?.eventProperty?.source?.status,
      created_by:createdBy,
      modified_by:createdBy
    }

    let reworkedObject:any = nullFilter(lockedData?.data);
    let reworkKeys:any[]=[];
      if(typeof reworkedObject === 'object' && reworkedObject !== null) {
      Object.keys(reworkedObject).map((item: any) => {
        if (
          typeof operational_pending_table0a253[item] === 'object' && 
          Array.isArray(operational_pending_table0a253[item]) && 
          operational_pending_table0a253[item].length > 0 && 
          typeof operational_pending_table0a253[item][0] !== "string"
        ) {
          const hasUrlProperty = operational_pending_table0a253[item][0]?.url !== undefined;
          const hasFileProperty = operational_pending_table0a253[item][0]?.file !== undefined;
          const hasSelectedFlag = Object.keys(operational_pending_table0a253[item][0]).includes('_isSelected_');
          
          if (hasFileProperty || (hasUrlProperty && !hasSelectedFlag)) {
            reworkKeys.push(item);
          }
        }
      }); 
    } else if (Array.isArray(reworkedObject)) {
      Object.keys(operational_pending_table0a253).map((item: any) => {
        if (
          typeof operational_pending_table0a253[item] === 'object' && 
          Array.isArray(operational_pending_table0a253[item]) && 
          operational_pending_table0a253[item].length > 0 && 
          typeof operational_pending_table0a253[item][0] !== "string"
        ) {
          const hasUrlProperty = operational_pending_table0a253[item][0]?.url !== undefined;
          const hasFileProperty = operational_pending_table0a253[item][0]?.file !== undefined;
          const hasSelectedFlag = Object.keys(operational_pending_table0a253[item][0]).includes('_isSelected_');
          
          if (hasFileProperty || (hasUrlProperty && !hasSelectedFlag)) {
            reworkKeys.push(item);
          }
        }
      });
    }
      if(reworkKeys.length)
      {
        for(let i=0;i<reworkKeys.length;i++){
          let fileBody:any = operational_pending_table0a253[reworkKeys[i]].map((item:any) => item?.file)
          const formData = new FormData();
          fileBody.forEach((file:File) => {
            formData.append("file", file);
          });
          formData.append('context', reworkKeys[i]);
          formData.append("enableEncryption", fileBody[0]?.enableEncryption);
          formData.append("returnType", fileBody[0]?.returnType || 'string');
          if (encryptionFlagCont) {
            formData.append("dpdKey" ,encryptionDpd);
            formData.append("method" ,encryptionMethod);
          }
          if (fileBody[0]?.DbType == 'mongodb') {
          const res : any = await AxiosService.post("/UF/upload", formData,
            {
              headers: {
                'Content-Type': 'multipart/form-data',
                Authorization: `Bearer ${token}`,
              }
            });
            reworkedObject[reworkKeys[i]] = res.data.fileId;
          } else if (fileBody[0]?.DbType == 'dfs') {
            const basePath : string = getPublicEnv('NEXT_PUBLIC_DFS_PATH') || "dfs-uploads";
            const bucketFolderame : string = getPublicEnv('NEXT_PUBLIC_DFS_BUCKETNAME') || 'uploadfile';
            formData.append('bucketFolderame', bucketFolderame.toLowerCase());
            formData.append('folderPath', basePath);

            const res : any = await AxiosService.post(
              `${getPublicEnv('NEXT_PUBLIC_API_BASE_URL')}/UF/uploadimg`,
              formData,
              {
                headers: {
                  'Content-Type': 'multipart/form-data',
                  Authorization: `Bearer ${token}`,
                }
              }
            );
            reworkedObject[reworkKeys[i]] = res.data.imageUrl;
          }
        }
      }
      ///////  for pivottable data preparation
      Object.keys(reworkedObject).map((item:any)=>{
        if(typeof operational_pending_table0a253[item]=='object')
        {
          if( operational_pending_table0a253[item].length>0 &&Object.keys(operational_pending_table0a253[item][0]).includes('_isSelected_'))
          {
            reworkedObject[item]=reworkedObject[item].filter((data:any)=>data?._isSelected_== true)
            for(let i=0;i<reworkedObject[item].length;i++)
            {
              reworkedObject[item][i] = nullFilter(reworkedObject[item][i])
              delete reworkedObject[item][i]._isSelected_
            }

          }
           
        }
      })

      if ("childTables" in operational_pending_table0a253) {
        te_saveBody.childTables = operational_pending_table0a253.childTables
      }  

      if (uf_getPFDetails.key != undefined) {
        let formData:any={};
        let ifoResponse:any[]=[];
        if(Array.isArray(mainData))
        {
          formData=lockedData?.data || operational_pending_table0a253 || {};
          for( const dataList of formData )
          {
            
            const uf_ifoBody:uf_ifoDto={
              formData:dataList,
              key:uf_getPFDetails.key,
              groupId:"ec0fa3b3e01145269d4d5b2823e0a253",
              controlId:"1b1d584d01574dd7ae3a5fc8007ca082"
            };
            if (encryptionFlagCont) {
            uf_ifoBody["dpdKey"] = encryptionDpd;
            uf_ifoBody["method"] = encryptionMethod;
          } 
            uf_ifo = await AxiosService.post(
            "/UF/ifo",
              uf_ifoBody,
              {
                headers: {
                  'Content-Type': 'application/json',
                  Authorization: `Bearer ${token}`
                }
              }
            )
            
            if(uf_ifo?.data?.error == true){
              toast(uf_ifo?.data?.errorDetails?.message, 'danger');
              return
            }
            //eventEmitter
            ifoResponse?.push({...uf_ifo?.data,...te_eventEmitterBody?.data});
          }
          //eventEmitter
          te_eventEmitterBody.data= ifoResponse;
        } 
        else{
          formData=mainData
          const uf_ifoBody:uf_ifoDto={
            formData:{...formData, ...nullFilter(tran_main_group1dc7f), ...nullFilter(tran_tab_group08b64), ...nullFilter(view_all_tab4a963), ...nullFilter(view_all_journey_group67ce4), ...nullFilter(failure_queue_tab69f01), ...nullFilter(failure_queue_journey_group36aba), ...nullFilter(success_queue_tabef582), ...nullFilter(success_queue_journey_group755eb), ...nullFilter(return_queue_tab5611e), ...nullFilter(return_queue_journey_group92c55), ...nullFilter(operational_pending_tab67331), ...nullFilter(operational_pending_journey_group63667), ...nullFilter(technical_pending_tab0b23f), ...nullFilter(technical_pending_journey_groupe4f03), ...nullFilter(notification_pending_tab223c7), ...nullFilter(notification_pending_journey_groupc9534), ...nullFilter(enquiry_tabfb252), ...nullFilter(enquiry_journey_group047c9)},
            key:uf_getPFDetails.key,
            groupId:"ec0fa3b3e01145269d4d5b2823e0a253",
            controlId:"1b1d584d01574dd7ae3a5fc8007ca082"
          };
          if (encryptionFlagCont) {
            uf_ifoBody["dpdKey"] = encryptionDpd;
            uf_ifoBody["method"] = encryptionMethod;
          } 
          uf_ifo = await AxiosService.post(
          "/UF/ifo",
            uf_ifoBody,
            {
              headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${token}`
              }
            }
          )
          
          if(uf_ifo?.data?.error == true){
            toast(uf_ifo?.data?.errorDetails?.message, 'danger');
            return
          }
            //eventEmitter
            te_eventEmitterBody.data= [{...uf_ifo?.data,...te_eventEmitterBody?.data}];
        }
      }
    //eventEmitter
    if (operational_pending_table0a253Props.ssKey !== '' && operational_pending_table0a253Props.ssKey !== undefined) {
    te_eventEmitterBody["ssKey"] = operational_pending_table0a253Props.ssKey;          
    }
    if(mainData?.upId){
      te_eventEmitterBody['upId']= [mainData.upId];
    }
    if(operational_pending_table0a253?.upId){
      te_eventEmitterBody['upId']= [operational_pending_table0a253?.upId];
    }
    if(operational_pending_table0a253?.upid){
      te_eventEmitterBody['upId']= [operational_pending_table0a253?.upid];
    }
    te_eventEmitterBody["lock"] = actionLockData;
    if (encryptionFlagCont) {
      te_eventEmitterBody["dpdKey"] = encryptionDpd;
      te_eventEmitterBody["method"] = encryptionMethod;
    } 
    const te_eventEmitter=await AxiosService.post("/te/eventEmitter",te_eventEmitterBody,
      { headers: {Authorization: `Bearer ${token}`}})
    if(te_eventEmitter?.data?.error == true){
      toast(te_eventEmitter?.data?.errorDetails?.message, 'danger')
      throw te_eventEmitter?.data?.errorDetails?.message
    }
    lockedKeysLength = lockedData?.primaryKeys?.length;
    ///////////////////////

    // copyFormData
    // For a specific controller
    setapplyspecialratesubgroup36462((prev: any) => ({ ...prev, cr_account:te_eventEmitter?.data.data[0]?.cr_account }));
    // copyFormData
    // For a specific controller
    setapplyspecialratesubgroup36462((prev: any) => ({ ...prev, cr_currency:te_eventEmitter?.data.data[0]?.cr_currency }));
    // copyFormData
    // For a specific controller
    setapplyspecialratesubgroup36462((prev: any) => ({ ...prev, cr_amount:te_eventEmitter?.data.data[0]?.cr_amount }));
    // copyFormData
    // For a specific controller
    setapplyspecialratesubgroup36462((prev: any) => ({ ...prev, account_currency:te_eventEmitter?.data.data[0]?.ac_dtl_product_additional?.account_currency }));
    // copyFormData
    // For a specific controller
    setapplyspecialratesubgroup36462((prev: any) => ({ ...prev, current_exchange_rate:te_eventEmitter?.data.data[0]?.ac2_dtl_product_additional?.current_exchange_rate }));
    // copyFormData
    // For a specific controller
    setapplyspecialratesubgroup36462((prev: any) => ({ ...prev, credit_amount:te_eventEmitter?.data.data[0]?.ac2_dtl_product_additional?.credit_amount }));
    // copyFormData
    // For a specific controller
    setapplyspecialratesubgroup36462((prev: any) => ({ ...prev, revised_exchange_rate:te_eventEmitter?.data.data[0]?.ac2_dtl_product_additional?.revised_exchange_rate }));
    // copyFormData
    // For a specific controller
    setapplyspecialratesubgroup36462((prev: any) => ({ ...prev, revised_credit_amount:te_eventEmitter?.data.data[0]?.ac2_dtl_product_additional?.revised_credit_amount }));
    }catch(err:any){
      savedData.current = {};
      if( typeof err =='string')
        toast(err, 'danger');
      else
        toast(err?.response?.data?.message, 'danger');


      return
    }
  }
  const handleClick=async()=>{
    try{  
      if (onSelectLock && rowIndex !== undefined) {
        try {
          await onSelectLock([mainData[lockedData?.primaryColumn]]);
        } catch {
          return;
        }
      }

      setIsProcessing(true);
      await delay(1000);
        //onClick

    // showArtifactAsModal
    let filterProps2:any =  [];
    let filterData2 = await getFilterProps(filterProps2,mainData);
    setinboundapplyspecialrateprocess_v1Props([...filterData2 ]);
  setAssetDataReady(false);          
    setShowProfileAsModalOpen2(true);
    //eventEmitter
    await handleSavea082_1_1_5();
    // copyFormData
    // For group
    setapplyspecialratedynamicactionsd8714((pre:any)=>({...pre,...mainData}));
    setapplyspecialratedynamicactionsd8714Props({...applyspecialratedynamicactionsd8714Props,presetValues:mainData,tableName:tableName});
      await handleCustomCode();
    }catch (err: any) {
      setIsProcessing(false);
      if(typeof err == 'string')
        toast(err, 'danger');
      else
        toast(err?.response?.data?.errorDetails?.message, 'danger');
      setLoading(false);
    }finally{
    }
  }
  const handleAssetPageReady = () => {
    setAssetDataReady(true);
    setIsProcessing(false);
  }
    async function handleConfirmOnClick(){
      try{
        //confirmMsg
      }catch(err){
        toast(err, 'danger');
      }
    } 


    async function handleConfirmOnCancel(){
      try{
        //confirmMsg
      }catch(err){
        toast(err, 'danger');
      }
    }

 if (opr_pending_chk_ip_appl_spl_rate_verfiyca082?.isHidden) {
    return <></>
  }

  return (
    <div 
     onMouseDown={(e:any) => 
      getRouteScreenDetails('CK:CT005:FNGK:AF:FNK:UF-UFW:CATK:GSS:AFGK:SMX:AFK:transactionProduct:AFVK:v1','transactionproduct','needstopPropagate')=='not in assembler'?e.stopPropagation():null
    }
    >
       
      <Modal 
        open={showProfileAsModalOpen2} 
        onClose={() => {
          setShowProfileAsModalOpen2(false);
          setValidate({})
          setValidateRefetch({ value: false, init: 0 })
        }}
        ready={assetDataReady}
        showOverlay = {true}
        position = {"center"}
        modalName = "inboundapplyspecialrateprocess"
        className='w-[] h-[] bg-gray-50 overflow-auto'
      >
        <PageInboundapplyspecialrateprocesspage2  onReady={handleAssetPageReady}/>
      </Modal>
        {showFlag && <Button 
          ref={buttonRef}
          className="!py-1 !rounded-xl"
          onClick={handleClick}
          view='action'
          disabled= {opr_pending_chk_ip_appl_spl_rate_verfiyca082?.isDisabled ? true : false}
          pin='circle-circle'
          contentAlign={"center"}
        >
          {keyset("Verify")}
        </Button>}
      </div>
    
  )
}

export default Buttonopr_pending_chk_ip_appl_spl_rate_verfiy

