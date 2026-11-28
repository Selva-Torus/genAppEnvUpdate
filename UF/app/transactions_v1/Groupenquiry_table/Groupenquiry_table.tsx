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
import Tableenquiry_table  from './Tableenquiry_table';  
import { useInfoMsg } from "@/app/components/infoMsgHandler";
import { useGlobal } from '@/context/GlobalContext'
import { TotalContext, TotalContextProps } from '@/app/globalContext';
import { useTheme } from '@/hooks/useTheme';


const Groupenquiry_table = ({lockedData={},setLockedData,primaryTableData={},tableData=[],setTableData, setPrimaryTableData,checkToAdd,setCheckToAdd,refetch,setRefetch,encryptionFlagPageData, nodeData, setNodeData,paginationDetails,isFormOpen=false,setIsProcessing, groupData: groupDataProp={}, controlData: controlDataProp={}}:any)=> {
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
    "allowedControls": [],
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
    "blockedControls": [
      "value_date_enquiry",
      "dr_account_enquiry",
      "dr_name_enquiry",
      "dr_currency_enquiry",
      "dr_amount_enquiry",
      "cr_account_enquiry",
      "cr_name_enquiry",
      "cr_currency_enquiry",
      "cr_amount_enquiry",
      "uuid_enquiry",
      "enquiry_mk_btn"
    ],
    "readOnlyControls": []
  },
  "Operational Officer": {
    "allowedControls": [
      "value_date_enquiry",
      "dr_account_enquiry",
      "dr_name_enquiry",
      "dr_currency_enquiry",
      "dr_amount_enquiry",
      "cr_account_enquiry",
      "cr_name_enquiry",
      "cr_currency_enquiry",
      "cr_amount_enquiry",
      "uuid_enquiry",
      "enquiry_mk_btn"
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
  const {notification_pending_journey_groupc9534, setnotification_pending_journey_groupc9534}= useContext(TotalContext) as TotalContextProps;
  const {notification_pending_journey_groupc9534Props, setnotification_pending_journey_groupc9534Props}= useContext(TotalContext) as TotalContextProps;
  const {enquiry_tabfb252, setenquiry_tabfb252}= useContext(TotalContext) as TotalContextProps;
  const {enquiry_tabfb252Props, setenquiry_tabfb252Props}= useContext(TotalContext) as TotalContextProps;
  const {enquiry_tableb3b4e, setenquiry_tableb3b4e}= useContext(TotalContext) as TotalContextProps;
  const {enquiry_tableb3b4eProps, setenquiry_tableb3b4eProps}= useContext(TotalContext) as TotalContextProps;
  const {value_date_enquiryccb63, setvalue_date_enquiryccb63}= useContext(TotalContext) as TotalContextProps;
  const {value_date_enquiryccb63Props, setvalue_date_enquiryccb63Props}= useContext(TotalContext) as TotalContextProps;
  const {dr_account_enquiry51592, setdr_account_enquiry51592}= useContext(TotalContext) as TotalContextProps;
  const {dr_account_enquiry51592Props, setdr_account_enquiry51592Props}= useContext(TotalContext) as TotalContextProps;
  const {dr_name_enquiry1f341, setdr_name_enquiry1f341}= useContext(TotalContext) as TotalContextProps;
  const {dr_name_enquiry1f341Props, setdr_name_enquiry1f341Props}= useContext(TotalContext) as TotalContextProps;
  const {dr_currency_enquiry529c9, setdr_currency_enquiry529c9}= useContext(TotalContext) as TotalContextProps;
  const {dr_currency_enquiry529c9Props, setdr_currency_enquiry529c9Props}= useContext(TotalContext) as TotalContextProps;
  const {dr_amount_enquiryf15a6, setdr_amount_enquiryf15a6}= useContext(TotalContext) as TotalContextProps;
  const {dr_amount_enquiryf15a6Props, setdr_amount_enquiryf15a6Props}= useContext(TotalContext) as TotalContextProps;
  const {cr_account_enquiry8fc22, setcr_account_enquiry8fc22}= useContext(TotalContext) as TotalContextProps;
  const {cr_account_enquiry8fc22Props, setcr_account_enquiry8fc22Props}= useContext(TotalContext) as TotalContextProps;
  const {cr_name_enquiry89e7c, setcr_name_enquiry89e7c}= useContext(TotalContext) as TotalContextProps;
  const {cr_name_enquiry89e7cProps, setcr_name_enquiry89e7cProps}= useContext(TotalContext) as TotalContextProps;
  const {cr_currency_enquiryaba9a, setcr_currency_enquiryaba9a}= useContext(TotalContext) as TotalContextProps;
  const {cr_currency_enquiryaba9aProps, setcr_currency_enquiryaba9aProps}= useContext(TotalContext) as TotalContextProps;
  const {cr_amount_enquiry6d821, setcr_amount_enquiry6d821}= useContext(TotalContext) as TotalContextProps;
  const {cr_amount_enquiry6d821Props, setcr_amount_enquiry6d821Props}= useContext(TotalContext) as TotalContextProps;
  const {uuid_enquiryc00eb, setuuid_enquiryc00eb}= useContext(TotalContext) as TotalContextProps;
  const {uuid_enquiryc00ebProps, setuuid_enquiryc00ebProps}= useContext(TotalContext) as TotalContextProps;
  const {enquiry_mk_btnd1038, setenquiry_mk_btnd1038}= useContext(TotalContext) as TotalContextProps;
  const {enquiry_mk_btnd1038Props, setenquiry_mk_btnd1038Props}= useContext(TotalContext) as TotalContextProps;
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
    'GroupEnquiryTable',
    token
  );
    const resolved = { groupData: data.groupData || {}, controlData: data.controlData || {} };
    setGroupData(resolved.groupData);
    setControlData(resolved.controlData);
    return resolved;
  };
  async function securityCheck() {
  const { groupData: currentGroupData } = await checkOrchestrationData();
  let orchestrationData:any = getGroupOrchestrationData(currentGroupData, "964d37d887da458eb9791ed07fdb3b4e");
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
    setenquiry_tableb3b4eProps((pre:any)=>({...pre,isHaveRule:true}))
    let schemaFlag:any = evaluateDecisionTable(orchestrationData?.data?.rule.nodes,{},{...decodedTokenObj});
    if (schemaFlag.output) {
      setShowFlag(schemaFlag.output.toLowerCase());
    }else{
      setShowFlag("")
    }
  }
    
  /////////////
    if(orchestrationData?.data?.readableControls.includes("value_date_enquiry")){
        setvalue_date_enquiryccb63((pre:any)=>({...pre,isDisabled:true}));

    }else
    {
        if(value_date_enquiryccb63?.isDisabled==null)
      {
        setvalue_date_enquiryccb63((pre:any)=>({...pre,isDisabled:false}));
      }
    }
    if(orchestrationData?.data?.readableControls.includes("dr_account_enquiry")){
        setdr_account_enquiry51592((pre:any)=>({...pre,isDisabled:true}));

    }else
    {
        if(dr_account_enquiry51592?.isDisabled==null)
      {
        setdr_account_enquiry51592((pre:any)=>({...pre,isDisabled:false}));
      }
    }
    if(orchestrationData?.data?.readableControls.includes("dr_name_enquiry")){
        setdr_name_enquiry1f341((pre:any)=>({...pre,isDisabled:true}));

    }else
    {
        if(dr_name_enquiry1f341?.isDisabled==null)
      {
        setdr_name_enquiry1f341((pre:any)=>({...pre,isDisabled:false}));
      }
    }
    if(orchestrationData?.data?.readableControls.includes("dr_currency_enquiry")){
        setdr_currency_enquiry529c9((pre:any)=>({...pre,isDisabled:true}));

    }else
    {
        if(dr_currency_enquiry529c9?.isDisabled==null)
      {
        setdr_currency_enquiry529c9((pre:any)=>({...pre,isDisabled:false}));
      }
    }
    if(orchestrationData?.data?.readableControls.includes("dr_amount_enquiry")){
        setdr_amount_enquiryf15a6((pre:any)=>({...pre,isDisabled:true}));

    }else
    {
        if(dr_amount_enquiryf15a6?.isDisabled==null)
      {
        setdr_amount_enquiryf15a6((pre:any)=>({...pre,isDisabled:false}));
      }
    }
    if(orchestrationData?.data?.readableControls.includes("cr_account_enquiry")){
        setcr_account_enquiry8fc22((pre:any)=>({...pre,isDisabled:true}));

    }else
    {
        if(cr_account_enquiry8fc22?.isDisabled==null)
      {
        setcr_account_enquiry8fc22((pre:any)=>({...pre,isDisabled:false}));
      }
    }
    if(orchestrationData?.data?.readableControls.includes("cr_name_enquiry")){
        setcr_name_enquiry89e7c((pre:any)=>({...pre,isDisabled:true}));

    }else
    {
        if(cr_name_enquiry89e7c?.isDisabled==null)
      {
        setcr_name_enquiry89e7c((pre:any)=>({...pre,isDisabled:false}));
      }
    }
    if(orchestrationData?.data?.readableControls.includes("cr_currency_enquiry")){
        setcr_currency_enquiryaba9a((pre:any)=>({...pre,isDisabled:true}));

    }else
    {
        if(cr_currency_enquiryaba9a?.isDisabled==null)
      {
        setcr_currency_enquiryaba9a((pre:any)=>({...pre,isDisabled:false}));
      }
    }
    if(orchestrationData?.data?.readableControls.includes("cr_amount_enquiry")){
        setcr_amount_enquiry6d821((pre:any)=>({...pre,isDisabled:true}));

    }else
    {
        if(cr_amount_enquiry6d821?.isDisabled==null)
      {
        setcr_amount_enquiry6d821((pre:any)=>({...pre,isDisabled:false}));
      }
    }
    if(orchestrationData?.data?.readableControls.includes("uuid_enquiry")){
        setuuid_enquiryc00eb((pre:any)=>({...pre,isDisabled:true}));

    }else
    {
        if(uuid_enquiryc00eb?.isDisabled==null)
      {
        setuuid_enquiryc00eb((pre:any)=>({...pre,isDisabled:false}));
      }
    }
    if(orchestrationData?.data?.readableControls.includes("enquiry_mk_btn")){
        setenquiry_mk_btnd1038((pre:any)=>({...pre,isDisabled:true}));

    }else
    {
        if(enquiry_mk_btnd1038?.isDisabled==null)
      {
        setenquiry_mk_btnd1038((pre:any)=>({...pre,isDisabled:false}));
      }
    }
  //////////////
  }

  // Trigger value left over from a previous visit; it must not be re-applied on mount
  const stateEnableDisableTriggerRef = useRef(enquiry_tableb3b4eProps?.enableDisableTrigger);

  // Clear any enable/disable state left over from a previous visit (e.g. tab switch)
  useEffect(() => {
    setenquiry_tableb3b4eProps((pre:any)=>({...pre, isDisabled:false, enableDisableTrigger:undefined}));
       setvalue_date_enquiryccb63((pre:any)=>({...pre,isDisabled:null}));
       setdr_account_enquiry51592((pre:any)=>({...pre,isDisabled:null}));
       setdr_name_enquiry1f341((pre:any)=>({...pre,isDisabled:null}));
       setdr_currency_enquiry529c9((pre:any)=>({...pre,isDisabled:null}));
       setdr_amount_enquiryf15a6((pre:any)=>({...pre,isDisabled:null}));
       setcr_account_enquiry8fc22((pre:any)=>({...pre,isDisabled:null}));
       setcr_name_enquiry89e7c((pre:any)=>({...pre,isDisabled:null}));
       setcr_currency_enquiryaba9a((pre:any)=>({...pre,isDisabled:null}));
       setcr_amount_enquiry6d821((pre:any)=>({...pre,isDisabled:null}));
       setuuid_enquiryc00eb((pre:any)=>({...pre,isDisabled:null}));
       setenquiry_mk_btnd1038((pre:any)=>({...pre,isDisabled:null}));
  }, []);

  //////////Disable/Enable controls based on Events
  useEffect(() => {
  // Skip when no enable or disable action has happened yet (keeps the security readOnly settings),
  // or when the trigger is the stale one from a previous visit (e.g. tab switch)
  const trigger = enquiry_tableb3b4eProps?.enableDisableTrigger;
  if (trigger == null || trigger === stateEnableDisableTriggerRef.current) return;

  const disabled = enquiry_tableb3b4eProps?.isDisabled === true;
      setvalue_date_enquiryccb63((pre:any)=>({...pre,isDisabled:disabled}));
      setdr_account_enquiry51592((pre:any)=>({...pre,isDisabled:disabled}));
      setdr_name_enquiry1f341((pre:any)=>({...pre,isDisabled:disabled}));
      setdr_currency_enquiry529c9((pre:any)=>({...pre,isDisabled:disabled}));
      setdr_amount_enquiryf15a6((pre:any)=>({...pre,isDisabled:disabled}));
      setcr_account_enquiry8fc22((pre:any)=>({...pre,isDisabled:disabled}));
      setcr_name_enquiry89e7c((pre:any)=>({...pre,isDisabled:disabled}));
      setcr_currency_enquiryaba9a((pre:any)=>({...pre,isDisabled:disabled}));
      setcr_amount_enquiry6d821((pre:any)=>({...pre,isDisabled:disabled}));
      setuuid_enquiryc00eb((pre:any)=>({...pre,isDisabled:disabled}));
      setenquiry_mk_btnd1038((pre:any)=>({...pre,isDisabled:disabled}));
},[enquiry_tableb3b4eProps?.isDisabled, enquiry_tableb3b4eProps?.enableDisableTrigger])


  async function subscreenCheck() {
  const { groupData: currentGroupData } = await checkOrchestrationData();
  let orchestrationData:any = getGroupOrchestrationData(currentGroupData, "964d37d887da458eb9791ed07fdb3b4e");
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
        codeStates['value_date_enquiry'] = value_date_enquiryccb63,
        codeStates['setvalue_date_enquiry'] = setvalue_date_enquiryccb63,
        codeStates['value_date_enquiryccb63'] = value_date_enquiryccb63Props,
        codeStates['setvalue_date_enquiryccb63'] = setvalue_date_enquiryccb63Props,
        codeStates['dr_account_enquiry'] = dr_account_enquiry51592,
        codeStates['setdr_account_enquiry'] = setdr_account_enquiry51592,
        codeStates['dr_account_enquiry51592'] = dr_account_enquiry51592Props,
        codeStates['setdr_account_enquiry51592'] = setdr_account_enquiry51592Props,
        codeStates['dr_name_enquiry'] = dr_name_enquiry1f341,
        codeStates['setdr_name_enquiry'] = setdr_name_enquiry1f341,
        codeStates['dr_name_enquiry1f341'] = dr_name_enquiry1f341Props,
        codeStates['setdr_name_enquiry1f341'] = setdr_name_enquiry1f341Props,
        codeStates['dr_currency_enquiry'] = dr_currency_enquiry529c9,
        codeStates['setdr_currency_enquiry'] = setdr_currency_enquiry529c9,
        codeStates['dr_currency_enquiry529c9'] = dr_currency_enquiry529c9Props,
        codeStates['setdr_currency_enquiry529c9'] = setdr_currency_enquiry529c9Props,
        codeStates['dr_amount_enquiry'] = dr_amount_enquiryf15a6,
        codeStates['setdr_amount_enquiry'] = setdr_amount_enquiryf15a6,
        codeStates['dr_amount_enquiryf15a6'] = dr_amount_enquiryf15a6Props,
        codeStates['setdr_amount_enquiryf15a6'] = setdr_amount_enquiryf15a6Props,
        codeStates['cr_account_enquiry'] = cr_account_enquiry8fc22,
        codeStates['setcr_account_enquiry'] = setcr_account_enquiry8fc22,
        codeStates['cr_account_enquiry8fc22'] = cr_account_enquiry8fc22Props,
        codeStates['setcr_account_enquiry8fc22'] = setcr_account_enquiry8fc22Props,
        codeStates['cr_name_enquiry'] = cr_name_enquiry89e7c,
        codeStates['setcr_name_enquiry'] = setcr_name_enquiry89e7c,
        codeStates['cr_name_enquiry89e7c'] = cr_name_enquiry89e7cProps,
        codeStates['setcr_name_enquiry89e7c'] = setcr_name_enquiry89e7cProps,
        codeStates['cr_currency_enquiry'] = cr_currency_enquiryaba9a,
        codeStates['setcr_currency_enquiry'] = setcr_currency_enquiryaba9a,
        codeStates['cr_currency_enquiryaba9a'] = cr_currency_enquiryaba9aProps,
        codeStates['setcr_currency_enquiryaba9a'] = setcr_currency_enquiryaba9aProps,
        codeStates['cr_amount_enquiry'] = cr_amount_enquiry6d821,
        codeStates['setcr_amount_enquiry'] = setcr_amount_enquiry6d821,
        codeStates['cr_amount_enquiry6d821'] = cr_amount_enquiry6d821Props,
        codeStates['setcr_amount_enquiry6d821'] = setcr_amount_enquiry6d821Props,
        codeStates['uuid_enquiry'] = uuid_enquiryc00eb,
        codeStates['setuuid_enquiry'] = setuuid_enquiryc00eb,
        codeStates['uuid_enquiryc00eb'] = uuid_enquiryc00ebProps,
        codeStates['setuuid_enquiryc00eb'] = setuuid_enquiryc00ebProps,
        codeStates['enquiry_mk_btn'] = enquiry_mk_btnd1038,
        codeStates['setenquiry_mk_btn'] = setenquiry_mk_btnd1038,
        codeStates['enquiry_mk_btnd1038'] = enquiry_mk_btnd1038Props,
        codeStates['setenquiry_mk_btnd1038'] = setenquiry_mk_btnd1038Props,
        codeStates['enquiry_journey_group'] = enquiry_journey_group047c9,
        codeStates['setenquiry_journey_group'] = setenquiry_journey_group047c9,
        codeStates['enquiry_journey_group047c9'] = enquiry_journey_group047c9Props,
        codeStates['setenquiry_journey_group047c9'] = setenquiry_journey_group047c9Props,
      customCode = codeExecution(allCode,codeStates);
      return customCode;
    }

  }


  const enquiry_tableb3b4eRef = useRef<any>(null);
  const handleClearSearch = () => {
    enquiry_tableb3b4eRef.current?.setSearchParams();
    enquiry_tableb3b4eRef.current?.handleSearch({});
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
        !Array.isArray(enquiry_tableb3b4e) &&
        Object.keys(enquiry_tableb3b4e)?.length > 0
      ) {
        setenquiry_tableb3b4e({})
        setenquiry_tableb3b4eProps((pre: any) => ({ ...pre, scanQueue: [], scanIndex: 0 }))
      }
    } else prevRefreshRef.current = true
  }, [enquiry_tableb3b4eProps?.refresh])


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
        gridRow: '1 / 131',
      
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
          settransactionproduct_v1((pre:any)=>({...pre,_selectedGroup_:"enquiry_table"}))
        }}
    >
      <div className='flex flex-col h-full w-full min-w-0 overflow-auto'>
        <div className='flex flex-1 w-full min-h-0'>
       {<Tableenquiry_table headerButtonsRenders={renderBUttons}
        tableData={tableData} setTableData={setTableData} lockedData={lockedData} setLockedData={setLockedData}  primaryTableData={primaryTableData} setPrimaryTableData={setPrimaryTableData}  refetch={refetch} setRefetch={setRefetch} encryptionFlagCompData={encryptionFlagCompData} paginationDetails={paginationDetails} open={open} setOpen={setOpen} ref={enquiry_tableb3b4eRef} ButtonGoRuleData={ButtonGoRuleData} setButtonGoRuleData ={setButtonGoRuleData} setIsProcessing={setIsProcessing} groupData={groupData} controlData={controlData}/>}
      </div>
      </div>
    </div>
 )
}

export default Groupenquiry_table
