'use client'
import React,{ useEffect, useState,useContext, useRef } from 'react';
import { getGroupOrchestrationData, getControlOrchestrationData, fetchBatchData } from '@/app/utils/Orchestration';
import { AxiosService } from '@/app/components/axiosService';
import { api_paginationDto, uf_authorizationCheckDto } from '@/app/interfaces/interfaces';
import { codeExecution, validatedCondition } from '@/app/utils/codeExecution';
import { useRouter } from 'next/navigation';
import { getFilterProps,getRouteScreenDetails } from '@/app/utils/assemblerKeys';
import { useHandleGroupArrayCopyFormData } from '@/app/utils/commonfunctions'; 
import { CommonHeaderAndTooltip } from '@/components/CommonHeaderAndTooltip';
import { Button } from '@/components/Button';
import { Text } from '@/components/Text';
import { Icon } from '@/components/Icon';
import { Modal } from '@/components/Modal';
import { eventBus } from '@/app/eventBus';
import clsx from "clsx";
import { useHandleDfdRefresh } from '@/context/dfdRefreshContext';
import evaluateDecisionTable,{ evaluateDecisionForDynamicActions,eventDecisionTable } from '@/app/utils/evaluateDecisionTable';
import decodeToken from '@/app/components/decodeToken';
import uoMapperData from '@/context/dfdmapperContolnames.json';
import Tablenotification_pending_table  from './Tablenotification_pending_table';  
import { useInfoMsg } from "@/app/components/infoMsgHandler";
import { useGlobal } from '@/context/GlobalContext'
import { TotalContext, TotalContextProps } from '@/app/globalContext';
import { useTheme } from '@/hooks/useTheme';


