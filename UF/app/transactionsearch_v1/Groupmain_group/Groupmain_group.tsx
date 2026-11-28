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
import Dividertop_divider  from "./Dividertop_divider";
import DatePickertrs_created_date  from "./DatePickertrs_created_date";
import TextInputdebtor_account_no  from "./TextInputdebtor_account_no";
import TextInputdebtor_name  from "./TextInputdebtor_name";
import TextInputcreditor_account_no  from "./TextInputcreditor_account_no";
import Dropdownpayment_currency  from "./Dropdownpayment_currency";
import TextInputpayment_amount  from "./TextInputpayment_amount";
import TextInputuuid  from "./TextInputuuid";
import Dropdownchannel  from "./Dropdownchannel";
import Dropdownprocessstatus  from "./Dropdownprocessstatus";
import TextInputstatus  from "./TextInputstatus";
import Dividerbottom_divider  from "./Dividerbottom_divider";
import Buttonsearch  from "./Buttonsearch";
import Buttonclear  from "./Buttonclear";
import { useInfoMsg } from "@/app/components/infoMsgHandler";
import { useGlobal } from '@/context/GlobalContext'
import { TotalContext, TotalContextProps } from '@/app/globalContext';
import { useTheme } from '@/hooks/useTheme';


const Groupmain_group = ({lockedData={},setLockedData,primaryTableData={},tableData=[],setTableData, setPrimaryTableData,checkToAdd,setCheckToAdd,refetch,setRefetch,encryptionFlagPageData, nodeData, setNodeData,paginationDetails,isFormOpen=false,setIsProcessing, groupData: groupDataProp={}, controlData: controlDataProp={}}:any)=> {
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
  const {dfd_channelcombosearch_v1Props, setdfd_channelcombosearch_v1Props} = useContext(TotalContext) as TotalContextProps;
  const {dfd_processstatuscombosearch_v1Props, setdfd_processstatuscombosearch_v1Props} = useContext(TotalContext) as TotalContextProps;
  const {dfd_currencycombo_v1Props, setdfd_currencycombo_v1Props} = useContext(TotalContext) as TotalContextProps;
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
      "top_divider",
      "trs_created_date",
      "debtor_account_no",
      "debtor_name",
      "creditor_account_no",
      "payment_currency",
      "payment_amount",
      "uuid",
      "channel",
      "processstatus",
      "status",
      "bottom_divider",
      "search",
      "clear"
    ],
    "allowedGroups": [
      "canvas",
      "main_group"
    ],
    "blockedControls": [],
    "readOnlyControls": []
  },
  "Operational Officer": {
    "allowedControls": [
      "top_divider",
      "trs_created_date",
      "debtor_account_no",
      "debtor_name",
      "creditor_account_no",
      "payment_currency",
      "payment_amount",
      "uuid",
      "channel",
      "processstatus",
      "status",
      "bottom_divider",
      "search",
      "clear"
    ],
    "allowedGroups": [
      "canvas",
      "main_group"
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
  const {main_group9066f, setmain_group9066f}= useContext(TotalContext) as TotalContextProps;
  const {main_group9066fProps, setmain_group9066fProps}= useContext(TotalContext) as TotalContextProps;
  const {top_divider52f90, settop_divider52f90}= useContext(TotalContext) as TotalContextProps;
  const {top_divider52f90Props, settop_divider52f90Props}= useContext(TotalContext) as TotalContextProps;
  const {trs_created_date2cea8, settrs_created_date2cea8}= useContext(TotalContext) as TotalContextProps;
  const {trs_created_date2cea8Props, settrs_created_date2cea8Props}= useContext(TotalContext) as TotalContextProps;
  const {debtor_account_no963e4, setdebtor_account_no963e4}= useContext(TotalContext) as TotalContextProps;
  const {debtor_account_no963e4Props, setdebtor_account_no963e4Props}= useContext(TotalContext) as TotalContextProps;
  const {debtor_namee2d9f, setdebtor_namee2d9f}= useContext(TotalContext) as TotalContextProps;
  const {debtor_namee2d9fProps, setdebtor_namee2d9fProps}= useContext(TotalContext) as TotalContextProps;
  const {creditor_account_noca692, setcreditor_account_noca692}= useContext(TotalContext) as TotalContextProps;
  const {creditor_account_noca692Props, setcreditor_account_noca692Props}= useContext(TotalContext) as TotalContextProps;
  const {payment_currency703d2, setpayment_currency703d2}= useContext(TotalContext) as TotalContextProps;
  const {payment_currency703d2Props, setpayment_currency703d2Props}= useContext(TotalContext) as TotalContextProps;
  const {payment_amount042b1, setpayment_amount042b1}= useContext(TotalContext) as TotalContextProps;
  const {payment_amount042b1Props, setpayment_amount042b1Props}= useContext(TotalContext) as TotalContextProps;
  const {uuid29c9f, setuuid29c9f}= useContext(TotalContext) as TotalContextProps;
  const {uuid29c9fProps, setuuid29c9fProps}= useContext(TotalContext) as TotalContextProps;
  const {channel95601, setchannel95601}= useContext(TotalContext) as TotalContextProps;
  const {channel95601Props, setchannel95601Props}= useContext(TotalContext) as TotalContextProps;
  const {processstatus28eca, setprocessstatus28eca}= useContext(TotalContext) as TotalContextProps;
  const {processstatus28ecaProps, setprocessstatus28ecaProps}= useContext(TotalContext) as TotalContextProps;
  const {status4bd75, setstatus4bd75}= useContext(TotalContext) as TotalContextProps;
  const {status4bd75Props, setstatus4bd75Props}= useContext(TotalContext) as TotalContextProps;
  const {bottom_dividerb9220, setbottom_dividerb9220}= useContext(TotalContext) as TotalContextProps;
  const {bottom_dividerb9220Props, setbottom_dividerb9220Props}= useContext(TotalContext) as TotalContextProps;
  const {search0e695, setsearch0e695}= useContext(TotalContext) as TotalContextProps;
  const {search0e695Props, setsearch0e695Props}= useContext(TotalContext) as TotalContextProps;
  const {cleareddfa, setcleareddfa}= useContext(TotalContext) as TotalContextProps;
  const {cleareddfaProps, setcleareddfaProps}= useContext(TotalContext) as TotalContextProps;
  //////////////
  const [ruleData,setRuleData]=useState<any>([])
  const [open, setOpen] = React.useState(false);
  const {transactionsearch_v1, settransactionsearch_v1} = useContext(TotalContext) as TotalContextProps;
  const checkOrchestrationData = async (): Promise<{ groupData: any; controlData: any }> => {
  if (Object.keys(groupData).length > 0) {
    return { groupData, controlData } 
  };
  const data: any = await fetchBatchData(
    'CK:CT005:FNGK:AF:FNK:UF-UFW:CATK:GSS:AFGK:SMX:AFK:transactionSearch:AFVK:v1',
    [user],
    'GroupMainGroup',
    token
  );
    const resolved = { groupData: data.groupData || {}, controlData: data.controlData || {} };
    setGroupData(resolved.groupData);
    setControlData(resolved.controlData);
    return resolved;
  };
  async function securityCheck() {
  const { groupData: currentGroupData } = await checkOrchestrationData();
  let orchestrationData:any = getGroupOrchestrationData(currentGroupData, "526f0e58d5454270aca67c481a99066f");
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
    setmain_group9066fProps((pre:any)=>({...pre,isHaveRule:true}))
    let schemaFlag:any = evaluateDecisionTable(orchestrationData?.data?.rule.nodes,{},{...decodedTokenObj});
    if (schemaFlag.output) {
      setShowFlag(schemaFlag.output.toLowerCase());
    }else{
      setShowFlag("")
    }
  }
    
  /////////////
    if(orchestrationData?.data?.readableControls.includes("top_divider")){
        settop_divider52f90((pre:any)=>({...pre,isDisabled:true}));

    }else
    {
        if(top_divider52f90?.isDisabled==null)
      {
        settop_divider52f90((pre:any)=>({...pre,isDisabled:false}));
      }
    }
    if(orchestrationData?.data?.readableControls.includes("trs_created_date")){
        settrs_created_date2cea8((pre:any)=>({...pre,isDisabled:true}));

    }else
    {
        if(trs_created_date2cea8?.isDisabled==null)
      {
        settrs_created_date2cea8((pre:any)=>({...pre,isDisabled:false}));
      }
    }
    if(orchestrationData?.data?.readableControls.includes("debtor_account_no")){
        setdebtor_account_no963e4((pre:any)=>({...pre,isDisabled:true}));

    }else
    {
        if(debtor_account_no963e4?.isDisabled==null)
      {
        setdebtor_account_no963e4((pre:any)=>({...pre,isDisabled:false}));
      }
    }
    if(orchestrationData?.data?.readableControls.includes("debtor_name")){
        setdebtor_namee2d9f((pre:any)=>({...pre,isDisabled:true}));

    }else
    {
        if(debtor_namee2d9f?.isDisabled==null)
      {
        setdebtor_namee2d9f((pre:any)=>({...pre,isDisabled:false}));
      }
    }
    if(orchestrationData?.data?.readableControls.includes("creditor_account_no")){
        setcreditor_account_noca692((pre:any)=>({...pre,isDisabled:true}));

    }else
    {
        if(creditor_account_noca692?.isDisabled==null)
      {
        setcreditor_account_noca692((pre:any)=>({...pre,isDisabled:false}));
      }
    }
    if(orchestrationData?.data?.readableControls.includes("payment_currency")){
        setpayment_currency703d2((pre:any)=>({...pre,isDisabled:true}));

    }else
    {
        if(payment_currency703d2?.isDisabled==null)
      {
        setpayment_currency703d2((pre:any)=>({...pre,isDisabled:false}));
      }
    }
    if(orchestrationData?.data?.readableControls.includes("payment_amount")){
        setpayment_amount042b1((pre:any)=>({...pre,isDisabled:true}));

    }else
    {
        if(payment_amount042b1?.isDisabled==null)
      {
        setpayment_amount042b1((pre:any)=>({...pre,isDisabled:false}));
      }
    }
    if(orchestrationData?.data?.readableControls.includes("uuid")){
        setuuid29c9f((pre:any)=>({...pre,isDisabled:true}));

    }else
    {
        if(uuid29c9f?.isDisabled==null)
      {
        setuuid29c9f((pre:any)=>({...pre,isDisabled:false}));
      }
    }
    if(orchestrationData?.data?.readableControls.includes("channel")){
        setchannel95601((pre:any)=>({...pre,isDisabled:true}));

    }else
    {
        if(channel95601?.isDisabled==null)
      {
        setchannel95601((pre:any)=>({...pre,isDisabled:false}));
      }
    }
    if(orchestrationData?.data?.readableControls.includes("processstatus")){
        setprocessstatus28eca((pre:any)=>({...pre,isDisabled:true}));

    }else
    {
        if(processstatus28eca?.isDisabled==null)
      {
        setprocessstatus28eca((pre:any)=>({...pre,isDisabled:false}));
      }
    }
    if(orchestrationData?.data?.readableControls.includes("status")){
        setstatus4bd75((pre:any)=>({...pre,isDisabled:true}));

    }else
    {
        if(status4bd75?.isDisabled==null)
      {
        setstatus4bd75((pre:any)=>({...pre,isDisabled:false}));
      }
    }
    if(orchestrationData?.data?.readableControls.includes("bottom_divider")){
        setbottom_dividerb9220((pre:any)=>({...pre,isDisabled:true}));

    }else
    {
        if(bottom_dividerb9220?.isDisabled==null)
      {
        setbottom_dividerb9220((pre:any)=>({...pre,isDisabled:false}));
      }
    }
    if(orchestrationData?.data?.readableControls.includes("search")){
        setsearch0e695((pre:any)=>({...pre,isDisabled:true}));

    }else
    {
        if(search0e695?.isDisabled==null)
      {
        setsearch0e695((pre:any)=>({...pre,isDisabled:false}));
      }
    }
    if(orchestrationData?.data?.readableControls.includes("clear")){
        setcleareddfa((pre:any)=>({...pre,isDisabled:true}));

    }else
    {
        if(cleareddfa?.isDisabled==null)
      {
        setcleareddfa((pre:any)=>({...pre,isDisabled:false}));
      }
    }
  //////////////
    if (code != '') {
      let codeStates: any = {};
        codeStates['main_group'] = main_group9066f,
        codeStates['setmain_group'] = setmain_group9066f,
        codeStates['main_group9066f'] = main_group9066fProps,
        codeStates['setmain_group9066f'] = setmain_group9066fProps,
        codeStates['top_divider'] = top_divider52f90,
        codeStates['settop_divider'] = settop_divider52f90,
        codeStates['top_divider52f90'] = top_divider52f90Props,
        codeStates['settop_divider52f90'] = settop_divider52f90Props,
        codeStates['trs_created_date'] = trs_created_date2cea8,
        codeStates['settrs_created_date'] = settrs_created_date2cea8,
        codeStates['trs_created_date2cea8'] = trs_created_date2cea8Props,
        codeStates['settrs_created_date2cea8'] = settrs_created_date2cea8Props,
        codeStates['debtor_account_no'] = debtor_account_no963e4,
        codeStates['setdebtor_account_no'] = setdebtor_account_no963e4,
        codeStates['debtor_account_no963e4'] = debtor_account_no963e4Props,
        codeStates['setdebtor_account_no963e4'] = setdebtor_account_no963e4Props,
        codeStates['debtor_name'] = debtor_namee2d9f,
        codeStates['setdebtor_name'] = setdebtor_namee2d9f,
        codeStates['debtor_namee2d9f'] = debtor_namee2d9fProps,
        codeStates['setdebtor_namee2d9f'] = setdebtor_namee2d9fProps,
        codeStates['creditor_account_no'] = creditor_account_noca692,
        codeStates['setcreditor_account_no'] = setcreditor_account_noca692,
        codeStates['creditor_account_noca692'] = creditor_account_noca692Props,
        codeStates['setcreditor_account_noca692'] = setcreditor_account_noca692Props,
        codeStates['payment_currency'] = payment_currency703d2,
        codeStates['setpayment_currency'] = setpayment_currency703d2,
        codeStates['payment_currency703d2'] = payment_currency703d2Props,
        codeStates['setpayment_currency703d2'] = setpayment_currency703d2Props,
        codeStates['payment_amount'] = payment_amount042b1,
        codeStates['setpayment_amount'] = setpayment_amount042b1,
        codeStates['payment_amount042b1'] = payment_amount042b1Props,
        codeStates['setpayment_amount042b1'] = setpayment_amount042b1Props,
        codeStates['uuid'] = uuid29c9f,
        codeStates['setuuid'] = setuuid29c9f,
        codeStates['uuid29c9f'] = uuid29c9fProps,
        codeStates['setuuid29c9f'] = setuuid29c9fProps,
        codeStates['channel'] = channel95601,
        codeStates['setchannel'] = setchannel95601,
        codeStates['channel95601'] = channel95601Props,
        codeStates['setchannel95601'] = setchannel95601Props,
        codeStates['processstatus'] = processstatus28eca,
        codeStates['setprocessstatus'] = setprocessstatus28eca,
        codeStates['processstatus28eca'] = processstatus28ecaProps,
        codeStates['setprocessstatus28eca'] = setprocessstatus28ecaProps,
        codeStates['status'] = status4bd75,
        codeStates['setstatus'] = setstatus4bd75,
        codeStates['status4bd75'] = status4bd75Props,
        codeStates['setstatus4bd75'] = setstatus4bd75Props,
        codeStates['bottom_divider'] = bottom_dividerb9220,
        codeStates['setbottom_divider'] = setbottom_dividerb9220,
        codeStates['bottom_dividerb9220'] = bottom_dividerb9220Props,
        codeStates['setbottom_dividerb9220'] = setbottom_dividerb9220Props,
        codeStates['search'] = search0e695,
        codeStates['setsearch'] = setsearch0e695,
        codeStates['search0e695'] = search0e695Props,
        codeStates['setsearch0e695'] = setsearch0e695Props,
        codeStates['clear'] = cleareddfa,
        codeStates['setclear'] = setcleareddfa,
        codeStates['cleareddfa'] = cleareddfaProps,
        codeStates['setcleareddfa'] = setcleareddfaProps,

    codeExecution(code,codeStates);
    } 
  }

  // Trigger value left over from a previous visit; it must not be re-applied on mount
  const stateEnableDisableTriggerRef = useRef(main_group9066fProps?.enableDisableTrigger);

  // Clear any enable/disable state left over from a previous visit (e.g. tab switch)
  useEffect(() => {
    setmain_group9066fProps((pre:any)=>({...pre, isDisabled:false, enableDisableTrigger:undefined}));
       settop_divider52f90((pre:any)=>({...pre,isDisabled:null}));
       settrs_created_date2cea8((pre:any)=>({...pre,isDisabled:null}));
       setdebtor_account_no963e4((pre:any)=>({...pre,isDisabled:null}));
       setdebtor_namee2d9f((pre:any)=>({...pre,isDisabled:null}));
       setcreditor_account_noca692((pre:any)=>({...pre,isDisabled:null}));
       setpayment_currency703d2((pre:any)=>({...pre,isDisabled:null}));
       setpayment_amount042b1((pre:any)=>({...pre,isDisabled:null}));
       setuuid29c9f((pre:any)=>({...pre,isDisabled:null}));
       setchannel95601((pre:any)=>({...pre,isDisabled:null}));
       setprocessstatus28eca((pre:any)=>({...pre,isDisabled:null}));
       setstatus4bd75((pre:any)=>({...pre,isDisabled:null}));
       setbottom_dividerb9220((pre:any)=>({...pre,isDisabled:null}));
       setsearch0e695((pre:any)=>({...pre,isDisabled:null}));
       setcleareddfa((pre:any)=>({...pre,isDisabled:null}));
  }, []);

  //////////Disable/Enable controls based on Events
  useEffect(() => {
  // Skip when no enable or disable action has happened yet (keeps the security readOnly settings),
  // or when the trigger is the stale one from a previous visit (e.g. tab switch)
  const trigger = main_group9066fProps?.enableDisableTrigger;
  if (trigger == null || trigger === stateEnableDisableTriggerRef.current) return;

  const disabled = main_group9066fProps?.isDisabled === true;
      settop_divider52f90((pre:any)=>({...pre,isDisabled:disabled}));
      settrs_created_date2cea8((pre:any)=>({...pre,isDisabled:disabled}));
      setdebtor_account_no963e4((pre:any)=>({...pre,isDisabled:disabled}));
      setdebtor_namee2d9f((pre:any)=>({...pre,isDisabled:disabled}));
      setcreditor_account_noca692((pre:any)=>({...pre,isDisabled:disabled}));
      setpayment_currency703d2((pre:any)=>({...pre,isDisabled:disabled}));
      setpayment_amount042b1((pre:any)=>({...pre,isDisabled:disabled}));
      setuuid29c9f((pre:any)=>({...pre,isDisabled:disabled}));
      setchannel95601((pre:any)=>({...pre,isDisabled:disabled}));
      setprocessstatus28eca((pre:any)=>({...pre,isDisabled:disabled}));
      setstatus4bd75((pre:any)=>({...pre,isDisabled:disabled}));
      setbottom_dividerb9220((pre:any)=>({...pre,isDisabled:disabled}));
      setsearch0e695((pre:any)=>({...pre,isDisabled:disabled}));
      setcleareddfa((pre:any)=>({...pre,isDisabled:disabled}));
},[main_group9066fProps?.isDisabled, main_group9066fProps?.enableDisableTrigger])


  async function subscreenCheck() {
  const { groupData: currentGroupData } = await checkOrchestrationData();
  let orchestrationData:any = getGroupOrchestrationData(currentGroupData, "526f0e58d5454270aca67c481a99066f");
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
        codeStates['main_group'] = main_group9066f,
        codeStates['setmain_group'] = setmain_group9066f,
        codeStates['main_group9066f'] = main_group9066fProps,
        codeStates['setmain_group9066f'] = setmain_group9066fProps,
        codeStates['top_divider'] = top_divider52f90,
        codeStates['settop_divider'] = settop_divider52f90,
        codeStates['top_divider52f90'] = top_divider52f90Props,
        codeStates['settop_divider52f90'] = settop_divider52f90Props,
        codeStates['trs_created_date'] = trs_created_date2cea8,
        codeStates['settrs_created_date'] = settrs_created_date2cea8,
        codeStates['trs_created_date2cea8'] = trs_created_date2cea8Props,
        codeStates['settrs_created_date2cea8'] = settrs_created_date2cea8Props,
        codeStates['debtor_account_no'] = debtor_account_no963e4,
        codeStates['setdebtor_account_no'] = setdebtor_account_no963e4,
        codeStates['debtor_account_no963e4'] = debtor_account_no963e4Props,
        codeStates['setdebtor_account_no963e4'] = setdebtor_account_no963e4Props,
        codeStates['debtor_name'] = debtor_namee2d9f,
        codeStates['setdebtor_name'] = setdebtor_namee2d9f,
        codeStates['debtor_namee2d9f'] = debtor_namee2d9fProps,
        codeStates['setdebtor_namee2d9f'] = setdebtor_namee2d9fProps,
        codeStates['creditor_account_no'] = creditor_account_noca692,
        codeStates['setcreditor_account_no'] = setcreditor_account_noca692,
        codeStates['creditor_account_noca692'] = creditor_account_noca692Props,
        codeStates['setcreditor_account_noca692'] = setcreditor_account_noca692Props,
        codeStates['payment_currency'] = payment_currency703d2,
        codeStates['setpayment_currency'] = setpayment_currency703d2,
        codeStates['payment_currency703d2'] = payment_currency703d2Props,
        codeStates['setpayment_currency703d2'] = setpayment_currency703d2Props,
        codeStates['payment_amount'] = payment_amount042b1,
        codeStates['setpayment_amount'] = setpayment_amount042b1,
        codeStates['payment_amount042b1'] = payment_amount042b1Props,
        codeStates['setpayment_amount042b1'] = setpayment_amount042b1Props,
        codeStates['uuid'] = uuid29c9f,
        codeStates['setuuid'] = setuuid29c9f,
        codeStates['uuid29c9f'] = uuid29c9fProps,
        codeStates['setuuid29c9f'] = setuuid29c9fProps,
        codeStates['channel'] = channel95601,
        codeStates['setchannel'] = setchannel95601,
        codeStates['channel95601'] = channel95601Props,
        codeStates['setchannel95601'] = setchannel95601Props,
        codeStates['processstatus'] = processstatus28eca,
        codeStates['setprocessstatus'] = setprocessstatus28eca,
        codeStates['processstatus28eca'] = processstatus28ecaProps,
        codeStates['setprocessstatus28eca'] = setprocessstatus28ecaProps,
        codeStates['status'] = status4bd75,
        codeStates['setstatus'] = setstatus4bd75,
        codeStates['status4bd75'] = status4bd75Props,
        codeStates['setstatus4bd75'] = setstatus4bd75Props,
        codeStates['bottom_divider'] = bottom_dividerb9220,
        codeStates['setbottom_divider'] = setbottom_dividerb9220,
        codeStates['bottom_dividerb9220'] = bottom_dividerb9220Props,
        codeStates['setbottom_dividerb9220'] = setbottom_dividerb9220Props,
        codeStates['search'] = search0e695,
        codeStates['setsearch'] = setsearch0e695,
        codeStates['search0e695'] = search0e695Props,
        codeStates['setsearch0e695'] = setsearch0e695Props,
        codeStates['clear'] = cleareddfa,
        codeStates['setclear'] = setcleareddfa,
        codeStates['cleareddfa'] = cleareddfaProps,
        codeStates['setcleareddfa'] = setcleareddfaProps,
      customCode = codeExecution(allCode,codeStates);
      return customCode;
    }

  }


  const main_group9066fRef = useRef<any>(null);
  const handleClearSearch = () => {
    main_group9066fRef.current?.setSearchParams();
    main_group9066fRef.current?.handleSearch({});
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
        !Array.isArray(main_group9066f) &&
        Object.keys(main_group9066f)?.length > 0
      ) {
        setmain_group9066f({})
        setmain_group9066fProps((pre: any) => ({ ...pre, scanQueue: [], scanIndex: 0 }))
      }
    } else prevRefreshRef.current = true
  }, [main_group9066fProps?.refresh])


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
        gridColumn: '1 / 25',
        gridRow: '1 / 82',
      
        //rowGap: '0px',
        display: 'grid',
        gridTemplateColumns: 'repeat(24, 1fr)',
        gridTemplateRows: 'repeat(auto-fill, minmax(4px, 1fr))',
        height: '100%',
        overflow: 'auto',
        gridAutoRows: '4px',
        columnGap: '10px',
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
          settransactionsearch_v1((pre:any)=>({...pre,_selectedGroup_:"main_group"}))
        }}
    >
        {allowedControls.includes("top_divider") ?<Dividertop_divider   /* 52f90 */checkToAdd={checkToAdd} setCheckToAdd={setCheckToAdd} encryptionFlagCompData={encryptionFlagCompData} setIsProcessing={setIsProcessing} controlData={controlData} />: <div></div>}
        {allowedControls.includes("trs_created_date") ?<DatePickertrs_created_date   /* 2cea8 */ lockedData={lockedData} setLockedData={setLockedData}checkToAdd={checkToAdd} setCheckToAdd={setCheckToAdd} encryptionFlagCompData={encryptionFlagCompData} setIsProcessing={setIsProcessing} controlData={controlData} />: <div></div>}
        {allowedControls.includes("debtor_account_no") ?<TextInputdebtor_account_no   /* 963e4 */ lockedData={lockedData} setLockedData={setLockedData} checkToAdd={checkToAdd} setCheckToAdd={setCheckToAdd} refetch={refetch} setRefetch={setRefetch} encryptionFlagCompData={encryptionFlagCompData} setIsProcessing={setIsProcessing} controlData={controlData} />: <div></div>}
        {allowedControls.includes("debtor_name") ?<TextInputdebtor_name   /* e2d9f */ lockedData={lockedData} setLockedData={setLockedData} checkToAdd={checkToAdd} setCheckToAdd={setCheckToAdd} refetch={refetch} setRefetch={setRefetch} encryptionFlagCompData={encryptionFlagCompData} setIsProcessing={setIsProcessing} controlData={controlData} />: <div></div>}
        {allowedControls.includes("creditor_account_no") ?<TextInputcreditor_account_no   /* ca692 */ lockedData={lockedData} setLockedData={setLockedData} checkToAdd={checkToAdd} setCheckToAdd={setCheckToAdd} refetch={refetch} setRefetch={setRefetch} encryptionFlagCompData={encryptionFlagCompData} setIsProcessing={setIsProcessing} controlData={controlData} />: <div></div>}
        {allowedControls.includes("payment_currency") ?<Dropdownpayment_currency   /* 703d2 */ checkToAdd={checkToAdd} setCheckToAdd={setCheckToAdd} refetch={refetch} setRefetch={setRefetch} lockedData ={lockedData} setLockedData={setLockedData} encryptionFlagCompData={encryptionFlagCompData} setIsProcessing={setIsProcessing} controlData={controlData}/>: <div></div>}
        {allowedControls.includes("payment_amount") ?<TextInputpayment_amount   /* 042b1 */ lockedData={lockedData} setLockedData={setLockedData} checkToAdd={checkToAdd} setCheckToAdd={setCheckToAdd} refetch={refetch} setRefetch={setRefetch} encryptionFlagCompData={encryptionFlagCompData} setIsProcessing={setIsProcessing} controlData={controlData} />: <div></div>}
        {allowedControls.includes("uuid") ?<TextInputuuid   /* 29c9f */ lockedData={lockedData} setLockedData={setLockedData} checkToAdd={checkToAdd} setCheckToAdd={setCheckToAdd} refetch={refetch} setRefetch={setRefetch} encryptionFlagCompData={encryptionFlagCompData} setIsProcessing={setIsProcessing} controlData={controlData} />: <div></div>}
        {allowedControls.includes("channel") ?<Dropdownchannel   /* 95601 */ checkToAdd={checkToAdd} setCheckToAdd={setCheckToAdd} refetch={refetch} setRefetch={setRefetch} lockedData ={lockedData} setLockedData={setLockedData} encryptionFlagCompData={encryptionFlagCompData} setIsProcessing={setIsProcessing} controlData={controlData}/>: <div></div>}
        {allowedControls.includes("processstatus") ?<Dropdownprocessstatus   /* 28eca */ checkToAdd={checkToAdd} setCheckToAdd={setCheckToAdd} refetch={refetch} setRefetch={setRefetch} lockedData ={lockedData} setLockedData={setLockedData} encryptionFlagCompData={encryptionFlagCompData} setIsProcessing={setIsProcessing} controlData={controlData}/>: <div></div>}
        {allowedControls.includes("status") ?<TextInputstatus   /* 4bd75 */ lockedData={lockedData} setLockedData={setLockedData} checkToAdd={checkToAdd} setCheckToAdd={setCheckToAdd} refetch={refetch} setRefetch={setRefetch} encryptionFlagCompData={encryptionFlagCompData} setIsProcessing={setIsProcessing} controlData={controlData} />: <div></div>}
        {allowedControls.includes("bottom_divider") ?<Dividerbottom_divider   /* b9220 */checkToAdd={checkToAdd} setCheckToAdd={setCheckToAdd} encryptionFlagCompData={encryptionFlagCompData} setIsProcessing={setIsProcessing} controlData={controlData} />: <div></div>}
        {        ((ruleData?.length>0 && "search" in ButtonGoRuleData)?ButtonGoRuleData["search"]:true) && 
          allowedControls.includes("search")  ?            <Buttonsearch tableData={tableData} setTableData={setTableData} lockedData={lockedData} setLockedData={setLockedData} primaryTableData={primaryTableData} setPrimaryTableData={setPrimaryTableData} checkToAdd={checkToAdd} setCheckToAdd={setCheckToAdd} refetch={refetch} setRefetch={setRefetch} controlData={controlData} encryptionFlagCompData={encryptionFlagCompData} setIsProcessing={setIsProcessing}/>: <div></div>} 
        {        ((ruleData?.length>0 && "clear" in ButtonGoRuleData)?ButtonGoRuleData["clear"]:true) && 
          allowedControls.includes("clear")  ?            <Buttonclear tableData={tableData} setTableData={setTableData} lockedData={lockedData} setLockedData={setLockedData} primaryTableData={primaryTableData} setPrimaryTableData={setPrimaryTableData} checkToAdd={checkToAdd} setCheckToAdd={setCheckToAdd} refetch={refetch} setRefetch={setRefetch} controlData={controlData} encryptionFlagCompData={encryptionFlagCompData} setIsProcessing={setIsProcessing}/>: <div></div>} 
    </div>
 )
}

export default Groupmain_group
