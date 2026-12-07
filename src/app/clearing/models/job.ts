import { GlobalVariables } from '../../core/models/globalvariables';

export class Jobm {
  job_pkid: string;
  job_docno: string;
  job_date: string;
  job_exp_id: string;
  job_exp_code: string;
  job_exp_name: string;
  job_exp_br_id: string;
  job_exp_br_no: string;
  job_exp_br_addr: string;
  job_imp_id: string;
  job_imp_code: string;
  job_imp_name: string;
  job_imp_br_id: string;
  job_imp_br_no: string;
  job_imp_br_addr: string;
  job_billto_id: string;
  job_billto_code: string;
  job_billto_name: string;
  job_consignee_is_foreigner : boolean;

  job_buyer_id: string;
  job_buyer_code: string;
  job_buyer_name: string;
  job_buyer_br_id: string;
  job_buyer_br_no: string;
  job_buyer_br_addr: string;
  job_origin_country_id: string;
  job_origin_country_code: string;
  job_origin_country_name: string;
  job_origin_state_id: string;
  job_origin_state_code: string;
  job_origin_state_name: string;
  job_pre_carriage_id: string;
  job_pre_carriage_code: string;
  job_pre_carriage_name: string;
  job_place_receipt_id: string;
  job_place_receipt_code: string;
  job_place_receipt_name: string;
  job_pol_id: string;
  job_pol_code: string;
  job_pol_name: string;
  job_pod_country_id: string;
  job_pod_country_code: string;
  job_pod_country_name: string;
  job_pod_id: string;
  job_pod_code: string;
  job_pod_name: string;
  job_pofd_id: string;
  job_pofd_code: string;
  job_pofd_name: string;
  job_pofd_country_id: string;
  job_pofd_country_code: string;
  job_pofd_country_name: string;
  job_carrier_id: string;
  job_carrier_code: string;
  job_carrier_name: string;
  job_cha_id: string;
  job_cha_code: string;
  job_cha_name: string;
  job_agent_id: string;
  job_agent_code: string;
  job_agent_name: string;
  job_forwarder_id: string;
  job_forwarder_code: string;
  job_forwarder_name: string;
  job_commodity_id: string;
  job_commodity_code: string;
  job_commodity_name: string;

  job_nomination: string;
  job_type: string;
  job_status: string;
  job_terms: string;

  job_salesman_id: string;
  job_salesman_code: string;
  job_salesman_name: string;

  job_edi_id: string;
  job_edi_code: string;
  job_edi_name: string;

  job_remarks: string;
  job_prefix: string;

  job_selected: boolean;

  job_cargo_nature: string;
  job_pkg: number;
  job_pkg_unit_id: string;
  job_pkg_unit_code: string;
  job_pkg_unit_name: string;
  job_pkg_loose: number;
  job_cntr_tot: number;
  job_pcs: number;
  job_ntwt: number;
  job_ntwt_unit_id: string;
  job_ntwt_unit_code: string;
  job_ntwt_unit_name: string;
  job_grwt: number;
  job_grwt_unit_id: string;
  job_grwt_unit_code: string;
  job_grwt_unit_name: string;
  job_cbm: number;
  job_chwt: number;
  job_marks: string;

  job_rbiwno: string;
  job_rbiw_date: string;
  job_bank: string;
  job_acno: string;
  job_forexacno: string;
  job_dealar_code: string;
  job_epz_code: string;
  job_edi_mbl_no: string;
  job_edi_mbl_date: string;
  job_edi_hbl_no: string;
  job_edi_hbl_date: string;
  job_nfei: string;
  job_nfei_category: string;
  job_stuffed_at: string;
  job_sample: boolean;
  job_seal_type: string;
  job_seal_no: string;
  job_agency_name: string;
  job_nature: string;
  job_opr_sbill_no: string;
  job_opr_sbill_date: string;
  job_si_no: string;
  job_hblnos: string;
  job_cntr: string;
  job_cntr_teu: number;
  jobs_hbl_id: string;
  lock_record: boolean;
  job_billtype_id: string;
  job_billtype_code: string;
  job_billtype_name: string;
  job_docs: number;
  job_order: boolean;
  job_cust_type: string;
  job_feeder_vessel: string;

  job_unlockid: string;
  job_vsl_name: string;
  job_vsl_voy_no: string;

  job_invoice_nos: string;
  job_scheme_codes: string;

  job_mbl_no: string;

  job_toorder_id: string;
  job_toorder_code: string;
  job_toorder_br_id: string;
  job_toorder_br_no: string;
  job_toorder_name: string;
  job_toorder_add1: string;
  job_toorder_add2: string;
  job_toorder_add3: string;
  job_toorder_country_id: string;
  job_toorder_country_code: string;
  job_toorder_country_name: string;
  job_toorder_city: string;
  job_toorder_pin: string;


  job_sb_docs: number;
  job_inv_docs: number;
  job_pl_docs: number;
  job_cntr_transporter: string;
  job_date_display: string;
  job_po_nos: string;

  job_stage: string;
  job_stage_updated_on: string;

  rec_mode: string;
  rec_category: string;
  _globalvariables: GlobalVariables;
}