const Groupnotification_pending_table = ({lockedData={},setLockedData,primaryTableData={},tableData=[],setTableData, setPrimaryTableData,checkToAdd,setCheckToAdd,refetch,setRefetch,encryptionFlagPageData, nodeData, setNodeData,paginationDetails,isFormOpen=false,setIsProcessing, groupData: groupDataProp={}, controlData: controlDataProp={}}:any)=> {
  const { token } = useGlobal();
  const decodedTokenObj:any = decodeToken(token);
  const user : string | undefined = decodedTokenObj?.selectedAccessProfile;
  const {refresh, setRefresh} = useContext(TotalContext) as TotalContextProps;
  const {memoryVariables, setMemoryVariables} = useContext(TotalContext) as TotalContextProps;
  const {globalState , setGlobalState} = useContext(TotalContext) as TotalContextProps;
  const {accessProfile, setAccessProfile} = useContext(TotalContext) as TotalContextProps;
  const handleDfdRefresh = useHandleDfdRefresh();
  const copyFormData=useHandleGroupArrayCopyFormData()
  const [groupData, setGroupData] = useState<any>(groupDataProp);
  const [controlData, setControlData] = useState<any>(controlDataProp);
  const {validate , setValidate} = useContext(TotalContext) as TotalContextProps;
  const {validateRefetch , setValidateRefetch} = useContext(TotalContext) as TotalContextProps;
  let code:any = ``;
  let idx = "";
  let item = "";
  const { isDark, isHighContrast, bgStyle, textStyle } = useTheme();
  const {dfd_transaction_v1Props, setdfd_transaction_v1Props} = useContext(TotalContext) as TotalContextProps;
  const {dfd_journey_v1Props, setdfd_journey_v1Props} = useContext(TotalContext) as TotalContextProps;
  const encryptionFlagComp: boolean = encryptionFlagPageData?.flag || false;
  let encryptionDpd: string = "";
  encryptionDpd = encryptionDpd !=='' ? encryptionDpd: encryptionFlagPageData?.dpd;
  let encryptionMethod: string = "";
  encryptionMethod  = encryptionMethod !=='' ? encryptionMethod: encryptionFlagPageData?.method;
  let encryptionFlagCompData :any ={
    "flag":encryptionFlagComp,
    "dpd":encryptionDpd,
    "method":encryptionMethod
  };
  const [showFlag, setShowFlag] = React.useState<string>("");
  const securityData:any={
  "Operational Manager": {
    "allowedControls": [
      "value_date_notification_pending",
      "dr_account_notification_pending",
      "dr_name_notification_pending",
      "dr_currency_notification_pending",
      "dr_amount_notification_pending",
      "cr_account_notification_pending",
      "cr_name_notification_pending",
      "cr_currency_notification_pending",
      "cr_amount_notification_pending",
      "uuid_notification_pending",
      "non_pending_mk_retry_btn",
      "non_pending_chk_approve_btn",
      "non_pending_chk_reject_btn"
    ],
    "allowedGroups": [
      "canvas",
      "tran_main_group",
      "tran_tab_group",
      "view_all_tab",
      "view_all_table",
      "view_all_journey_group",
      "failure_queue_tab",
      "failure_queue_table",
      "failure_queue_journey_group",
      "success_queue_tab",
      "success_queue_table",
      "success_queue_journey_group",
      "return_queue_tab",
      "return_queue_journey_group",
      "return_queue_table",
      "operational_pending_tab",
      "operational_pending_table",
      "operational_pending_journey_group",
      "technical_pending_tab",
      "technical_pending_table",
      "technical_pending_journey_group",
      "notification_pending_tab",
      "notification_pending_table",
      "notification_pending_journey_group"
    ],
    "blockedControls": [],
    "readOnlyControls": []
  },
  "Operational Officer": {
    "allowedControls": [
      "value_date_notification_pending",
      "dr_account_notification_pending",
      "dr_name_notification_pending",
      "dr_currency_notification_pending",
      "dr_amount_notification_pending",
      "cr_account_notification_pending",
      "cr_name_notification_pending",
      "cr_currency_notification_pending",
      "cr_amount_notification_pending",
      "uuid_notification_pending",
      "non_pending_mk_retry_btn",
      "non_pending_chk_approve_btn",
      "non_pending_chk_reject_btn"
    ],
    "allowedGroups": [
      "canvas",
      "tran_main_group",
      "tran_tab_group",
      "view_all_tab",
      "view_all_table",
      "view_all_journey_group",
      "failure_queue_tab",
      "failure_queue_table",
      "failure_queue_journey_group",
      "success_queue_tab",
      "success_queue_table",
      "success_queue_journey_group",
      "return_queue_tab",
      "return_queue_journey_group",
      "return_queue_table",
      "operational_pending_tab",
      "operational_pending_table",
      "operational_pending_journey_group",
      "technical_pending_tab",
      "technical_pending_table",
      "technical_pending_journey_group",
      "notification_pending_tab",
      "notification_pending_table",
      "notification_pending_journey_group",
      "enquiry_tab",
      "enquiry_table",
      "enquiry_journey_group"
    ],
    "blockedControls": [],
    "readOnlyControls": []
  }
};
  const prevRefreshRef = useRef(false);
  const handleOnloadCalledRef = useRef(false);
  const securityCheckPromiseRef = useRef<Promise<any> | null>(null);
  const [allowedComponent,setAllowedComponent]=useState<any>("");
  const [allowedControls,setAllowedControls]=useState<any>("");
  const toast=useInfoMsg();
  const confirmMsgFlag: boolean = false;
  const [allCode,setAllCode]=useState<any>("");
  const routes = useRouter();
  const [showProfileAsModalOpen, setShowProfileAsModalOpen] = React.useState(false);
  const [showElementAsPopupOpen, setShowElementAsPopupOpen] = React.useState(false);
  const [ButtonGoRuleData,setButtonGoRuleData]=useState<any>({});
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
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
  const {value_date_notification_pendinga37ed, setvalue_date_notification_pendinga37ed}= useContext(TotalContext) as TotalContextProps;
  const {value_date_notification_pendinga37edProps, setvalue_date_notification_pendinga37edProps}= useContext(TotalContext) as TotalContextProps;
  const {dr_account_notification_pendinge066b, setdr_account_notification_pendinge066b}= useContext(TotalContext) as TotalContextProps;
  const {dr_account_notification_pendinge066bProps, setdr_account_notification_pendinge066bProps}= useContext(TotalContext) as TotalContextProps;
  const {dr_name_notification_pending23ac6, setdr_name_notification_pending23ac6}= useContext(TotalContext) as TotalContextProps;
  const {dr_name_notification_pending23ac6Props, setdr_name_notification_pending23ac6Props}= useContext(TotalContext) as TotalContextProps;
  const {dr_currency_notification_pendingeabf3, setdr_currency_notification_pendingeabf3}= useContext(TotalContext) as TotalContextProps;
  const {dr_currency_notification_pendingeabf3Props, setdr_currency_notification_pendingeabf3Props}= useContext(TotalContext) as TotalContextProps;
  const {dr_amount_notification_pendingd808b, setdr_amount_notification_pendingd808b}= useContext(TotalContext) as TotalContextProps;
  const {dr_amount_notification_pendingd808bProps, setdr_amount_notification_pendingd808bProps}= useContext(TotalContext) as TotalContextProps;
  const {cr_account_notification_pending7feb9, setcr_account_notification_pending7feb9}= useContext(TotalContext) as TotalContextProps;
  const {cr_account_notification_pending7feb9Props, setcr_account_notification_pending7feb9Props}= useContext(TotalContext) as TotalContextProps;
  const {cr_name_notification_pendingfcab8, setcr_name_notification_pendingfcab8}= useContext(TotalContext) as TotalContextProps;
  const {cr_name_notification_pendingfcab8Props, setcr_name_notification_pendingfcab8Props}= useContext(TotalContext) as TotalContextProps;
  const {cr_currency_notification_pending587a1, setcr_currency_notification_pending587a1}= useContext(TotalContext) as TotalContextProps;
  const {cr_currency_notification_pending587a1Props, setcr_currency_notification_pending587a1Props}= useContext(TotalContext) as TotalContextProps;
  const {cr_amount_notification_pendingde11a, setcr_amount_notification_pendingde11a}= useContext(TotalContext) as TotalContextProps;
  const {cr_amount_notification_pendingde11aProps, setcr_amount_notification_pendingde11aProps}= useContext(TotalContext) as TotalContextProps;
  const {uuid_notification_pending2ba49, setuuid_notification_pending2ba49}= useContext(TotalContext) as TotalContextProps;
  const {uuid_notification_pending2ba49Props, setuuid_notification_pending2ba49Props}= useContext(TotalContext) as TotalContextProps;
  const {non_pending_mk_retry_btnf5b0b, setnon_pending_mk_retry_btnf5b0b}= useContext(TotalContext) as TotalContextProps;
  const {non_pending_mk_retry_btnf5b0bProps, setnon_pending_mk_retry_btnf5b0bProps}= useContext(TotalContext) as TotalContextProps;
  const {non_pending_chk_approve_btnb3cbf, setnon_pending_chk_approve_btnb3cbf}= useContext(TotalContext) as TotalContextProps;
  const {non_pending_chk_approve_btnb3cbfProps, setnon_pending_chk_approve_btnb3cbfProps}= useContext(TotalContext) as TotalContextProps;
  const {non_pending_chk_reject_btn16cba, setnon_pending_chk_reject_btn16cba}= useContext(TotalContext) as TotalContextProps;
  const {non_pending_chk_reject_btn16cbaProps, setnon_pending_chk_reject_btn16cbaProps}= useContext(TotalContext) as TotalContextProps;
  const {notification_pending_journey_groupc9534, setnotification_pending_journey_groupc9534}= useContext(TotalContext) as TotalContextProps;
  const {notification_pending_journey_groupc9534Props, setnotification_pending_journey_groupc9534Props}= useContext(TotalContext) as TotalContextProps;
  const {enquiry_tabfb252, setenquiry_tabfb252}= useContext(TotalContext) as TotalContextProps;
  const {enquiry_tabfb252Props, setenquiry_tabfb252Props}= useContext(TotalContext) as TotalContextProps;
  const {enquiry_tableb3b4e, setenquiry_tableb3b4e}= useContext(TotalContext) as TotalContextProps;
  const {enquiry_tableb3b4eProps, setenquiry_tableb3b4eProps}= useContext(TotalContext) as TotalContextProps;
  const {enquiry_journey_group047c9, setenquiry_journey_group047c9}= useContext(TotalContext) as TotalContextProps;
  const {enquiry_journey_group047c9Props, setenquiry_journey_group047c9Props}= useContext(TotalContext) as TotalContextProps;
  //////////////
  const [ruleData,setRuleData]=useState<any>([])
  const [open, setOpen] = React.useState(false);
  const {transactionproduct_v1, settransactionproduct_v1} = useContext(TotalContext) as TotalContextProps;
  const checkOrchestrationData = async (): Promise<{ groupData: any; controlData: any }> => {
  if (Object.keys(groupData).length > 0) {
    return { groupData, controlData } 
  };
  const data: any = await fetchBatchData(
    'CK:CT005:FNGK:AF:FNK:UF-UFW:CATK:GSS:AFGK:SMX:AFK:transactionProduct:AFVK:v1',
    [user],
    'GroupNotificationPendingTable',
    token
  );
    const resolved = { groupData: data.groupData || {}, controlData: data.controlData || {} };
    setGroupData(resolved.groupData);
    setControlData(resolved.controlData);
    return resolved;
  };
  async function securityCheck() {
  const { groupData: currentGroupData } = await checkOrchestrationData();
  let orchestrationData:any = getGroupOrchestrationData(currentGroupData, "63775c1c94e94da1bb53a047e9145836");
  code = orchestrationData?.data?.code;
  setAllCode(code)
  const security:any[] = orchestrationData?.data?.security;
  const allowedGroups:any[] = orchestrationData?.data?.allowedGroups;
  if(orchestrationData?.data?.error === true){
    toast(orchestrationData?.data?.errorDetails?.message, 'danger')
    return
  }
  setAllowedControls(security) 
  setAllowedComponent(allowedGroups) 
  if(orchestrationData?.data?.rule?.nodes?.length > 0){
    setRuleData(orchestrationData?.data?.rule?.nodes)
    setnotification_pending_table45836Props((pre:any)=>({...pre,isHaveRule:true}))
    let schemaFlag:any = evaluateDecisionTable(orchestrationData?.data?.rule.nodes,{},{...decodedTokenObj});
    if (schemaFlag.output) {
      setShowFlag(schemaFlag.output.toLowerCase());
    }else{
      setShowFlag("")
    }
  }
    
  /////////////
    if(orchestrationData?.data?.readableControls.includes("value_date_notification_pending")){
        setvalue_date_notification_pendinga37ed((pre:any)=>({...pre,isDisabled:true}));

    }else
    {
        if(value_date_notification_pendinga37ed?.isDisabled==null)
      {
        setvalue_date_notification_pendinga37ed((pre:any)=>({...pre,isDisabled:false}));
      }
    }
    if(orchestrationData?.data?.readableControls.includes("dr_account_notification_pending")){
        setdr_account_notification_pendinge066b((pre:any)=>({...pre,isDisabled:true}));

    }else
    {
        if(dr_account_notification_pendinge066b?.isDisabled==null)
      {
        setdr_account_notification_pendinge066b((pre:any)=>({...pre,isDisabled:false}));
      }
    }
    if(orchestrationData?.data?.readableControls.includes("dr_name_notification_pending")){
        setdr_name_notification_pending23ac6((pre:any)=>({...pre,isDisabled:true}));

    }else
    {
        if(dr_name_notification_pending23ac6?.isDisabled==null)
      {
        setdr_name_notification_pending23ac6((pre:any)=>({...pre,isDisabled:false}));
      }
    }
    if(orchestrationData?.data?.readableControls.includes("dr_currency_notification_pending")){
        setdr_currency_notification_pendingeabf3((pre:any)=>({...pre,isDisabled:true}));

    }else
    {
        if(dr_currency_notification_pendingeabf3?.isDisabled==null)
      {
        setdr_currency_notification_pendingeabf3((pre:any)=>({...pre,isDisabled:false}));
      }
    }
    if(orchestrationData?.data?.readableControls.includes("dr_amount_notification_pending")){
        setdr_amount_notification_pendingd808b((pre:any)=>({...pre,isDisabled:true}));

    }else
    {
        if(dr_amount_notification_pendingd808b?.isDisabled==null)
      {
        setdr_amount_notification_pendingd808b((pre:any)=>({...pre,isDisabled:false}));
      }
    }
    if(orchestrationData?.data?.readableControls.includes("cr_account_notification_pending")){
        setcr_account_notification_pending7feb9((pre:any)=>({...pre,isDisabled:true}));

    }else
    {
        if(cr_account_notification_pending7feb9?.isDisabled==null)
      {
        setcr_account_notification_pending7feb9((pre:any)=>({...pre,isDisabled:false}));
      }
    }
    if(orchestrationData?.data?.readableControls.includes("cr_name_notification_pending")){
        setcr_name_notification_pendingfcab8((pre:any)=>({...pre,isDisabled:true}));

    }else
    {
        if(cr_name_notification_pendingfcab8?.isDisabled==null)
      {
        setcr_name_notification_pendingfcab8((pre:any)=>({...pre,isDisabled:false}));
      }
    }
    if(orchestrationData?.data?.readableControls.includes("cr_currency_notification_pending")){
        setcr_currency_notification_pending587a1((pre:any)=>({...pre,isDisabled:true}));

    }else
    {
        if(cr_currency_notification_pending587a1?.isDisabled==null)
      {
        setcr_currency_notification_pending587a1((pre:any)=>({...pre,isDisabled:false}));
      }
    }
    if(orchestrationData?.data?.readableControls.includes("cr_amount_notification_pending")){
        setcr_amount_notification_pendingde11a((pre:any)=>({...pre,isDisabled:true}));

    }else
    {
        if(cr_amount_notification_pendingde11a?.isDisabled==null)
      {
        setcr_amount_notification_pendingde11a((pre:any)=>({...pre,isDisabled:false}));
      }
    }
    if(orchestrationData?.data?.readableControls.includes("uuid_notification_pending")){
        setuuid_notification_pending2ba49((pre:any)=>({...pre,isDisabled:true}));

    }else
    {
        if(uuid_notification_pending2ba49?.isDisabled==null)
      {
        setuuid_notification_pending2ba49((pre:any)=>({...pre,isDisabled:false}));
      }
    }
    if(orchestrationData?.data?.readableControls.includes("non_pending_mk_retry_btn")){
        setnon_pending_mk_retry_btnf5b0b((pre:any)=>({...pre,isDisabled:true}));

    }else
    {
        if(non_pending_mk_retry_btnf5b0b?.isDisabled==null)
      {
        setnon_pending_mk_retry_btnf5b0b((pre:any)=>({...pre,isDisabled:false}));
      }
    }
    if(orchestrationData?.data?.readableControls.includes("non_pending_chk_approve_btn")){
        setnon_pending_chk_approve_btnb3cbf((pre:any)=>({...pre,isDisabled:true}));

    }else
    {
        if(non_pending_chk_approve_btnb3cbf?.isDisabled==null)
      {
        setnon_pending_chk_approve_btnb3cbf((pre:any)=>({...pre,isDisabled:false}));
      }
    }
    if(orchestrationData?.data?.readableControls.includes("non_pending_chk_reject_btn")){
        setnon_pending_chk_reject_btn16cba((pre:any)=>({...pre,isDisabled:true}));

    }else
    {
        if(non_pending_chk_reject_btn16cba?.isDisabled==null)
      {
        setnon_pending_chk_reject_btn16cba((pre:any)=>({...pre,isDisabled:false}));
      }
    }
  //////////////
  }

  // Trigger value left over from a previous visit; it must not be re-applied on mount
  const stateEnableDisableTriggerRef = useRef(notification_pending_table45836Props?.enableDisableTrigger);

  // Clear any enable/disable state left over from a previous visit (e.g. tab switch)
  useEffect(() => {
    setnotification_pending_table45836Props((pre:any)=>({...pre, isDisabled:false, enableDisableTrigger:undefined}));
       setvalue_date_notification_pendinga37ed((pre:any)=>({...pre,isDisabled:null}));
       setdr_account_notification_pendinge066b((pre:any)=>({...pre,isDisabled:null}));
       setdr_name_notification_pending23ac6((pre:any)=>({...pre,isDisabled:null}));
       setdr_currency_notification_pendingeabf3((pre:any)=>({...pre,isDisabled:null}));
       setdr_amount_notification_pendingd808b((pre:any)=>({...pre,isDisabled:null}));
       setcr_account_notification_pending7feb9((pre:any)=>({...pre,isDisabled:null}));
       setcr_name_notification_pendingfcab8((pre:any)=>({...pre,isDisabled:null}));
       setcr_currency_notification_pending587a1((pre:any)=>({...pre,isDisabled:null}));
       setcr_amount_notification_pendingde11a((pre:any)=>({...pre,isDisabled:null}));
       setuuid_notification_pending2ba49((pre:any)=>({...pre,isDisabled:null}));
       setnon_pending_mk_retry_btnf5b0b((pre:any)=>({...pre,isDisabled:null}));
       setnon_pending_chk_approve_btnb3cbf((pre:any)=>({...pre,isDisabled:null}));
       setnon_pending_chk_reject_btn16cba((pre:any)=>({...pre,isDisabled:null}));
  }, []);

  //////////Disable/Enable controls based on Events
  useEffect(() => {
  // Skip when no enable or disable action has happened yet (keeps the security readOnly settings),
  // or when the trigger is the stale one from a previous visit (e.g. tab switch)
  const trigger = notification_pending_table45836Props?.enableDisableTrigger;
  if (trigger == null || trigger === stateEnableDisableTriggerRef.current) return;

  const disabled = notification_pending_table45836Props?.isDisabled === true;
      setvalue_date_notification_pendinga37ed((pre:any)=>({...pre,isDisabled:disabled}));
      setdr_account_notification_pendinge066b((pre:any)=>({...pre,isDisabled:disabled}));
      setdr_name_notification_pending23ac6((pre:any)=>({...pre,isDisabled:disabled}));
      setdr_currency_notification_pendingeabf3((pre:any)=>({...pre,isDisabled:disabled}));
      setdr_amount_notification_pendingd808b((pre:any)=>({...pre,isDisabled:disabled}));
      setcr_account_notification_pending7feb9((pre:any)=>({...pre,isDisabled:disabled}));
      setcr_name_notification_pendingfcab8((pre:any)=>({...pre,isDisabled:disabled}));
      setcr_currency_notification_pending587a1((pre:any)=>({...pre,isDisabled:disabled}));
      setcr_amount_notification_pendingde11a((pre:any)=>({...pre,isDisabled:disabled}));
      setuuid_notification_pending2ba49((pre:any)=>({...pre,isDisabled:disabled}));
      setnon_pending_mk_retry_btnf5b0b((pre:any)=>({...pre,isDisabled:disabled}));
      setnon_pending_chk_approve_btnb3cbf((pre:any)=>({...pre,isDisabled:disabled}));
      setnon_pending_chk_reject_btn16cba((pre:any)=>({...pre,isDisabled:disabled}));
},[notification_pending_table45836Props?.isDisabled, notification_pending_table45836Props?.enableDisableTrigger])


  async function subscreenCheck() {
  const { groupData: currentGroupData } = await checkOrchestrationData();
  let orchestrationData:any = getGroupOrchestrationData(currentGroupData, "63775c1c94e94da1bb53a047e9145836");
  if(orchestrationData?.data?.error === true){
    toast(orchestrationData?.data?.errorDetails?.message, 'danger')
    return
  }
  if(orchestrationData?.data?.rule?.nodes?.length > 0){
    let schemaFlag:any = evaluateDecisionTable(orchestrationData?.data?.rule.nodes,{},{...decodedTokenObj});
    if (schemaFlag.output) {
      setShowFlag(schemaFlag.output.toLowerCase());
    }else{
      setShowFlag("")
    }
  }
  }


    const handleOnload=()=>{
  }
  const handleOnChange=async ()=>{

  }

  const handleOnClick= async (selectedItem:any, selectedIndex?: number)=>{
    handleCustomCode()
    
  }
  const handleCustomCode=async () => {
    let customCode:any=""
    if (allCode != '') {
      let codeStates: any = {};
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
        codeStates['value_date_notification_pending'] = value_date_notification_pendinga37ed,
        codeStates['setvalue_date_notification_pending'] = setvalue_date_notification_pendinga37ed,
        codeStates['value_date_notification_pendinga37ed'] = value_date_notification_pendinga37edProps,
        codeStates['setvalue_date_notification_pendinga37ed'] = setvalue_date_notification_pendinga37edProps,
        codeStates['dr_account_notification_pending'] = dr_account_notification_pendinge066b,
        codeStates['setdr_account_notification_pending'] = setdr_account_notification_pendinge066b,
        codeStates['dr_account_notification_pendinge066b'] = dr_account_notification_pendinge066bProps,
        codeStates['setdr_account_notification_pendinge066b'] = setdr_account_notification_pendinge066bProps,
        codeStates['dr_name_notification_pending'] = dr_name_notification_pending23ac6,
        codeStates['setdr_name_notification_pending'] = setdr_name_notification_pending23ac6,
        codeStates['dr_name_notification_pending23ac6'] = dr_name_notification_pending23ac6Props,
        codeStates['setdr_name_notification_pending23ac6'] = setdr_name_notification_pending23ac6Props,
        codeStates['dr_currency_notification_pending'] = dr_currency_notification_pendingeabf3,
        codeStates['setdr_currency_notification_pending'] = setdr_currency_notification_pendingeabf3,
        codeStates['dr_currency_notification_pendingeabf3'] = dr_currency_notification_pendingeabf3Props,
        codeStates['setdr_currency_notification_pendingeabf3'] = setdr_currency_notification_pendingeabf3Props,
        codeStates['dr_amount_notification_pending'] = dr_amount_notification_pendingd808b,
        codeStates['setdr_amount_notification_pending'] = setdr_amount_notification_pendingd808b,
        codeStates['dr_amount_notification_pendingd808b'] = dr_amount_notification_pendingd808bProps,
        codeStates['setdr_amount_notification_pendingd808b'] = setdr_amount_notification_pendingd808bProps,
        codeStates['cr_account_notification_pending'] = cr_account_notification_pending7feb9,
        codeStates['setcr_account_notification_pending'] = setcr_account_notification_pending7feb9,
        codeStates['cr_account_notification_pending7feb9'] = cr_account_notification_pending7feb9Props,
        codeStates['setcr_account_notification_pending7feb9'] = setcr_account_notification_pending7feb9Props,
        codeStates['cr_name_notification_pending'] = cr_name_notification_pendingfcab8,
        codeStates['setcr_name_notification_pending'] = setcr_name_notification_pendingfcab8,
        codeStates['cr_name_notification_pendingfcab8'] = cr_name_notification_pendingfcab8Props,
        codeStates['setcr_name_notification_pendingfcab8'] = setcr_name_notification_pendingfcab8Props,
        codeStates['cr_currency_notification_pending'] = cr_currency_notification_pending587a1,
        codeStates['setcr_currency_notification_pending'] = setcr_currency_notification_pending587a1,
        codeStates['cr_currency_notification_pending587a1'] = cr_currency_notification_pending587a1Props,
        codeStates['setcr_currency_notification_pending587a1'] = setcr_currency_notification_pending587a1Props,
        codeStates['cr_amount_notification_pending'] = cr_amount_notification_pendingde11a,
        codeStates['setcr_amount_notification_pending'] = setcr_amount_notification_pendingde11a,
        codeStates['cr_amount_notification_pendingde11a'] = cr_amount_notification_pendingde11aProps,
        codeStates['setcr_amount_notification_pendingde11a'] = setcr_amount_notification_pendingde11aProps,
        codeStates['uuid_notification_pending'] = uuid_notification_pending2ba49,
        codeStates['setuuid_notification_pending'] = setuuid_notification_pending2ba49,
        codeStates['uuid_notification_pending2ba49'] = uuid_notification_pending2ba49Props,
        codeStates['setuuid_notification_pending2ba49'] = setuuid_notification_pending2ba49Props,
        codeStates['non_pending_mk_retry_btn'] = non_pending_mk_retry_btnf5b0b,
        codeStates['setnon_pending_mk_retry_btn'] = setnon_pending_mk_retry_btnf5b0b,
        codeStates['non_pending_mk_retry_btnf5b0b'] = non_pending_mk_retry_btnf5b0bProps,
        codeStates['setnon_pending_mk_retry_btnf5b0b'] = setnon_pending_mk_retry_btnf5b0bProps,
        codeStates['non_pending_chk_approve_btn'] = non_pending_chk_approve_btnb3cbf,
        codeStates['setnon_pending_chk_approve_btn'] = setnon_pending_chk_approve_btnb3cbf,
        codeStates['non_pending_chk_approve_btnb3cbf'] = non_pending_chk_approve_btnb3cbfProps,
        codeStates['setnon_pending_chk_approve_btnb3cbf'] = setnon_pending_chk_approve_btnb3cbfProps,
        codeStates['non_pending_chk_reject_btn'] = non_pending_chk_reject_btn16cba,
        codeStates['setnon_pending_chk_reject_btn'] = setnon_pending_chk_reject_btn16cba,
        codeStates['non_pending_chk_reject_btn16cba'] = non_pending_chk_reject_btn16cbaProps,
        codeStates['setnon_pending_chk_reject_btn16cba'] = setnon_pending_chk_reject_btn16cbaProps,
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
      customCode = codeExecution(allCode,codeStates);
      return customCode;
    }

  }


  const notification_pending_table45836Ref = useRef<any>(null);
  const handleClearSearch = () => {
    notification_pending_table45836Ref.current?.setSearchParams();
    notification_pending_table45836Ref.current?.handleSearch({});
  };

  useEffect(() => {
    securityCheckPromiseRef.current = securityCheck()
  }, [token])

  useEffect(() => {
    if (!handleOnloadCalledRef.current) {
      handleOnloadCalledRef.current = true;
      (async () => {
        await securityCheckPromiseRef.current
        handleOnload()
      })()
    }
    if (prevRefreshRef.current) {
      if (
        !Array.isArray(notification_pending_table45836) &&
        Object.keys(notification_pending_table45836)?.length > 0
      ) {
        setnotification_pending_table45836({})
        setnotification_pending_table45836Props((pre: any) => ({ ...pre, scanQueue: [], scanIndex: 0 }))
      }
    } else prevRefreshRef.current = true
  }, [notification_pending_table45836Props?.refresh])


  useEffect(() => {
    subscreenCheck()
  }, [])


  const renderBUttons=()=>{
    return (
          <></>
    )
  }
  return (
    <div 
      style={{          
        gridColumn: '1 / 21',
        gridRow: '1 / 145',
      
        //rowGap: '0px',
        overflow: 'visible',
        backgroundColor:'#ffffff',
        backgroundImage:"url('')",
        backgroundPosition: '',
        backgroundSize: '',
        backgroundRepeat: '',
        backgroundAttachment: '',
        backgroundClip: '',
        backgroundBlendMode: ''
      }}
      className={`flex flex-col overflow-auto rounded-md  ${isDark ? 'text-white' : 'text-black'}`}
       onClick={(e:any)=>{e.stopPropagation()
        handleOnClick({}, 0);
          settransactionproduct_v1((pre:any)=>({...pre,_selectedGroup_:"notification_pending_table"}))
        }}
    >
      <div className='flex flex-col h-full w-full min-w-0 overflow-auto'>
        <div className='flex flex-1 w-full min-h-0'>
       {<Tablenotification_pending_table headerButtonsRenders={renderBUttons}
        tableData={tableData} setTableData={setTableData} lockedData={lockedData} setLockedData={setLockedData}  primaryTableData={primaryTableData} setPrimaryTableData={setPrimaryTableData}  refetch={refetch} setRefetch={setRefetch} encryptionFlagCompData={encryptionFlagCompData} paginationDetails={paginationDetails} open={open} setOpen={setOpen} ref={notification_pending_table45836Ref} ButtonGoRuleData={ButtonGoRuleData} setButtonGoRuleData ={setButtonGoRuleData} setIsProcessing={setIsProcessing} groupData={groupData} controlData={controlData}/>}
      </div>
      </div>
    </div>
 )
}

export default Groupnotification_pending_table
