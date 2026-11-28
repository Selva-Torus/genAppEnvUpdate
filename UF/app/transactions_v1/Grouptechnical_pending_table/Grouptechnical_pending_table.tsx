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
import Tabletechnical_pending_table  from './Tabletechnical_pending_table';  
import { useInfoMsg } from "@/app/components/infoMsgHandler";
import { useGlobal } from '@/context/GlobalContext'
import { TotalContext, TotalContextProps } from '@/app/globalContext';
import { useTheme } from '@/hooks/useTheme';


const Grouptechnical_pending_table = ({lockedData={},setLockedData,primaryTableData={},tableData=[],setTableData, setPrimaryTableData,checkToAdd,setCheckToAdd,refetch,setRefetch,encryptionFlagPageData, nodeData, setNodeData,paginationDetails,isFormOpen=false,setIsProcessing, groupData: groupDataProp={}, controlData: controlDataProp={}}:any)=> {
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
      "value_date_technical_pending",
      "dr_account_technical_pending",
      "dr_name_technical_pending",
      "dr_currency_technical_pending",
      "dr_amount_technical_pending",
      "cr_account_technical_pending",
      "cr_name_technical_pending",
      "cr_currency_technical_pending",
      "cr_amount_technical_pending",
      "uuid_technical_pending",
      "tech_pending_mk_reject_btn",
      "tech_pending_mk_retry_btn",
      "tech_pending_chk_approve_btn",
      "tech_pending_chk_reject_btn",
      "tech_pending_mk_ip_return_btn",
      "tech_pending_chk_ip_verify_return_btn"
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
      "value_date_technical_pending",
      "dr_account_technical_pending",
      "dr_name_technical_pending",
      "dr_currency_technical_pending",
      "dr_amount_technical_pending",
      "cr_account_technical_pending",
      "cr_name_technical_pending",
      "cr_currency_technical_pending",
      "cr_amount_technical_pending",
      "uuid_technical_pending",
      "tech_pending_mk_reject_btn",
      "tech_pending_mk_retry_btn",
      "tech_pending_chk_approve_btn",
      "tech_pending_chk_reject_btn",
      "tech_pending_mk_ip_return_btn",
      "tech_pending_chk_ip_verify_return_btn"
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
  const {value_date_technical_pending11fe0, setvalue_date_technical_pending11fe0}= useContext(TotalContext) as TotalContextProps;
  const {value_date_technical_pending11fe0Props, setvalue_date_technical_pending11fe0Props}= useContext(TotalContext) as TotalContextProps;
  const {dr_account_technical_pendinge182f, setdr_account_technical_pendinge182f}= useContext(TotalContext) as TotalContextProps;
  const {dr_account_technical_pendinge182fProps, setdr_account_technical_pendinge182fProps}= useContext(TotalContext) as TotalContextProps;
  const {dr_name_technical_pendingbc6bb, setdr_name_technical_pendingbc6bb}= useContext(TotalContext) as TotalContextProps;
  const {dr_name_technical_pendingbc6bbProps, setdr_name_technical_pendingbc6bbProps}= useContext(TotalContext) as TotalContextProps;
  const {dr_currency_technical_pendingbc856, setdr_currency_technical_pendingbc856}= useContext(TotalContext) as TotalContextProps;
  const {dr_currency_technical_pendingbc856Props, setdr_currency_technical_pendingbc856Props}= useContext(TotalContext) as TotalContextProps;
  const {dr_amount_technical_pending5e6cc, setdr_amount_technical_pending5e6cc}= useContext(TotalContext) as TotalContextProps;
  const {dr_amount_technical_pending5e6ccProps, setdr_amount_technical_pending5e6ccProps}= useContext(TotalContext) as TotalContextProps;
  const {cr_account_technical_pending3c4aa, setcr_account_technical_pending3c4aa}= useContext(TotalContext) as TotalContextProps;
  const {cr_account_technical_pending3c4aaProps, setcr_account_technical_pending3c4aaProps}= useContext(TotalContext) as TotalContextProps;
  const {cr_name_technical_pending1bc34, setcr_name_technical_pending1bc34}= useContext(TotalContext) as TotalContextProps;
  const {cr_name_technical_pending1bc34Props, setcr_name_technical_pending1bc34Props}= useContext(TotalContext) as TotalContextProps;
  const {cr_currency_technical_pending78349, setcr_currency_technical_pending78349}= useContext(TotalContext) as TotalContextProps;
  const {cr_currency_technical_pending78349Props, setcr_currency_technical_pending78349Props}= useContext(TotalContext) as TotalContextProps;
  const {cr_amount_technical_pending738a2, setcr_amount_technical_pending738a2}= useContext(TotalContext) as TotalContextProps;
  const {cr_amount_technical_pending738a2Props, setcr_amount_technical_pending738a2Props}= useContext(TotalContext) as TotalContextProps;
  const {uuid_technical_pendingb820e, setuuid_technical_pendingb820e}= useContext(TotalContext) as TotalContextProps;
  const {uuid_technical_pendingb820eProps, setuuid_technical_pendingb820eProps}= useContext(TotalContext) as TotalContextProps;
  const {tech_pending_mk_reject_btn432a8, settech_pending_mk_reject_btn432a8}= useContext(TotalContext) as TotalContextProps;
  const {tech_pending_mk_reject_btn432a8Props, settech_pending_mk_reject_btn432a8Props}= useContext(TotalContext) as TotalContextProps;
  const {tech_pending_mk_retry_btn5f5cf, settech_pending_mk_retry_btn5f5cf}= useContext(TotalContext) as TotalContextProps;
  const {tech_pending_mk_retry_btn5f5cfProps, settech_pending_mk_retry_btn5f5cfProps}= useContext(TotalContext) as TotalContextProps;
  const {tech_pending_chk_approve_btnc932b, settech_pending_chk_approve_btnc932b}= useContext(TotalContext) as TotalContextProps;
  const {tech_pending_chk_approve_btnc932bProps, settech_pending_chk_approve_btnc932bProps}= useContext(TotalContext) as TotalContextProps;
  const {tech_pending_chk_reject_btn2ef0c, settech_pending_chk_reject_btn2ef0c}= useContext(TotalContext) as TotalContextProps;
  const {tech_pending_chk_reject_btn2ef0cProps, settech_pending_chk_reject_btn2ef0cProps}= useContext(TotalContext) as TotalContextProps;
  const {tech_pending_mk_ip_return_btn3d651, settech_pending_mk_ip_return_btn3d651}= useContext(TotalContext) as TotalContextProps;
  const {tech_pending_mk_ip_return_btn3d651Props, settech_pending_mk_ip_return_btn3d651Props}= useContext(TotalContext) as TotalContextProps;
  const {tech_pending_chk_ip_verify_return_btn54b4c, settech_pending_chk_ip_verify_return_btn54b4c}= useContext(TotalContext) as TotalContextProps;
  const {tech_pending_chk_ip_verify_return_btn54b4cProps, settech_pending_chk_ip_verify_return_btn54b4cProps}= useContext(TotalContext) as TotalContextProps;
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
    'GroupTechnicalPendingTable',
    token
  );
    const resolved = { groupData: data.groupData || {}, controlData: data.controlData || {} };
    setGroupData(resolved.groupData);
    setControlData(resolved.controlData);
    return resolved;
  };
  async function securityCheck() {
  const { groupData: currentGroupData } = await checkOrchestrationData();
  let orchestrationData:any = getGroupOrchestrationData(currentGroupData, "aa1e672fa7b94d048045b51e2f984f30");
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
    settechnical_pending_table84f30Props((pre:any)=>({...pre,isHaveRule:true}))
    let schemaFlag:any = evaluateDecisionTable(orchestrationData?.data?.rule.nodes,{},{...decodedTokenObj});
    if (schemaFlag.output) {
      setShowFlag(schemaFlag.output.toLowerCase());
    }else{
      setShowFlag("")
    }
  }
    
  /////////////
    if(orchestrationData?.data?.readableControls.includes("value_date_technical_pending")){
        setvalue_date_technical_pending11fe0((pre:any)=>({...pre,isDisabled:true}));

    }else
    {
        if(value_date_technical_pending11fe0?.isDisabled==null)
      {
        setvalue_date_technical_pending11fe0((pre:any)=>({...pre,isDisabled:false}));
      }
    }
    if(orchestrationData?.data?.readableControls.includes("dr_account_technical_pending")){
        setdr_account_technical_pendinge182f((pre:any)=>({...pre,isDisabled:true}));

    }else
    {
        if(dr_account_technical_pendinge182f?.isDisabled==null)
      {
        setdr_account_technical_pendinge182f((pre:any)=>({...pre,isDisabled:false}));
      }
    }
    if(orchestrationData?.data?.readableControls.includes("dr_name_technical_pending")){
        setdr_name_technical_pendingbc6bb((pre:any)=>({...pre,isDisabled:true}));

    }else
    {
        if(dr_name_technical_pendingbc6bb?.isDisabled==null)
      {
        setdr_name_technical_pendingbc6bb((pre:any)=>({...pre,isDisabled:false}));
      }
    }
    if(orchestrationData?.data?.readableControls.includes("dr_currency_technical_pending")){
        setdr_currency_technical_pendingbc856((pre:any)=>({...pre,isDisabled:true}));

    }else
    {
        if(dr_currency_technical_pendingbc856?.isDisabled==null)
      {
        setdr_currency_technical_pendingbc856((pre:any)=>({...pre,isDisabled:false}));
      }
    }
    if(orchestrationData?.data?.readableControls.includes("dr_amount_technical_pending")){
        setdr_amount_technical_pending5e6cc((pre:any)=>({...pre,isDisabled:true}));

    }else
    {
        if(dr_amount_technical_pending5e6cc?.isDisabled==null)
      {
        setdr_amount_technical_pending5e6cc((pre:any)=>({...pre,isDisabled:false}));
      }
    }
    if(orchestrationData?.data?.readableControls.includes("cr_account_technical_pending")){
        setcr_account_technical_pending3c4aa((pre:any)=>({...pre,isDisabled:true}));

    }else
    {
        if(cr_account_technical_pending3c4aa?.isDisabled==null)
      {
        setcr_account_technical_pending3c4aa((pre:any)=>({...pre,isDisabled:false}));
      }
    }
    if(orchestrationData?.data?.readableControls.includes("cr_name_technical_pending")){
        setcr_name_technical_pending1bc34((pre:any)=>({...pre,isDisabled:true}));

    }else
    {
        if(cr_name_technical_pending1bc34?.isDisabled==null)
      {
        setcr_name_technical_pending1bc34((pre:any)=>({...pre,isDisabled:false}));
      }
    }
    if(orchestrationData?.data?.readableControls.includes("cr_currency_technical_pending")){
        setcr_currency_technical_pending78349((pre:any)=>({...pre,isDisabled:true}));

    }else
    {
        if(cr_currency_technical_pending78349?.isDisabled==null)
      {
        setcr_currency_technical_pending78349((pre:any)=>({...pre,isDisabled:false}));
      }
    }
    if(orchestrationData?.data?.readableControls.includes("cr_amount_technical_pending")){
        setcr_amount_technical_pending738a2((pre:any)=>({...pre,isDisabled:true}));

    }else
    {
        if(cr_amount_technical_pending738a2?.isDisabled==null)
      {
        setcr_amount_technical_pending738a2((pre:any)=>({...pre,isDisabled:false}));
      }
    }
    if(orchestrationData?.data?.readableControls.includes("uuid_technical_pending")){
        setuuid_technical_pendingb820e((pre:any)=>({...pre,isDisabled:true}));

    }else
    {
        if(uuid_technical_pendingb820e?.isDisabled==null)
      {
        setuuid_technical_pendingb820e((pre:any)=>({...pre,isDisabled:false}));
      }
    }
    if(orchestrationData?.data?.readableControls.includes("tech_pending_mk_reject_btn")){
        settech_pending_mk_reject_btn432a8((pre:any)=>({...pre,isDisabled:true}));

    }else
    {
        if(tech_pending_mk_reject_btn432a8?.isDisabled==null)
      {
        settech_pending_mk_reject_btn432a8((pre:any)=>({...pre,isDisabled:false}));
      }
    }
    if(orchestrationData?.data?.readableControls.includes("tech_pending_mk_retry_btn")){
        settech_pending_mk_retry_btn5f5cf((pre:any)=>({...pre,isDisabled:true}));

    }else
    {
        if(tech_pending_mk_retry_btn5f5cf?.isDisabled==null)
      {
        settech_pending_mk_retry_btn5f5cf((pre:any)=>({...pre,isDisabled:false}));
      }
    }
    if(orchestrationData?.data?.readableControls.includes("tech_pending_chk_approve_btn")){
        settech_pending_chk_approve_btnc932b((pre:any)=>({...pre,isDisabled:true}));

    }else
    {
        if(tech_pending_chk_approve_btnc932b?.isDisabled==null)
      {
        settech_pending_chk_approve_btnc932b((pre:any)=>({...pre,isDisabled:false}));
      }
    }
    if(orchestrationData?.data?.readableControls.includes("tech_pending_chk_reject_btn")){
        settech_pending_chk_reject_btn2ef0c((pre:any)=>({...pre,isDisabled:true}));

    }else
    {
        if(tech_pending_chk_reject_btn2ef0c?.isDisabled==null)
      {
        settech_pending_chk_reject_btn2ef0c((pre:any)=>({...pre,isDisabled:false}));
      }
    }
    if(orchestrationData?.data?.readableControls.includes("tech_pending_mk_ip_return_btn")){
        settech_pending_mk_ip_return_btn3d651((pre:any)=>({...pre,isDisabled:true}));

    }else
    {
        if(tech_pending_mk_ip_return_btn3d651?.isDisabled==null)
      {
        settech_pending_mk_ip_return_btn3d651((pre:any)=>({...pre,isDisabled:false}));
      }
    }
    if(orchestrationData?.data?.readableControls.includes("tech_pending_chk_ip_verify_return_btn")){
        settech_pending_chk_ip_verify_return_btn54b4c((pre:any)=>({...pre,isDisabled:true}));

    }else
    {
        if(tech_pending_chk_ip_verify_return_btn54b4c?.isDisabled==null)
      {
        settech_pending_chk_ip_verify_return_btn54b4c((pre:any)=>({...pre,isDisabled:false}));
      }
    }
  //////////////
  }

  // Trigger value left over from a previous visit; it must not be re-applied on mount
  const stateEnableDisableTriggerRef = useRef(technical_pending_table84f30Props?.enableDisableTrigger);

  // Clear any enable/disable state left over from a previous visit (e.g. tab switch)
  useEffect(() => {
    settechnical_pending_table84f30Props((pre:any)=>({...pre, isDisabled:false, enableDisableTrigger:undefined}));
       setvalue_date_technical_pending11fe0((pre:any)=>({...pre,isDisabled:null}));
       setdr_account_technical_pendinge182f((pre:any)=>({...pre,isDisabled:null}));
       setdr_name_technical_pendingbc6bb((pre:any)=>({...pre,isDisabled:null}));
       setdr_currency_technical_pendingbc856((pre:any)=>({...pre,isDisabled:null}));
       setdr_amount_technical_pending5e6cc((pre:any)=>({...pre,isDisabled:null}));
       setcr_account_technical_pending3c4aa((pre:any)=>({...pre,isDisabled:null}));
       setcr_name_technical_pending1bc34((pre:any)=>({...pre,isDisabled:null}));
       setcr_currency_technical_pending78349((pre:any)=>({...pre,isDisabled:null}));
       setcr_amount_technical_pending738a2((pre:any)=>({...pre,isDisabled:null}));
       setuuid_technical_pendingb820e((pre:any)=>({...pre,isDisabled:null}));
       settech_pending_mk_reject_btn432a8((pre:any)=>({...pre,isDisabled:null}));
       settech_pending_mk_retry_btn5f5cf((pre:any)=>({...pre,isDisabled:null}));
       settech_pending_chk_approve_btnc932b((pre:any)=>({...pre,isDisabled:null}));
       settech_pending_chk_reject_btn2ef0c((pre:any)=>({...pre,isDisabled:null}));
       settech_pending_mk_ip_return_btn3d651((pre:any)=>({...pre,isDisabled:null}));
       settech_pending_chk_ip_verify_return_btn54b4c((pre:any)=>({...pre,isDisabled:null}));
  }, []);

  //////////Disable/Enable controls based on Events
  useEffect(() => {
  // Skip when no enable or disable action has happened yet (keeps the security readOnly settings),
  // or when the trigger is the stale one from a previous visit (e.g. tab switch)
  const trigger = technical_pending_table84f30Props?.enableDisableTrigger;
  if (trigger == null || trigger === stateEnableDisableTriggerRef.current) return;

  const disabled = technical_pending_table84f30Props?.isDisabled === true;
      setvalue_date_technical_pending11fe0((pre:any)=>({...pre,isDisabled:disabled}));
      setdr_account_technical_pendinge182f((pre:any)=>({...pre,isDisabled:disabled}));
      setdr_name_technical_pendingbc6bb((pre:any)=>({...pre,isDisabled:disabled}));
      setdr_currency_technical_pendingbc856((pre:any)=>({...pre,isDisabled:disabled}));
      setdr_amount_technical_pending5e6cc((pre:any)=>({...pre,isDisabled:disabled}));
      setcr_account_technical_pending3c4aa((pre:any)=>({...pre,isDisabled:disabled}));
      setcr_name_technical_pending1bc34((pre:any)=>({...pre,isDisabled:disabled}));
      setcr_currency_technical_pending78349((pre:any)=>({...pre,isDisabled:disabled}));
      setcr_amount_technical_pending738a2((pre:any)=>({...pre,isDisabled:disabled}));
      setuuid_technical_pendingb820e((pre:any)=>({...pre,isDisabled:disabled}));
      settech_pending_mk_reject_btn432a8((pre:any)=>({...pre,isDisabled:disabled}));
      settech_pending_mk_retry_btn5f5cf((pre:any)=>({...pre,isDisabled:disabled}));
      settech_pending_chk_approve_btnc932b((pre:any)=>({...pre,isDisabled:disabled}));
      settech_pending_chk_reject_btn2ef0c((pre:any)=>({...pre,isDisabled:disabled}));
      settech_pending_mk_ip_return_btn3d651((pre:any)=>({...pre,isDisabled:disabled}));
      settech_pending_chk_ip_verify_return_btn54b4c((pre:any)=>({...pre,isDisabled:disabled}));
},[technical_pending_table84f30Props?.isDisabled, technical_pending_table84f30Props?.enableDisableTrigger])


  async function subscreenCheck() {
  const { groupData: currentGroupData } = await checkOrchestrationData();
  let orchestrationData:any = getGroupOrchestrationData(currentGroupData, "aa1e672fa7b94d048045b51e2f984f30");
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
        codeStates['value_date_technical_pending'] = value_date_technical_pending11fe0,
        codeStates['setvalue_date_technical_pending'] = setvalue_date_technical_pending11fe0,
        codeStates['value_date_technical_pending11fe0'] = value_date_technical_pending11fe0Props,
        codeStates['setvalue_date_technical_pending11fe0'] = setvalue_date_technical_pending11fe0Props,
        codeStates['dr_account_technical_pending'] = dr_account_technical_pendinge182f,
        codeStates['setdr_account_technical_pending'] = setdr_account_technical_pendinge182f,
        codeStates['dr_account_technical_pendinge182f'] = dr_account_technical_pendinge182fProps,
        codeStates['setdr_account_technical_pendinge182f'] = setdr_account_technical_pendinge182fProps,
        codeStates['dr_name_technical_pending'] = dr_name_technical_pendingbc6bb,
        codeStates['setdr_name_technical_pending'] = setdr_name_technical_pendingbc6bb,
        codeStates['dr_name_technical_pendingbc6bb'] = dr_name_technical_pendingbc6bbProps,
        codeStates['setdr_name_technical_pendingbc6bb'] = setdr_name_technical_pendingbc6bbProps,
        codeStates['dr_currency_technical_pending'] = dr_currency_technical_pendingbc856,
        codeStates['setdr_currency_technical_pending'] = setdr_currency_technical_pendingbc856,
        codeStates['dr_currency_technical_pendingbc856'] = dr_currency_technical_pendingbc856Props,
        codeStates['setdr_currency_technical_pendingbc856'] = setdr_currency_technical_pendingbc856Props,
        codeStates['dr_amount_technical_pending'] = dr_amount_technical_pending5e6cc,
        codeStates['setdr_amount_technical_pending'] = setdr_amount_technical_pending5e6cc,
        codeStates['dr_amount_technical_pending5e6cc'] = dr_amount_technical_pending5e6ccProps,
        codeStates['setdr_amount_technical_pending5e6cc'] = setdr_amount_technical_pending5e6ccProps,
        codeStates['cr_account_technical_pending'] = cr_account_technical_pending3c4aa,
        codeStates['setcr_account_technical_pending'] = setcr_account_technical_pending3c4aa,
        codeStates['cr_account_technical_pending3c4aa'] = cr_account_technical_pending3c4aaProps,
        codeStates['setcr_account_technical_pending3c4aa'] = setcr_account_technical_pending3c4aaProps,
        codeStates['cr_name_technical_pending'] = cr_name_technical_pending1bc34,
        codeStates['setcr_name_technical_pending'] = setcr_name_technical_pending1bc34,
        codeStates['cr_name_technical_pending1bc34'] = cr_name_technical_pending1bc34Props,
        codeStates['setcr_name_technical_pending1bc34'] = setcr_name_technical_pending1bc34Props,
        codeStates['cr_currency_technical_pending'] = cr_currency_technical_pending78349,
        codeStates['setcr_currency_technical_pending'] = setcr_currency_technical_pending78349,
        codeStates['cr_currency_technical_pending78349'] = cr_currency_technical_pending78349Props,
        codeStates['setcr_currency_technical_pending78349'] = setcr_currency_technical_pending78349Props,
        codeStates['cr_amount_technical_pending'] = cr_amount_technical_pending738a2,
        codeStates['setcr_amount_technical_pending'] = setcr_amount_technical_pending738a2,
        codeStates['cr_amount_technical_pending738a2'] = cr_amount_technical_pending738a2Props,
        codeStates['setcr_amount_technical_pending738a2'] = setcr_amount_technical_pending738a2Props,
        codeStates['uuid_technical_pending'] = uuid_technical_pendingb820e,
        codeStates['setuuid_technical_pending'] = setuuid_technical_pendingb820e,
        codeStates['uuid_technical_pendingb820e'] = uuid_technical_pendingb820eProps,
        codeStates['setuuid_technical_pendingb820e'] = setuuid_technical_pendingb820eProps,
        codeStates['tech_pending_mk_reject_btn'] = tech_pending_mk_reject_btn432a8,
        codeStates['settech_pending_mk_reject_btn'] = settech_pending_mk_reject_btn432a8,
        codeStates['tech_pending_mk_reject_btn432a8'] = tech_pending_mk_reject_btn432a8Props,
        codeStates['settech_pending_mk_reject_btn432a8'] = settech_pending_mk_reject_btn432a8Props,
        codeStates['tech_pending_mk_retry_btn'] = tech_pending_mk_retry_btn5f5cf,
        codeStates['settech_pending_mk_retry_btn'] = settech_pending_mk_retry_btn5f5cf,
        codeStates['tech_pending_mk_retry_btn5f5cf'] = tech_pending_mk_retry_btn5f5cfProps,
        codeStates['settech_pending_mk_retry_btn5f5cf'] = settech_pending_mk_retry_btn5f5cfProps,
        codeStates['tech_pending_chk_approve_btn'] = tech_pending_chk_approve_btnc932b,
        codeStates['settech_pending_chk_approve_btn'] = settech_pending_chk_approve_btnc932b,
        codeStates['tech_pending_chk_approve_btnc932b'] = tech_pending_chk_approve_btnc932bProps,
        codeStates['settech_pending_chk_approve_btnc932b'] = settech_pending_chk_approve_btnc932bProps,
        codeStates['tech_pending_chk_reject_btn'] = tech_pending_chk_reject_btn2ef0c,
        codeStates['settech_pending_chk_reject_btn'] = settech_pending_chk_reject_btn2ef0c,
        codeStates['tech_pending_chk_reject_btn2ef0c'] = tech_pending_chk_reject_btn2ef0cProps,
        codeStates['settech_pending_chk_reject_btn2ef0c'] = settech_pending_chk_reject_btn2ef0cProps,
        codeStates['tech_pending_mk_ip_return_btn'] = tech_pending_mk_ip_return_btn3d651,
        codeStates['settech_pending_mk_ip_return_btn'] = settech_pending_mk_ip_return_btn3d651,
        codeStates['tech_pending_mk_ip_return_btn3d651'] = tech_pending_mk_ip_return_btn3d651Props,
        codeStates['settech_pending_mk_ip_return_btn3d651'] = settech_pending_mk_ip_return_btn3d651Props,
        codeStates['tech_pending_chk_ip_verify_return_btn'] = tech_pending_chk_ip_verify_return_btn54b4c,
        codeStates['settech_pending_chk_ip_verify_return_btn'] = settech_pending_chk_ip_verify_return_btn54b4c,
        codeStates['tech_pending_chk_ip_verify_return_btn54b4c'] = tech_pending_chk_ip_verify_return_btn54b4cProps,
        codeStates['settech_pending_chk_ip_verify_return_btn54b4c'] = settech_pending_chk_ip_verify_return_btn54b4cProps,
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
      customCode = codeExecution(allCode,codeStates);
      return customCode;
    }

  }


  const technical_pending_table84f30Ref = useRef<any>(null);
  const handleClearSearch = () => {
    technical_pending_table84f30Ref.current?.setSearchParams();
    technical_pending_table84f30Ref.current?.handleSearch({});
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
        !Array.isArray(technical_pending_table84f30) &&
        Object.keys(technical_pending_table84f30)?.length > 0
      ) {
        settechnical_pending_table84f30({})
        settechnical_pending_table84f30Props((pre: any) => ({ ...pre, scanQueue: [], scanIndex: 0 }))
      }
    } else prevRefreshRef.current = true
  }, [technical_pending_table84f30Props?.refresh])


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
        gridRow: '1 / 144',
      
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
          settransactionproduct_v1((pre:any)=>({...pre,_selectedGroup_:"technical_pending_table"}))
        }}
    >
      <div className='flex flex-col h-full w-full min-w-0 overflow-auto'>
        <div className='flex flex-1 w-full min-h-0'>
       {<Tabletechnical_pending_table headerButtonsRenders={renderBUttons}
        tableData={tableData} setTableData={setTableData} lockedData={lockedData} setLockedData={setLockedData}  primaryTableData={primaryTableData} setPrimaryTableData={setPrimaryTableData}  refetch={refetch} setRefetch={setRefetch} encryptionFlagCompData={encryptionFlagCompData} paginationDetails={paginationDetails} open={open} setOpen={setOpen} ref={technical_pending_table84f30Ref} ButtonGoRuleData={ButtonGoRuleData} setButtonGoRuleData ={setButtonGoRuleData} setIsProcessing={setIsProcessing} groupData={groupData} controlData={controlData}/>}
      </div>
      </div>
    </div>
 )
}

export default Grouptechnical_pending_table
