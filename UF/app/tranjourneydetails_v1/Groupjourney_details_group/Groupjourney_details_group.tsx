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
import Dividerdivider_top  from "./Dividerdivider_top";
import Texttransaction_date_time_label  from "./Texttransaction_date_time_label";
import Textprocessed_by_label  from "./Textprocessed_by_label";
import Texttrs_created_date  from "./Texttrs_created_date";
import Textprocessing_system  from "./Textprocessing_system";
import Textcurrency_label  from "./Textcurrency_label";
import Textamount_label  from "./Textamount_label";
import Textdr_currency  from "./Textdr_currency";
import Textdr_amount  from "./Textdr_amount";
import Textdebit_account_label  from "./Textdebit_account_label";
import Textprocess_status_label  from "./Textprocess_status_label";
import Textdr_account  from "./Textdr_account";
import Texttrs_process_status  from "./Texttrs_process_status";
import Textcredit_account_label  from "./Textcredit_account_label";
import Textstatus_label  from "./Textstatus_label";
import Textcr_account  from "./Textcr_account";
import Texttrs_status  from "./Texttrs_status";
import Dividerdivider_bottom  from "./Dividerdivider_bottom";
import Buttonview_msg_data_btn  from "./Buttonview_msg_data_btn";
import Buttonview_tran_log_btn  from "./Buttonview_tran_log_btn";
import { useInfoMsg } from "@/app/components/infoMsgHandler";
import { useGlobal } from '@/context/GlobalContext'
import { TotalContext, TotalContextProps } from '@/app/globalContext';
import { useTheme } from '@/hooks/useTheme';


