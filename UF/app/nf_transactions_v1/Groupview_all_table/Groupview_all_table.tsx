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
import Tableview_all_table  from './Tableview_all_table';  
import { useInfoMsg } from "@/app/components/infoMsgHandler";
import { useGlobal } from '@/context/GlobalContext'
import { TotalContext, TotalContextProps } from '@/app/globalContext';
import { useTheme } from '@/hooks/useTheme';


const Groupview_all_table = ({lockedData={},setLockedData,primaryTableData={},tableData=[],setTableData, setPrimaryTableData,checkToAdd,setCheckToAdd,refetch,setRefetch,encryptionFlagPageData, nodeData, setNodeData,paginationDetails,isFormOpen=false,setIsProcessing, groupData: groupDataProp={}, controlData: controlDataProp={}}:any)=> {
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
  const {dfd_nftransaction_v1Props, setdfd_nftransaction_v1Props} = useContext(TotalContext) as TotalContextProps;
  const {dfd_journey_v1Props, setdfd_journey_v1Props} = useContext(TotalContext) as TotalContextProps;
  const {dfd_nfviewalltransaction_v1Props, setdfd_nfviewalltransaction_v1Props} = useContext(TotalContext) as TotalContextProps;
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
      "uuid_view_all",
      "dr_account_view_all",
      "dr_name_view_all",
      "cr_account_view_all",
      "cr_name_view_all",
      "cr_currency_view_all",
      "cr_amount_view_all",
      "message_code_view_all",
      "tran_date_view_all"
    ],
    "allowedGroups": [
      "canvas",
      "tran_main_group",
      "tran_tab_group",
      "view_all_tab",
      "view_all_table",
      "view_all_journey_group",
      "cancel_equest_camt055_tab",
      "cancel_request_camt055_table",
      "cancel_request_camt055_journey_group",
      "inves_req_camt110_tab",
      "inves_req_camt110_table",
      "inves_req_camt110_journey_group",
      "investigation_response_camt111_tab",
      "inves_res_camt111_table",
      "inves_res_camt111_journey_group"
    ],
    "blockedControls": [
      "channel_name_view_all"
    ],
    "readOnlyControls": []
  },
  "Operational Officer": {
    "allowedControls": [
      "uuid_view_all",
      "dr_account_view_all",
      "dr_name_view_all",
      "cr_account_view_all",
      "cr_name_view_all",
      "cr_currency_view_all",
      "cr_amount_view_all",
      "message_code_view_all",
      "tran_date_view_all"
    ],
    "allowedGroups": [
      "canvas",
      "tran_main_group",
      "tran_tab_group",
      "view_all_tab",
      "view_all_table",
      "view_all_journey_group",
      "cancel_equest_camt055_tab",
      "cancel_request_camt055_table",
      "cancel_request_camt055_journey_group",
      "inves_req_camt110_tab",
      "inves_req_camt110_table",
      "inves_req_camt110_journey_group",
      "investigation_response_camt111_tab",
      "inves_res_camt111_table",
      "inves_res_camt111_journey_group"
    ],
    "blockedControls": [
      "channel_name_view_all"
    ],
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
  const {tran_main_group9581a, settran_main_group9581a}= useContext(TotalContext) as TotalContextProps;
  const {tran_main_group9581aProps, settran_main_group9581aProps}= useContext(TotalContext) as TotalContextProps;
  const {tran_tab_group2a929, settran_tab_group2a929}= useContext(TotalContext) as TotalContextProps;
  const {tran_tab_group2a929Props, settran_tab_group2a929Props}= useContext(TotalContext) as TotalContextProps;
  const {view_all_tab9a177, setview_all_tab9a177}= useContext(TotalContext) as TotalContextProps;
  const {view_all_tab9a177Props, setview_all_tab9a177Props}= useContext(TotalContext) as TotalContextProps;
  const {view_all_tableccb40, setview_all_tableccb40}= useContext(TotalContext) as TotalContextProps;
  const {view_all_tableccb40Props, setview_all_tableccb40Props}= useContext(TotalContext) as TotalContextProps;
  const {channel_name_view_alle4831, setchannel_name_view_alle4831}= useContext(TotalContext) as TotalContextProps;
  const {channel_name_view_alle4831Props, setchannel_name_view_alle4831Props}= useContext(TotalContext) as TotalContextProps;
  const {uuid_view_all17e51, setuuid_view_all17e51}= useContext(TotalContext) as TotalContextProps;
  const {uuid_view_all17e51Props, setuuid_view_all17e51Props}= useContext(TotalContext) as TotalContextProps;
  const {dr_account_view_alleb786, setdr_account_view_alleb786}= useContext(TotalContext) as TotalContextProps;
  const {dr_account_view_alleb786Props, setdr_account_view_alleb786Props}= useContext(TotalContext) as TotalContextProps;
  const {dr_name_view_all418a1, setdr_name_view_all418a1}= useContext(TotalContext) as TotalContextProps;
  const {dr_name_view_all418a1Props, setdr_name_view_all418a1Props}= useContext(TotalContext) as TotalContextProps;
  const {cr_account_view_alle3b47, setcr_account_view_alle3b47}= useContext(TotalContext) as TotalContextProps;
  const {cr_account_view_alle3b47Props, setcr_account_view_alle3b47Props}= useContext(TotalContext) as TotalContextProps;
  const {cr_name_view_alld92c9, setcr_name_view_alld92c9}= useContext(TotalContext) as TotalContextProps;
  const {cr_name_view_alld92c9Props, setcr_name_view_alld92c9Props}= useContext(TotalContext) as TotalContextProps;
  const {cr_currency_view_all459b1, setcr_currency_view_all459b1}= useContext(TotalContext) as TotalContextProps;
  const {cr_currency_view_all459b1Props, setcr_currency_view_all459b1Props}= useContext(TotalContext) as TotalContextProps;
  const {cr_amount_view_all511fd, setcr_amount_view_all511fd}= useContext(TotalContext) as TotalContextProps;
  const {cr_amount_view_all511fdProps, setcr_amount_view_all511fdProps}= useContext(TotalContext) as TotalContextProps;
  const {message_code_view_all346ce, setmessage_code_view_all346ce}= useContext(TotalContext) as TotalContextProps;
  const {message_code_view_all346ceProps, setmessage_code_view_all346ceProps}= useContext(TotalContext) as TotalContextProps;
  const {tran_date_view_all4223e, settran_date_view_all4223e}= useContext(TotalContext) as TotalContextProps;
  const {tran_date_view_all4223eProps, settran_date_view_all4223eProps}= useContext(TotalContext) as TotalContextProps;
  const {view_all_journey_groupca47a, setview_all_journey_groupca47a}= useContext(TotalContext) as TotalContextProps;
  const {view_all_journey_groupca47aProps, setview_all_journey_groupca47aProps}= useContext(TotalContext) as TotalContextProps;
  const {cancel_equest_camt055_tabf8dc6, setcancel_equest_camt055_tabf8dc6}= useContext(TotalContext) as TotalContextProps;
  const {cancel_equest_camt055_tabf8dc6Props, setcancel_equest_camt055_tabf8dc6Props}= useContext(TotalContext) as TotalContextProps;
  const {cancel_request_camt055_table9e976, setcancel_request_camt055_table9e976}= useContext(TotalContext) as TotalContextProps;
  const {cancel_request_camt055_table9e976Props, setcancel_request_camt055_table9e976Props}= useContext(TotalContext) as TotalContextProps;
  const {cancel_request_camt055_journey_groupd18a2, setcancel_request_camt055_journey_groupd18a2}= useContext(TotalContext) as TotalContextProps;
  const {cancel_request_camt055_journey_groupd18a2Props, setcancel_request_camt055_journey_groupd18a2Props}= useContext(TotalContext) as TotalContextProps;
  const {inves_req_camt110_tab81869, setinves_req_camt110_tab81869}= useContext(TotalContext) as TotalContextProps;
  const {inves_req_camt110_tab81869Props, setinves_req_camt110_tab81869Props}= useContext(TotalContext) as TotalContextProps;
  const {inves_req_camt110_tablefa00e, setinves_req_camt110_tablefa00e}= useContext(TotalContext) as TotalContextProps;
  const {inves_req_camt110_tablefa00eProps, setinves_req_camt110_tablefa00eProps}= useContext(TotalContext) as TotalContextProps;
  const {inves_req_camt110_journey_groupca738, setinves_req_camt110_journey_groupca738}= useContext(TotalContext) as TotalContextProps;
  const {inves_req_camt110_journey_groupca738Props, setinves_req_camt110_journey_groupca738Props}= useContext(TotalContext) as TotalContextProps;
  const {investigation_response_camt111_tabf6177, setinvestigation_response_camt111_tabf6177}= useContext(TotalContext) as TotalContextProps;
  const {investigation_response_camt111_tabf6177Props, setinvestigation_response_camt111_tabf6177Props}= useContext(TotalContext) as TotalContextProps;
  const {inves_res_camt111_table0f401, setinves_res_camt111_table0f401}= useContext(TotalContext) as TotalContextProps;
  const {inves_res_camt111_table0f401Props, setinves_res_camt111_table0f401Props}= useContext(TotalContext) as TotalContextProps;
  const {inves_res_camt111_journey_group785d4, setinves_res_camt111_journey_group785d4}= useContext(TotalContext) as TotalContextProps;
  const {inves_res_camt111_journey_group785d4Props, setinves_res_camt111_journey_group785d4Props}= useContext(TotalContext) as TotalContextProps;
  //////////////
  const [ruleData,setRuleData]=useState<any>([])
  const [open, setOpen] = React.useState(false);
  const {nftransactionproduct_v1, setnftransactionproduct_v1} = useContext(TotalContext) as TotalContextProps;
  const checkOrchestrationData = async (): Promise<{ groupData: any; controlData: any }> => {
  if (Object.keys(groupData).length > 0) {
    return { groupData, controlData } 
  };
  const data: any = await fetchBatchData(
    'CK:CT005:FNGK:AF:FNK:UF-UFW:CATK:GSS:AFGK:SMX:AFK:nfTransactionProduct:AFVK:v1',
    [user],
    'GroupViewAllTable',
    token
  );
    const resolved = { groupData: data.groupData || {}, controlData: data.controlData || {} };
    setGroupData(resolved.groupData);
    setControlData(resolved.controlData);
    return resolved;
  };
  async function securityCheck() {
  const { groupData: currentGroupData } = await checkOrchestrationData();
  let orchestrationData:any = getGroupOrchestrationData(currentGroupData, "d217423c7af7c0f175a0312233accb40");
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
    setview_all_tableccb40Props((pre:any)=>({...pre,isHaveRule:true}))
    let schemaFlag:any = evaluateDecisionTable(orchestrationData?.data?.rule.nodes,{},{...decodedTokenObj});
    if (schemaFlag.output) {
      setShowFlag(schemaFlag.output.toLowerCase());
    }else{
      setShowFlag("")
    }
  }
    
  /////////////
    if(orchestrationData?.data?.readableControls.includes("channel_name_view_all")){
        setchannel_name_view_alle4831((pre:any)=>({...pre,isDisabled:true}));

    }else
    {
        if(channel_name_view_alle4831?.isDisabled==null)
      {
        setchannel_name_view_alle4831((pre:any)=>({...pre,isDisabled:false}));
      }
    }
    if(orchestrationData?.data?.readableControls.includes("uuid_view_all")){
        setuuid_view_all17e51((pre:any)=>({...pre,isDisabled:true}));

    }else
    {
        if(uuid_view_all17e51?.isDisabled==null)
      {
        setuuid_view_all17e51((pre:any)=>({...pre,isDisabled:false}));
      }
    }
    if(orchestrationData?.data?.readableControls.includes("dr_account_view_all")){
        setdr_account_view_alleb786((pre:any)=>({...pre,isDisabled:true}));

    }else
    {
        if(dr_account_view_alleb786?.isDisabled==null)
      {
        setdr_account_view_alleb786((pre:any)=>({...pre,isDisabled:false}));
      }
    }
    if(orchestrationData?.data?.readableControls.includes("dr_name_view_all")){
        setdr_name_view_all418a1((pre:any)=>({...pre,isDisabled:true}));

    }else
    {
        if(dr_name_view_all418a1?.isDisabled==null)
      {
        setdr_name_view_all418a1((pre:any)=>({...pre,isDisabled:false}));
      }
    }
    if(orchestrationData?.data?.readableControls.includes("cr_account_view_all")){
        setcr_account_view_alle3b47((pre:any)=>({...pre,isDisabled:true}));

    }else
    {
        if(cr_account_view_alle3b47?.isDisabled==null)
      {
        setcr_account_view_alle3b47((pre:any)=>({...pre,isDisabled:false}));
      }
    }
    if(orchestrationData?.data?.readableControls.includes("cr_name_view_all")){
        setcr_name_view_alld92c9((pre:any)=>({...pre,isDisabled:true}));

    }else
    {
        if(cr_name_view_alld92c9?.isDisabled==null)
      {
        setcr_name_view_alld92c9((pre:any)=>({...pre,isDisabled:false}));
      }
    }
    if(orchestrationData?.data?.readableControls.includes("cr_currency_view_all")){
        setcr_currency_view_all459b1((pre:any)=>({...pre,isDisabled:true}));

    }else
    {
        if(cr_currency_view_all459b1?.isDisabled==null)
      {
        setcr_currency_view_all459b1((pre:any)=>({...pre,isDisabled:false}));
      }
    }
    if(orchestrationData?.data?.readableControls.includes("cr_amount_view_all")){
        setcr_amount_view_all511fd((pre:any)=>({...pre,isDisabled:true}));

    }else
    {
        if(cr_amount_view_all511fd?.isDisabled==null)
      {
        setcr_amount_view_all511fd((pre:any)=>({...pre,isDisabled:false}));
      }
    }
    if(orchestrationData?.data?.readableControls.includes("message_code_view_all")){
        setmessage_code_view_all346ce((pre:any)=>({...pre,isDisabled:true}));

    }else
    {
        if(message_code_view_all346ce?.isDisabled==null)
      {
        setmessage_code_view_all346ce((pre:any)=>({...pre,isDisabled:false}));
      }
    }
    if(orchestrationData?.data?.readableControls.includes("tran_date_view_all")){
        settran_date_view_all4223e((pre:any)=>({...pre,isDisabled:true}));

    }else
    {
        if(tran_date_view_all4223e?.isDisabled==null)
      {
        settran_date_view_all4223e((pre:any)=>({...pre,isDisabled:false}));
      }
    }
  //////////////
  }

  // Trigger value left over from a previous visit; it must not be re-applied on mount
  const stateEnableDisableTriggerRef = useRef(view_all_tableccb40Props?.enableDisableTrigger);

  // Clear any enable/disable state left over from a previous visit (e.g. tab switch)
  useEffect(() => {
    setview_all_tableccb40Props((pre:any)=>({...pre, isDisabled:false, enableDisableTrigger:undefined}));
       setchannel_name_view_alle4831((pre:any)=>({...pre,isDisabled:null}));
       setuuid_view_all17e51((pre:any)=>({...pre,isDisabled:null}));
       setdr_account_view_alleb786((pre:any)=>({...pre,isDisabled:null}));
       setdr_name_view_all418a1((pre:any)=>({...pre,isDisabled:null}));
       setcr_account_view_alle3b47((pre:any)=>({...pre,isDisabled:null}));
       setcr_name_view_alld92c9((pre:any)=>({...pre,isDisabled:null}));
       setcr_currency_view_all459b1((pre:any)=>({...pre,isDisabled:null}));
       setcr_amount_view_all511fd((pre:any)=>({...pre,isDisabled:null}));
       setmessage_code_view_all346ce((pre:any)=>({...pre,isDisabled:null}));
       settran_date_view_all4223e((pre:any)=>({...pre,isDisabled:null}));
  }, []);

  //////////Disable/Enable controls based on Events
  useEffect(() => {
  // Skip when no enable or disable action has happened yet (keeps the security readOnly settings),
  // or when the trigger is the stale one from a previous visit (e.g. tab switch)
  const trigger = view_all_tableccb40Props?.enableDisableTrigger;
  if (trigger == null || trigger === stateEnableDisableTriggerRef.current) return;

  const disabled = view_all_tableccb40Props?.isDisabled === true;
      setchannel_name_view_alle4831((pre:any)=>({...pre,isDisabled:disabled}));
      setuuid_view_all17e51((pre:any)=>({...pre,isDisabled:disabled}));
      setdr_account_view_alleb786((pre:any)=>({...pre,isDisabled:disabled}));
      setdr_name_view_all418a1((pre:any)=>({...pre,isDisabled:disabled}));
      setcr_account_view_alle3b47((pre:any)=>({...pre,isDisabled:disabled}));
      setcr_name_view_alld92c9((pre:any)=>({...pre,isDisabled:disabled}));
      setcr_currency_view_all459b1((pre:any)=>({...pre,isDisabled:disabled}));
      setcr_amount_view_all511fd((pre:any)=>({...pre,isDisabled:disabled}));
      setmessage_code_view_all346ce((pre:any)=>({...pre,isDisabled:disabled}));
      settran_date_view_all4223e((pre:any)=>({...pre,isDisabled:disabled}));
},[view_all_tableccb40Props?.isDisabled, view_all_tableccb40Props?.enableDisableTrigger])


  async function subscreenCheck() {
  const { groupData: currentGroupData } = await checkOrchestrationData();
  let orchestrationData:any = getGroupOrchestrationData(currentGroupData, "d217423c7af7c0f175a0312233accb40");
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
        codeStates['tran_main_group'] = tran_main_group9581a,
        codeStates['settran_main_group'] = settran_main_group9581a,
        codeStates['tran_main_group9581a'] = tran_main_group9581aProps,
        codeStates['settran_main_group9581a'] = settran_main_group9581aProps,
        codeStates['tran_tab_group'] = tran_tab_group2a929,
        codeStates['settran_tab_group'] = settran_tab_group2a929,
        codeStates['tran_tab_group2a929'] = tran_tab_group2a929Props,
        codeStates['settran_tab_group2a929'] = settran_tab_group2a929Props,
        codeStates['view_all_tab'] = view_all_tab9a177,
        codeStates['setview_all_tab'] = setview_all_tab9a177,
        codeStates['view_all_tab9a177'] = view_all_tab9a177Props,
        codeStates['setview_all_tab9a177'] = setview_all_tab9a177Props,
        codeStates['view_all_table'] = view_all_tableccb40,
        codeStates['setview_all_table'] = setview_all_tableccb40,
        codeStates['view_all_tableccb40'] = view_all_tableccb40Props,
        codeStates['setview_all_tableccb40'] = setview_all_tableccb40Props,
        codeStates['channel_name_view_all'] = channel_name_view_alle4831,
        codeStates['setchannel_name_view_all'] = setchannel_name_view_alle4831,
        codeStates['channel_name_view_alle4831'] = channel_name_view_alle4831Props,
        codeStates['setchannel_name_view_alle4831'] = setchannel_name_view_alle4831Props,
        codeStates['uuid_view_all'] = uuid_view_all17e51,
        codeStates['setuuid_view_all'] = setuuid_view_all17e51,
        codeStates['uuid_view_all17e51'] = uuid_view_all17e51Props,
        codeStates['setuuid_view_all17e51'] = setuuid_view_all17e51Props,
        codeStates['dr_account_view_all'] = dr_account_view_alleb786,
        codeStates['setdr_account_view_all'] = setdr_account_view_alleb786,
        codeStates['dr_account_view_alleb786'] = dr_account_view_alleb786Props,
        codeStates['setdr_account_view_alleb786'] = setdr_account_view_alleb786Props,
        codeStates['dr_name_view_all'] = dr_name_view_all418a1,
        codeStates['setdr_name_view_all'] = setdr_name_view_all418a1,
        codeStates['dr_name_view_all418a1'] = dr_name_view_all418a1Props,
        codeStates['setdr_name_view_all418a1'] = setdr_name_view_all418a1Props,
        codeStates['cr_account_view_all'] = cr_account_view_alle3b47,
        codeStates['setcr_account_view_all'] = setcr_account_view_alle3b47,
        codeStates['cr_account_view_alle3b47'] = cr_account_view_alle3b47Props,
        codeStates['setcr_account_view_alle3b47'] = setcr_account_view_alle3b47Props,
        codeStates['cr_name_view_all'] = cr_name_view_alld92c9,
        codeStates['setcr_name_view_all'] = setcr_name_view_alld92c9,
        codeStates['cr_name_view_alld92c9'] = cr_name_view_alld92c9Props,
        codeStates['setcr_name_view_alld92c9'] = setcr_name_view_alld92c9Props,
        codeStates['cr_currency_view_all'] = cr_currency_view_all459b1,
        codeStates['setcr_currency_view_all'] = setcr_currency_view_all459b1,
        codeStates['cr_currency_view_all459b1'] = cr_currency_view_all459b1Props,
        codeStates['setcr_currency_view_all459b1'] = setcr_currency_view_all459b1Props,
        codeStates['cr_amount_view_all'] = cr_amount_view_all511fd,
        codeStates['setcr_amount_view_all'] = setcr_amount_view_all511fd,
        codeStates['cr_amount_view_all511fd'] = cr_amount_view_all511fdProps,
        codeStates['setcr_amount_view_all511fd'] = setcr_amount_view_all511fdProps,
        codeStates['message_code_view_all'] = message_code_view_all346ce,
        codeStates['setmessage_code_view_all'] = setmessage_code_view_all346ce,
        codeStates['message_code_view_all346ce'] = message_code_view_all346ceProps,
        codeStates['setmessage_code_view_all346ce'] = setmessage_code_view_all346ceProps,
        codeStates['tran_date_view_all'] = tran_date_view_all4223e,
        codeStates['settran_date_view_all'] = settran_date_view_all4223e,
        codeStates['tran_date_view_all4223e'] = tran_date_view_all4223eProps,
        codeStates['settran_date_view_all4223e'] = settran_date_view_all4223eProps,
        codeStates['view_all_journey_group'] = view_all_journey_groupca47a,
        codeStates['setview_all_journey_group'] = setview_all_journey_groupca47a,
        codeStates['view_all_journey_groupca47a'] = view_all_journey_groupca47aProps,
        codeStates['setview_all_journey_groupca47a'] = setview_all_journey_groupca47aProps,
        codeStates['cancel_equest_camt055_tab'] = cancel_equest_camt055_tabf8dc6,
        codeStates['setcancel_equest_camt055_tab'] = setcancel_equest_camt055_tabf8dc6,
        codeStates['cancel_equest_camt055_tabf8dc6'] = cancel_equest_camt055_tabf8dc6Props,
        codeStates['setcancel_equest_camt055_tabf8dc6'] = setcancel_equest_camt055_tabf8dc6Props,
        codeStates['cancel_request_camt055_table'] = cancel_request_camt055_table9e976,
        codeStates['setcancel_request_camt055_table'] = setcancel_request_camt055_table9e976,
        codeStates['cancel_request_camt055_table9e976'] = cancel_request_camt055_table9e976Props,
        codeStates['setcancel_request_camt055_table9e976'] = setcancel_request_camt055_table9e976Props,
        codeStates['cancel_request_camt055_journey_group'] = cancel_request_camt055_journey_groupd18a2,
        codeStates['setcancel_request_camt055_journey_group'] = setcancel_request_camt055_journey_groupd18a2,
        codeStates['cancel_request_camt055_journey_groupd18a2'] = cancel_request_camt055_journey_groupd18a2Props,
        codeStates['setcancel_request_camt055_journey_groupd18a2'] = setcancel_request_camt055_journey_groupd18a2Props,
        codeStates['inves_req_camt110_tab'] = inves_req_camt110_tab81869,
        codeStates['setinves_req_camt110_tab'] = setinves_req_camt110_tab81869,
        codeStates['inves_req_camt110_tab81869'] = inves_req_camt110_tab81869Props,
        codeStates['setinves_req_camt110_tab81869'] = setinves_req_camt110_tab81869Props,
        codeStates['inves_req_camt110_table'] = inves_req_camt110_tablefa00e,
        codeStates['setinves_req_camt110_table'] = setinves_req_camt110_tablefa00e,
        codeStates['inves_req_camt110_tablefa00e'] = inves_req_camt110_tablefa00eProps,
        codeStates['setinves_req_camt110_tablefa00e'] = setinves_req_camt110_tablefa00eProps,
        codeStates['inves_req_camt110_journey_group'] = inves_req_camt110_journey_groupca738,
        codeStates['setinves_req_camt110_journey_group'] = setinves_req_camt110_journey_groupca738,
        codeStates['inves_req_camt110_journey_groupca738'] = inves_req_camt110_journey_groupca738Props,
        codeStates['setinves_req_camt110_journey_groupca738'] = setinves_req_camt110_journey_groupca738Props,
        codeStates['investigation_response_camt111_tab'] = investigation_response_camt111_tabf6177,
        codeStates['setinvestigation_response_camt111_tab'] = setinvestigation_response_camt111_tabf6177,
        codeStates['investigation_response_camt111_tabf6177'] = investigation_response_camt111_tabf6177Props,
        codeStates['setinvestigation_response_camt111_tabf6177'] = setinvestigation_response_camt111_tabf6177Props,
        codeStates['inves_res_camt111_table'] = inves_res_camt111_table0f401,
        codeStates['setinves_res_camt111_table'] = setinves_res_camt111_table0f401,
        codeStates['inves_res_camt111_table0f401'] = inves_res_camt111_table0f401Props,
        codeStates['setinves_res_camt111_table0f401'] = setinves_res_camt111_table0f401Props,
        codeStates['inves_res_camt111_journey_group'] = inves_res_camt111_journey_group785d4,
        codeStates['setinves_res_camt111_journey_group'] = setinves_res_camt111_journey_group785d4,
        codeStates['inves_res_camt111_journey_group785d4'] = inves_res_camt111_journey_group785d4Props,
        codeStates['setinves_res_camt111_journey_group785d4'] = setinves_res_camt111_journey_group785d4Props,
      customCode = codeExecution(allCode,codeStates);
      return customCode;
    }

  }


  const view_all_tableccb40Ref = useRef<any>(null);
  const handleClearSearch = () => {
    view_all_tableccb40Ref.current?.setSearchParams();
    view_all_tableccb40Ref.current?.handleSearch({});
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
        !Array.isArray(view_all_tableccb40) &&
        Object.keys(view_all_tableccb40)?.length > 0
      ) {
        setview_all_tableccb40({})
        setview_all_tableccb40Props((pre: any) => ({ ...pre, scanQueue: [], scanIndex: 0 }))
      }
    } else prevRefreshRef.current = true
  }, [view_all_tableccb40Props?.refresh])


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
        gridColumn: '1 / 20',
        gridRow: '1 / 193',
      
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
          setnftransactionproduct_v1((pre:any)=>({...pre,_selectedGroup_:"view_all_table"}))
        }}
    >
      <div className='flex flex-col h-full w-full min-w-0 overflow-auto'>
        <div className='flex flex-1 w-full min-h-0'>
       {<Tableview_all_table headerButtonsRenders={renderBUttons}
        tableData={tableData} setTableData={setTableData} lockedData={lockedData} setLockedData={setLockedData}  primaryTableData={primaryTableData} setPrimaryTableData={setPrimaryTableData}  refetch={refetch} setRefetch={setRefetch} encryptionFlagCompData={encryptionFlagCompData} paginationDetails={paginationDetails} open={open} setOpen={setOpen} ref={view_all_tableccb40Ref} ButtonGoRuleData={ButtonGoRuleData} setButtonGoRuleData ={setButtonGoRuleData} setIsProcessing={setIsProcessing} groupData={groupData} controlData={controlData}/>}
      </div>
      </div>
    </div>
 )
}

export default Groupview_all_table
