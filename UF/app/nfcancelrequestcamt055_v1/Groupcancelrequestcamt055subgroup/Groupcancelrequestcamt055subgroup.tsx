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
import DatePickertran_date  from "./DatePickertran_date";
import TextInputmessage_code  from "./TextInputmessage_code";
import Dropdowncancel_reason  from "./Dropdowncancel_reason";
import TextInputreason_description  from "./TextInputreason_description";
import { useInfoMsg } from "@/app/components/infoMsgHandler";
import { useGlobal } from '@/context/GlobalContext'
import { TotalContext, TotalContextProps } from '@/app/globalContext';
import { useTheme } from '@/hooks/useTheme';


const Groupcancelrequestcamt055subgroup = ({lockedData={},setLockedData,primaryTableData={},tableData=[],setTableData, setPrimaryTableData,checkToAdd,setCheckToAdd,refetch,setRefetch,encryptionFlagPageData, nodeData, setNodeData,paginationDetails,isFormOpen=false,setIsProcessing, groupData: groupDataProp={}, controlData: controlDataProp={}}:any)=> {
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
  const {dfd_nftranmaintransaction_v1Props, setdfd_nftranmaintransaction_v1Props} = useContext(TotalContext) as TotalContextProps;
  const {dfd_nfcancelreasoncombo_v1Props, setdfd_nfcancelreasoncombo_v1Props} = useContext(TotalContext) as TotalContextProps;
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
      "tran_date",
      "message_code",
      "cancel_reason",
      "reason_description"
    ],
    "allowedGroups": [
      "canvas",
      "cancelrequestcamt055maingroup",
      "cancelrequestcamt055subgroup",
      "cancelrequestcamt055dynamicactions"
    ],
    "blockedControls": [],
    "readOnlyControls": [
      "cancel_reason",
      "reason_description"
    ]
  },
  "Operational Officer": {
    "allowedControls": [
      "tran_date",
      "message_code",
      "cancel_reason",
      "reason_description"
    ],
    "allowedGroups": [
      "canvas",
      "cancelrequestcamt055maingroup",
      "cancelrequestcamt055subgroup",
      "cancelrequestcamt055dynamicactions"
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
  const {cancelrequestcamt055maingroupbf232, setcancelrequestcamt055maingroupbf232}= useContext(TotalContext) as TotalContextProps;
  const {cancelrequestcamt055maingroupbf232Props, setcancelrequestcamt055maingroupbf232Props}= useContext(TotalContext) as TotalContextProps;
  const {cancelrequestcamt055subgroup5ac44, setcancelrequestcamt055subgroup5ac44}= useContext(TotalContext) as TotalContextProps;
  const {cancelrequestcamt055subgroup5ac44Props, setcancelrequestcamt055subgroup5ac44Props}= useContext(TotalContext) as TotalContextProps;
  const {tran_date5d7c0, settran_date5d7c0}= useContext(TotalContext) as TotalContextProps;
  const {tran_date5d7c0Props, settran_date5d7c0Props}= useContext(TotalContext) as TotalContextProps;
  const {message_code5df7d, setmessage_code5df7d}= useContext(TotalContext) as TotalContextProps;
  const {message_code5df7dProps, setmessage_code5df7dProps}= useContext(TotalContext) as TotalContextProps;
  const {cancel_reason1d34e, setcancel_reason1d34e}= useContext(TotalContext) as TotalContextProps;
  const {cancel_reason1d34eProps, setcancel_reason1d34eProps}= useContext(TotalContext) as TotalContextProps;
  const {reason_description5420a, setreason_description5420a}= useContext(TotalContext) as TotalContextProps;
  const {reason_description5420aProps, setreason_description5420aProps}= useContext(TotalContext) as TotalContextProps;
  const {cancelrequestcamt055dynamicactions2a75a, setcancelrequestcamt055dynamicactions2a75a}= useContext(TotalContext) as TotalContextProps;
  const {cancelrequestcamt055dynamicactions2a75aProps, setcancelrequestcamt055dynamicactions2a75aProps}= useContext(TotalContext) as TotalContextProps;
  //////////////
  const [ruleData,setRuleData]=useState<any>([])
  const [open, setOpen] = React.useState(false);
  const {nfcancelrequestcamt055_v1, setnfcancelrequestcamt055_v1} = useContext(TotalContext) as TotalContextProps;
  const checkOrchestrationData = async (): Promise<{ groupData: any; controlData: any }> => {
  if (Object.keys(groupData).length > 0) {
    return { groupData, controlData } 
  };
  const data: any = await fetchBatchData(
    'CK:CT005:FNGK:AF:FNK:UF-UFW:CATK:GSS:AFGK:SMX:AFK:nfCancelRequestCamt055:AFVK:v1',
    [user],
    'GroupCancelrequestcamt055subgroup',
    token
  );
    const resolved = { groupData: data.groupData || {}, controlData: data.controlData || {} };
    setGroupData(resolved.groupData);
    setControlData(resolved.controlData);
    return resolved;
  };
  async function securityCheck() {
  const { groupData: currentGroupData } = await checkOrchestrationData();
  let orchestrationData:any = getGroupOrchestrationData(currentGroupData, "489dfdfd3c6b26ca7c134bfeb3e5ac44");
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
    setcancelrequestcamt055subgroup5ac44Props((pre:any)=>({...pre,isHaveRule:true}))
    let schemaFlag:any = evaluateDecisionTable(orchestrationData?.data?.rule.nodes,{},{...decodedTokenObj});
    if (schemaFlag.output) {
      setShowFlag(schemaFlag.output.toLowerCase());
    }else{
      setShowFlag("")
    }
  }
    
  /////////////
    if(orchestrationData?.data?.readableControls.includes("tran_date")){
        settran_date5d7c0((pre:any)=>({...pre,isDisabled:true}));

    }else
    {
        if(tran_date5d7c0?.isDisabled==null)
      {
        settran_date5d7c0((pre:any)=>({...pre,isDisabled:false}));
      }
    }
    if(orchestrationData?.data?.readableControls.includes("message_code")){
        setmessage_code5df7d((pre:any)=>({...pre,isDisabled:true}));

    }else
    {
        if(message_code5df7d?.isDisabled==null)
      {
        setmessage_code5df7d((pre:any)=>({...pre,isDisabled:false}));
      }
    }
    if(orchestrationData?.data?.readableControls.includes("cancel_reason")){
        setcancel_reason1d34e((pre:any)=>({...pre,isDisabled:true}));

    }else
    {
        if(cancel_reason1d34e?.isDisabled==null)
      {
        setcancel_reason1d34e((pre:any)=>({...pre,isDisabled:false}));
      }
    }
    if(orchestrationData?.data?.readableControls.includes("reason_description")){
        setreason_description5420a((pre:any)=>({...pre,isDisabled:true}));

    }else
    {
        if(reason_description5420a?.isDisabled==null)
      {
        setreason_description5420a((pre:any)=>({...pre,isDisabled:false}));
      }
    }
  //////////////
    if (code != '') {
      let codeStates: any = {};
        codeStates['cancelrequestcamt055maingroup'] = cancelrequestcamt055maingroupbf232,
        codeStates['setcancelrequestcamt055maingroup'] = setcancelrequestcamt055maingroupbf232,
        codeStates['cancelrequestcamt055maingroupbf232'] = cancelrequestcamt055maingroupbf232Props,
        codeStates['setcancelrequestcamt055maingroupbf232'] = setcancelrequestcamt055maingroupbf232Props,
        codeStates['cancelrequestcamt055subgroup'] = cancelrequestcamt055subgroup5ac44,
        codeStates['setcancelrequestcamt055subgroup'] = setcancelrequestcamt055subgroup5ac44,
        codeStates['cancelrequestcamt055subgroup5ac44'] = cancelrequestcamt055subgroup5ac44Props,
        codeStates['setcancelrequestcamt055subgroup5ac44'] = setcancelrequestcamt055subgroup5ac44Props,
        codeStates['tran_date'] = tran_date5d7c0,
        codeStates['settran_date'] = settran_date5d7c0,
        codeStates['tran_date5d7c0'] = tran_date5d7c0Props,
        codeStates['settran_date5d7c0'] = settran_date5d7c0Props,
        codeStates['message_code'] = message_code5df7d,
        codeStates['setmessage_code'] = setmessage_code5df7d,
        codeStates['message_code5df7d'] = message_code5df7dProps,
        codeStates['setmessage_code5df7d'] = setmessage_code5df7dProps,
        codeStates['cancel_reason'] = cancel_reason1d34e,
        codeStates['setcancel_reason'] = setcancel_reason1d34e,
        codeStates['cancel_reason1d34e'] = cancel_reason1d34eProps,
        codeStates['setcancel_reason1d34e'] = setcancel_reason1d34eProps,
        codeStates['reason_description'] = reason_description5420a,
        codeStates['setreason_description'] = setreason_description5420a,
        codeStates['reason_description5420a'] = reason_description5420aProps,
        codeStates['setreason_description5420a'] = setreason_description5420aProps,
        codeStates['cancelrequestcamt055dynamicactions'] = cancelrequestcamt055dynamicactions2a75a,
        codeStates['setcancelrequestcamt055dynamicactions'] = setcancelrequestcamt055dynamicactions2a75a,
        codeStates['cancelrequestcamt055dynamicactions2a75a'] = cancelrequestcamt055dynamicactions2a75aProps,
        codeStates['setcancelrequestcamt055dynamicactions2a75a'] = setcancelrequestcamt055dynamicactions2a75aProps,

    codeExecution(code,codeStates);
    } 
  }

  // Trigger value left over from a previous visit; it must not be re-applied on mount
  const stateEnableDisableTriggerRef = useRef(cancelrequestcamt055subgroup5ac44Props?.enableDisableTrigger);

  // Clear any enable/disable state left over from a previous visit (e.g. tab switch)
  useEffect(() => {
    setcancelrequestcamt055subgroup5ac44Props((pre:any)=>({...pre, isDisabled:false, enableDisableTrigger:undefined}));
       settran_date5d7c0((pre:any)=>({...pre,isDisabled:null}));
       setmessage_code5df7d((pre:any)=>({...pre,isDisabled:null}));
       setcancel_reason1d34e((pre:any)=>({...pre,isDisabled:null}));
       setreason_description5420a((pre:any)=>({...pre,isDisabled:null}));
  }, []);

  //////////Disable/Enable controls based on Events
  useEffect(() => {
  // Skip when no enable or disable action has happened yet (keeps the security readOnly settings),
  // or when the trigger is the stale one from a previous visit (e.g. tab switch)
  const trigger = cancelrequestcamt055subgroup5ac44Props?.enableDisableTrigger;
  if (trigger == null || trigger === stateEnableDisableTriggerRef.current) return;

  const disabled = cancelrequestcamt055subgroup5ac44Props?.isDisabled === true;
      settran_date5d7c0((pre:any)=>({...pre,isDisabled:disabled}));
      setmessage_code5df7d((pre:any)=>({...pre,isDisabled:disabled}));
      setcancel_reason1d34e((pre:any)=>({...pre,isDisabled:disabled}));
      setreason_description5420a((pre:any)=>({...pre,isDisabled:disabled}));
},[cancelrequestcamt055subgroup5ac44Props?.isDisabled, cancelrequestcamt055subgroup5ac44Props?.enableDisableTrigger])


  async function subscreenCheck() {
  const { groupData: currentGroupData } = await checkOrchestrationData();
  let orchestrationData:any = getGroupOrchestrationData(currentGroupData, "489dfdfd3c6b26ca7c134bfeb3e5ac44");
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
        codeStates['cancelrequestcamt055maingroup'] = cancelrequestcamt055maingroupbf232,
        codeStates['setcancelrequestcamt055maingroup'] = setcancelrequestcamt055maingroupbf232,
        codeStates['cancelrequestcamt055maingroupbf232'] = cancelrequestcamt055maingroupbf232Props,
        codeStates['setcancelrequestcamt055maingroupbf232'] = setcancelrequestcamt055maingroupbf232Props,
        codeStates['cancelrequestcamt055subgroup'] = cancelrequestcamt055subgroup5ac44,
        codeStates['setcancelrequestcamt055subgroup'] = setcancelrequestcamt055subgroup5ac44,
        codeStates['cancelrequestcamt055subgroup5ac44'] = cancelrequestcamt055subgroup5ac44Props,
        codeStates['setcancelrequestcamt055subgroup5ac44'] = setcancelrequestcamt055subgroup5ac44Props,
        codeStates['tran_date'] = tran_date5d7c0,
        codeStates['settran_date'] = settran_date5d7c0,
        codeStates['tran_date5d7c0'] = tran_date5d7c0Props,
        codeStates['settran_date5d7c0'] = settran_date5d7c0Props,
        codeStates['message_code'] = message_code5df7d,
        codeStates['setmessage_code'] = setmessage_code5df7d,
        codeStates['message_code5df7d'] = message_code5df7dProps,
        codeStates['setmessage_code5df7d'] = setmessage_code5df7dProps,
        codeStates['cancel_reason'] = cancel_reason1d34e,
        codeStates['setcancel_reason'] = setcancel_reason1d34e,
        codeStates['cancel_reason1d34e'] = cancel_reason1d34eProps,
        codeStates['setcancel_reason1d34e'] = setcancel_reason1d34eProps,
        codeStates['reason_description'] = reason_description5420a,
        codeStates['setreason_description'] = setreason_description5420a,
        codeStates['reason_description5420a'] = reason_description5420aProps,
        codeStates['setreason_description5420a'] = setreason_description5420aProps,
        codeStates['cancelrequestcamt055dynamicactions'] = cancelrequestcamt055dynamicactions2a75a,
        codeStates['setcancelrequestcamt055dynamicactions'] = setcancelrequestcamt055dynamicactions2a75a,
        codeStates['cancelrequestcamt055dynamicactions2a75a'] = cancelrequestcamt055dynamicactions2a75aProps,
        codeStates['setcancelrequestcamt055dynamicactions2a75a'] = setcancelrequestcamt055dynamicactions2a75aProps,
      customCode = codeExecution(allCode,codeStates);
      return customCode;
    }

  }


  const cancelrequestcamt055subgroup5ac44Ref = useRef<any>(null);
  const handleClearSearch = () => {
    cancelrequestcamt055subgroup5ac44Ref.current?.setSearchParams();
    cancelrequestcamt055subgroup5ac44Ref.current?.handleSearch({});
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
        !Array.isArray(cancelrequestcamt055subgroup5ac44) &&
        Object.keys(cancelrequestcamt055subgroup5ac44)?.length > 0
      ) {
        setcancelrequestcamt055subgroup5ac44({})
        setcancelrequestcamt055subgroup5ac44Props((pre: any) => ({ ...pre, scanQueue: [], scanIndex: 0 }))
      }
    } else prevRefreshRef.current = true
  }, [cancelrequestcamt055subgroup5ac44Props?.refresh])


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
        columnGap: '7px',
        backgroundColor:'#f4f5fa',
        backgroundImage:"url('')",
        backgroundPosition: '',
        backgroundSize: '',
        backgroundRepeat: '',
        backgroundAttachment: '',
        backgroundClip: '',
        backgroundBlendMode: ''
      }}
      className={`flex flex-col overflow-auto rounded-md p-3 ${isDark ? 'text-white' : 'text-black'}`}
       onClick={(e:any)=>{e.stopPropagation()
        handleOnClick({}, 0);
          setnfcancelrequestcamt055_v1((pre:any)=>({...pre,_selectedGroup_:"cancelrequestcamt055subgroup"}))
        }}
    >
        {allowedControls.includes("tran_date") ?<DatePickertran_date   /* 5d7c0 */ lockedData={lockedData} setLockedData={setLockedData}checkToAdd={checkToAdd} setCheckToAdd={setCheckToAdd} encryptionFlagCompData={encryptionFlagCompData} setIsProcessing={setIsProcessing} controlData={controlData} />: <div></div>}
        {allowedControls.includes("message_code") ?<TextInputmessage_code   /* 5df7d */ lockedData={lockedData} setLockedData={setLockedData} checkToAdd={checkToAdd} setCheckToAdd={setCheckToAdd} refetch={refetch} setRefetch={setRefetch} encryptionFlagCompData={encryptionFlagCompData} setIsProcessing={setIsProcessing} controlData={controlData} />: <div></div>}
        {allowedControls.includes("cancel_reason") ?<Dropdowncancel_reason   /* 1d34e */ checkToAdd={checkToAdd} setCheckToAdd={setCheckToAdd} refetch={refetch} setRefetch={setRefetch} lockedData ={lockedData} setLockedData={setLockedData} encryptionFlagCompData={encryptionFlagCompData} setIsProcessing={setIsProcessing} controlData={controlData}/>: <div></div>}
        {allowedControls.includes("reason_description") ?<TextInputreason_description   /* 5420a */ lockedData={lockedData} setLockedData={setLockedData} checkToAdd={checkToAdd} setCheckToAdd={setCheckToAdd} refetch={refetch} setRefetch={setRefetch} encryptionFlagCompData={encryptionFlagCompData} setIsProcessing={setIsProcessing} controlData={controlData} />: <div></div>}
    </div>
 )
}

export default Groupcancelrequestcamt055subgroup