const Groupjourney_details_group = ({lockedData={},setLockedData,primaryTableData={},tableData=[],setTableData, setPrimaryTableData,checkToAdd,setCheckToAdd,refetch,setRefetch,encryptionFlagPageData, nodeData, setNodeData,paginationDetails,isFormOpen=false,setIsProcessing, groupData: groupDataProp={}, controlData: controlDataProp={}}:any)=> {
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
  let code:any = `
if("response_data" in journey_details_group && journey_details_group.response_data  !=null && journey_details_group.response_data  !=undefined)
{
    setview_tran_log_btn((pre)=>({
    ...pre,isDisabled:false
    }))
}

if("request_data" in journey_details_group && journey_details_group.request_data  !=null && journey_details_group.request_data  !=undefined)
{
    setview_tran_log_btn((pre)=>({
    ...pre,isDisabled:false
    }))
}
if("message_data" in journey_details_group && journey_details_group.message_data  !=null && journey_details_group.message_data  !=undefined)
{
    setview_msg_data_btn((pre)=>({
    ...pre,isDisabled:false
    }))
}`;
  let idx = "";
  let item = "";
  const { isDark, isHighContrast, bgStyle, textStyle } = useTheme();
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
      "divider_top",
      "transaction_date_time_label",
      "processed_by_label",
      "trs_created_date",
      "processing_system",
      "currency_label",
      "amount_label",
      "dr_currency",
      "dr_amount",
      "debit_account_label",
      "process_status_label",
      "dr_account",
      "trs_process_status",
      "credit_account_label",
      "status_label",
      "cr_account",
      "trs_status",
      "divider_bottom",
      "view_msg_data_btn",
      "view_tran_log_btn"
    ],
    "allowedGroups": [
      "canvas",
      "journey_details_group"
    ],
    "blockedControls": [],
    "readOnlyControls": [
      "view_msg_data_btn",
      "view_tran_log_btn"
    ]
  },
  "Operational Officer": {
    "allowedControls": [
      "divider_top",
      "transaction_date_time_label",
      "processed_by_label",
      "trs_created_date",
      "processing_system",
      "currency_label",
      "amount_label",
      "dr_currency",
      "dr_amount",
      "debit_account_label",
      "process_status_label",
      "dr_account",
      "trs_process_status",
      "credit_account_label",
      "status_label",
      "cr_account",
      "trs_status",
      "divider_bottom",
      "view_msg_data_btn",
      "view_tran_log_btn"
    ],
    "allowedGroups": [
      "canvas",
      "journey_details_group"
    ],
    "blockedControls": [],
    "readOnlyControls": [
      "view_msg_data_btn",
      "view_tran_log_btn"
    ]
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
  const {journey_details_groupd9a0e, setjourney_details_groupd9a0e}= useContext(TotalContext) as TotalContextProps;
  const {journey_details_groupd9a0eProps, setjourney_details_groupd9a0eProps}= useContext(TotalContext) as TotalContextProps;
  const {divider_tope6917, setdivider_tope6917}= useContext(TotalContext) as TotalContextProps;
  const {divider_tope6917Props, setdivider_tope6917Props}= useContext(TotalContext) as TotalContextProps;
  const {transaction_date_time_label669d7, settransaction_date_time_label669d7}= useContext(TotalContext) as TotalContextProps;
  const {transaction_date_time_label669d7Props, settransaction_date_time_label669d7Props}= useContext(TotalContext) as TotalContextProps;
  const {processed_by_label542e8, setprocessed_by_label542e8}= useContext(TotalContext) as TotalContextProps;
  const {processed_by_label542e8Props, setprocessed_by_label542e8Props}= useContext(TotalContext) as TotalContextProps;
  const {trs_created_date14856, settrs_created_date14856}= useContext(TotalContext) as TotalContextProps;
  const {trs_created_date14856Props, settrs_created_date14856Props}= useContext(TotalContext) as TotalContextProps;
  const {processing_systemd2b69, setprocessing_systemd2b69}= useContext(TotalContext) as TotalContextProps;
  const {processing_systemd2b69Props, setprocessing_systemd2b69Props}= useContext(TotalContext) as TotalContextProps;
  const {currency_labele21ba, setcurrency_labele21ba}= useContext(TotalContext) as TotalContextProps;
  const {currency_labele21baProps, setcurrency_labele21baProps}= useContext(TotalContext) as TotalContextProps;
  const {amount_labelfd725, setamount_labelfd725}= useContext(TotalContext) as TotalContextProps;
  const {amount_labelfd725Props, setamount_labelfd725Props}= useContext(TotalContext) as TotalContextProps;
  const {dr_currency9c8a2, setdr_currency9c8a2}= useContext(TotalContext) as TotalContextProps;
  const {dr_currency9c8a2Props, setdr_currency9c8a2Props}= useContext(TotalContext) as TotalContextProps;
  const {dr_amount01416, setdr_amount01416}= useContext(TotalContext) as TotalContextProps;
  const {dr_amount01416Props, setdr_amount01416Props}= useContext(TotalContext) as TotalContextProps;
  const {debit_account_label3b1b7, setdebit_account_label3b1b7}= useContext(TotalContext) as TotalContextProps;
  const {debit_account_label3b1b7Props, setdebit_account_label3b1b7Props}= useContext(TotalContext) as TotalContextProps;
  const {process_status_labelb6505, setprocess_status_labelb6505}= useContext(TotalContext) as TotalContextProps;
  const {process_status_labelb6505Props, setprocess_status_labelb6505Props}= useContext(TotalContext) as TotalContextProps;
  const {dr_account36b40, setdr_account36b40}= useContext(TotalContext) as TotalContextProps;
  const {dr_account36b40Props, setdr_account36b40Props}= useContext(TotalContext) as TotalContextProps;
  const {trs_process_statusa4262, settrs_process_statusa4262}= useContext(TotalContext) as TotalContextProps;
  const {trs_process_statusa4262Props, settrs_process_statusa4262Props}= useContext(TotalContext) as TotalContextProps;
  const {credit_account_label65c7b, setcredit_account_label65c7b}= useContext(TotalContext) as TotalContextProps;
  const {credit_account_label65c7bProps, setcredit_account_label65c7bProps}= useContext(TotalContext) as TotalContextProps;
  const {status_labelf3713, setstatus_labelf3713}= useContext(TotalContext) as TotalContextProps;
  const {status_labelf3713Props, setstatus_labelf3713Props}= useContext(TotalContext) as TotalContextProps;
  const {cr_account500d6, setcr_account500d6}= useContext(TotalContext) as TotalContextProps;
  const {cr_account500d6Props, setcr_account500d6Props}= useContext(TotalContext) as TotalContextProps;
  const {trs_status88bc7, settrs_status88bc7}= useContext(TotalContext) as TotalContextProps;
  const {trs_status88bc7Props, settrs_status88bc7Props}= useContext(TotalContext) as TotalContextProps;
  const {divider_bottom8bad5, setdivider_bottom8bad5}= useContext(TotalContext) as TotalContextProps;
  const {divider_bottom8bad5Props, setdivider_bottom8bad5Props}= useContext(TotalContext) as TotalContextProps;
  const {view_msg_data_btne6a88, setview_msg_data_btne6a88}= useContext(TotalContext) as TotalContextProps;
  const {view_msg_data_btne6a88Props, setview_msg_data_btne6a88Props}= useContext(TotalContext) as TotalContextProps;
  const {view_tran_log_btn9cd8c, setview_tran_log_btn9cd8c}= useContext(TotalContext) as TotalContextProps;
  const {view_tran_log_btn9cd8cProps, setview_tran_log_btn9cd8cProps}= useContext(TotalContext) as TotalContextProps;
  //////////////
  const [ruleData,setRuleData]=useState<any>([])
  const [open, setOpen] = React.useState(false);
  const {tranjourneydetails_v1, settranjourneydetails_v1} = useContext(TotalContext) as TotalContextProps;
  const checkOrchestrationData = async (): Promise<{ groupData: any; controlData: any }> => {
  if (Object.keys(groupData).length > 0) {
    return { groupData, controlData } 
  };
  const data: any = await fetchBatchData(
    'CK:CT005:FNGK:AF:FNK:UF-UFW:CATK:GSS:AFGK:SMX:AFK:tranJourneyDetails:AFVK:v1',
    [user],
    'GroupJourneyDetailsGroup',
    token
  );
    const resolved = { groupData: data.groupData || {}, controlData: data.controlData || {} };
    setGroupData(resolved.groupData);
    setControlData(resolved.controlData);
    return resolved;
  };
  async function securityCheck() {
  const { groupData: currentGroupData } = await checkOrchestrationData();
  let orchestrationData:any = getGroupOrchestrationData(currentGroupData, "21c6b985251b46b2a031d20162ad9a0e");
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
    setjourney_details_groupd9a0eProps((pre:any)=>({...pre,isHaveRule:true}))
    let schemaFlag:any = evaluateDecisionTable(orchestrationData?.data?.rule.nodes,{},{...decodedTokenObj});
    if (schemaFlag.output) {
      setShowFlag(schemaFlag.output.toLowerCase());
    }else{
      setShowFlag("")
    }
  }
    
  /////////////
    if(orchestrationData?.data?.readableControls.includes("divider_top")){
        setdivider_tope6917((pre:any)=>({...pre,isDisabled:true}));

    }else
    {
        if(divider_tope6917?.isDisabled==null)
      {
        setdivider_tope6917((pre:any)=>({...pre,isDisabled:false}));
      }
    }
    if(orchestrationData?.data?.readableControls.includes("transaction_date_time_label")){
        settransaction_date_time_label669d7((pre:any)=>({...pre,isDisabled:true}));

    }else
    {
        if(transaction_date_time_label669d7?.isDisabled==null)
      {
        settransaction_date_time_label669d7((pre:any)=>({...pre,isDisabled:false}));
      }
    }
    if(orchestrationData?.data?.readableControls.includes("processed_by_label")){
        setprocessed_by_label542e8((pre:any)=>({...pre,isDisabled:true}));

    }else
    {
        if(processed_by_label542e8?.isDisabled==null)
      {
        setprocessed_by_label542e8((pre:any)=>({...pre,isDisabled:false}));
      }
    }
    if(orchestrationData?.data?.readableControls.includes("trs_created_date")){
        settrs_created_date14856((pre:any)=>({...pre,isDisabled:true}));

    }else
    {
        if(trs_created_date14856?.isDisabled==null)
      {
        settrs_created_date14856((pre:any)=>({...pre,isDisabled:false}));
      }
    }
    if(orchestrationData?.data?.readableControls.includes("processing_system")){
        setprocessing_systemd2b69((pre:any)=>({...pre,isDisabled:true}));

    }else
    {
        if(processing_systemd2b69?.isDisabled==null)
      {
        setprocessing_systemd2b69((pre:any)=>({...pre,isDisabled:false}));
      }
    }
    if(orchestrationData?.data?.readableControls.includes("currency_label")){
        setcurrency_labele21ba((pre:any)=>({...pre,isDisabled:true}));

    }else
    {
        if(currency_labele21ba?.isDisabled==null)
      {
        setcurrency_labele21ba((pre:any)=>({...pre,isDisabled:false}));
      }
    }
    if(orchestrationData?.data?.readableControls.includes("amount_label")){
        setamount_labelfd725((pre:any)=>({...pre,isDisabled:true}));

    }else
    {
        if(amount_labelfd725?.isDisabled==null)
      {
        setamount_labelfd725((pre:any)=>({...pre,isDisabled:false}));
      }
    }
    if(orchestrationData?.data?.readableControls.includes("dr_currency")){
        setdr_currency9c8a2((pre:any)=>({...pre,isDisabled:true}));

    }else
    {
        if(dr_currency9c8a2?.isDisabled==null)
      {
        setdr_currency9c8a2((pre:any)=>({...pre,isDisabled:false}));
      }
    }
    if(orchestrationData?.data?.readableControls.includes("dr_amount")){
        setdr_amount01416((pre:any)=>({...pre,isDisabled:true}));

    }else
    {
        if(dr_amount01416?.isDisabled==null)
      {
        setdr_amount01416((pre:any)=>({...pre,isDisabled:false}));
      }
    }
    if(orchestrationData?.data?.readableControls.includes("debit_account_label")){
        setdebit_account_label3b1b7((pre:any)=>({...pre,isDisabled:true}));

    }else
    {
        if(debit_account_label3b1b7?.isDisabled==null)
      {
        setdebit_account_label3b1b7((pre:any)=>({...pre,isDisabled:false}));
      }
    }
    if(orchestrationData?.data?.readableControls.includes("process_status_label")){
        setprocess_status_labelb6505((pre:any)=>({...pre,isDisabled:true}));

    }else
    {
        if(process_status_labelb6505?.isDisabled==null)
      {
        setprocess_status_labelb6505((pre:any)=>({...pre,isDisabled:false}));
      }
    }
    if(orchestrationData?.data?.readableControls.includes("dr_account")){
        setdr_account36b40((pre:any)=>({...pre,isDisabled:true}));

    }else
    {
        if(dr_account36b40?.isDisabled==null)
      {
        setdr_account36b40((pre:any)=>({...pre,isDisabled:false}));
      }
    }
    if(orchestrationData?.data?.readableControls.includes("trs_process_status")){
        settrs_process_statusa4262((pre:any)=>({...pre,isDisabled:true}));

    }else
    {
        if(trs_process_statusa4262?.isDisabled==null)
      {
        settrs_process_statusa4262((pre:any)=>({...pre,isDisabled:false}));
      }
    }
    if(orchestrationData?.data?.readableControls.includes("credit_account_label")){
        setcredit_account_label65c7b((pre:any)=>({...pre,isDisabled:true}));

    }else
    {
        if(credit_account_label65c7b?.isDisabled==null)
      {
        setcredit_account_label65c7b((pre:any)=>({...pre,isDisabled:false}));
      }
    }
    if(orchestrationData?.data?.readableControls.includes("status_label")){
        setstatus_labelf3713((pre:any)=>({...pre,isDisabled:true}));

    }else
    {
        if(status_labelf3713?.isDisabled==null)
      {
        setstatus_labelf3713((pre:any)=>({...pre,isDisabled:false}));
      }
    }
    if(orchestrationData?.data?.readableControls.includes("cr_account")){
        setcr_account500d6((pre:any)=>({...pre,isDisabled:true}));

    }else
    {
        if(cr_account500d6?.isDisabled==null)
      {
        setcr_account500d6((pre:any)=>({...pre,isDisabled:false}));
      }
    }
    if(orchestrationData?.data?.readableControls.includes("trs_status")){
        settrs_status88bc7((pre:any)=>({...pre,isDisabled:true}));

    }else
    {
        if(trs_status88bc7?.isDisabled==null)
      {
        settrs_status88bc7((pre:any)=>({...pre,isDisabled:false}));
      }
    }
    if(orchestrationData?.data?.readableControls.includes("divider_bottom")){
        setdivider_bottom8bad5((pre:any)=>({...pre,isDisabled:true}));

    }else
    {
        if(divider_bottom8bad5?.isDisabled==null)
      {
        setdivider_bottom8bad5((pre:any)=>({...pre,isDisabled:false}));
      }
    }
    if(orchestrationData?.data?.readableControls.includes("view_msg_data_btn")){
        setview_msg_data_btne6a88((pre:any)=>({...pre,isDisabled:true}));

    }else
    {
        if(view_msg_data_btne6a88?.isDisabled==null)
      {
        setview_msg_data_btne6a88((pre:any)=>({...pre,isDisabled:false}));
      }
    }
    if(orchestrationData?.data?.readableControls.includes("view_tran_log_btn")){
        setview_tran_log_btn9cd8c((pre:any)=>({...pre,isDisabled:true}));

    }else
    {
        if(view_tran_log_btn9cd8c?.isDisabled==null)
      {
        setview_tran_log_btn9cd8c((pre:any)=>({...pre,isDisabled:false}));
      }
    }
  //////////////
    if (code != '') {
      let codeStates: any = {};
        codeStates['journey_details_group'] = journey_details_groupd9a0e,
        codeStates['setjourney_details_group'] = setjourney_details_groupd9a0e,
        codeStates['journey_details_groupd9a0e'] = journey_details_groupd9a0eProps,
        codeStates['setjourney_details_groupd9a0e'] = setjourney_details_groupd9a0eProps,
        codeStates['divider_top'] = divider_tope6917,
        codeStates['setdivider_top'] = setdivider_tope6917,
        codeStates['divider_tope6917'] = divider_tope6917Props,
        codeStates['setdivider_tope6917'] = setdivider_tope6917Props,
        codeStates['transaction_date_time_label'] = transaction_date_time_label669d7,
        codeStates['settransaction_date_time_label'] = settransaction_date_time_label669d7,
        codeStates['transaction_date_time_label669d7'] = transaction_date_time_label669d7Props,
        codeStates['settransaction_date_time_label669d7'] = settransaction_date_time_label669d7Props,
        codeStates['processed_by_label'] = processed_by_label542e8,
        codeStates['setprocessed_by_label'] = setprocessed_by_label542e8,
        codeStates['processed_by_label542e8'] = processed_by_label542e8Props,
        codeStates['setprocessed_by_label542e8'] = setprocessed_by_label542e8Props,
        codeStates['trs_created_date'] = trs_created_date14856,
        codeStates['settrs_created_date'] = settrs_created_date14856,
        codeStates['trs_created_date14856'] = trs_created_date14856Props,
        codeStates['settrs_created_date14856'] = settrs_created_date14856Props,
        codeStates['processing_system'] = processing_systemd2b69,
        codeStates['setprocessing_system'] = setprocessing_systemd2b69,
        codeStates['processing_systemd2b69'] = processing_systemd2b69Props,
        codeStates['setprocessing_systemd2b69'] = setprocessing_systemd2b69Props,
        codeStates['currency_label'] = currency_labele21ba,
        codeStates['setcurrency_label'] = setcurrency_labele21ba,
        codeStates['currency_labele21ba'] = currency_labele21baProps,
        codeStates['setcurrency_labele21ba'] = setcurrency_labele21baProps,
        codeStates['amount_label'] = amount_labelfd725,
        codeStates['setamount_label'] = setamount_labelfd725,
        codeStates['amount_labelfd725'] = amount_labelfd725Props,
        codeStates['setamount_labelfd725'] = setamount_labelfd725Props,
        codeStates['dr_currency'] = dr_currency9c8a2,
        codeStates['setdr_currency'] = setdr_currency9c8a2,
        codeStates['dr_currency9c8a2'] = dr_currency9c8a2Props,
        codeStates['setdr_currency9c8a2'] = setdr_currency9c8a2Props,
        codeStates['dr_amount'] = dr_amount01416,
        codeStates['setdr_amount'] = setdr_amount01416,
        codeStates['dr_amount01416'] = dr_amount01416Props,
        codeStates['setdr_amount01416'] = setdr_amount01416Props,
        codeStates['debit_account_label'] = debit_account_label3b1b7,
        codeStates['setdebit_account_label'] = setdebit_account_label3b1b7,
        codeStates['debit_account_label3b1b7'] = debit_account_label3b1b7Props,
        codeStates['setdebit_account_label3b1b7'] = setdebit_account_label3b1b7Props,
        codeStates['process_status_label'] = process_status_labelb6505,
        codeStates['setprocess_status_label'] = setprocess_status_labelb6505,
        codeStates['process_status_labelb6505'] = process_status_labelb6505Props,
        codeStates['setprocess_status_labelb6505'] = setprocess_status_labelb6505Props,
        codeStates['dr_account'] = dr_account36b40,
        codeStates['setdr_account'] = setdr_account36b40,
        codeStates['dr_account36b40'] = dr_account36b40Props,
        codeStates['setdr_account36b40'] = setdr_account36b40Props,
        codeStates['trs_process_status'] = trs_process_statusa4262,
        codeStates['settrs_process_status'] = settrs_process_statusa4262,
        codeStates['trs_process_statusa4262'] = trs_process_statusa4262Props,
        codeStates['settrs_process_statusa4262'] = settrs_process_statusa4262Props,
        codeStates['credit_account_label'] = credit_account_label65c7b,
        codeStates['setcredit_account_label'] = setcredit_account_label65c7b,
        codeStates['credit_account_label65c7b'] = credit_account_label65c7bProps,
        codeStates['setcredit_account_label65c7b'] = setcredit_account_label65c7bProps,
        codeStates['status_label'] = status_labelf3713,
        codeStates['setstatus_label'] = setstatus_labelf3713,
        codeStates['status_labelf3713'] = status_labelf3713Props,
        codeStates['setstatus_labelf3713'] = setstatus_labelf3713Props,
        codeStates['cr_account'] = cr_account500d6,
        codeStates['setcr_account'] = setcr_account500d6,
        codeStates['cr_account500d6'] = cr_account500d6Props,
        codeStates['setcr_account500d6'] = setcr_account500d6Props,
        codeStates['trs_status'] = trs_status88bc7,
        codeStates['settrs_status'] = settrs_status88bc7,
        codeStates['trs_status88bc7'] = trs_status88bc7Props,
        codeStates['settrs_status88bc7'] = settrs_status88bc7Props,
        codeStates['divider_bottom'] = divider_bottom8bad5,
        codeStates['setdivider_bottom'] = setdivider_bottom8bad5,
        codeStates['divider_bottom8bad5'] = divider_bottom8bad5Props,
        codeStates['setdivider_bottom8bad5'] = setdivider_bottom8bad5Props,
        codeStates['view_msg_data_btn'] = view_msg_data_btne6a88,
        codeStates['setview_msg_data_btn'] = setview_msg_data_btne6a88,
        codeStates['view_msg_data_btne6a88'] = view_msg_data_btne6a88Props,
        codeStates['setview_msg_data_btne6a88'] = setview_msg_data_btne6a88Props,
        codeStates['view_tran_log_btn'] = view_tran_log_btn9cd8c,
        codeStates['setview_tran_log_btn'] = setview_tran_log_btn9cd8c,
        codeStates['view_tran_log_btn9cd8c'] = view_tran_log_btn9cd8cProps,
        codeStates['setview_tran_log_btn9cd8c'] = setview_tran_log_btn9cd8cProps,

    codeExecution(code,codeStates);
    } 
  }

  // Trigger value left over from a previous visit; it must not be re-applied on mount
  const stateEnableDisableTriggerRef = useRef(journey_details_groupd9a0eProps?.enableDisableTrigger);

  // Clear any enable/disable state left over from a previous visit (e.g. tab switch)
  useEffect(() => {
    setjourney_details_groupd9a0eProps((pre:any)=>({...pre, isDisabled:false, enableDisableTrigger:undefined}));
       setdivider_tope6917((pre:any)=>({...pre,isDisabled:null}));
       settransaction_date_time_label669d7((pre:any)=>({...pre,isDisabled:null}));
       setprocessed_by_label542e8((pre:any)=>({...pre,isDisabled:null}));
       settrs_created_date14856((pre:any)=>({...pre,isDisabled:null}));
       setprocessing_systemd2b69((pre:any)=>({...pre,isDisabled:null}));
       setcurrency_labele21ba((pre:any)=>({...pre,isDisabled:null}));
       setamount_labelfd725((pre:any)=>({...pre,isDisabled:null}));
       setdr_currency9c8a2((pre:any)=>({...pre,isDisabled:null}));
       setdr_amount01416((pre:any)=>({...pre,isDisabled:null}));
       setdebit_account_label3b1b7((pre:any)=>({...pre,isDisabled:null}));
       setprocess_status_labelb6505((pre:any)=>({...pre,isDisabled:null}));
       setdr_account36b40((pre:any)=>({...pre,isDisabled:null}));
       settrs_process_statusa4262((pre:any)=>({...pre,isDisabled:null}));
       setcredit_account_label65c7b((pre:any)=>({...pre,isDisabled:null}));
       setstatus_labelf3713((pre:any)=>({...pre,isDisabled:null}));
       setcr_account500d6((pre:any)=>({...pre,isDisabled:null}));
       settrs_status88bc7((pre:any)=>({...pre,isDisabled:null}));
       setdivider_bottom8bad5((pre:any)=>({...pre,isDisabled:null}));
       setview_msg_data_btne6a88((pre:any)=>({...pre,isDisabled:null}));
       setview_tran_log_btn9cd8c((pre:any)=>({...pre,isDisabled:null}));
  }, []);

  //////////Disable/Enable controls based on Events
  useEffect(() => {
  // Skip when no enable or disable action has happened yet (keeps the security readOnly settings),
  // or when the trigger is the stale one from a previous visit (e.g. tab switch)
  const trigger = journey_details_groupd9a0eProps?.enableDisableTrigger;
  if (trigger == null || trigger === stateEnableDisableTriggerRef.current) return;

  const disabled = journey_details_groupd9a0eProps?.isDisabled === true;
      setdivider_tope6917((pre:any)=>({...pre,isDisabled:disabled}));
      settransaction_date_time_label669d7((pre:any)=>({...pre,isDisabled:disabled}));
      setprocessed_by_label542e8((pre:any)=>({...pre,isDisabled:disabled}));
      settrs_created_date14856((pre:any)=>({...pre,isDisabled:disabled}));
      setprocessing_systemd2b69((pre:any)=>({...pre,isDisabled:disabled}));
      setcurrency_labele21ba((pre:any)=>({...pre,isDisabled:disabled}));
      setamount_labelfd725((pre:any)=>({...pre,isDisabled:disabled}));
      setdr_currency9c8a2((pre:any)=>({...pre,isDisabled:disabled}));
      setdr_amount01416((pre:any)=>({...pre,isDisabled:disabled}));
      setdebit_account_label3b1b7((pre:any)=>({...pre,isDisabled:disabled}));
      setprocess_status_labelb6505((pre:any)=>({...pre,isDisabled:disabled}));
      setdr_account36b40((pre:any)=>({...pre,isDisabled:disabled}));
      settrs_process_statusa4262((pre:any)=>({...pre,isDisabled:disabled}));
      setcredit_account_label65c7b((pre:any)=>({...pre,isDisabled:disabled}));
      setstatus_labelf3713((pre:any)=>({...pre,isDisabled:disabled}));
      setcr_account500d6((pre:any)=>({...pre,isDisabled:disabled}));
      settrs_status88bc7((pre:any)=>({...pre,isDisabled:disabled}));
      setdivider_bottom8bad5((pre:any)=>({...pre,isDisabled:disabled}));
      setview_msg_data_btne6a88((pre:any)=>({...pre,isDisabled:disabled}));
      setview_tran_log_btn9cd8c((pre:any)=>({...pre,isDisabled:disabled}));
},[journey_details_groupd9a0eProps?.isDisabled, journey_details_groupd9a0eProps?.enableDisableTrigger])


  async function subscreenCheck() {
  const { groupData: currentGroupData } = await checkOrchestrationData();
  let orchestrationData:any = getGroupOrchestrationData(currentGroupData, "21c6b985251b46b2a031d20162ad9a0e");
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
        codeStates['journey_details_group'] = journey_details_groupd9a0e,
        codeStates['setjourney_details_group'] = setjourney_details_groupd9a0e,
        codeStates['journey_details_groupd9a0e'] = journey_details_groupd9a0eProps,
        codeStates['setjourney_details_groupd9a0e'] = setjourney_details_groupd9a0eProps,
        codeStates['divider_top'] = divider_tope6917,
        codeStates['setdivider_top'] = setdivider_tope6917,
        codeStates['divider_tope6917'] = divider_tope6917Props,
        codeStates['setdivider_tope6917'] = setdivider_tope6917Props,
        codeStates['transaction_date_time_label'] = transaction_date_time_label669d7,
        codeStates['settransaction_date_time_label'] = settransaction_date_time_label669d7,
        codeStates['transaction_date_time_label669d7'] = transaction_date_time_label669d7Props,
        codeStates['settransaction_date_time_label669d7'] = settransaction_date_time_label669d7Props,
        codeStates['processed_by_label'] = processed_by_label542e8,
        codeStates['setprocessed_by_label'] = setprocessed_by_label542e8,
        codeStates['processed_by_label542e8'] = processed_by_label542e8Props,
        codeStates['setprocessed_by_label542e8'] = setprocessed_by_label542e8Props,
        codeStates['trs_created_date'] = trs_created_date14856,
        codeStates['settrs_created_date'] = settrs_created_date14856,
        codeStates['trs_created_date14856'] = trs_created_date14856Props,
        codeStates['settrs_created_date14856'] = settrs_created_date14856Props,
        codeStates['processing_system'] = processing_systemd2b69,
        codeStates['setprocessing_system'] = setprocessing_systemd2b69,
        codeStates['processing_systemd2b69'] = processing_systemd2b69Props,
        codeStates['setprocessing_systemd2b69'] = setprocessing_systemd2b69Props,
        codeStates['currency_label'] = currency_labele21ba,
        codeStates['setcurrency_label'] = setcurrency_labele21ba,
        codeStates['currency_labele21ba'] = currency_labele21baProps,
        codeStates['setcurrency_labele21ba'] = setcurrency_labele21baProps,
        codeStates['amount_label'] = amount_labelfd725,
        codeStates['setamount_label'] = setamount_labelfd725,
        codeStates['amount_labelfd725'] = amount_labelfd725Props,
        codeStates['setamount_labelfd725'] = setamount_labelfd725Props,
        codeStates['dr_currency'] = dr_currency9c8a2,
        codeStates['setdr_currency'] = setdr_currency9c8a2,
        codeStates['dr_currency9c8a2'] = dr_currency9c8a2Props,
        codeStates['setdr_currency9c8a2'] = setdr_currency9c8a2Props,
        codeStates['dr_amount'] = dr_amount01416,
        codeStates['setdr_amount'] = setdr_amount01416,
        codeStates['dr_amount01416'] = dr_amount01416Props,
        codeStates['setdr_amount01416'] = setdr_amount01416Props,
        codeStates['debit_account_label'] = debit_account_label3b1b7,
        codeStates['setdebit_account_label'] = setdebit_account_label3b1b7,
        codeStates['debit_account_label3b1b7'] = debit_account_label3b1b7Props,
        codeStates['setdebit_account_label3b1b7'] = setdebit_account_label3b1b7Props,
        codeStates['process_status_label'] = process_status_labelb6505,
        codeStates['setprocess_status_label'] = setprocess_status_labelb6505,
        codeStates['process_status_labelb6505'] = process_status_labelb6505Props,
        codeStates['setprocess_status_labelb6505'] = setprocess_status_labelb6505Props,
        codeStates['dr_account'] = dr_account36b40,
        codeStates['setdr_account'] = setdr_account36b40,
        codeStates['dr_account36b40'] = dr_account36b40Props,
        codeStates['setdr_account36b40'] = setdr_account36b40Props,
        codeStates['trs_process_status'] = trs_process_statusa4262,
        codeStates['settrs_process_status'] = settrs_process_statusa4262,
        codeStates['trs_process_statusa4262'] = trs_process_statusa4262Props,
        codeStates['settrs_process_statusa4262'] = settrs_process_statusa4262Props,
        codeStates['credit_account_label'] = credit_account_label65c7b,
        codeStates['setcredit_account_label'] = setcredit_account_label65c7b,
        codeStates['credit_account_label65c7b'] = credit_account_label65c7bProps,
        codeStates['setcredit_account_label65c7b'] = setcredit_account_label65c7bProps,
        codeStates['status_label'] = status_labelf3713,
        codeStates['setstatus_label'] = setstatus_labelf3713,
        codeStates['status_labelf3713'] = status_labelf3713Props,
        codeStates['setstatus_labelf3713'] = setstatus_labelf3713Props,
        codeStates['cr_account'] = cr_account500d6,
        codeStates['setcr_account'] = setcr_account500d6,
        codeStates['cr_account500d6'] = cr_account500d6Props,
        codeStates['setcr_account500d6'] = setcr_account500d6Props,
        codeStates['trs_status'] = trs_status88bc7,
        codeStates['settrs_status'] = settrs_status88bc7,
        codeStates['trs_status88bc7'] = trs_status88bc7Props,
        codeStates['settrs_status88bc7'] = settrs_status88bc7Props,
        codeStates['divider_bottom'] = divider_bottom8bad5,
        codeStates['setdivider_bottom'] = setdivider_bottom8bad5,
        codeStates['divider_bottom8bad5'] = divider_bottom8bad5Props,
        codeStates['setdivider_bottom8bad5'] = setdivider_bottom8bad5Props,
        codeStates['view_msg_data_btn'] = view_msg_data_btne6a88,
        codeStates['setview_msg_data_btn'] = setview_msg_data_btne6a88,
        codeStates['view_msg_data_btne6a88'] = view_msg_data_btne6a88Props,
        codeStates['setview_msg_data_btne6a88'] = setview_msg_data_btne6a88Props,
        codeStates['view_tran_log_btn'] = view_tran_log_btn9cd8c,
        codeStates['setview_tran_log_btn'] = setview_tran_log_btn9cd8c,
        codeStates['view_tran_log_btn9cd8c'] = view_tran_log_btn9cd8cProps,
        codeStates['setview_tran_log_btn9cd8c'] = setview_tran_log_btn9cd8cProps,
      customCode = codeExecution(allCode,codeStates);
      return customCode;
    }

  }


  const journey_details_groupd9a0eRef = useRef<any>(null);
  const handleClearSearch = () => {
    journey_details_groupd9a0eRef.current?.setSearchParams();
    journey_details_groupd9a0eRef.current?.handleSearch({});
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
        !Array.isArray(journey_details_groupd9a0e) &&
        Object.keys(journey_details_groupd9a0e)?.length > 0
      ) {
        setjourney_details_groupd9a0e({})
        setjourney_details_groupd9a0eProps((pre: any) => ({ ...pre, scanQueue: [], scanIndex: 0 }))
      }
    } else prevRefreshRef.current = true
  }, [journey_details_groupd9a0eProps?.refresh])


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
        gridRow: '1 / 95',
      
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
          settranjourneydetails_v1((pre:any)=>({...pre,_selectedGroup_:"journey_details_group"}))
        }}
    >
        {allowedControls.includes("divider_top") ?<Dividerdivider_top   /* e6917 */checkToAdd={checkToAdd} setCheckToAdd={setCheckToAdd} encryptionFlagCompData={encryptionFlagCompData} setIsProcessing={setIsProcessing} controlData={controlData} />: <div></div>}
          {allowedControls.includes("transaction_date_time_label") ?<Texttransaction_date_time_label   /* 669d7 */ isDynamic={false } index={idx} item={item} checkToAdd={checkToAdd} setCheckToAdd={setCheckToAdd} refetch={refetch} setRefetch={setRefetch} encryptionFlagCompData={encryptionFlagCompData} setIsProcessing={setIsProcessing} controlData={controlData} />: <div></div>}
          {allowedControls.includes("processed_by_label") ?<Textprocessed_by_label   /* 542e8 */ isDynamic={false } index={idx} item={item} checkToAdd={checkToAdd} setCheckToAdd={setCheckToAdd} refetch={refetch} setRefetch={setRefetch} encryptionFlagCompData={encryptionFlagCompData} setIsProcessing={setIsProcessing} controlData={controlData} />: <div></div>}
          {allowedControls.includes("trs_created_date") ?<Texttrs_created_date   /* 14856 */ isDynamic={false } index={idx} item={item} checkToAdd={checkToAdd} setCheckToAdd={setCheckToAdd} refetch={refetch} setRefetch={setRefetch} encryptionFlagCompData={encryptionFlagCompData} setIsProcessing={setIsProcessing} controlData={controlData} />: <div></div>}
          {allowedControls.includes("processing_system") ?<Textprocessing_system   /* d2b69 */ isDynamic={false } index={idx} item={item} checkToAdd={checkToAdd} setCheckToAdd={setCheckToAdd} refetch={refetch} setRefetch={setRefetch} encryptionFlagCompData={encryptionFlagCompData} setIsProcessing={setIsProcessing} controlData={controlData} />: <div></div>}
          {allowedControls.includes("currency_label") ?<Textcurrency_label   /* e21ba */ isDynamic={false } index={idx} item={item} checkToAdd={checkToAdd} setCheckToAdd={setCheckToAdd} refetch={refetch} setRefetch={setRefetch} encryptionFlagCompData={encryptionFlagCompData} setIsProcessing={setIsProcessing} controlData={controlData} />: <div></div>}
          {allowedControls.includes("amount_label") ?<Textamount_label   /* fd725 */ isDynamic={false } index={idx} item={item} checkToAdd={checkToAdd} setCheckToAdd={setCheckToAdd} refetch={refetch} setRefetch={setRefetch} encryptionFlagCompData={encryptionFlagCompData} setIsProcessing={setIsProcessing} controlData={controlData} />: <div></div>}
          {allowedControls.includes("dr_currency") ?<Textdr_currency   /* 9c8a2 */ isDynamic={false } index={idx} item={item} checkToAdd={checkToAdd} setCheckToAdd={setCheckToAdd} refetch={refetch} setRefetch={setRefetch} encryptionFlagCompData={encryptionFlagCompData} setIsProcessing={setIsProcessing} controlData={controlData} />: <div></div>}
          {allowedControls.includes("dr_amount") ?<Textdr_amount   /* 01416 */ isDynamic={false } index={idx} item={item} checkToAdd={checkToAdd} setCheckToAdd={setCheckToAdd} refetch={refetch} setRefetch={setRefetch} encryptionFlagCompData={encryptionFlagCompData} setIsProcessing={setIsProcessing} controlData={controlData} />: <div></div>}
          {allowedControls.includes("debit_account_label") ?<Textdebit_account_label   /* 3b1b7 */ isDynamic={false } index={idx} item={item} checkToAdd={checkToAdd} setCheckToAdd={setCheckToAdd} refetch={refetch} setRefetch={setRefetch} encryptionFlagCompData={encryptionFlagCompData} setIsProcessing={setIsProcessing} controlData={controlData} />: <div></div>}
          {allowedControls.includes("process_status_label") ?<Textprocess_status_label   /* b6505 */ isDynamic={false } index={idx} item={item} checkToAdd={checkToAdd} setCheckToAdd={setCheckToAdd} refetch={refetch} setRefetch={setRefetch} encryptionFlagCompData={encryptionFlagCompData} setIsProcessing={setIsProcessing} controlData={controlData} />: <div></div>}
          {allowedControls.includes("dr_account") ?<Textdr_account   /* 36b40 */ isDynamic={false } index={idx} item={item} checkToAdd={checkToAdd} setCheckToAdd={setCheckToAdd} refetch={refetch} setRefetch={setRefetch} encryptionFlagCompData={encryptionFlagCompData} setIsProcessing={setIsProcessing} controlData={controlData} />: <div></div>}
          {allowedControls.includes("trs_process_status") ?<Texttrs_process_status   /* a4262 */ isDynamic={false } index={idx} item={item} checkToAdd={checkToAdd} setCheckToAdd={setCheckToAdd} refetch={refetch} setRefetch={setRefetch} encryptionFlagCompData={encryptionFlagCompData} setIsProcessing={setIsProcessing} controlData={controlData} />: <div></div>}
          {allowedControls.includes("credit_account_label") ?<Textcredit_account_label   /* 65c7b */ isDynamic={false } index={idx} item={item} checkToAdd={checkToAdd} setCheckToAdd={setCheckToAdd} refetch={refetch} setRefetch={setRefetch} encryptionFlagCompData={encryptionFlagCompData} setIsProcessing={setIsProcessing} controlData={controlData} />: <div></div>}
          {allowedControls.includes("status_label") ?<Textstatus_label   /* f3713 */ isDynamic={false } index={idx} item={item} checkToAdd={checkToAdd} setCheckToAdd={setCheckToAdd} refetch={refetch} setRefetch={setRefetch} encryptionFlagCompData={encryptionFlagCompData} setIsProcessing={setIsProcessing} controlData={controlData} />: <div></div>}
          {allowedControls.includes("cr_account") ?<Textcr_account   /* 500d6 */ isDynamic={false } index={idx} item={item} checkToAdd={checkToAdd} setCheckToAdd={setCheckToAdd} refetch={refetch} setRefetch={setRefetch} encryptionFlagCompData={encryptionFlagCompData} setIsProcessing={setIsProcessing} controlData={controlData} />: <div></div>}
          {allowedControls.includes("trs_status") ?<Texttrs_status   /* 88bc7 */ isDynamic={false } index={idx} item={item} checkToAdd={checkToAdd} setCheckToAdd={setCheckToAdd} refetch={refetch} setRefetch={setRefetch} encryptionFlagCompData={encryptionFlagCompData} setIsProcessing={setIsProcessing} controlData={controlData} />: <div></div>}
        {allowedControls.includes("divider_bottom") ?<Dividerdivider_bottom   /* 8bad5 */checkToAdd={checkToAdd} setCheckToAdd={setCheckToAdd} encryptionFlagCompData={encryptionFlagCompData} setIsProcessing={setIsProcessing} controlData={controlData} />: <div></div>}
        {        ((ruleData?.length>0 && "view_msg_data_btn" in ButtonGoRuleData)?ButtonGoRuleData["view_msg_data_btn"]:true) && 
          allowedControls.includes("view_msg_data_btn")  ?            <Buttonview_msg_data_btn tableData={tableData} setTableData={setTableData} lockedData={lockedData} setLockedData={setLockedData} primaryTableData={primaryTableData} setPrimaryTableData={setPrimaryTableData} checkToAdd={checkToAdd} setCheckToAdd={setCheckToAdd} refetch={refetch} setRefetch={setRefetch} controlData={controlData} encryptionFlagCompData={encryptionFlagCompData} setIsProcessing={setIsProcessing}/>: <div></div>} 
        {        ((ruleData?.length>0 && "view_tran_log_btn" in ButtonGoRuleData)?ButtonGoRuleData["view_tran_log_btn"]:true) && 
          allowedControls.includes("view_tran_log_btn")  ?            <Buttonview_tran_log_btn tableData={tableData} setTableData={setTableData} lockedData={lockedData} setLockedData={setLockedData} primaryTableData={primaryTableData} setPrimaryTableData={setPrimaryTableData} checkToAdd={checkToAdd} setCheckToAdd={setCheckToAdd} refetch={refetch} setRefetch={setRefetch} controlData={controlData} encryptionFlagCompData={encryptionFlagCompData} setIsProcessing={setIsProcessing}/>: <div></div>} 
    </div>
 )
}

export default Groupjourney_details_group
